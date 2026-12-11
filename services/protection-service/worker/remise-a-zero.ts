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
 *    memory can be written back; `lire` changes nothing and says what the
 *    object holds now (its keys and whether a timer is set), because
 *    Cloudflare's own list kept marking emptied objects for hours (seen
 *    2026-12-11) and only the object itself can say it is empty. Only the
 *    Worker's door can reach it: the Worker answers 404 to every incoming
 *    path that holds the prefix.
 *  · THE WORKER SIDE — the fixed list of books the door may name and the
 *    check of every field. An object is named by its Cloudflare id (the
 *    remise-a-zero workflow lists them), never by a name, and the line and
 *    every 2xx answer carry its fingerprint alone. What `lire` found leaves
 *    the Worker as counts only, never a key's name.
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

const ACTIONS = ['effacer', 'redemarrer', 'lire'] as const;
/** `lire` reads at most this many keys: enough to tell an empty book from one still holding entries. */
export const LIRE_MAX = 1000;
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
  if (action === 'lire') {
    // Read only: nothing here writes. The names go back to the Worker alone, which answers counts.
    const cles = [...(await state.storage.list({ limit: LIRE_MAX + 1 })).keys()];
    const alarme = (await state.storage.getAlarm()) !== null;
    return json({ ok: true, cles, alarme }, 200);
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

/**
 * What `lire` found, as counts: never a key's name. `entretien` counts the
 * keys the book writes by itself (its own housekeeping, never a person's
 * record: `estEntretien`, kept beside the book's keys). Undefined when the
 * object's answer is not one `lire` gives.
 */
export function resumerLecture(
  corps: unknown,
  estEntretien: (cle: string) => boolean,
): { cles: number; entretien: number; plus: boolean; alarme: boolean } | undefined {
  if (typeof corps !== 'object' || corps === null) return undefined;
  const { cles, alarme } = corps as { cles?: unknown; alarme?: unknown };
  if (!Array.isArray(cles) || !cles.every((k) => typeof k === 'string') || typeof alarme !== 'boolean') return undefined;
  const vus = (cles as string[]).slice(0, LIRE_MAX);
  return { cles: vus.length, entretien: vus.filter(estEntretien).length, plus: cles.length > LIRE_MAX, alarme };
}

/** The stub call failing because the object aborted itself for this door. */
export function redemarrageRemiseConfirme(e: unknown): boolean {
  return e instanceof Error && e.message === RAISON_REDEMARRAGE && (e as { durableObjectReset?: unknown }).durableObjectReset === true;
}
