import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { Miniflare } from 'miniflare';
import { afterAll, describe, expect, it } from 'vitest';
import { FONDS_BOOK_NAME } from '../worker/fund-do.js';

/**
 * ═══ A REWIND NAMES ITS OBJECT BY FINGERPRINT, AND A RESTART IS CONFIRMED OR SAID AS NOT ═══
 *
 * The fingerprint is the SHA-256 of `<classe>:<nom>` in UTF-8, lowercase hex.
 * The same object always gives the same value, so a later look can be matched
 * to an earlier rewind, and the value never gives the name back. It is in the
 * door's one request line for every act whose body passed, and in every 2xx
 * answer; a refused request carries none.
 *
 * A restart is the book aborting itself for the rewind. The door says
 * « restarted » only when the stub call failed in exactly that way; any other
 * failure is 503 `redemarrage_non_confirme`.
 *
 * All on the real bundle under workerd. THE STAND-IN OBJECTS, and their
 * bounds: only the object behind the FONDS binding is replaced, never the
 * door, and only to show what the real book cannot do here — fail its stub
 * call in another way (pinned against the real book by the first block), or
 * grant a rewind (local storage has no point-in-time recovery). They read and
 * write no storage.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = 'dist/worker/worker.mjs';
const COMPATIBILITY_DATE = /^compatibility_date = "([^"]+)"$/m.exec(readFileSync(join(HERE, '..', 'wrangler.toml'), 'utf8'))?.[1];
if (COMPATIBILITY_DATE === undefined) throw new Error('wrangler.toml names no compatibility_date');
const LIMIT = 60_000;
const WAIT_MS = 3_000;

const CLE = 'test-cle-restauration-empreinte-0006';
const ZERO = '00000000-00000000-00000000-00000000000000000000000000000000';
const MARQUE = '0000007b-0000b26e-00001538-0c3e87bb37b3db5cc52eedb93cd3b96b';
const RETOUR = '00000001-00000002-00000004-0123456789abcdef0123456789abcdef';
const NON_CONFIRME = { ok: false, raison: 'redemarrage_non_confirme' };

/** The object's fingerprint, computed here as the door must compute it. */
const empreinte = (classe: string, nom: string): string => createHash('sha256').update(`${classe}:${nom}`, 'utf8').digest('hex');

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

/** The door's line, as the service writes it; `more` is what the act adds. */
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

const started: Miniflare[] = [];
afterAll(async () => {
  await Promise.all(started.map((mf) => mf.dispose().catch(() => undefined)));
}, LIMIT);

/** The stand-in objects, one way each. */
const DOUBLES = `
export class Throws { constructor(state) { this.state = state; } async fetch() { throw new Error('panne'); } }
export class SameWords { constructor(state) { this.state = state; } async fetch() { throw new Error('restauration'); } }
export class OtherReason { constructor(state) { this.state = state; } async fetch() { this.state.abort('autre'); return new Response('jamais'); } }
export class Grants {
  constructor(state) { this.state = state; }
  async fetch(request) {
    const act = new URL(request.url).pathname.split('/').pop();
    if (act === 'restaurer') return Response.json({ ok: true, retour: '${RETOUR}' });
    if (act === 'regarder') return Response.json({ ok: true, maintenant: '${MARQUE}' });
    return Response.json({ error: 'not_found' }, { status: 404 });
  }
}
export default { fetch() { return new Response('doubles'); } };
`;

/** The real door and the real book. */
function real(cap?: Capture): Miniflare {
  const mf = new Miniflare({
    modules: true,
    scriptPath: SCRIPT,
    compatibilityDate: COMPATIBILITY_DATE,
    durableObjects: { FONDS: { className: 'FondsDO', useSQLite: true } },
    durableObjectsPersist: mkdtempSync(join(tmpdir(), 'fonds-empreinte-')),
    bindings: { RESTAURATION_CLE: CLE },
    ...(cap !== undefined ? { handleRuntimeStdio: cap.attach } : {}),
  });
  started.push(mf);
  return mf;
}

/** The real door, with FONDS bound to one stand-in object. */
function withDouble(className: string, cap?: Capture): Miniflare {
  const mf = new Miniflare({
    workers: [
      {
        name: 'fonds',
        modules: true,
        scriptPath: SCRIPT,
        compatibilityDate: COMPATIBILITY_DATE,
        durableObjects: { FONDS: { className, scriptName: 'doubles' } },
        bindings: { RESTAURATION_CLE: CLE },
      },
      { name: 'doubles', modules: true, script: DOUBLES, compatibilityDate: COMPATIBILITY_DATE },
    ],
    durableObjectsPersist: mkdtempSync(join(tmpdir(), 'fonds-empreinte-double-')),
    ...(cap !== undefined ? { handleRuntimeStdio: cap.attach } : {}),
  });
  started.push(mf);
  return mf;
}

async function door(mf: Miniflare, body: unknown, opts: { cid?: string; key?: string | null } = {}): Promise<Answer> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opts.key !== null) headers.Authorization = `Bearer ${opts.key ?? CLE}`;
  if (opts.cid !== undefined) headers['x-correlation-id'] = opts.cid;
  const res = await mf.dispatchFetch('http://fonds.local/ops/restauration', { method: 'POST', headers, body: JSON.stringify(body) });
  const text = await res.text();
  let parsed: unknown = text;
  try {
    parsed = JSON.parse(text);
  } catch {
    // not JSON: kept as text
  }
  return { status: res.status, body: parsed };
}

describe('what the stub call’s failure looks like, measured on this runtime (the premise of « restarted »)', () => {
  it(
    'the real fund book’s restart fails the call with its own reason and the reset mark; each stand-in differs',
    async () => {
      const PROBE = `
        export default { async fetch(req, env) {
          const ns = env[new URL(req.url).searchParams.get('b')];
          try {
            const r = await ns.get(ns.idFromName('sonde')).fetch('https://r/__restauration/redemarrer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
            return Response.json({ answered: r.status });
          } catch (e) {
            return Response.json({ error: e instanceof Error, name: e.name, message: e.message, reset: e.durableObjectReset === true });
          }
        } };`;
      const mf = new Miniflare({
        workers: [
          {
            name: 'probe',
            modules: true,
            script: PROBE,
            compatibilityDate: COMPATIBILITY_DATE,
            durableObjects: {
              REAL: { className: 'FondsDO', scriptName: 'fonds', useSQLite: true },
              THROWS: { className: 'Throws', scriptName: 'doubles' },
              SAME_WORDS: { className: 'SameWords', scriptName: 'doubles' },
              OTHER_REASON: { className: 'OtherReason', scriptName: 'doubles' },
            },
          },
          { name: 'fonds', modules: true, scriptPath: SCRIPT, compatibilityDate: COMPATIBILITY_DATE },
          { name: 'doubles', modules: true, script: DOUBLES, compatibilityDate: COMPATIBILITY_DATE },
        ],
        durableObjectsPersist: mkdtempSync(join(tmpdir(), 'fonds-empreinte-sonde-')),
      });
      started.push(mf);
      const shape = async (b: string): Promise<unknown> => (await mf.dispatchFetch(`http://probe/?b=${b}`)).json();
      expect(await shape('REAL')).toStrictEqual({ error: true, name: 'Error', message: 'restauration', reset: true });
      expect(await shape('THROWS')).toStrictEqual({ error: true, name: 'Error', message: 'panne', reset: false });
      expect(await shape('SAME_WORDS')).toStrictEqual({ error: true, name: 'Error', message: 'restauration', reset: false });
      expect(await shape('OTHER_REASON')).toStrictEqual({ error: true, name: 'Error', message: 'autre', reset: true });
    },
    LIMIT,
  );
});

describe('a restart is confirmed only when the fund book aborted itself for the rewind', () => {
  it(
    'the real book: 202, restarted, with its fingerprint',
    async () => {
      expect(await door(real(), { classe: 'FONDS', nom: FONDS_BOOK_NAME, action: 'redemarrer' })).toStrictEqual({
        status: 202,
        body: { ok: true, redemarre: true, empreinte: empreinte('FONDS', FONDS_BOOK_NAME) },
      });
    },
    LIMIT,
  );

  it.each([
    { label: 'the object threw', className: 'Throws' },
    { label: 'the object threw an error whose words are the rewind’s reason, with no reset', className: 'SameWords' },
    { label: 'the object was reset for another reason', className: 'OtherReason' },
  ])(
    '$label: 503 « not confirmed », never « restarted », and the line still names the act by fingerprint',
    async ({ className }) => {
      const cap = new Capture();
      const mf = withDouble(className, cap);
      const cid = `cid-non-confirme-${className}`;
      expect(await door(mf, { classe: 'FONDS', nom: FONDS_BOOK_NAME, action: 'redemarrer' }, { cid })).toStrictEqual({
        status: 503,
        body: NON_CONFIRME,
      });
      expect(await onlyLineFor(cap, cid)).toStrictEqual(
        frame(cid, 'error', 503, { classe: 'FONDS', action: 'redemarrer', empreinte: empreinte('FONDS', FONDS_BOOK_NAME) }),
      );
    },
    LIMIT,
  );

  it(
    'a look whose object throws is unchanged: the runtime’s own 500, and no fingerprint in it',
    async () => {
      const res = await door(withDouble('Throws'), { classe: 'FONDS', nom: FONDS_BOOK_NAME, action: 'regarder' });
      expect(res.status).toBe(500);
      expect(JSON.stringify(res.body)).not.toContain('empreinte');
    },
    LIMIT,
  );
});

describe('every act whose body passed names its object by fingerprint — in its 2xx answer and in its one line, never by name', () => {
  // Names nobody else writes, so any line carrying one can only be the door's.
  const NOM = 'test-objet-empreinte-31';
  const E = empreinte('FONDS', NOM);

  it(
    'regarder: 200 with the fingerprint; the line carries the same; the name is in neither',
    async () => {
      const cap = new Capture();
      const mf = real(cap);
      expect(await door(mf, { classe: 'FONDS', nom: NOM, action: 'regarder' }, { cid: 'cid-e-regarder' })).toStrictEqual({
        status: 200,
        body: { ok: true, maintenant: ZERO, empreinte: E },
      });
      expect(await onlyLineFor(cap, 'cid-e-regarder')).toStrictEqual(frame('cid-e-regarder', 'info', 200, { classe: 'FONDS', action: 'regarder', empreinte: E }));
      expect(cap.text).not.toContain(NOM);
    },
    LIMIT,
  );

  it(
    'regarder with a moment and restaurer, both 501 here: no fingerprint in the answer (not a 2xx), the line carries it',
    async () => {
      const cap = new Capture();
      const mf = real(cap);
      const instant = new Date(Date.now() - 60_000).toISOString();
      for (const [cid, body] of [
        ['cid-e-instant', { classe: 'FONDS', nom: NOM, action: 'regarder', instant }],
        ['cid-e-restaurer', { classe: 'FONDS', nom: NOM, action: 'restaurer', marque: MARQUE }],
      ] as const) {
        expect(await door(mf, body, { cid }), cid).toStrictEqual({ status: 501, body: { ok: false, raison: 'restauration_indisponible' } });
        expect(await onlyLineFor(cap, cid)).toStrictEqual(frame(cid, 'error', 501, { classe: 'FONDS', action: body.action, empreinte: E }));
      }
      expect(cap.text).not.toContain(NOM);
    },
    LIMIT,
  );

  it(
    'restaurer granted by the object: 200 with the undo bookmark and the fingerprint, and the line carries it',
    async () => {
      const cap = new Capture();
      const mf = withDouble('Grants', cap);
      expect(await door(mf, { classe: 'FONDS', nom: NOM, action: 'restaurer', marque: MARQUE }, { cid: 'cid-e-accorde' })).toStrictEqual({
        status: 200,
        body: { ok: true, retour: RETOUR, empreinte: E },
      });
      expect(await onlyLineFor(cap, 'cid-e-accorde')).toStrictEqual(frame('cid-e-accorde', 'info', 200, { classe: 'FONDS', action: 'restaurer', empreinte: E }));
      expect(cap.text).not.toContain(NOM);
    },
    LIMIT,
  );

  it(
    'redemarrer: 202 with the fingerprint, and the line carries it',
    async () => {
      const cap = new Capture();
      const mf = real(cap);
      expect(await door(mf, { classe: 'FONDS', nom: NOM, action: 'redemarrer' }, { cid: 'cid-e-redemarrer' })).toStrictEqual({
        status: 202,
        body: { ok: true, redemarre: true, empreinte: E },
      });
      expect(await onlyLineFor(cap, 'cid-e-redemarrer')).toStrictEqual(frame('cid-e-redemarrer', 'info', 202, { classe: 'FONDS', action: 'redemarrer', empreinte: E }));
      expect(cap.text).not.toContain(NOM);
    },
    LIMIT,
  );

  it(
    'a refused request carries no fingerprint, in the answer or the line: a field refused after the class and act passed, a class off the list, no key',
    async () => {
      const cap = new Capture();
      const mf = real(cap);
      const refused: Array<[string, unknown, string | null, Answer, Line]> = [
        [
          'cid-e-marque',
          { classe: 'FONDS', nom: NOM, action: 'restaurer', marque: 'pas-une-marque' },
          CLE,
          { status: 400, body: { ok: false, raison: 'champ_invalide', champ: 'marque' } },
          frame('cid-e-marque', 'info', 400, { classe: 'FONDS', action: 'restaurer' }),
        ],
        [
          'cid-e-classe',
          { classe: 'AUTRE', nom: NOM, action: 'regarder' },
          CLE,
          { status: 400, body: { ok: false, raison: 'champ_invalide', champ: 'classe' } },
          frame('cid-e-classe', 'info', 400),
        ],
        ['cid-e-sans-cle', { classe: 'FONDS', nom: NOM, action: 'regarder' }, null, { status: 401, body: { error: 'unauthorized' } }, frame('cid-e-sans-cle', 'warn', 401)],
      ];
      for (const [cid, body, key, answer, line] of refused) {
        expect(await door(mf, body, { cid, key }), cid).toStrictEqual(answer);
        expect(await onlyLineFor(cap, cid)).toStrictEqual(line);
      }
      expect(cap.text).not.toContain(E);
      expect(cap.text).not.toContain(NOM);
    },
    LIMIT,
  );

  it(
    'a name holding letters outside ASCII: the fingerprint is taken over its UTF-8 bytes, the same in the answer and the line',
    async () => {
      const nom = 'test-objet-é-ü-ß';
      const want = empreinte('FONDS', nom);
      // Not the same bytes as Latin-1: a door hashing anything but UTF-8 gives another value.
      expect(want).not.toBe(createHash('sha256').update(`FONDS:${nom}`, 'latin1').digest('hex'));
      const cap = new Capture();
      const mf = real(cap);
      expect(await door(mf, { classe: 'FONDS', nom, action: 'regarder' }, { cid: 'cid-e-utf8' })).toStrictEqual({
        status: 200,
        body: { ok: true, maintenant: ZERO, empreinte: want },
      });
      expect(await onlyLineFor(cap, 'cid-e-utf8')).toStrictEqual(frame('cid-e-utf8', 'info', 200, { classe: 'FONDS', action: 'regarder', empreinte: want }));
      expect(cap.text).not.toContain('test-objet-');
    },
    LIMIT,
  );
});
