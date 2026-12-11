/*
 * OPS NE MODIFIE JAMAIS LE REGISTRE. Aucun humain ne « corrige » l'argent.
 * Chaque action est une commande permissionnée, événementielle et auditée.
 */

/**
 * protection-service Worker entry (FONDS-1).
 *
 * ONE DOOR: every route except GET /health and the restore door (which takes
 * only its own key, below) requires the founder's
 * `PROTECTION_OPS_SECRET` as a Bearer token — a wrangler SECRET, NEVER a
 * `[vars]` entry (this repo is public; a var would be published). FAIL CLOSED:
 * a Worker deployed before the secret is set refuses everything, loudly.
 *
 * The auth primitive is MIRRORED from `@boutik/service-auth` (that package is
 * a boutik-plus workspace package, not on any registry, so it cannot be
 * consumed here): the same HMAC-keyed constant-time comparison, the same
 * unconditional compare (timing never reveals whether a secret exists), the
 * same single identical 401 for every rejection.
 *
 * A KEY CHANGE WITH NO GAP: while `PROTECTION_OPS_SECRET_NEXT` (a secret too)
 * is set, the key it holds opens exactly this same door, so the new key can be
 * put in place before the old one is retired. Both compares always run;
 * nothing answers or logs which of the two matched; unset or empty opens nothing.
 *
 * CORS: the consoles are browser apps on their own origins. EXACT-ORIGIN
 * ALLOWLIST (`PROTECTION_CONSOLE_ORIGIN`, a var — origins are public;
 * comma-separated since FONDS-CONSOLE-B+, when the founder ordered the fund
 * desk into his Boutik+ console alongside the platform console), mirroring
 * the shop-plus storefront-service ruling: no wildcard, ever — the response
 * echoes the ONE requesting origin iff it is on the list. Unset → no CORS
 * headers (curl still works; browsers are refused).
 *
 * LOG: every request writes ONE line once its answer is ready (or once it
 * throws): the route's template, the method, the status, the time taken, a
 * correlation id. Never an amount, a reason, a reference, a key, the raw path
 * or the query — this book records money the founder moved outside, and a log
 * that repeated it would be a second, unguarded copy (Laws 2 and 4).
 *
 * THE RESTORE DOOR (RESTAURATION-1): `POST /ops/restauration`, behind its own
 * key `RESTAURATION_CLE`, which the restauration workflow writes for one run
 * and always deletes. The fund key never opens it and it never opens the book.
 * Every path holding `/__restauration/` is answered 404 before anything else,
 * because the pass-through below would otherwise hand it to the book's
 * restore side with the fund key alone. Its line adds `classe` and `action`,
 * and, once the whole body passed, `empreinte` (the object's fingerprint, also
 * in every 2xx answer) — never the book's name.
 *
 * THE FRESH-START DOOR (REMISE-A-ZERO-1): `POST /ops/remise-a-zero`, behind
 * its own key `REMISE_A_ZERO_CLE`, which the remise-a-zero workflow writes
 * for one run and always deletes. It empties one object, named by its
 * Cloudflare id, and restarts it, or (`lire`) counts what it holds without
 * changing it. Every path holding `/__remise-a-zero/` is
 * answered 404 before anything else, for the same reason as above.
 */

import { estEntretienFonds, FondsDO, FONDS_BOOK_NAME } from './fund-do.js';
import { writeLine, type Level } from './log.js';
import {
  CLASSES_RESTAURATION,
  RESTAURATION_PREFIX,
  corpsObjet,
  empreinteDe,
  lireDemande,
  redemarrageConfirme,
  type Vu,
} from './restauration.js';
import {
  CLASSES_REMISE,
  REMISE_PREFIX,
  lireDemandeRemise,
  redemarrageRemiseConfirme,
  resumerLecture,
  type ClasseRemise,
} from './remise-a-zero.js';

export { FondsDO };

// SERVICE-PROVENANCE (the F9 lesson): the deploy workflow stamps the bundle,
// /health answers with it, and the post-deploy assertion polls until the live
// Worker IS this build. esbuild --define; 'dev' outside the workflow.
declare const __PLATFORM_RELEASE__: string;
declare const __PLATFORM_CANON__: string;

export interface Env {
  readonly FONDS: DurableObjectNamespace;
  readonly PROTECTION_OPS_SECRET?: string;
  readonly PROTECTION_OPS_SECRET_NEXT?: string;
  readonly PROTECTION_CONSOLE_ORIGIN?: string;
  /** The restore door's key: a secret written for one workflow run, then deleted. */
  readonly RESTAURATION_CLE?: string;
  /** The fresh-start door's key: a secret written for one workflow run, then deleted. */
  readonly REMISE_A_ZERO_CLE?: string;
}

// Each listed class is a binding of this Env.
type Restaurables = Pick<Env, (typeof CLASSES_RESTAURATION)[number]>;
type Effacables = Pick<Env, (typeof CLASSES_REMISE)[number]>;

const BEARER_PREFIX = 'Bearer ';

async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const keyBytes = crypto.getRandomValues(new Uint8Array(32));
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  const [da, db] = await Promise.all([
    crypto.subtle.sign('HMAC', key, enc.encode(a)),
    crypto.subtle.sign('HMAC', key, enc.encode(b)),
  ]);
  const va = new Uint8Array(da);
  const vb = new Uint8Array(db);
  let diff = 0;
  for (let i = 0; i < va.length; i += 1) diff |= (va[i] as number) ^ (vb[i] as number);
  return diff === 0;
}

/** The one 401 — IDENTICAL for every rejection, so it can never leak. */
function unauthorized(): Response {
  return Response.json({ error: 'unauthorized' }, { status: 401 });
}

async function authorized(request: Request, secret: string | undefined, nextSecret: string | undefined): Promise<boolean> {
  const configured = secret ?? '';
  const next = nextSecret ?? '';
  const header = request.headers.get('Authorization') ?? '';
  const provided = header.startsWith(BEARER_PREFIX) ? header.slice(BEARER_PREFIX.length) : '';
  // Both compares run unconditionally so timing reveals neither whether a
  // secret exists nor which one matched; the length guards keep it fail-closed.
  const [match, matchNext] = await Promise.all([timingSafeEqual(provided, configured), timingSafeEqual(provided, next)]);
  return (configured.length > 0 && match) || (next.length > 0 && matchNext);
}

function corsHeaders(request: Request, env: Env): Record<string, string> {
  const allowed = (env.PROTECTION_CONSOLE_ORIGIN ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter((o) => o.length > 0);
  if (allowed.length === 0) return {};
  const requesting = request.headers.get('Origin') ?? '';
  // Echo the ONE requesting origin iff allowlisted — never a wildcard, never
  // a different origin than the one asking, never a list on the wire.
  if (!allowed.includes(requesting)) return { Vary: 'Origin' };
  return {
    'Access-Control-Allow-Origin': requesting,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    Vary: 'Origin',
  };
}

function withCors(response: Response, request: Request, env: Env): Response {
  const headers = corsHeaders(request, env);
  if (Object.keys(headers).length === 0) return response;
  const out = new Response(response.body, response);
  for (const [k, v] of Object.entries(headers)) out.headers.set(k, v);
  return out;
}

const CORRELATION_ID_MAX = 64;
const METHODS: ReadonlySet<string> = new Set(['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);
const ROUTES: ReadonlySet<string> = new Set(['/health', '/claims', '/fund', '/journal', '/ops/restauration', '/ops/remise-a-zero']);
const ADVANCE = /^\/claims\/([^/]+)\/advance$/;
// Shop+ mints every order id as `ord-` + its quote id. Any other segment is
// not an order id this book can name, so the line never repeats it.
const ORDER_ID_MINTED = /^ord-quote-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function routeOf(pathname: string): { route: string; orderId?: string } {
  if (ROUTES.has(pathname)) return { route: pathname };
  const advance = ADVANCE.exec(pathname);
  if (advance === null) return { route: 'unmatched' };
  // The raw segment, never a decoded one: a decoded id is not what was minted.
  const segment = advance[1] as string;
  return ORDER_ID_MINTED.test(segment)
    ? { route: '/claims/:orderId/advance', orderId: segment }
    : { route: '/claims/:orderId/advance' };
}

function levelOf(status: number): Level {
  if (status >= 500) return 'error';
  if (status === 401 || status === 403 || status === 413 || status === 429) return 'warn';
  return 'info';
}

function correlationIdOf(request: Request): string {
  const inbound = request.headers.get('x-correlation-id');
  return inbound === null || inbound === '' ? crypto.randomUUID() : inbound.slice(0, CORRELATION_ID_MAX);
}

function logRequest(request: Request, started: number, outcome: { status: number } | { error: unknown }, vu: Vu): void {
  const { route, orderId } = routeOf(new URL(request.url).pathname);
  // A throw reaches the caller as the runtime's own 500.
  const status = 'status' in outcome ? outcome.status : 500;
  writeLine(levelOf(status), correlationIdOf(request), 'request', {
    route,
    method: METHODS.has(request.method) ? request.method : 'OTHER',
    status,
    durationMs: Date.now() - started,
    ...(orderId !== undefined ? { orderId } : {}),
    ...(vu.classe !== undefined ? { classe: vu.classe } : {}),
    ...(vu.action !== undefined ? { action: vu.action } : {}),
    ...(vu.empreinte !== undefined ? { empreinte: vu.empreinte } : {}),
    // The class only: a message can carry the very data this line must not.
    ...('error' in outcome ? { error: outcome.error instanceof Error ? outcome.error.constructor.name : 'unknown' } : {}),
  });
}

/** A 2xx answer of the book, with the object's fingerprint added; any other answer as it came. */
async function avecEmpreinte(res: Response, empreinte: string): Promise<Response> {
  if (!res.ok) return res;
  return Response.json({ ...((await res.json()) as Record<string, unknown>), empreinte }, { status: res.status });
}

async function restauration(request: Request, env: Env, vu: Vu): Promise<Response> {
  // ONE key, no `_NEXT` twin: this key lives for one workflow run and is never
  // rotated, so a twin would only be a standing door someone could leave set.
  // The next-key rule is for standing keys like the fund key.
  if (!(await authorized(request, env.RESTAURATION_CLE, undefined))) return unauthorized();
  if (request.method !== 'POST') {
    return Response.json({ ok: false, raison: 'methode_refusee' }, { status: 405, headers: { Allow: 'POST' } });
  }
  const body: unknown = await request.json().catch(() => undefined);
  const lu = lireDemande(body, Date.now(), vu);
  if ('refus' in lu) return Response.json({ ok: false, ...lu.refus }, { status: 400 });
  const { classe, nom, action } = lu.demande;
  const empreinte = await empreinteDe(classe, nom);
  vu.empreinte = empreinte;
  const ns = (env as Restaurables)[classe];
  const stub = ns.get(ns.idFromName(nom));
  // A new request carrying only the object side's body: never the caller's key.
  const objet = new Request(`https://objet${RESTAURATION_PREFIX}${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpsObjet(lu.demande)),
  });
  if (action !== 'redemarrer') return avecEmpreinte(await stub.fetch(objet), empreinte);
  try {
    return avecEmpreinte(await stub.fetch(objet), empreinte);
  } catch (e) {
    // The book aborting itself mid-answer for the rewind is the restart; any other failure is not one.
    if (redemarrageConfirme(e)) return Response.json({ ok: true, redemarre: true, empreinte }, { status: 202 });
    return Response.json({ ok: false, raison: 'redemarrage_non_confirme' }, { status: 503 });
  }
}

/** Per book, the keys it writes by itself (see `resumerLecture`). */
const ENTRETIEN: Readonly<Record<ClasseRemise, (cle: string) => boolean>> = { FONDS: estEntretienFonds };

async function remiseAZero(request: Request, env: Env, vu: Vu): Promise<Response> {
  // ONE key, no `_NEXT` twin: it lives for one workflow run, like the restore key.
  if (!(await authorized(request, env.REMISE_A_ZERO_CLE, undefined))) return unauthorized();
  if (request.method !== 'POST') {
    return Response.json({ ok: false, raison: 'methode_refusee' }, { status: 405, headers: { Allow: 'POST' } });
  }
  const body: unknown = await request.json().catch(() => undefined);
  const lu = lireDemandeRemise(body, vu);
  if ('refus' in lu) return Response.json({ ok: false, ...lu.refus }, { status: 400 });
  const { classe, id, action } = lu.demande;
  const ns = (env as Effacables)[classe];
  let objetId: DurableObjectId;
  try {
    objetId = ns.idFromString(id);
  } catch {
    // An id this book never made: refused before anything is reached.
    return Response.json({ ok: false, raison: 'champ_invalide', champ: 'id' }, { status: 400 });
  }
  const empreinte = await empreinteDe(classe, id);
  vu.empreinte = empreinte;
  const stub = ns.get(objetId);
  // A new request with no body and no header: never the caller's key.
  const objet = new Request(`https://objet${REMISE_PREFIX}${action}`, { method: 'POST' });
  if (action === 'effacer') return avecEmpreinte(await stub.fetch(objet), empreinte);
  if (action === 'lire') {
    const r = await stub.fetch(objet);
    const resume = r.status === 200 ? resumerLecture(await r.json().catch(() => undefined), ENTRETIEN[classe]) : undefined;
    if (resume === undefined) return Response.json({ ok: false, raison: 'lecture_illisible' }, { status: 502 });
    return Response.json({ ok: true, lu: true, ...resume, empreinte }, { status: 200 });
  }
  try {
    return avecEmpreinte(await stub.fetch(objet), empreinte);
  } catch (e) {
    if (redemarrageRemiseConfirme(e)) return Response.json({ ok: true, redemarre: true, empreinte }, { status: 202 });
    return Response.json({ ok: false, raison: 'redemarrage_non_confirme' }, { status: 503 });
  }
}

/**
 * Every answer of this service but the liveness probe (GET /health) is
 * private — the book, a refusal, the preflight, the restore door — so no
 * cache, a browser's, a proxy's or the phone's own, may keep it. Stamped
 * here, once, so a door added later cannot forget it.
 */
function nePasGarder(res: Response, request: Request): Response {
  if (request.method === 'GET' && new URL(request.url).pathname === '/health') return res;
  const garde = new Response(res.body, res);
  garde.headers.set('Cache-Control', 'private, no-store');
  return garde;
}

async function handle(request: Request, env: Env, vu: Vu): Promise<Response> {
  const url = new URL(request.url);

  if (url.pathname.includes(RESTAURATION_PREFIX) || url.pathname.includes(REMISE_PREFIX)) {
    return Response.json({ error: 'not_found' }, { status: 404 });
  }
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(request, env) });
  }
  if (request.method === 'GET' && url.pathname === '/health') {
    // Unauthenticated liveness for the post-deploy provenance probe — no
    // fund data, no claim data, nothing enumerable.
    return withCors(
      Response.json({
        ok: true,
        service: 'protection-service',
        release: __PLATFORM_RELEASE__,
        canon: __PLATFORM_CANON__,
      }),
      request,
      env,
    );
  }
  if (url.pathname === '/ops/restauration') return withCors(await restauration(request, env, vu), request, env);
  if (url.pathname === '/ops/remise-a-zero') return withCors(await remiseAZero(request, env, vu), request, env);
  if (!(await authorized(request, env.PROTECTION_OPS_SECRET, env.PROTECTION_OPS_SECRET_NEXT))) {
    return withCors(unauthorized(), request, env);
  }
  const stub = env.FONDS.get(env.FONDS.idFromName(FONDS_BOOK_NAME));
  return withCors(await stub.fetch(request), request, env);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const started = Date.now();
    const vu: Vu = {};
    try {
      const response = nePasGarder(await handle(request, env, vu), request);
      logRequest(request, started, { status: response.status }, vu);
      return response;
    } catch (error) {
      logRequest(request, started, { error }, vu);
      throw error;
    }
  },
};
