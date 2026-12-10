/**
 * THE FRESH START (founder's card, 2026-12-10: « All three apps and the fund
 * desk »). Everything written while the apps were being tested is erased
 * once, so the first real claim lands in an empty book.
 *
 * Two halves of one door, built like the restore door beside it:
 *
 *  · THE OBJECT SIDE — what an object answers under `/__remise-a-zero/`,
 *    checked before any route of its own. `effacer` reads the object's
 *    bookmark (the moment just before), takes off its alarm and erases all
 *    of its storage; `redemarrer` restarts it, so nothing it still held in
 *    memory can be written back. Only the Worker's door can reach it: the
 *    Worker answers 404 to every incoming path that holds the prefix.
 *  · THE WORKER SIDE — the fixed list of books the door may name and the
 *    check of every field. An object is named by its Cloudflare id (the
 *    remise-a-zero workflow lists them), never by a name, and the line and
 *    every 2xx answer carry its fingerprint alone.
 *
 * « Ops never edits the ledger » still binds every single record: this door
 * never changes one, it empties a whole book, and only during the one run
 * the founder approved (its key lives for that run alone).
 */

export const REMISE_PREFIX = '/__remise-a-zero/';

/** The Worker's books, by binding — exactly wrangler.toml's
 * `new_sqlite_classes` bindings (a test reads the file), never read from env. */
export const CLASSES_REMISE = ['FONDS'] as const;
export type ClasseRemise = (typeof CLASSES_REMISE)[number];

const ACTIONS = ['effacer', 'redemarrer'] as const;
const CHAMPS: ReadonlySet<string> = new Set(['classe', 'id', 'action']);
/** A Durable Object id as Cloudflare writes it: 64 lowercase hex. */
const ID = /^[0-9a-f]{64}$/;
/** The reason the object gives its own abort: the door reads it back to know the restart was this one. */
const RAISON_REDEMARRAGE = 'remise-a-zero';

function json(body: unknown, status: number): Response {
  return Response.json(body, { status });
}

// ── the object side ─────────────────────────────────────────────────────────

export async function repondreRemise(state: DurableObjectState, request: Request): Promise<Response> {
  const action = new URL(request.url).pathname.slice(REMISE_PREFIX.length);
  if (request.method.toUpperCase() !== 'POST') return json({ error: 'not_found' }, 404);
  if (action === 'redemarrer') {
    state.abort(RAISON_REDEMARRAGE);
    // Never delivered while the abort works: an answer here means the object did not restart.
    return json({ ok: false, raison: 'redemarrage_absent' }, 500);
  }
  if (action !== 'effacer') return json({ error: 'not_found' }, 404);
  const storage = state.storage;
  // The moment just before, for the run's record. Local storage has none.
  let avant: string | undefined;
  try {
    avant = await storage.getCurrentBookmark();
  } catch {
    avant = undefined;
  }
  await storage.deleteAlarm();
  await storage.deleteAll();
  return json({ ok: true, efface: true, ...(avant !== undefined ? { avant } : {}) }, 200);
}

// ── the Worker side ─────────────────────────────────────────────────────────

export interface DemandeRemise {
  readonly classe: ClasseRemise;
  readonly id: string;
  readonly action: (typeof ACTIONS)[number];
}

export type RefusRemise =
  | { readonly raison: 'corps_invalide' }
  | { readonly raison: 'champ_invalide' | 'champ_inconnu'; readonly champ: string };

/** What the request line may name: only values found on their fixed lists,
 * and the object's fingerprint once the whole body passed. */
export interface VuRemise {
  classe?: string;
  action?: string;
  empreinte?: string;
}

/** Every field, in order, before any object is touched. */
export function lireDemandeRemise(body: unknown, vu: VuRemise): { demande: DemandeRemise } | { refus: RefusRemise } {
  const invalide = (champ: string) => ({ refus: { raison: 'champ_invalide', champ } }) as const;
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return { refus: { raison: 'corps_invalide' } };
  const b = body as Record<string, unknown>;
  const { classe, id, action } = b;
  if (typeof classe !== 'string' || !(CLASSES_REMISE as readonly string[]).includes(classe)) return invalide('classe');
  vu.classe = classe;
  if (typeof id !== 'string' || !ID.test(id)) return invalide('id');
  if (typeof action !== 'string' || !(ACTIONS as readonly string[]).includes(action)) return invalide('action');
  vu.action = action;
  const inconnu = Object.keys(b).find((k) => !CHAMPS.has(k));
  if (inconnu !== undefined) return { refus: { raison: 'champ_inconnu', champ: inconnu } };
  return { demande: { classe: classe as ClasseRemise, id, action: action as DemandeRemise['action'] } };
}

/** The stub call failing because the object aborted itself for this door. */
export function redemarrageRemiseConfirme(e: unknown): boolean {
  return e instanceof Error && e.message === RAISON_REDEMARRAGE && (e as { durableObjectReset?: unknown }).durableObjectReset === true;
}
