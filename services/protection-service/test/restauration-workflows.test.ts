import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * The two hand-started workflows that bring the fund book back to an earlier
 * moment, read as text — they run only on GitHub, against Cloudflare, so what
 * can be proven here is what they say and in which order.
 *
 * restauration.yml acts on the LIVE book, behind the founder's tap: a key made
 * for that run only, written, used, and always deleted; the object's name read
 * from the event file and masked before anything uses it.
 *
 * restauration-exercice.yml is the practice run (Execution Contract §7.4: « A
 * backup never restored in a drill does not count »): the same bundle deployed
 * as a COPY, armed with keys made in the run, driven through a rewind and its
 * undo, then always deleted. Every deploy tool command in it names the copy,
 * because a command with no name acts on the real service.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const WORKFLOWS = join(ROOT, '.github', 'workflows');
const WRANGLER_TOML = join(HERE, '..', 'wrangler.toml');
const COPY = 'protection-service-exercice';
const GUARD = 'bash scripts/deploy-only-main.sh';
const LIMIT = 60_000;

/** The drill's steps, each printed as one PASS line once it held. */
const DRILL = [
  'the copy answers: its fund key and its restore key both open',
  'claim A opened',
  'regarder: bookmark M1 kept',
  'claim B opened',
  'the book holds A and B',
  'restaurer M1: retour R kept',
  'redemarrer: the copy restarted',
  'the book holds only A',
  'restaurer R',
  'redemarrer: the copy restarted',
  'the book holds A and B again',
  'regarder 60 s ago: a bookmark',
];

const load = (name: string): string[] => readFileSync(join(WORKFLOWS, name), 'utf8').split('\n');
const indentOf = (l: string): number => l.search(/\S/);
const isComment = (l: string): boolean => /^\s*#/.test(l);

/** A top-level key's block (`on:`, `permissions:`), its first line included. */
function topBlock(lines: string[], key: string): string[] {
  const start = lines.findIndex((l) => l.startsWith(`${key}:`));
  if (start < 0) return [];
  const out = [lines[start] as string];
  for (const l of lines.slice(start + 1)) {
    if (l.trim() !== '' && indentOf(l) === 0 && !isComment(l)) break;
    out.push(l);
  }
  return out;
}

interface Job {
  name: string;
  lines: string[];
}

function jobsOf(lines: string[]): Job[] {
  const jobs: Job[] = [];
  for (const l of topBlock(lines, 'jobs').slice(1)) {
    const m = /^ {2}([\w-]+):\s*$/.exec(l);
    if (m) jobs.push({ name: m[1] as string, lines: [] });
    else jobs[jobs.length - 1]?.lines.push(l);
  }
  return jobs;
}

/** Each `- ` item under `steps:`, whole-line comments and blank lines left out. */
function stepsOf(job: Job): string[][] {
  const at = job.lines.findIndex((l) => /^\s+steps:\s*$/.test(l));
  const steps: string[][] = [];
  let item = -1;
  for (const l of job.lines.slice(at + 1)) {
    if (l.trim() === '' || isComment(l)) continue;
    const ind = indentOf(l);
    if (item < 0 && /^\s*- /.test(l)) item = ind;
    if (ind < item) break;
    if (ind === item && /^\s*- /.test(l)) steps.push([l]);
    else steps[steps.length - 1]?.push(l);
  }
  return steps;
}

/** A step's own key (`if`, `name`, `working-directory`). */
function stepKey(step: string[], key: string): string | null {
  const item = indentOf(step[0] as string);
  const first = new RegExp(`^\\s*-\\s+${key}:\\s*(.*)$`).exec(step[0] as string);
  if (first) return (first[1] as string).trim();
  for (const l of step.slice(1)) {
    if (indentOf(l) !== item + 2) continue;
    const m = new RegExp(`^\\s*${key}:\\s*(.*)$`).exec(l);
    if (m) return (m[1] as string).trim();
  }
  return null;
}

/** A step's `run:` script: the inline value, or the block under `run: |`. */
function runOf(step: string[]): string {
  const at = step.findIndex((l) => /^\s*(?:-\s+)?run:/.test(l));
  if (at < 0) return '';
  const value = (step[at] as string).replace(/^\s*(?:-\s+)?run:\s*/, '').trim();
  if (!/^[|>][-+]?$/.test(value)) return value;
  const base = indentOf(step[at] as string);
  const out: string[] = [];
  for (const l of step.slice(at + 1)) {
    if (indentOf(l) <= base) break;
    out.push(l.trim());
  }
  return out.join('\n');
}

const firstRunOf = (job: Job): string | null => stepsOf(job).map(runOf).find((r) => r !== '')?.split('\n')[0] ?? null;

/** Dispatch inputs: name → its own keys and options. */
function inputsOf(lines: string[]): Map<string, { keys: Record<string, string>; options: string[] }> {
  const on = topBlock(lines, 'on');
  const at = on.findIndex((l) => /^ {4}inputs:\s*$/.test(l));
  const inputs = new Map<string, { keys: Record<string, string>; options: string[] }>();
  if (at < 0) return inputs;
  let current: { keys: Record<string, string>; options: string[] } | undefined;
  for (const l of on.slice(at + 1)) {
    if (l.trim() === '' || isComment(l)) continue;
    if (indentOf(l) <= 4) break;
    const name = /^ {6}([\w-]+):\s*$/.exec(l);
    if (name) {
      current = { keys: {}, options: [] };
      inputs.set(name[1] as string, current);
      continue;
    }
    const key = /^ {8}([\w-]+):\s*(.*)$/.exec(l);
    if (key && current) current.keys[key[1] as string] = (key[2] as string).replace(/^"|"$/g, '').trim();
    const option = /^ {10}- (.+)$/.exec(l);
    if (option && current) current.options.push((option[1] as string).trim());
  }
  return inputs;
}

const usesLines = (lines: string[]): string[] => lines.filter((l) => /^\s*(?:-\s+)?uses:/.test(l)).map((l) => l.trim());
const secretsNamed = (lines: string[]): string[] =>
  [...new Set(lines.join('\n').match(/\$\{\{\s*secrets\.(\w+)/g)?.map((m) => m.replace(/^\$\{\{\s*secrets\./, '')) ?? [])].sort();
const varsNamed = (lines: string[]): string[] =>
  [...new Set(lines.join('\n').match(/\$\{\{\s*vars\.(\w+)/g)?.map((m) => m.replace(/^\$\{\{\s*vars\./, '')) ?? [])].sort();
// The deploy-tool gate's own definition of a wrangler call, so every form it
// admits (`pnpm exec wrangler`, `…/node_modules/.bin/wrangler`) is scanned.
const GATE_TOOL = join(ROOT, 'scripts', 'gates', 'deploy-tool-pinned.mjs');
const CALL = /\bwrangler(?:@\S+)?["']?(?=\s+(?:--?[A-Za-z]|\\\s*$|(?:deploy|delete|publish|secret|secrets|pages|versions|deployments|rollback|triggers|kv|r2|d1|queues|hyperdrive|vectorize|workflows|dispatch-namespace|tail|whoami|dev|types|login|logout|init|setup|check)\b))/g;
const wranglerCommands = (lines: string[]): string[] =>
  lines
    .filter((l) => !isComment(l))
    .flatMap((l) => [...l.matchAll(CALL)].map((m) => (/^[^|;&>\n)]*/.exec(l.slice((m.index as number) + m[0].length)) as RegExpExecArray)[0].trim()));

/** Each SQLite class wrangler.toml binds: the only classes a restore may name. */
async function sqliteBindings(): Promise<string[]> {
  const { unstable_readConfig } = await import('wrangler');
  const config = unstable_readConfig({ config: WRANGLER_TOML });
  const sqlite = new Set((config.migrations ?? []).flatMap((m) => m.new_sqlite_classes ?? []));
  return config.durable_objects.bindings.filter((b) => sqlite.has(b.class_name)).map((b) => b.name).sort();
}

function expectReleaseFrame(lines: string[], file: string): Job {
  const jobs = jobsOf(lines);
  expect(jobs.map((j) => j.name), `${file}: one job`).toHaveLength(1);
  const job = jobs[0] as Job;
  expect(job.lines, `${file}: the job runs from main only, as the rollback does`).toContain("    if: github.ref == 'refs/heads/main'");
  expect(job.lines, `${file}: the job waits for the founder's tap`).toContain('    environment: production');
  expect(firstRunOf(job), `${file}: the guard is the job's first run step`).toBe(GUARD);
  const guard = stepsOf(job).find((s) => runOf(s) === GUARD) as string[];
  expect(guard.map((l) => l.trim()), `${file}: the guard reads ci through the job's own token`).toContain('GH_TOKEN: ${{ github.token }}');
  expect(topBlock(lines, 'permissions').filter((l) => l.trim() !== '' && !isComment(l)).map((l) => l.trim())).toStrictEqual([
    'permissions:',
    'contents: read',
    'actions: read',
  ]);
  const concurrency = topBlock(lines, 'concurrency').map((l) => l.trim());
  expect(concurrency.some((l) => /^group: \S+$/.test(l)), `${file}: one concurrency group`).toBe(true);
  expect(concurrency, `${file}: a run in flight is never cancelled`).toContain('cancel-in-progress: false');
  expect(lines.some((l) => /cancel-in-progress:\s*true/.test(l))).toBe(false);
  const pinned = usesLines(load('protection-deploy.yml'));
  for (const u of usesLines(lines)) expect(pinned, `${file}: ${u} is one of protection-deploy's pins`).toContain(u);
  const on = topBlock(lines, 'on');
  expect(on.some((l) => /^ {2}workflow_dispatch:/.test(l)), `${file}: started by hand`).toBe(true);
  expect(on.some((l) => /^ {2}(push|pull_request|pull_request_target|schedule|workflow_run|workflow_call):/.test(l)), `${file}: never by anything else`).toBe(false);
  return job;
}

function gatesAccept(file: string): void {
  const path = join('.github', 'workflows', file);
  const chain = spawnSync(process.execPath, ['scripts/gates/deploy-chain-locked.mjs', path], { cwd: ROOT, encoding: 'utf8' });
  expect(chain.status, `deploy-chain-locked on ${file}: ${chain.stdout}${chain.stderr}`).toBe(0);
  const tool = spawnSync(process.execPath, ['scripts/gates/deploy-tool-pinned.mjs', path, '.'], { cwd: ROOT, encoding: 'utf8' });
  expect(tool.status, `deploy-tool-pinned on ${file}: ${tool.stdout}${tool.stderr}`).toBe(0);
}

describe('restauration.yml — a rewind of the live book, behind the founder’s tap', () => {
  const FILE = 'restauration.yml';

  it('is started by hand only, from main only, waits in production, runs the guard first, with the release permissions and one group that never cancels', () => {
    expectReleaseFrame(load(FILE), FILE);
  });

  it(
    'asks for classe, nom, action, instant and marque — no service to pick, one Worker — and offers only the classes wrangler.toml binds',
    async () => {
      const inputs = inputsOf(load(FILE));
      expect([...inputs.keys()]).toStrictEqual(['classe', 'nom', 'action', 'instant', 'marque']);
      expect(inputs.get('classe')?.keys.type).toBe('choice');
      expect(inputs.get('classe')?.options).toStrictEqual(await sqliteBindings());
      expect(inputs.get('action')?.keys.type).toBe('choice');
      expect(inputs.get('action')?.options).toStrictEqual(['regarder', 'restaurer', 'redemarrer']);
      expect(inputs.get('nom')?.keys).toMatchObject({ type: 'string', required: 'true' });
      expect(inputs.get('instant')?.keys).toMatchObject({ type: 'string', required: 'false' });
      expect(inputs.get('marque')?.keys).toMatchObject({ type: 'string', required: 'false' });
    },
    LIMIT,
  );

  it('reads the name from the event file and masks it before anything uses it; the name is never an expression and never leaves a step', () => {
    const lines = load(FILE);
    expect(lines.filter((l) => /\$\{\{[^}]*\bnom\b/.test(l)), 'no ${{ … nom … }} anywhere').toEqual([]);
    expect(lines.filter((l) => /GITHUB_ENV|GITHUB_OUTPUT/.test(l) && !isComment(l)), 'nothing crosses steps through a file').toEqual([]);
    const steps = stepsOf(jobsOf(lines)[0] as Job);
    const runs = steps.map(runOf);
    const mask = runs.findIndex((r) => r.includes('GITHUB_EVENT_PATH') && r.includes('::add-mask::'));
    expect(mask, 'a step reads the name from the event file and masks it').toBeGreaterThan(0);
    expect(runs.findIndex((r) => r.includes('GITHUB_EVENT_PATH')), 'it is the first step to read the event file').toBe(mask);
    const key = runs.findIndex((r) => r.includes('secret put RESTAURATION_CLE'));
    expect(key, 'the mask comes before the key and the door').toBeGreaterThan(mask);
    const m = runs[mask] as string;
    expect(m.indexOf('\\u001f'), 'a name with a control character is refused before it is ever printed').toBeGreaterThan(-1);
    expect(m.indexOf('\\u001f')).toBeLessThan(m.indexOf('::add-mask::'));
    expect(m, 'a % in the name is escaped, so the mask matches the name itself').toContain('"::add-mask::" + nom.replace(/%/g, "%25")');
    // GitHub's Re-run replays the same inputs: a second attempt of restaurer
    // would rewind again to the same old marque. The step's own script, run.
    const js = /node -e '\n([\s\S]*?)\n'/.exec(m)?.[1] ?? '';
    expect(js, 'the step is one node script').not.toBe('');
    const dir = mkdtempSync(join(tmpdir(), 'restauration-attempt-'));
    try {
      for (const [action, attempt, refused] of [
        ['restaurer', '2', true],
        ['restaurer', '1', false],
        ['regarder', '2', false],
        ['redemarrer', '3', false],
      ] as const) {
        const event = join(dir, `${action}-${attempt}.json`);
        writeFileSync(event, JSON.stringify({ inputs: { classe: 'FONDS', nom: 'un-livre', action, instant: '', marque: '' } }));
        const out = spawnSync(process.execPath, ['-e', js], {
          env: { PATH: process.env.PATH ?? '', GITHUB_EVENT_PATH: event, GITHUB_RUN_ATTEMPT: attempt },
          encoding: 'utf8',
        });
        const said = `${action}, attempt ${attempt}`;
        if (refused) {
          expect(out.status, `${said}: refused`).toBe(1);
          expect(out.stdout, said).toContain('start a new run; Re-run would rewind again');
          expect(out.stdout, `${said}: refused before anything`).not.toContain('::add-mask::');
        } else {
          expect(out.status, `${said}: goes on`).toBe(0);
          expect(out.stdout, said).toContain('::add-mask::un-livre');
        }
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('makes a key for this run only, masks it, pipes it in; the only deploy tool commands are that key’s put, list and delete on the real Worker', () => {
    const lines = load(FILE);
    const steps = stepsOf(jobsOf(lines)[0] as Job);
    const run = runOf(steps.find((s) => runOf(s).includes('secret put RESTAURATION_CLE')) as string[]);
    const made = run.indexOf('openssl rand -hex 32');
    expect(made).toBeGreaterThan(-1);
    expect(run.indexOf('::add-mask::', made)).toBeGreaterThan(made);
    expect(run.indexOf('secret put RESTAURATION_CLE')).toBeGreaterThan(run.indexOf('::add-mask::', made));
    // While a rolled-back version is live, Cloudflare refuses to change a key (code 10215).
    expect(run).toMatch(
      /printf '%s' "\$\w+" \| pnpm exec wrangler secret put RESTAURATION_CLE \|\| \{ echo "::error title=The key could not be put::[^"]*Nothing was changed[^"]*release the fix from main first[^"]*"; exit 1; \}\n/,
    );
    for (const file of [FILE, 'restauration-exercice.yml']) {
      const titles = load(file).flatMap((l) => [...l.matchAll(/::(?:error|warning|notice) title=([^:]*)::/g)].map((t) => t[1] as string));
      expect(titles.length, `${file} names its errors`).toBeGreaterThan(0);
      expect(titles.filter((t) => t.includes(',')), `${file}: a comma would end the title`).toEqual([]);
    }
    expect([...new Set(wranglerCommands(lines))].sort()).toStrictEqual(['secret delete RESTAURATION_CLE', 'secret list', 'secret put RESTAURATION_CLE']);
    for (const s of steps.filter((x) => runOf(x).includes('pnpm exec wrangler'))) {
      expect(stepKey(s, 'working-directory'), 'acts on the Worker wrangler.toml names').toBe('services/protection-service');
    }
    expect(secretsNamed(lines)).toStrictEqual(['CLOUDFLARE_API_TOKEN', 'PLATFORM_CONTRACTS_READ_TOKEN']);
    expect(lines.some((l) => !isComment(l) && /pnpm build|bundle:worker|esbuild/.test(l)), 'it builds nothing').toBe(false);
  });

  it('waits at most 90 s for the door to stop answering 401', () => {
    const steps = stepsOf(jobsOf(load(FILE))[0] as Job);
    const run = runOf(steps.find((s) => runOf(s).includes('secret put RESTAURATION_CLE')) as string[]);
    expect(run).toMatch(/\+ 90 \)\)/);
    expect(run).toContain('"401"');
  });

  it('on restaurer: prints retour with the undo sentence, then restarts, then reads the new bookmark; a failed restart names the risk and its remedy', () => {
    const steps = stepsOf(jobsOf(load(FILE))[0] as Job);
    const run = runOf(steps.find((s) => runOf(s).includes('secret put RESTAURATION_CLE')) as string[]);
    const branch = /\nrestaurer\)\n([\s\S]*?)\n;;/.exec(run)?.[1] ?? '';
    // The poll's bookmark is the way back if the rewind's answer is lost.
    const avant = run.indexOf('AVANT="$(champ maintenant)"');
    expect(avant, 'the poll’s bookmark is kept').toBeGreaterThan(run.indexOf('porte regarder'));
    expect(avant).toBeLessThan(run.indexOf('case "$ACTION" in'));
    // The branch's own sorting of a failed answer, run in bash. Only a refusal,
    // or the book saying the restore call itself threw, is sure that nothing was set.
    const decide = /\n( *case "\$CODE[^\n]*\n[\s\S]*?\n *esac)\n/.exec(branch)?.[1] ?? '';
    expect(decide, 'one case sorts a failed restaurer answer').not.toBe('');
    for (const [code, raison, want] of [
      ['404', 'champ_invalide marque', 'Nothing was scheduled'],
      ['400', 'corps_invalide -', 'Nothing was scheduled'],
      ['501', 'restauration_indisponible -', 'Nothing was scheduled'],
      ['501', '-', 'The rewind may be set'],
      ['501', 'redemarrage_absent -', 'The rewind may be set'],
      ['500', 'restauration_indisponible -', 'The rewind may be set'],
      ['503', '-', 'The rewind may be set'],
      ['000', '-', 'The rewind may be set'],
    ] as const) {
      const out = spawnSync('bash', ['-c', `raison() { printf '%s' "$RAISON"; }\n${decide}`], {
        env: { PATH: process.env.PATH ?? '', CODE: code, RAISON: raison, AVANT: 'avant' },
        encoding: 'utf8',
      });
      expect(out.stdout, `HTTP ${code} (${raison})`).toContain(want);
    }
    const order = [
      branch.indexOf('dire "maintenant (before the rewind): $AVANT"'),
      branch.indexOf('porte restaurer'),
      branch.indexOf('Nothing was scheduled."'),
      branch.indexOf('*) echo "::error title=The rewind may be set::'),
      branch.indexOf('if [ -z "$RETOUR" ]; then'),
      branch.indexOf('echo "::error title=The rewind is set but no undo bookmark came back::'),
      branch.indexOf('to undo, run this again with action restaurer and marque'),
      branch.indexOf('porte redemarrer'),
      branch.lastIndexOf('porte regarder'),
    ];
    expect(order.every((i) => i >= 0), `the restaurer branch holds each act: ${order}`).toBe(true);
    expect([...order].sort((a, b) => a - b)).toStrictEqual(order);
    expect(branch.match(/Nothing was scheduled/g), 'only a 4xx says nothing was scheduled; a lost answer may have set it').toHaveLength(1);
    for (const title of ['The rewind may be set', 'The rewind is set but no undo bookmark came back']) {
      const line = branch.split('\n').find((l) => l.includes(`::error title=${title}::`)) ?? '';
      expect(line, `${title}: the cancel names the poll’s bookmark`).toContain('run this again with action restaurer and marque $AVANT');
    }
    expect(branch).toContain('scheduled');
    expect(branch).toContain('To cancel it, run this again with action restaurer and marque');
  });

  it('ALWAYS deletes RESTAURATION_CLE as its last step, and fails loudly if the key is still there', () => {
    const steps = stepsOf(jobsOf(load(FILE))[0] as Job);
    const last = steps[steps.length - 1] as string[];
    expect(stepKey(last, 'if')).toBe('always()');
    expect(stepKey(last, 'working-directory')).toBe('services/protection-service');
    const run = runOf(last);
    const del = run.indexOf('pnpm exec wrangler secret delete RESTAURATION_CLE');
    expect(del).toBeGreaterThan(-1);
    const recheck = run.indexOf('pnpm exec wrangler secret list', del);
    expect(recheck, 'the list is read again after the delete').toBeGreaterThan(del);
    expect(run.indexOf('exit 1', recheck), 'and a key still there fails the run').toBeGreaterThan(recheck);
  });

  it('calls the Worker at the base URL the deploy’s health check reads', () => {
    expect(varsNamed(load(FILE))).toStrictEqual(['PROTECTION_BASE']);
    expect(load('protection-deploy.yml').map((l) => l.trim())).toContain('PROTECTION_BASE: ${{ vars.PROTECTION_BASE }}');
  });

  it('passes the repository’s release gates', () => {
    gatesAccept(FILE);
  }, LIMIT);
});

describe('restauration-exercice.yml — the practice run, on a copy, deleted at the end', () => {
  const FILE = 'restauration-exercice.yml';

  it('is started by hand only, from main only, with nothing to choose, waits in production, runs the guard first, with the release permissions and one group that never cancels', () => {
    const lines = load(FILE);
    expectReleaseFrame(lines, FILE);
    expect(inputsOf(lines).size).toBe(0);
  });

  it('builds and bundles exactly as protection-deploy does: the same first eight steps, line for line', () => {
    const deploy = stepsOf(jobsOf(load('protection-deploy.yml'))[0] as Job);
    const drill = stepsOf(jobsOf(load(FILE))[0] as Job);
    const bundleAt = deploy.findIndex((s) => runOf(s).includes('bundle:worker'));
    expect(bundleAt, 'protection-deploy bundles in its eighth step').toBe(7);
    expect(drill.slice(0, bundleAt + 1)).toStrictEqual(deploy.slice(0, bundleAt + 1));
  });

  it('names the copy, literally, in every deploy tool command, and the deploy step checks that name before it uploads anything', () => {
    const lines = load(FILE);
    expect(readFileSync(GATE_TOOL, 'utf8'), 'the same definition of a call as the deploy-tool gate').toContain(`const CALL = /${CALL.source}/g;`);
    const tool = wranglerCommands(lines);
    expect(tool.length).toBeGreaterThan(0);
    for (const c of tool) expect(c, 'a command with no name acts on the real service').toMatch(new RegExp(`--name ${COPY}(?![\\w-])`));
    expect(lines.filter((l) => /--name\s+["']?protection-service(?!-exercice)/.test(l)), 'never the real name').toEqual([]);
    const steps = stepsOf(jobsOf(lines)[0] as Job);
    const run = runOf(steps.find((s) => /pnpm exec wrangler deploy\b/.test(runOf(s))) as string[]);
    const upload = run.search(new RegExp(`pnpm exec wrangler deploy --name ${COPY}(?![\\w-])`));
    expect(upload, 'the same bundle, uploaded under the copy’s name').toBeGreaterThan(-1);
    const free = run.indexOf(`pnpm exec wrangler deployments list --name ${COPY}`);
    expect(free, 'first: no service by the copy’s name exists yet').toBeGreaterThan(-1);
    expect(free).toBeLessThan(upload);
    // wrangler prints an API error as `… [code: N]`; a bare number could be part of an account id.
    const gone = run.indexOf("grep -q 'code: 10007'");
    expect(gone, 'and Cloudflare answers « no such service »').toBeGreaterThan(free);
    expect(gone).toBeLessThan(upload);
    expect(run, 'a copy left from before is deleted by this run’s last step, so the answer is to run again').toContain(
      "This run's last step deletes that copy: once it is green, run this again.",
    );
    const real = run.indexOf('name = "protection-service"');
    expect(real, 'first: wrangler.toml still names the real service, so only --name makes this the copy').toBeGreaterThan(-1);
    expect(real).toBeLessThan(upload);
  });

  it('takes the copy’s address from the deploy output and stops unless it names the copy', () => {
    const steps = stepsOf(jobsOf(load(FILE))[0] as Job);
    const run = runOf(steps.find((s) => /pnpm exec wrangler deploy\b/.test(runOf(s))) as string[]);
    expect(run).toContain('workers.dev');
    expect(run).toContain(`*${COPY}*`);
  });

  it('arms only the copy, with two keys made in this run and masked; the real keys and the real address are never used', () => {
    const lines = load(FILE);
    expect(secretsNamed(lines)).toStrictEqual(['CLOUDFLARE_API_TOKEN', 'PLATFORM_CONTRACTS_READ_TOKEN']);
    expect(varsNamed(lines)).toStrictEqual([]);
    const puts = wranglerCommands(lines).filter((c) => c.startsWith('secret put'));
    expect(puts.sort()).toStrictEqual([`secret put PROTECTION_OPS_SECRET --name ${COPY}`, `secret put RESTAURATION_CLE --name ${COPY}`]);
    const steps = stepsOf(jobsOf(lines)[0] as Job);
    const run = runOf(steps.find((s) => runOf(s).includes('secret put')) as string[]);
    for (const name of ['PROTECTION_OPS_SECRET', 'RESTAURATION_CLE']) {
      const put = new RegExp(`printf '%s' "\\$(\\w+)" \\| pnpm exec wrangler secret put ${name} --name ${COPY}`).exec(run);
      expect(put, `${name} is piped from a variable`).not.toBeNull();
      const v = (put as RegExpExecArray)[1] as string;
      const made = run.search(new RegExp(`${v}="\\$\\(openssl rand -hex 32\\)"`));
      const masked = run.indexOf(`::add-mask::$${v}`);
      expect(made, `${v} is made in this run`).toBeGreaterThan(-1);
      expect(masked, `${v} is masked before it is put`).toBeGreaterThan(made);
      expect((put as RegExpExecArray).index).toBeGreaterThan(masked);
    }
    const crossing = lines.filter((l) => !isComment(l) && /GITHUB_ENV|GITHUB_OUTPUT/.test(l)).map((l) => /echo "(\w+)=/.exec(l)?.[1] ?? l.trim());
    expect([...new Set(crossing)].sort(), 'only the stamp and the copy’s address cross steps').toStrictEqual(['COPIE_BASE', 'PLATFORM_CANON', 'PLATFORM_RELEASE']);
  });

  it('drives the drill with the two drill claims and prints one PASS line per step, in order; the first miss stops the run', () => {
    const steps = stepsOf(jobsOf(load(FILE))[0] as Job);
    const run = runOf(steps.find((s) => runOf(s).includes('pass "')) as string[]);
    expect(run.split('\n')[0]).toBe('set -euo pipefail');
    expect(run).toMatch(/miss\(\) \{[^}]*exit 1/);
    expect([...run.matchAll(/\bpass "([^"]+)"/g)].map((m) => m[1])).toStrictEqual(DRILL);
    // A moment before the copy's book existed has no documented answer, so the
    // minute-ago bookmark waits until claim A, its first write, is 65 s old.
    const at = [
      'pass "claim A opened"',
      'T_A=$(date +%s)',
      'pass "the book holds A and B again"',
      'while [ $(( $(date +%s) - T_A )) -lt 65 ]; do',
      `porte regarder "$(date -u -d '-60 seconds'`,
    ].map((s) => run.indexOf(s));
    expect(at.every((p, i) => p >= 0 && (i === 0 || p > (at[i - 1] as number))), `claim A, its time, the wait, then the minute-ago regarder: ${at.join(' ')}`).toBe(true);
    for (const order of ['exercice-a', 'exercice-b']) {
      expect(run, `claim ${order}: drill data, no person, the smallest amount`).toContain(
        `'{"orderId":"${order}","reason":"exercice","faultClass":"buyer","amountFcfa":1,"evidenceBundleId":"exercice"}'`,
      );
    }
  });

  it('ALWAYS deletes the copy as its last step, asks Cloudflare until it is gone, and fails loudly if it is not', () => {
    const steps = stepsOf(jobsOf(load(FILE))[0] as Job);
    const last = steps[steps.length - 1] as string[];
    expect(stepKey(last, 'if')).toBe('always()');
    const run = runOf(last);
    const del = run.indexOf(`pnpm exec wrangler delete --name ${COPY}`);
    expect(del).toBeGreaterThan(-1);
    const check = run.indexOf(`pnpm exec wrangler deployments list --name ${COPY}`, del);
    expect(check, 'Cloudflare is asked again after the delete').toBeGreaterThan(del);
    expect(run.indexOf("grep -q 'code: 10007'", check)).toBeGreaterThan(check);
    expect(run.indexOf('exit 1', check), 'a copy still there fails the run').toBeGreaterThan(check);
  });

  it('passes the repository’s release gates', () => {
    gatesAccept(FILE);
  }, LIMIT);
});
