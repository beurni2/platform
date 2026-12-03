/**
 * Bringing a book back to an earlier moment (Execution Contract §7.4,
 * « point-in-time recovery · Durable Object recovery »), with Cloudflare's own
 * 30-day restore. Two halves of one door:
 *
 *  · THE OBJECT SIDE — what a SQLite-backed object answers under
 *    `/__restauration/`, checked before any route of its own. Only the
 *    Worker's door can reach it: the Worker answers 404 to every incoming path
 *    that holds the prefix.
 *  · THE WORKER SIDE — the fixed list of books the door may name, and the
 *    check of every field before any object is touched. Once they pass, the
 *    object is named by its fingerprint alone (the service's line and every
 *    2xx answer), so a later look can be matched to an earlier rewind.
 *
 * A rewind is for a disaster that damaged a whole book, never for one record:
 * « Ops never edits the ledger » still stands for every single record
 * (docs/runbooks/RESTAURATION.md). The door answers machine words only.
 */

export const RESTAURATION_PREFIX = '/__restauration/';

/** The Worker's SQLite-backed books, by binding — exactly wrangler.toml's
 * `new_sqlite_classes` bindings (a test reads the file), never read from env. */
export const CLASSES_RESTAURATION = ['FONDS'] as const;
export type ClasseRestauration = (typeof CLASSES_RESTAURATION)[number];

const ACTIONS = ['regarder', 'restaurer', 'redemarrer'] as const;
const CHAMPS: ReadonlySet<string> = new Set(['classe', 'nom', 'action', 'instant', 'marque']);
const NOM_MAX = 200;
const MARQUE = /^[0-9a-f]{8}-[0-9a-f]{8}-[0-9a-f]{8}-[0-9a-f]{32}$/;
const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
const AVANCE_MAX_MS = 60_000;
/** Cloudflare keeps a book's history for 30 days; an older moment cannot be reached. */
const RECUL_MAX_MS = 30 * 86_400_000;
/** The reason the book gives its own abort: the door reads it back to know the restart was this one. */
const RAISON_REDEMARRAGE = 'restauration';

function json(body: unknown, status: number): Response {
  return Response.json(body, { status });
}

// ── the object side ─────────────────────────────────────────────────────────

export async function repondreRestauration(state: DurableObjectState, request: Request): Promise<Response> {
  const action = new URL(request.url).pathname.slice(RESTAURATION_PREFIX.length);
  if (request.method.toUpperCase() !== 'POST') return json({ error: 'not_found' }, 404);
  if (action === 'redemarrer') {
    state.abort(RAISON_REDEMARRAGE);
    // Never delivered while the abort works: an answer here means the book did not restart.
    return json({ ok: false, raison: 'redemarrage_absent' }, 500);
  }
  if (action !== 'regarder' && action !== 'restaurer') return json({ error: 'not_found' }, 404);
  const body = (await request.json()) as { instant?: string; marque?: string };
  const storage = state.storage;
  try {
    if (action === 'regarder') {
      const maintenant = await storage.getCurrentBookmark();
      const aInstant = body.instant !== undefined ? await storage.getBookmarkForTime(new Date(body.instant)) : undefined;
      return json({ ok: true, maintenant, ...(aInstant !== undefined ? { aInstant } : {}) }, 200);
    }
    // No abort here: the caller must hear `retour` (the undo) before the book restarts.
    return json({ ok: true, retour: await storage.onNextSessionRestoreBookmark(body.marque as string) }, 200);
  } catch {
    // Local storage has no point-in-time recovery: the honest answer, never a made-up bookmark.
    return json({ ok: false, raison: 'restauration_indisponible' }, 501);
  }
}

// ── the Worker side ─────────────────────────────────────────────────────────

export type Demande =
  | { readonly classe: ClasseRestauration; readonly nom: string; readonly action: 'regarder'; readonly instant?: string }
  | { readonly classe: ClasseRestauration; readonly nom: string; readonly action: 'restaurer'; readonly marque: string }
  | { readonly classe: ClasseRestauration; readonly nom: string; readonly action: 'redemarrer' };

export type Refus =
  | { readonly raison: 'corps_invalide' }
  | { readonly raison: 'champ_invalide' | 'champ_inconnu'; readonly champ: string };

/** What the request line may name: only values found on their fixed lists,
 * and the object's fingerprint once the whole body passed. */
export interface Vu {
  classe?: string;
  action?: string;
  empreinte?: string;
}

/** SHA-256 of `<classe>:<nom>` in UTF-8, lowercase hex: the same object always
 * gives the same value, and the value never gives the name back. */
export async function empreinteDe(classe: string, nom: string): Promise<string> {
  const octets = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${classe}:${nom}`)));
  return Array.from(octets, (o) => o.toString(16).padStart(2, '0')).join('');
}

/**
 * The stub call failing because the book aborted itself for the rewind, as
 * this runtime hands it to the caller (measured: its reason as the message,
 * and the reset mark). A thrown error has no reset mark; another reset has
 * another reason — neither is a restart this door asked for.
 */
export function redemarrageConfirme(e: unknown): boolean {
  return e instanceof Error && e.message === RAISON_REDEMARRAGE && (e as { durableObjectReset?: unknown }).durableObjectReset === true;
}

function instantRecevable(v: unknown, now: number): boolean {
  if (typeof v !== 'string' || !ISO_UTC.test(v)) return false;
  const t = Date.parse(v);
  // A day that does not exist (30 February) would land on another day: refused, never moved.
  if (!Number.isFinite(t) || new Date(t).toISOString().slice(0, 19) !== v.slice(0, 19)) return false;
  return t <= now + AVANCE_MAX_MS && t >= now - RECUL_MAX_MS;
}

/** Every field, in order, before any object is touched. `vu` gets classe and
 * action once each is found on its list — never a string as the caller sent it. */
export function lireDemande(body: unknown, now: number, vu: Vu): { demande: Demande } | { refus: Refus } {
  const invalide = (champ: string) => ({ refus: { raison: 'champ_invalide', champ } }) as const;
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return { refus: { raison: 'corps_invalide' } };
  const b = body as Record<string, unknown>;
  const { classe, nom, action, instant, marque } = b;
  if (typeof classe !== 'string' || !(CLASSES_RESTAURATION as readonly string[]).includes(classe)) return invalide('classe');
  vu.classe = classe;
  if (typeof nom !== 'string' || nom.length === 0 || nom.length > NOM_MAX) return invalide('nom');
  if (typeof action !== 'string' || !(ACTIONS as readonly string[]).includes(action)) return invalide('action');
  vu.action = action;
  if (instant !== undefined && (action !== 'regarder' || !instantRecevable(instant, now))) return invalide('instant');
  if (action === 'restaurer' ? typeof marque !== 'string' || !MARQUE.test(marque) : marque !== undefined) return invalide('marque');
  const inconnu = Object.keys(b).find((k) => !CHAMPS.has(k));
  if (inconnu !== undefined) return { refus: { raison: 'champ_inconnu', champ: inconnu } };
  const c = classe as ClasseRestauration;
  if (action === 'regarder') return { demande: { classe: c, nom, action, ...(instant !== undefined ? { instant: instant as string } : {}) } };
  if (action === 'restaurer') return { demande: { classe: c, nom, action, marque: marque as string } };
  return { demande: { classe: c, nom, action: 'redemarrer' } };
}

/** The object side's body: only what that action reads. */
export function corpsObjet(d: Demande): Record<string, string> {
  if (d.action === 'regarder') return d.instant !== undefined ? { instant: d.instant } : {};
  if (d.action === 'restaurer') return { marque: d.marque };
  return {};
}
