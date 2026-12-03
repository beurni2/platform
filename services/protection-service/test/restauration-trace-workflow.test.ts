import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Miniflare } from 'miniflare';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FONDS_BOOK_NAME } from '../worker/fund-do.js';

/**
 * ═══ THE REWIND RUN NAMES ITS OBJECT BY FINGERPRINT, AND SAYS WHEN A REWIND STILL WAITS ═══
 *
 * The act step of restauration.yml, run for real under `bash -e`, the way the
 * runner runs it, from the folder the step names.
 *
 *  · Against the REAL protection Worker under miniflare: the fingerprint the
 *    run prints is the one the door computed, and the run's summary holds it
 *    with the act and the bookmarks — red runs included.
 *  · Against a stand-in curl, for what miniflare cannot show: a fingerprint
 *    field holding something else, and a book whose bookmark does not move
 *    after its restart.
 *
 * THE STAND-INS, and their bounds: `openssl` answers `rand -hex 32` with one
 * fixed test key (so the Worker booted here holds the key the run makes);
 * `pnpm` takes the key put, swallows the value and records the call, and
 * refuses every other call; `curl` (second block only) answers each act with
 * its next scripted answer and records the act, opening no socket. No
 * workflow is dispatched and nothing leaves this machine.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const SERVICE_DIR = join(HERE, '..');
const ROOT = join(SERVICE_DIR, '..', '..');
const WORKFLOW = join(ROOT, '.github', 'workflows', 'restauration.yml');
const STEP = 'Write a key for this run, wait for the door, then act';
const COMPATIBILITY_DATE = /^compatibility_date = "([^"]+)"$/m.exec(readFileSync(join(SERVICE_DIR, 'wrangler.toml'), 'utf8'))?.[1];
if (COMPATIBILITY_DATE === undefined) throw new Error('wrangler.toml names no compatibility_date');
const LIMIT = 120_000;

const KEY = 'test-cle-restauration-trace-0007';
/** A bookmark as the door gives it. */
const BOOKMARK = /^[0-9a-f]{8}-[0-9a-f]{8}-[0-9a-f]{8}-[0-9a-f]{32}$/;
const MARQUE = '0000007b-0000b26e-00001538-0c3e87bb37b3db5cc52eedb93cd3b96b';
const AVANT = '00000001-00000002-00000003-0123456789abcdef0123456789abcdef';
const APRES = '00000001-00000002-00000009-0123456789abcdef0123456789abcdef';
const RETOUR = '00000001-00000002-00000004-0123456789abcdef0123456789abcdef';
/** The fund book's fingerprint, computed here: SHA-256 of `FONDS:fonds-de-protection` in UTF-8. */
const E = createHash('sha256').update(`FONDS:${FONDS_BOOK_NAME}`, 'utf8').digest('hex');
const LINE = `empreinte (this object's fingerprint): ${E}`;

/** The step's `run: |` block, as the runner hands it to bash. */
function stepScript(): string {
  const lines = readFileSync(WORKFLOW, 'utf8').split('\n');
  const at = lines.findIndex((l) => l === `      - name: ${STEP}`);
  expect(at, `restauration.yml: the step « ${STEP} »`).toBeGreaterThan(0);
  const run = lines.findIndex((l, i) => i > at && l === '        run: |');
  expect(run).toBeGreaterThan(at);
  const out: string[] = [];
  for (const l of lines.slice(run + 1)) {
    if (l.trim() !== '' && !l.startsWith('          ')) break;
    out.push(l.slice(10));
  }
  while (out.length > 0 && out[out.length - 1] === '') out.pop();
  return `${out.join('\n')}\n`;
}

interface Run {
  code: number | null;
  out: string;
  summary: string;
  calls: string[];
  acts: string[];
  leftInTmp: string[];
}

/** A scripted answer of the door. */
interface Answer {
  code: number;
  body: unknown;
}
type Scenario = Partial<Record<'regarder' | 'restaurer' | 'redemarrer', Answer[]>>;

function standIns(tmp: string, scenario?: Scenario): string {
  const bin = join(tmp, 'bin');
  mkdirSync(bin);
  writeFileSync(
    join(bin, 'openssl'),
    ['#!/usr/bin/env bash', `if [ "$*" = "rand -hex 32" ]; then printf '%s\\n' '${KEY}'; exit 0; fi`, 'exit 1', ''].join('\n'),
  );
  writeFileSync(
    join(bin, 'pnpm'),
    [
      '#!/usr/bin/env bash',
      'echo "$*" >> "$CALLS"',
      'if [ "$*" = "exec wrangler secret put RESTAURATION_CLE" ]; then cat > /dev/null; exit 0; fi',
      'exit 1',
      '',
    ].join('\n'),
  );
  if (scenario !== undefined) {
    writeFileSync(join(tmp, 'scenario.json'), JSON.stringify(scenario));
    writeFileSync(
      join(bin, 'curl'),
      [
        '#!/usr/bin/env node',
        "const fs = require('fs');",
        'const a = process.argv.slice(2);',
        "const out = a[a.indexOf('-o') + 1];",
        "const body = JSON.parse(fs.readFileSync(a[a.indexOf('--data-binary') + 1].slice(1), 'utf8'));",
        "const scenario = JSON.parse(fs.readFileSync(process.env.SCENARIO, 'utf8'));",
        "const n = process.env.SCENARIO + '.n';",
        "const seen = fs.existsSync(n) ? JSON.parse(fs.readFileSync(n, 'utf8')) : {};",
        'const k = seen[body.action] ?? 0;',
        'seen[body.action] = k + 1;',
        'fs.writeFileSync(n, JSON.stringify(seen));',
        "fs.appendFileSync(process.env.ACTS, body.action + '\\n');",
        'const list = scenario[body.action];',
        'const r = list[Math.min(k, list.length - 1)];',
        'fs.writeFileSync(out, JSON.stringify(r.body));',
        'process.stdout.write(String(r.code));',
        '',
      ].join('\n'),
    );
  }
  for (const f of readdirSync(bin)) chmodSync(join(bin, f), 0o755);
  return bin;
}

/** The act step, run for real; `base` is the door's address, `scenario` swaps curl for the stand-in. */
function act(action: string, base: string, inputs: { instant?: string; marque?: string } = {}, scenario?: Scenario): Run {
  const tmp = mkdtempSync(join(tmpdir(), 'restauration-trace-'));
  const bin = standIns(tmp, scenario);
  // The step's own temporary files land here, so what it leaves behind can be counted.
  const stepTmp = join(tmp, 'step-tmp');
  mkdirSync(stepTmp);
  const event = join(tmp, 'event.json');
  writeFileSync(event, JSON.stringify({ inputs: { classe: 'FONDS', nom: FONDS_BOOK_NAME, action, instant: inputs.instant ?? '', marque: inputs.marque ?? '' } }));
  const script = join(tmp, 'step.sh');
  writeFileSync(script, stepScript());
  const summary = join(tmp, 'summary.md');
  const calls = join(tmp, 'calls');
  const acts = join(tmp, 'acts');
  writeFileSync(calls, '');
  writeFileSync(acts, '');
  const r = spawnSync('bash', ['-e', script], {
    cwd: SERVICE_DIR,
    encoding: 'utf8',
    env: {
      PATH: `${bin}:${process.env.PATH ?? ''}`,
      TMPDIR: stepTmp,
      GITHUB_EVENT_PATH: event,
      GITHUB_STEP_SUMMARY: summary,
      CLOUDFLARE_API_TOKEN: 'test-jeton-factice',
      ACTION: action,
      INSTANT: inputs.instant ?? '',
      MARQUE: inputs.marque ?? '',
      BASE_0: base,
      CALLS: calls,
      ACTS: acts,
      SCENARIO: join(tmp, 'scenario.json'),
    },
  });
  const lines = (f: string): string[] => readFileSync(f, 'utf8').split('\n').filter((l) => l !== '');
  return {
    code: r.status,
    out: `${r.stdout}${r.stderr}`,
    summary: existsSync(summary) ? readFileSync(summary, 'utf8') : '',
    calls: lines(calls),
    acts: lines(acts),
    leftInTmp: readdirSync(stepTmp),
  };
}

const fingerprintLines = (out: string): string[] => out.split('\n').filter((l) => l.startsWith('empreinte ('));
/** The one bookmark the run printed after `label: `; the real book chooses its value, so it is read, never guessed. */
function printedBookmark(out: string, label: string): string {
  const found = out.split('\n').filter((l) => l.startsWith(`${label}: `));
  expect(found, `one « ${label} » line`).toHaveLength(1);
  const v = found[0]!.slice(label.length + 2);
  expect(v).toMatch(BOOKMARK);
  return v;
}

describe('the act step against the real protection Worker (miniflare): the run prints the fingerprint the door computed, and its summary keeps it', () => {
  let base = '';
  const started: Miniflare[] = [];
  beforeAll(async () => {
    const mf = new Miniflare({
      modules: true,
      scriptPath: 'dist/worker/worker.mjs',
      compatibilityDate: COMPATIBILITY_DATE,
      durableObjects: { FONDS: { className: 'FondsDO', useSQLite: true } },
      durableObjectsPersist: mkdtempSync(join(tmpdir(), 'fonds-trace-')),
      bindings: { RESTAURATION_CLE: KEY },
    });
    started.push(mf);
    base = (await mf.ready).href;
  }, LIMIT);
  afterAll(async () => {
    await Promise.all(started.map((mf) => mf.dispose().catch(() => undefined)));
  }, LIMIT);

  it(
    'regarder: one fingerprint line; the summary holds the act, the fingerprint and the bookmark; the name is in neither',
    () => {
      const r = act('regarder', base);
      expect(r.code, r.out).toBe(0);
      expect(r.calls, 'the key put is the only deploy tool call').toStrictEqual(['exec wrangler secret put RESTAURATION_CLE']);
      expect(fingerprintLines(r.out)).toStrictEqual([LINE]);
      const maintenant = printedBookmark(r.out, 'maintenant');
      const summary = r.summary.split('\n');
      expect(summary).toContain('### restauration: regarder on protection-service');
      expect(summary).toContain(`- ${LINE}`);
      expect(summary).toContain(`- maintenant: ${maintenant}`);
      expect(r.out).not.toContain(FONDS_BOOK_NAME);
      expect(r.summary).not.toContain(FONDS_BOOK_NAME);
    },
    LIMIT,
  );

  it(
    'restaurer that goes red (no rewind here): the summary still holds the fingerprint and the bookmark of just before, and the step’s temporary files are gone',
    () => {
      const r = act('restaurer', base, { marque: MARQUE });
      expect(r.code, r.out).toBe(1);
      expect(r.out).toContain('restaurer answered HTTP 501 (restauration_indisponible -). Nothing was scheduled.');
      expect(fingerprintLines(r.out)).toStrictEqual([LINE]);
      const summary = r.summary.split('\n');
      expect(summary).toContain('### restauration: restaurer on protection-service');
      expect(summary).toContain(`- ${LINE}`);
      expect(summary).toContain(`- maintenant (before the rewind): ${printedBookmark(r.out, 'maintenant (before the rewind)')}`);
      expect(r.summary).not.toContain(FONDS_BOOK_NAME);
      expect(r.leftInTmp, 'the header, body and answer files are removed on a red run').toStrictEqual([]);
    },
    LIMIT,
  );

  it(
    'redemarrer: the fingerprint printed once and kept in the summary',
    () => {
      const r = act('redemarrer', base);
      expect(r.code, r.out).toBe(0);
      expect(r.out).toContain('the book restarted');
      expect(fingerprintLines(r.out)).toStrictEqual([LINE]);
      expect(r.summary.split('\n')).toEqual(expect.arrayContaining(['### restauration: redemarrer on protection-service', `- ${LINE}`]));
      expect(r.leftInTmp).toStrictEqual([]);
    },
    LIMIT,
  );
});

describe('the act step against a stand-in curl that answers as told (what miniflare cannot show)', () => {
  const DOOR = 'http://doublure.invalid';
  /** A look's answer; `null` leaves the fingerprint field out, as a release from before it answers. */
  const look = (maintenant: string, empreinte: unknown = E): Answer => ({
    code: 200,
    body: { ok: true, maintenant, ...(empreinte === null ? {} : { empreinte }) },
  });

  it.each([
    { label: 'the name itself', value: FONDS_BOOK_NAME },
    { label: 'upper-case hex', value: E.toUpperCase() },
    { label: '63 hex', value: E.slice(1) },
    { label: '65 hex', value: `${E}0` },
    { label: '64 hex and a line feed', value: `${E}\n` },
    { label: 'a number', value: 12345 },
  ])(
    'a fingerprint field holding $label is never printed: the run warns it has no fingerprint, and the look goes on',
    ({ value }) => {
      const r = act('regarder', DOOR, {}, { regarder: [look(AVANT, value)] });
      expect(r.code, r.out).toBe(0);
      expect(r.out).not.toContain('empreinte (');
      expect(r.out).toContain('::warning title=No fingerprint::');
      expect(r.out).toContain(`maintenant: ${AVANT}`);
      for (const text of [r.out, r.summary]) {
        expect(text).not.toContain(FONDS_BOOK_NAME);
        expect(text.toLowerCase()).not.toContain(E.slice(1));
      }
    },
    LIMIT,
  );

  it(
    'a 64-hex value is let through for the fingerprint field alone: in a bookmark field it is never printed',
    () => {
      const r = act('regarder', DOOR, {}, { regarder: [look(E)] });
      expect(r.code, r.out).toBe(0);
      expect(r.out.split('\n').filter((l) => l.includes(E))).toStrictEqual([LINE]);
      expect(r.out).toContain('maintenant: \n');
    },
    LIMIT,
  );

  it.each(['regarder', 'redemarrer'])(
    'a look with no fingerprint (a live release from before it): %s warns and goes on',
    (action) => {
      const r = act(action, DOOR, {}, { regarder: [look(AVANT, null)], redemarrer: [{ code: 202, body: { ok: true, redemarre: true } }] });
      expect(r.code, r.out).toBe(0);
      expect(r.out).toContain('::warning title=No fingerprint::');
      expect(r.out).not.toContain('empreinte (');
      expect(r.summary.split('\n')).toContain(`### restauration: ${action} on protection-service`);
    },
    LIMIT,
  );

  const rewind = (after: string): Scenario => ({
    regarder: [look(AVANT), look(after)],
    restaurer: [{ code: 200, body: { ok: true, retour: RETOUR, empreinte: E } }],
    redemarrer: [{ code: 202, body: { ok: true, redemarre: true, empreinte: E } }],
  });

  it(
    'a rewind whose book still reads the bookmark of just before after its restart: red, still waiting, both ways out, no « after » line, the summary kept and the temporary files gone',
    () => {
      const r = act('restaurer', DOOR, { marque: MARQUE }, rewind(AVANT));
      expect(r.code, r.out).toBe(1);
      expect(r.acts).toStrictEqual(['regarder', 'restaurer', 'redemarrer', 'regarder']);
      expect(r.out.split('\n')).toContain(
        `::error title=Rewind still waiting::the rewind is still waiting: the book has not restarted (its bookmark is still ${AVANT}). To cancel it, run this again with action restaurer and marque ${RETOUR}. To make it happen now, run this again with action redemarrer.`,
      );
      expect(r.out).not.toContain('maintenant (after the rewind)');
      expect(fingerprintLines(r.out)).toStrictEqual([LINE]);
      expect(r.summary.split('\n')).toEqual(
        expect.arrayContaining([
          '### restauration: restaurer on protection-service',
          `- ${LINE}`,
          `- maintenant (before the rewind): ${AVANT}`,
          `- retour: ${RETOUR}`,
        ]),
      );
      expect(r.leftInTmp).toStrictEqual([]);
    },
    LIMIT,
  );

  it(
    'a rewind whose book moved after its restart: green, and the « after » bookmark printed and kept in the summary',
    () => {
      const r = act('restaurer', DOOR, { marque: MARQUE }, rewind(APRES));
      expect(r.code, r.out).toBe(0);
      expect(r.out).not.toContain('still waiting');
      expect(r.out).toContain(`maintenant (after the rewind): ${APRES}`);
      expect(r.summary.split('\n')).toContain(`- maintenant (after the rewind): ${APRES}`);
    },
    LIMIT,
  );

  it(
    'regarder with an instant: the bookmark at that instant, the one restaurer is given as marque, is printed and kept in the summary',
    () => {
      const INSTANT = '2026-11-28T09:30:00Z';
      const r = act('regarder', DOOR, { instant: INSTANT }, { regarder: [look(AVANT), { code: 200, body: { ok: true, maintenant: AVANT, aInstant: MARQUE, empreinte: E } }] });
      expect(r.code, r.out).toBe(0);
      expect(r.out).toContain(`aInstant (${INSTANT}): ${MARQUE}`);
      expect(r.summary.split('\n')).toContain(`- aInstant (${INSTANT}): ${MARQUE}`);
    },
    LIMIT,
  );

  it(
    'a restart the door does not confirm (503 redemarrage_non_confirme) on redemarrer: red with the door’s words',
    () => {
      const r = act('redemarrer', DOOR, {}, { regarder: [look(AVANT)], redemarrer: [{ code: 503, body: { ok: false, raison: 'redemarrage_non_confirme' } }] });
      expect(r.code, r.out).toBe(1);
      expect(r.out).toContain('::error::redemarrer answered HTTP 503 (redemarrage_non_confirme -)');
      expect(r.out).not.toContain('the book restarted');
    },
    LIMIT,
  );
});
