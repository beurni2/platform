import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * ═══ A REWIND KEY LEFT ON THE PROTECTION SERVICE TURNS ITS RELEASE RED ═══
 *
 * `RESTAURATION_CLE` lives for one restauration run and is taken off at its
 * end. A run cut off before its last step, or a rollback onto a version that
 * held it, would leave it on the Worker. Both workflows that hold the
 * Cloudflare token and move the protection Worker to another version (its
 * release, the rollback) list the key names of the versions that are LIVE after
 * their own work, and go red when the rewind key is there. The latest upload is
 * not the question: after a rollback the live version is an older one, and it
 * is the one that would open. Neither takes the key off: a rewind run may be
 * live.
 *
 * Read as text, and each new step run for real under `bash -e`, the way the
 * runner runs it, from the folder the step starts in. Nothing here dispatches a
 * workflow or calls Cloudflare.
 *
 * THE STAND-IN `pnpm`, and its bounds. Two lists that differ, so the step is
 * seen reading the right one:
 * - `exec wrangler versions secret list` answers the LIVE versions in wrangler
 *   4.130.0's own layout (cli.js, versionsSecretListHandler): per version of the
 *   current deployment, `-- Version <id> (<pct>%) secrets --`, then one
 *   `Secret Name: <NAME>` per secret, then an empty line. Names only.
 * - `exec wrangler secret list` answers the LATEST upload, in wrangler's JSON
 *   layout.
 * Scenarios: `live` (the key on the live version only), `split` (two live
 * versions at 80/20, the key on the 20), `latest` (the key on the latest upload
 * only), `next` (only its `_NEXT` name, both lists), `refused` (the live list
 * refused, exit 1, while the latest upload holds the key). It records every
 * call; every other call fails.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const STEP = 'A rewind key left on the service turns this run red (names only)';
const LIMIT = 60_000;
const uncommented = (l: string): string => l.replace(/(^|\s)#.*$/, '');

/** The one job's steps, each step the lines of one `- ` item. */
function stepsOf(file: string): string[][] {
  const lines = readFileSync(join(ROOT, '.github', 'workflows', file), 'utf8').split('\n');
  const start = lines.findIndex((l) => l.startsWith('jobs:'));
  expect(start, file).toBeGreaterThanOrEqual(0);
  const job = lines.slice(start + 1).map(uncommented);
  expect(job.filter((l) => /^ {2}[\w-]+:\s*$/.test(l)).length, `${file}: one job`).toBe(1);
  const at = job.findIndex((l) => /^ {4}steps:\s*$/.test(l));
  expect(at, file).toBeGreaterThan(0);
  const out: string[][] = [];
  for (const l of job.slice(at + 1)) {
    if (l.trim() !== '' && !l.startsWith(' ')) break;
    if (/^ {6}- /.test(l)) out.push([l]);
    else if (out.length > 0) out[out.length - 1]?.push(l);
  }
  return out;
}
const keyOf = (step: string[], name: string): string | null => {
  for (const l of step) {
    const m = l.match(new RegExp(`^ {6}(?:- | {2})${name}:\\s*(.*)$`));
    if (m) return (m[1] as string).trim();
  }
  return null;
};
function scriptOf(step: string[]): string {
  const i = step.findIndex((l) => /^ {8}run:\s*\|\s*$/.test(l));
  expect(i, 'a run: | block').toBeGreaterThan(0);
  return step
    .slice(i + 1)
    .map((l) => l.slice(10))
    .join('\n');
}

type Scenario = 'live' | 'split' | 'latest' | 'next' | 'refused';
const V1 = '3c8e1f20-6a4b-4d9e-8f17-2b5c9d0e7a31';
const V2 = 'b19d07e4-5c2a-4e83-a6f0-9e1d3c4b5a62';
const OTHERS = ['PROTECTION_OPS_SECRET', 'PROTECTION_OPS_SECRET_NEXT'];
const WITH_KEY = [OTHERS[0] as string, 'RESTAURATION_CLE', OTHERS[1] as string];
const WITH_NEXT = [OTHERS[0] as string, 'RESTAURATION_CLE_NEXT', OTHERS[1] as string];

function run(body: string, scenario: Scenario, cwd: string, env: Record<string, string> = {}): { code: number | null; out: string[]; calls: string[] } {
  const tmp = mkdtempSync(join(tmpdir(), 'cle-oubliee-'));
  const bin = join(tmp, 'bin');
  const calls = join(tmp, 'calls');
  mkdirSync(bin);
  writeFileSync(calls, '');
  const name = (n: string): string => `  {\\n    "name": "${n}",\\n    "type": "secret_text"\\n  }`;
  const latest = (names: string[]): string => `printf '[\\n${names.map(name).join(',\\n')}\\n]\\n'`;
  const version = (id: string, pct: number, names: string[]): string[] => [`-- Version ${id} (${pct}%) secrets --`, ...names.map((n) => `Secret Name: ${n}`), ''];
  // Each line an argument of `printf '%s\\n'`, so the « % » of a percentage is printed, never read as a format.
  const live = (...v: string[][]): string => `printf '%s\\n' ${v.flat().map((l) => `'${l}'`).join(' ')}`;
  const answers: Record<Scenario, { live: string; latest: string }> = {
    live: { live: live(version(V1, 100, WITH_KEY)), latest: latest(OTHERS) },
    split: { live: live(version(V2, 80, OTHERS), version(V1, 20, WITH_KEY)), latest: latest(OTHERS) },
    latest: { live: live(version(V2, 100, OTHERS)), latest: latest(WITH_KEY) },
    next: { live: live(version(V2, 100, WITH_NEXT)), latest: latest(WITH_NEXT) },
    refused: { live: "echo 'Authentication error [code: 10000]' >&2; exit 1", latest: latest(WITH_KEY) },
  };
  writeFileSync(
    join(bin, 'pnpm'),
    [
      '#!/usr/bin/env bash',
      `echo "pnpm $*" >> '${calls}'`,
      `if [ "$*" = "exec wrangler versions secret list" ]; then ${answers[scenario].live}; exit 0; fi`,
      `if [ "$*" = "exec wrangler secret list" ]; then ${answers[scenario].latest}; exit 0; fi`,
      'exit 1',
      '',
    ].join('\n'),
  );
  chmodSync(join(bin, 'pnpm'), 0o755);
  const file = join(tmp, 'step.sh');
  writeFileSync(file, body);
  const r = spawnSync('bash', ['-e', file], {
    cwd,
    encoding: 'utf8',
    env: { PATH: `${bin}:${process.env.PATH ?? ''}`, CLOUDFLARE_API_TOKEN: 'test-jeton-factice', ...env },
  });
  return {
    code: r.status,
    out: `${r.stdout}${r.stderr}`.split('\n').filter((l) => l !== ''),
    calls: readFileSync(calls, 'utf8').split('\n').filter((l) => l !== ''),
  };
}

const RED = (worker: string): string =>
  `::error title=Rewind key still on this service::RESTAURATION_CLE is on ${worker}: a rewind run was cut off, or a rollback brought back a version that held it. Remove it: Cloudflare dashboard, Workers, ${worker}, Settings, Variables and Secrets.`;

/** What every run of the step must show, whatever the lists said: one list asked for, the live one, and nothing taken off or put. */
function oneListOnly(calls: string[]): void {
  expect(calls).toStrictEqual(['pnpm exec wrangler versions secret list']);
}

const CASES: { file: string; worker: string; before: RegExp; cwd: string; env: Record<string, string> }[] = [
  {
    file: 'protection-deploy.yml',
    worker: 'protection-service',
    before: /^Assert the live protection Worker is the bundle this job built$/,
    cwd: join(ROOT, 'services', 'protection-service'),
    env: {},
  },
  {
    file: 'rollback.yml',
    worker: 'protection-service',
    before: /^List the versions, then roll back if asked, then read \/health$/,
    cwd: ROOT,
    env: { SERVICE: 'protection-service' },
  },
];

describe.each(CASES)('$file: the rewind key is looked for after the work, always, by name only', ({ file, worker, before, cwd, env }) => {
  const step = (): string[] => {
    const s = stepsOf(file).find((x) => keyOf(x, 'name') === STEP);
    expect(s, `${file}: the step « ${STEP} »`).toBeDefined();
    return s as string[];
  };

  it('is the last step of the job, right after the work it checks, run whatever happened before it, holding the token and reading names only', () => {
    const all = stepsOf(file);
    expect(keyOf(all.at(-1) as string[], 'name')).toBe(STEP);
    expect(keyOf(all.at(-2) as string[], 'name')).toMatch(before);
    expect(keyOf(step(), 'if')).toBe('always()');
    expect(step()).toContain('          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}');
    const s = scriptOf(step());
    expect(s).toContain('pnpm exec wrangler versions secret list');
    expect(s).not.toMatch(/secret (delete|put)/);
  });

  it.each([
    ['live', 'the key on the live version, not on the latest upload'],
    ['split', 'two live versions at 80/20, the key on the 20'],
  ] as const)('run for real: %s (%s) — red, with the exact way to remove it by hand', (scenario) => {
    const r = run(scriptOf(step()), scenario, cwd, env);
    expect(r.code, r.out.join('\n')).toBe(1);
    expect(r.out).toContain(RED(worker));
    oneListOnly(r.calls);
  });

  it.each([
    ['latest', 'the key on the latest upload only, which is not live'],
    ['next', 'only its _NEXT name, which opens nothing'],
  ] as const)('run for real: %s (%s) — green, and nothing alarming said', (scenario) => {
    const r = run(scriptOf(step()), scenario, cwd, env);
    expect(r.code, r.out.join('\n')).toBe(0);
    expect(r.out.filter((l) => l.startsWith('::error') || l.startsWith('::warning'))).toStrictEqual([]);
    expect(r.out).toContain(`RESTAURATION_CLE: not on ${worker}`);
    oneListOnly(r.calls);
  });

  it('run for real: Cloudflare refuses the live list while the latest upload holds the key — a warning that says to look by hand, never a red, never a guess', () => {
    // A step that fell back to the latest upload would go red here.
    const r = run(scriptOf(step()), 'refused', cwd, env);
    expect(r.code, r.out.join('\n')).toBe(0);
    const warnings = r.out.filter((l) => l.startsWith('::warning title=Rewind key not checked::'));
    expect(warnings.length, r.out.join('\n')).toBe(1);
    expect(warnings[0]).toContain(`Look by hand: Cloudflare dashboard, Workers, ${worker}, Settings, Variables and Secrets.`);
    expect(r.out.filter((l) => l.startsWith('::error'))).toStrictEqual([]);
    oneListOnly(r.calls);
  });
});

describe('the rollback’s step refuses a service it does not know before any call', () => {
  // The second name is a folder that exists, so only the service check — not a failed `cd` — can stop it.
  it.each(['media-service', 'protection-service/worker'])('an unknown service (%s): red, and no list asked for', (service) => {
    const s = stepsOf('rollback.yml').find((x) => keyOf(x, 'name') === STEP);
    expect(s, STEP).toBeDefined();
    const r = run(scriptOf(s as string[]), 'live', ROOT, { SERVICE: service });
    expect(r.code).toBe(1);
    expect(r.out).toContain('::error::unknown service');
    expect(r.calls).toStrictEqual([]);
  });
});

describe('the repository’s own release gates pass both workflows', () => {
  it.each(['protection-deploy.yml', 'rollback.yml'])(
    '%s: deploy-chain-locked and deploy-tool-pinned',
    (file) => {
      const path = join('.github', 'workflows', file);
      const chain = spawnSync(process.execPath, ['scripts/gates/deploy-chain-locked.mjs', path], { cwd: ROOT, encoding: 'utf8' });
      expect(chain.status, `deploy-chain-locked on ${file}: ${chain.stdout}${chain.stderr}`).toBe(0);
      const tool = spawnSync(process.execPath, ['scripts/gates/deploy-tool-pinned.mjs', path, '.'], { cwd: ROOT, encoding: 'utf8' });
      expect(tool.status, `deploy-tool-pinned on ${file}: ${tool.stdout}${tool.stderr}`).toBe(0);
    },
    LIMIT,
  );
});
