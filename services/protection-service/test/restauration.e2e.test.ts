import { createHash } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { Miniflare } from 'miniflare';
import { afterAll, describe, expect, it } from 'vitest';
import { FONDS_BOOK_NAME } from '../worker/fund-do.js';

/**
 * Bringing the fund book back to an earlier moment (Execution Contract §7.4,
 * « point-in-time recovery · Durable Object recovery »), on the REAL bundle
 * under workerd.
 *
 * One door, `POST /ops/restauration`, opened only by `RESTAURATION_CLE` — one
 * key with no `_NEXT` twin, because it lives for one run — never by the fund
 * key, and closed when the key is unset. It checks every field before any
 * object is touched, then asks the named object for its bookmark, schedules
 * its rewind, or restarts it. From outside, nothing whose path holds
 * `/__restauration/` anywhere ever reaches an object: the Worker answers 404
 * before the key and before any route.
 *
 * Local storage cannot rewind (« The PITR API is not supported in local
 * development »): miniflare answers the zero bookmark and refuses the rest, so
 * this file proves the call sites and the honest 501, never a rewind. The real
 * proof is the practice run on a copy (restauration-exercice.yml).
 *
 * « Not reached » is asked of the store, not of the answer: miniflare writes an
 * object's own file the first time anything reaches it, so a fresh book
 * directory with no object file means no request got through. The positive
 * control below shows the door itself does create that file.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = 'dist/worker/worker.mjs';
const WRANGLER_TOML = join(HERE, '..', 'wrangler.toml');
const COMPATIBILITY_DATE = /^compatibility_date = "([^"]+)"$/m.exec(readFileSync(WRANGLER_TOML, 'utf8'))?.[1];
if (COMPATIBILITY_DATE === undefined) throw new Error('wrangler.toml names no compatibility_date');
const BASE = 'http://fonds.local';
const LIMIT = 60_000;
const WAIT_MS = 3_000;

const OPS_KEY = 'test-cle-fonds-0001';
const CLE = 'test-cle-restauration-0002';
const CLE_NEXT = 'test-cle-restauration-suivante-0003';
const OTHER = 'test-cle-autre-0004';
const ZERO = '00000000-00000000-00000000-00000000000000000000000000000000';
const DAY_MS = 86_400_000;
/** The object's fingerprint, as the door must give it: SHA-256 of `<classe>:<nom>` in UTF-8, lowercase hex. */
const empreinte = (classe: string, nom: string): string => createHash('sha256').update(`${classe}:${nom}`, 'utf8').digest('hex');

// The deployed Durable Object bindings, read from the deploy's own file.
const { unstable_readConfig } = await import('wrangler');
const config = unstable_readConfig({ config: WRANGLER_TOML });
const SQLITE_CLASSES = new Set((config.migrations ?? []).flatMap((m) => m.new_sqlite_classes ?? []));
const BINDINGS = config.durable_objects.bindings;
const SQLITE_BINDINGS = BINDINGS.filter((b) => SQLITE_CLASSES.has(b.class_name))
  .map((b) => b.name)
  .sort();

type Line = Record<string, unknown>;
type Answer = { status: number; body: unknown };

/** Everything workerd writes, on both pipes, kept whole. */
class Capture {
  text = '';
  readonly attach = (stdout: Readable, stderr: Readable): void => {
    for (const pipe of [stdout, stderr]) {
      pipe.on('data', (chunk: Buffer) => {
        this.text += chunk.toString('utf8');
      });
    }
  };
  requestLines(): Line[] {
    const out: Line[] = [];
    for (const raw of this.text.split('\n')) {
      const s = raw.trim();
      if (!s.startsWith('{')) continue;
      try {
        const v: unknown = JSON.parse(s);
        if (v !== null && typeof v === 'object' && !Array.isArray(v) && (v as Line).msg === 'request') out.push(v as Line);
      } catch {
        // workerd's own text is not ours to parse
      }
    }
    return out;
  }
}

const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

async function onlyLineFor(cap: Capture, cid: string): Promise<Line> {
  const deadline = Date.now() + WAIT_MS;
  while (Date.now() < deadline && !cap.requestLines().some((l) => l.correlation_id === cid)) await pause(25);
  await pause(150);
  const found = cap.requestLines().filter((l) => l.correlation_id === cid);
  expect(found, `exactly one request line for ${cid}`).toHaveLength(1);
  return found[0] as Line;
}

const started: Miniflare[] = [];
afterAll(async () => {
  await Promise.all(started.map((mf) => mf.dispose().catch(() => undefined)));
}, LIMIT);

interface Book {
  readonly mf: Miniflare;
  readonly dir: string;
}

/** One Worker with every binding wrangler.toml declares, on its own fresh book directory. */
function worker(keys: { ops?: string; cle?: string; next?: string }, cap?: Capture): Book {
  const bindings: Record<string, string> = {};
  if (keys.ops !== undefined) bindings.PROTECTION_OPS_SECRET = keys.ops;
  if (keys.cle !== undefined) bindings.RESTAURATION_CLE = keys.cle;
  if (keys.next !== undefined) bindings.RESTAURATION_CLE_NEXT = keys.next;
  const dir = mkdtempSync(join(tmpdir(), 'fonds-restauration-'));
  const mf = new Miniflare({
    modules: true,
    scriptPath: SCRIPT,
    compatibilityDate: COMPATIBILITY_DATE,
    durableObjects: Object.fromEntries(
      BINDINGS.map((b) => [b.name, { className: b.class_name, useSQLite: SQLITE_CLASSES.has(b.class_name) }]),
    ),
    durableObjectsPersist: dir,
    bindings,
    ...(cap !== undefined ? { handleRuntimeStdio: cap.attach } : {}),
  });
  started.push(mf);
  return { mf, dir };
}

/** Every object file miniflare has written under a book directory: one per object ever reached. */
function objectFiles(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string): void => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(d, e.name));
      else if (/^[0-9a-f]{64}\.sqlite$/.test(e.name)) out.push(e.name);
    }
  };
  walk(dir);
  return out.sort();
}

/** The file of the object a binding addresses by that name. */
async function fileOf(book: Book, binding: string, nom: string): Promise<string> {
  const ns = await book.mf.getDurableObjectNamespace(binding);
  return `${ns.idFromName(nom).toString()}.sqlite`;
}

const bearer = (key: string): Record<string, string> => ({ Authorization: `Bearer ${key}` });

async function door(
  book: Book,
  headers: Record<string, string>,
  body: unknown,
  opts: { raw?: string; method?: string } = {},
): Promise<Answer> {
  const res = await book.mf.dispatchFetch(`${BASE}/ops/restauration`, {
    method: opts.method ?? 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: opts.raw ?? JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text === '' ? null : JSON.parse(text) };
}

async function call(book: Book, path: string, init: RequestInit = {}): Promise<Answer> {
  const res = await book.mf.dispatchFetch(`${BASE}${path}`, init);
  const text = await res.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {
    // not JSON: kept as text
  }
  return { status: res.status, body };
}

/** A drill claim: no person, the smallest amount the book takes. */
async function openClaim(book: Book, orderId: string): Promise<number> {
  const res = await book.mf.dispatchFetch(`${BASE}/claims`, {
    method: 'POST',
    headers: { ...bearer(OPS_KEY), 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, reason: 'exercice', faultClass: 'buyer', amountFcfa: 1, evidenceBundleId: 'exercice' }),
  });
  await res.arrayBuffer();
  return res.status;
}

async function orderIds(book: Book): Promise<string[]> {
  const read = await call(book, '/claims', { headers: bearer(OPS_KEY) });
  expect(read.status, 'GET /claims with the fund key').toBe(200);
  return (read.body as { claims: Array<{ claim: { orderId: string } }> }).claims.map((s) => s.claim.orderId).sort();
}

const REFUSED: Answer = { status: 401, body: { error: 'unauthorized' } };
const isoAgo = (ms: number): string => new Date(Date.now() - ms).toISOString();
const regarder = (nom = FONDS_BOOK_NAME, extra: Record<string, unknown> = {}) => ({ classe: 'FONDS', nom, action: 'regarder', ...extra });
const restaurer = (marque: unknown = ZERO) => ({ classe: 'FONDS', nom: FONDS_BOOK_NAME, action: 'restaurer', marque });
const redemarrer = () => ({ classe: 'FONDS', nom: FONDS_BOOK_NAME, action: 'redemarrer' });

describe('the door opens only with its own key, and the object is never reached otherwise', () => {
  it(
    'no key, a wrong key, an empty key or the fund key get the one 401, for every action, and no object exists afterwards',
    async () => {
      const book = worker({ ops: OPS_KEY, cle: CLE });
      for (const headers of [{}, bearer(OTHER), { Authorization: 'Bearer ' }, { Authorization: 'Bearer' }, bearer(OPS_KEY)]) {
        for (const body of [regarder(), restaurer(), redemarrer()]) {
          expect(await door(book, headers, body), `${JSON.stringify(headers)} ${body.action}`).toStrictEqual(REFUSED);
        }
      }
      expect(objectFiles(book.dir), 'no object was reached').toEqual([]);
    },
    LIMIT,
  );

  it(
    'with RESTAURATION_CLE unset or empty, nothing opens the door — not even an empty key or the fund key',
    async () => {
      for (const keys of [{ ops: OPS_KEY }, { ops: OPS_KEY, cle: '' }, { ops: OPS_KEY, cle: '', next: '' }]) {
        const book = worker(keys);
        for (const headers of [{}, { Authorization: 'Bearer ' }, bearer(OTHER), bearer(CLE), bearer(OPS_KEY)]) {
          for (const body of [regarder(), restaurer(), redemarrer()]) {
            expect(await door(book, headers, body), `${JSON.stringify(keys)} ${JSON.stringify(headers)} ${body.action}`).toStrictEqual(REFUSED);
          }
        }
        expect(objectFiles(book.dir), `${JSON.stringify(keys)}: no object was reached`).toEqual([]);
      }
    },
    LIMIT,
  );

  it(
    'its key opens the door and reaches the named object (the positive control of the store check) — and opens nothing of the book',
    async () => {
      const book = worker({ ops: OPS_KEY, cle: CLE });
      expect(await call(book, '/claims', { headers: bearer(CLE) }), 'GET /claims with the restore key').toStrictEqual(REFUSED);
      expect(
        await call(book, '/claims', {
          method: 'POST',
          headers: { ...bearer(CLE), 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: 'exercice-x', reason: 'exercice', faultClass: 'buyer', amountFcfa: 1, evidenceBundleId: 'exercice' }),
        }),
        'POST /claims with the restore key',
      ).toStrictEqual(REFUSED);
      expect(objectFiles(book.dir), 'the restore key reached no object through the book').toEqual([]);

      expect(await door(book, bearer(CLE), regarder())).toStrictEqual({ status: 200, body: { ok: true, maintenant: ZERO, empreinte: empreinte('FONDS', FONDS_BOOK_NAME) } });
      expect(objectFiles(book.dir), 'the door reached the book it named, and only it').toEqual([await fileOf(book, 'FONDS', FONDS_BOOK_NAME)]);
    },
    LIMIT,
  );

  it(
    'the key has no twin: a value left in RESTAURATION_CLE_NEXT opens nothing, beside the key or alone',
    async () => {
      const both = worker({ ops: OPS_KEY, cle: CLE, next: CLE_NEXT });
      expect(await door(both, bearer(CLE), regarder())).toStrictEqual({ status: 200, body: { ok: true, maintenant: ZERO, empreinte: empreinte('FONDS', FONDS_BOOK_NAME) } });
      for (const body of [regarder(), restaurer(), redemarrer()]) {
        expect(await door(both, bearer(CLE_NEXT), body), `beside the key: ${body.action}`).toStrictEqual(REFUSED);
      }

      const alone = worker({ ops: OPS_KEY, next: CLE_NEXT });
      for (const body of [regarder(), restaurer(), redemarrer()]) {
        expect(await door(alone, bearer(CLE_NEXT), body), `alone: ${body.action}`).toStrictEqual(REFUSED);
      }
      expect(objectFiles(alone.dir), 'a twin alone reached no object').toEqual([]);
    },
    LIMIT,
  );

  it(
    'only POST is the door: another method, with the key, is refused and reaches no object',
    async () => {
      const book = worker({ ops: OPS_KEY, cle: CLE });
      for (const method of ['GET', 'PUT', 'DELETE', 'PATCH']) {
        const res = await book.mf.dispatchFetch(`${BASE}/ops/restauration`, { method, headers: bearer(CLE) });
        expect(res.status, method).toBe(405);
        await res.arrayBuffer();
      }
      expect(objectFiles(book.dir)).toEqual([]);
    },
    LIMIT,
  );
});

describe('each wrong field is a 400 that names it, before any object is touched', () => {
  const now = Date.now();
  const bad = (champ: string) => ({ ok: false, raison: 'champ_invalide', champ });
  const unknown = (champ: string) => ({ ok: false, raison: 'champ_inconnu', champ });
  const NOT_AN_OBJECT = { ok: false, raison: 'corps_invalide' };
  const shapeless: Array<[string, { body?: unknown; raw?: string }]> = [
    ['a body that is not JSON', { raw: 'pas du json' }],
    ['an empty body', { raw: '' }],
    ['a list', { body: [] }],
    ['null', { body: null }],
    ['a string', { body: 'regarder' }],
  ];
  const cases: Array<[string, { body?: unknown; raw?: string }, string]> = [
    ['no classe', { body: { nom: FONDS_BOOK_NAME, action: 'regarder' } }, 'classe'],
    ['a classe off the list', { body: { ...regarder(), classe: 'AUTRE' } }, 'classe'],
    ['a classe in the wrong case', { body: { ...regarder(), classe: 'fonds' } }, 'classe'],
    ['a key name that is not a class', { body: { ...regarder(), classe: 'PROTECTION_OPS_SECRET' } }, 'classe'],
    ['an inherited name', { body: { ...regarder(), classe: 'constructor' } }, 'classe'],
    ['a classe that is not text', { body: { ...regarder(), classe: 7 } }, 'classe'],
    ['no nom', { body: { classe: 'FONDS', action: 'regarder' } }, 'nom'],
    ['an empty nom', { body: regarder('') }, 'nom'],
    ['a nom of 201 characters', { body: regarder('n'.repeat(201)) }, 'nom'],
    ['a nom that is not text', { body: { ...regarder(), nom: 42 } }, 'nom'],
    ['no action', { body: { classe: 'FONDS', nom: FONDS_BOOK_NAME } }, 'action'],
    ['an action off the list', { body: { ...regarder(), action: 'effacer' } }, 'action'],
    ['an instant with restaurer', { body: { ...restaurer(), instant: isoAgo(60_000) } }, 'instant'],
    ['an instant with redemarrer', { body: { ...redemarrer(), instant: isoAgo(60_000) } }, 'instant'],
    ['an instant that is not a date', { body: regarder(FONDS_BOOK_NAME, { instant: 'hier' }) }, 'instant'],
    ['an instant with no time', { body: regarder(FONDS_BOOK_NAME, { instant: '2026-11-28' }) }, 'instant'],
    ['an instant that is not UTC', { body: regarder(FONDS_BOOK_NAME, { instant: '2026-11-28T10:00:00+01:00' }) }, 'instant'],
    ['an instant that does not exist', { body: regarder(FONDS_BOOK_NAME, { instant: '2026-02-30T00:00:00Z' }) }, 'instant'],
    ['an instant that is a number', { body: regarder(FONDS_BOOK_NAME, { instant: now }) }, 'instant'],
    ['an instant two minutes ahead', { body: regarder(FONDS_BOOK_NAME, { instant: new Date(now + 120_000).toISOString() }) }, 'instant'],
    ['an instant 31 days old', { body: regarder(FONDS_BOOK_NAME, { instant: new Date(now - 31 * DAY_MS).toISOString() }) }, 'instant'],
    ['restaurer with no marque', { body: { classe: 'FONDS', nom: FONDS_BOOK_NAME, action: 'restaurer' } }, 'marque'],
    ['a marque of the wrong shape', { body: restaurer('0000007b-0000b26e-00001538') }, 'marque'],
    ['a marque in capitals', { body: restaurer('0000007B-0000B26E-00001538-0C3E87BB37B3DB5CC52EEDB93CD3B96B') }, 'marque'],
    ['a marque that is not text', { body: restaurer(123) }, 'marque'],
    ['a marque with regarder', { body: { ...regarder(), marque: ZERO } }, 'marque'],
    ['a marque with redemarrer', { body: { ...redemarrer(), marque: ZERO } }, 'marque'],
  ];
  const strangers: Array<[string, Record<string, unknown>, string]> = [
    ['a field nobody asked for', { ...regarder(), objet: 'x' }, 'objet'],
    ['a field nobody asked for, beside a full restaurer', { ...restaurer(), cle: 'x' }, 'cle'],
  ];

  it(
    `${shapeless.length + cases.length + strangers.length} cases: 400 in the one shape, naming the field, and no object exists afterwards`,
    async () => {
      const book = worker({ ops: OPS_KEY, cle: CLE });
      for (const [label, input] of shapeless) {
        expect(await door(book, bearer(CLE), input.body, input.raw !== undefined ? { raw: input.raw } : {}), label).toStrictEqual({
          status: 400,
          body: NOT_AN_OBJECT,
        });
      }
      for (const [label, input, champ] of cases) {
        expect(await door(book, bearer(CLE), input.body), label).toStrictEqual({ status: 400, body: bad(champ) });
      }
      for (const [label, body, champ] of strangers) {
        expect(await door(book, bearer(CLE), body), label).toStrictEqual({ status: 400, body: unknown(champ) });
      }
      expect(objectFiles(book.dir), 'no wrong request reached an object').toEqual([]);
    },
    LIMIT,
  );
});

describe('regarder answers the current bookmark of every class in the list, through the real object', () => {
  it(
    'the list is exactly the SQLite classes wrangler.toml binds, so a new one cannot be forgotten',
    async () => {
      expect(SQLITE_BINDINGS, 'wrangler.toml binds at least the book').toContain('FONDS');
      const { CLASSES_RESTAURATION } = await import('../worker/restauration.js');
      expect([...CLASSES_RESTAURATION].sort()).toStrictEqual(SQLITE_BINDINGS);
    },
    LIMIT,
  );

  it(
    'for every class: 200 with the zero bookmark, and the object of that name is the one reached',
    async () => {
      const book = worker({ ops: OPS_KEY, cle: CLE });
      const reached: string[] = [];
      for (const classe of SQLITE_BINDINGS) {
        for (const nom of ['test-objet-regarde', 'n'.repeat(200)]) {
          expect(await door(book, bearer(CLE), { classe, nom, action: 'regarder' }), `${classe} ${nom.length}`).toStrictEqual({
            status: 200,
            body: { ok: true, maintenant: ZERO, empreinte: empreinte(classe, nom) },
          });
          reached.push(await fileOf(book, classe, nom));
        }
      }
      expect(objectFiles(book.dir)).toStrictEqual(reached.sort());
    },
    LIMIT,
  );
});

describe('with no point-in-time recovery here, the honest answer is 501, from the object itself', () => {
  it(
    'regarder with an instant (a minute ago, 29 days ago, 30 s ahead) → 501 restauration_indisponible, and the book was reached',
    async () => {
      const book = worker({ ops: OPS_KEY, cle: CLE });
      for (const instant of [isoAgo(60_000), isoAgo(29 * DAY_MS), new Date(Date.now() + 30_000).toISOString()]) {
        expect(await door(book, bearer(CLE), regarder(FONDS_BOOK_NAME, { instant })), instant).toStrictEqual({
          status: 501,
          body: { ok: false, raison: 'restauration_indisponible' },
        });
      }
      expect(objectFiles(book.dir)).toStrictEqual([await fileOf(book, 'FONDS', FONDS_BOOK_NAME)]);
    },
    LIMIT,
  );

  it(
    'restaurer → 501 restauration_indisponible, never a made-up bookmark, and the book was reached',
    async () => {
      const book = worker({ ops: OPS_KEY, cle: CLE });
      for (const marque of [ZERO, '0000007b-0000b26e-00001538-0c3e87bb37b3db5cc52eedb93cd3b96b']) {
        expect(await door(book, bearer(CLE), restaurer(marque)), marque).toStrictEqual({
          status: 501,
          body: { ok: false, raison: 'restauration_indisponible' },
        });
      }
      expect(objectFiles(book.dir)).toStrictEqual([await fileOf(book, 'FONDS', FONDS_BOOK_NAME)]);
    },
    LIMIT,
  );
});

describe('redemarrer restarts the book and keeps what it holds', () => {
  it(
    'redemarrer → 202, and the claim and its journal row written before are still in the book afterwards',
    async () => {
      const book = worker({ ops: OPS_KEY, cle: CLE });
      expect(await openClaim(book, 'exercice-a'), 'claim opened with the fund key').toBe(201);
      expect(await door(book, bearer(CLE), redemarrer())).toStrictEqual({ status: 202, body: { ok: true, redemarre: true, empreinte: empreinte('FONDS', FONDS_BOOK_NAME) } });

      expect(await orderIds(book), 'the book after the restart').toStrictEqual(['exercice-a']);
      const journal = await call(book, '/journal', { headers: bearer(OPS_KEY) });
      expect(
        (journal.body as { journal: Array<{ action: string; entity: string }> }).journal.map((r) => [r.action, r.entity]),
      ).toStrictEqual([['protection.claim_opened.v1', 'exercice-a']]);
      expect(await door(book, bearer(CLE), regarder()), 'the book answers again after its restart').toStrictEqual({
        status: 200,
        body: { ok: true, maintenant: ZERO, empreinte: empreinte('FONDS', FONDS_BOOK_NAME) },
      });
    },
    LIMIT,
  );
});

describe('from outside, nothing reaches the object side', () => {
  // The prefix at the start, behind each route the book serves, behind the
  // door itself, and doubled. The dot-segment rows are made plain by the
  // client's URL parser before dispatch, so they prove no raw dot segment:
  // they show that the Worker and the object read the same parsed URL, so the
  // Worker's `includes` covers whatever the object's `startsWith` would match.
  const PATHS = [
    '/__restauration/regarder',
    '/__restauration/restaurer',
    '/__restauration/redemarrer',
    '/__restauration/',
    '/__restauration/autre',
    '/claims/__restauration/regarder',
    '/claims/__restauration/advance',
    '/claims/ord-x/__restauration/redemarrer',
    '/fund/__restauration/restaurer',
    '/journal/__restauration/regarder',
    '/health/__restauration/regarder',
    '/ops/__restauration/regarder',
    '/ops/restauration/__restauration/redemarrer',
    '//__restauration/regarder',
    '/x/../__restauration/regarder',
    '/./__restauration/redemarrer',
    '/ops/./__restauration/restaurer',
  ];
  const BODIES: Record<string, string> = {
    regarder: '{}',
    restaurer: JSON.stringify({ marque: ZERO }),
    redemarrer: '{}',
  };

  it(
    'every path holding /__restauration/, with the fund key, the restore key or no key, by any method → 404, and no object exists afterwards',
    async () => {
      const book = worker({ ops: OPS_KEY, cle: CLE });
      for (const path of PATHS) {
        const action = path.split('/').pop() ?? '';
        for (const headers of [bearer(OPS_KEY), bearer(CLE), {}]) {
          for (const method of ['POST', 'GET', 'PUT', 'OPTIONS']) {
            const init: RequestInit = {
              method,
              headers: { 'Content-Type': 'application/json', ...headers },
              ...(method === 'POST' || method === 'PUT' ? { body: BODIES[action] ?? '{}' } : {}),
            };
            expect(await call(book, path, init), `${method} ${path} ${JSON.stringify(headers)}`).toStrictEqual({
              status: 404,
              body: { error: 'not_found' },
            });
          }
        }
      }
      expect(objectFiles(book.dir), 'the store holds no object: none was reached').toEqual([]);

      // The same prefix spelled otherwise is not the prefix on either side: it
      // reaches the book as an unknown route, never its restore side.
      for (const path of [
        '/%5F%5Frestauration/regarder',
        '/__RESTAURATION/regarder',
        '/claims/%2F__restauration%2Fregarder',
        '/__restauration',
      ]) {
        expect(
          await call(book, path, { method: 'POST', headers: { ...bearer(OPS_KEY), 'Content-Type': 'application/json' }, body: '{}' }),
          path,
        ).toStrictEqual({ status: 404, body: { error: 'not_found' } });
      }
    },
    LIMIT,
  );
});

describe('the door’s request line names the route, the class, the action, the fingerprint and the status — never the name or the key', () => {
  it(
    'regarder, redemarrer, a refused class and a missing key each write one line of that shape (the fingerprint once the body passed), and no name or key is in the output',
    async () => {
      const cap = new Capture();
      const book = worker({ ops: OPS_KEY, cle: CLE }, cap);
      const NOM = 'ZQX-NOM-OBJET-81';
      const CLASSE = 'ZQX-CLASSE-82';
      const send = async (cid: string, headers: Record<string, string>, body: unknown, status: number): Promise<void> => {
        const res = await book.mf.dispatchFetch(`${BASE}/ops/restauration`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-correlation-id': cid, ...headers },
          body: JSON.stringify(body),
        });
        expect(res.status, cid).toBe(status);
        await res.arrayBuffer();
      };
      await send('cid-regarder', bearer(CLE), { classe: 'FONDS', nom: NOM, action: 'regarder' }, 200);
      await send('cid-redemarrer', bearer(CLE), { classe: 'FONDS', nom: NOM, action: 'redemarrer' }, 202);
      await send('cid-classe', bearer(CLE), { classe: CLASSE, nom: NOM, action: 'regarder' }, 400);
      await send('cid-sans-cle', {}, { classe: 'FONDS', nom: NOM, action: 'regarder' }, 401);

      const frame = (cid: string, level: string, status: number, more: Line = {}): Line => ({
        ts: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/),
        level,
        correlation_id: cid,
        service: 'protection-service',
        msg: 'request',
        route: '/ops/restauration',
        method: 'POST',
        status,
        durationMs: expect.any(Number),
        ...more,
      });
      expect(await onlyLineFor(cap, 'cid-regarder')).toStrictEqual(frame('cid-regarder', 'info', 200, { classe: 'FONDS', action: 'regarder', empreinte: empreinte('FONDS', NOM) }));
      expect(await onlyLineFor(cap, 'cid-redemarrer')).toStrictEqual(frame('cid-redemarrer', 'info', 202, { classe: 'FONDS', action: 'redemarrer', empreinte: empreinte('FONDS', NOM) }));
      expect(await onlyLineFor(cap, 'cid-classe')).toStrictEqual(frame('cid-classe', 'info', 400));
      expect(await onlyLineFor(cap, 'cid-sans-cle')).toStrictEqual(frame('cid-sans-cle', 'warn', 401));
      expect([NOM, CLASSE, CLE, OPS_KEY].filter((s) => cap.text.includes(s))).toEqual([]);
    },
    LIMIT,
  );

  it(
    'a path holding /__restauration/ is refused before the key and logged as unmatched, never by its raw path',
    async () => {
      const cap = new Capture();
      const book = worker({ ops: OPS_KEY, cle: CLE }, cap);
      for (const [cid, headers] of [
        ['cid-prefixe-sans-cle', {}],
        ['cid-prefixe-cle-fonds', bearer(OPS_KEY)],
      ] as const) {
        const res = await book.mf.dispatchFetch(`${BASE}/claims/__restauration/regarder`, {
          method: 'POST',
          headers: { ...headers, 'x-correlation-id': cid },
          body: '{}',
        });
        expect(res.status, cid).toBe(404);
        await res.arrayBuffer();
        const line = await onlyLineFor(cap, cid);
        expect([line.route, line.status, line.level], cid).toStrictEqual(['unmatched', 404, 'info']);
      }
      expect(cap.text).not.toContain('__restauration');
    },
    LIMIT,
  );
});
