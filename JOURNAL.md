# platform — JOURNAL

The book of record for the platform ops console. Every slice's status, every
decision, every safest-default applied on an open ⏳, every founder override.

---

## 2026-12-13 · The fresh start is over: the erase door, its run and its driver are removed

**Why.** The fresh start ended 2026-12-13 00:14 UTC. The last count (his taps 2026-12-11 22:37 UTC here) found the one book Cloudflare's list still marked holding nothing. His card « Yes, remove them » (2026-12-13 16:25 UTC): take the door and its run out of all four apps, then merge and release with his taps.

**What changed.**
- Removed: the door `POST /ops/remise-a-zero`, the book's internal path, `worker/remise-a-zero.ts`, the workflow `.github/workflows/remise-a-zero.yml`, the driver `scripts/remise-a-zero.mjs` and its test. The book's housekeeping rule, used only by the door, went with it. `worker/fund-do.ts` and `worker/index.ts` are byte for byte what they were at aa90481, before the door; no other change touched them in between.
- New test `test/remise-a-zero-retiree.e2e.test.ts`, against the real bundle. The old one-run key is still set on the Worker.
  - Every action at the old address answers exactly what an address that never existed answers. This holds with the old key, the fund key and the restore key.
  - The book's object, asked directly at the path the door used inside it, answers like a path that never existed.
  - The claim made first is still there.
  - The workflow and driver files are gone.

**Evidence.**
- Red first: on the door code the old key opened the door (200 vs 401). After the removal the test passes.
- Mutation, caught: a handler for one action put back inside the book only. Anchor matched once, code restored.
- Suites: protection-service 17 files, 199 tests, and ops-console 87, all green. The strengthened test passes 2/2. Typecheck and gate board are green.
- The ONE fresh-context verifier (four repos, read only) found no blocker. Nothing of the door is left anywhere, and every reverted file equals its pre-door version. Its points on the new tests were handled once and never re-inspected. Here: the inner path had been asked with one action only; now all three are asked, the object is asked directly, and the restore key is in the sweep.

**Still open.** Merge, then protection-deploy from main (his tap). The `REMISE_A_ZERO_CLE` secret was taken off the Worker at the end of every run, so nothing is left to remove in Cloudflare.

---

## 2026-12-11 · The fresh start: a count asks each object Cloudflare's list still marks what it holds, read only

**Why.** Every erase run answered « emptied » for every object. Yet the four counts run 2026-12-11 16:00 UTC still found Cloudflare's list marking objects as holding data: the fund desk's 1 book, 3 Séra custody files and 235 Shop+ objects. The Shop+ figure had not moved in 16 hours, so a slow list no longer explained it alone, and no object count had grown, so nothing new was made. His card « Yes, check inside them » (17:04 UTC): add a read-only count to the door, release it, then ask each marked object.

**What changed.**
- *The door* (`POST /ops/remise-a-zero`, same one-run key) takes a third action, `lire`. The object lists its own key names (up to 1000) and whether it keeps a timer. Only the Worker sees the names: it answers counts (names, how many are the book's own housekeeping, more than 1000, timer) and the fingerprint. It writes nothing and empties nothing.
- *The fund book's housekeeping* is its running-total notes (`total:committed`, `seq:closed`, `seq:build`, `build:*`). Found while building: opening the fund page of an emptied book writes them back. That is why the list marks the emptied book.
- *The driver* `scripts/remise-a-zero.mjs` (the same file in all four repos): `compter` with the run's key asks every marked object. It prints, per book, how many hold nothing, only a timer, only their own housekeeping, or entries (« at least » when one holds more than 1000 names). Entries or a timer are a notice: effacer empties them. An object it cannot read turns the count red, because the count is then not complete.
- *The workflow*: `compter` now also puts the one-run key (and takes it off), so every run writes two Worker versions. It needs `PROTECTION_BASE`, already set for effacer.

**Evidence.** Red first: 2 of 11 failed on the old code. Fresh-start e2e 12/12 after the review fixes. Protection-service 17 files, 208 tests green before them. Typecheck and gate board green. Mutations caught, each with its anchor matched and the code restored: the driver's ask removed; `build:` dropped from the housekeeping rule. The ONE fresh-context verifier (four repos, read-only) found no blocker. Its important point is in the Shop+ journal (the reseller feed writes on waking). Its four minor points were handled once, never re-inspected:
- a timer with no names is now its own line, counted in the notice;
- « at least » appears when an object holds more than 1000 names;
- the Séra header now says each run writes two versions;
- tests are stronger: a second read answers the same counts, an unreadable object stops the count, and the housekeeping rule is pinned against claims, declarations and the journal.

Not walked by a test: the timer-only line, because no class here keeps a timer with no names.

**Still open.** Release the door (his tap), count with the key, erase again where entries show. Then remove the door and workflow in a follow-up.

---

## 2026-12-11 · The fresh start: a key that has not reached every Cloudflare place yet is asked again, not counted as a refusal

**Why.** The Séra erase (2026-12-11 00:49 UTC) put its one-time key, saw the door accept it once, then listed the books and began. The first 5 custody objects, asked within 3 seconds of that, answered 401: Cloudflare places not yet told the new key. They changed nothing; the other 12 custody and 7 parcel objects were emptied. The 5 counted as refusals, the custody step went red, and the logistics step after it was skipped. (Shop+ and Boutik+ list far more before starting, which gave the key time to spread.)

**What changed (`scripts/remise-a-zero.mjs`, the same file in all four repos).** Once the door has accepted the run's key, a 401 on an object or photo action is asked again every 2 s for up to a minute (`ATTENTE_CLE_MS`) before it counts. A 401 changed nothing, so asking again is safe. The first wait for the door (a wrong key stops the run) is unchanged.

**Evidence.** Red first in the fund desk's e2e: a stand-in in front of the real door answers 401 to the first two object asks; the old driver refused (one ask), the new one empties the book (asked of the book). Mutation (the retry removed) caught, anchor matched once, restored. Driver e2e green in every repo: fund desk 9/9, offer 9/9, media 8/8, custody 9/9, logistics 8/8, storefront 9/9; fund desk gate board green. No service code changed; nothing to deploy.

---

## 2026-12-10 · The fresh start: an erase run trusts each object's own answer, not Cloudflare's slow list

**Why.** The first two erase runs (Shop+ 2026-12-10 22:51 UTC, Boutik+ 23:09 UTC) emptied every object through the door: 378 of 378 and 50 of 50 answered « emptied and restarted », none refused, Shop+ photos 25 to 0. Yet Cloudflare's own object list, read right after, still marked almost every emptied object as holding data (Boutik+ 50 of 50, Shop+ 338 of 378), and the driver ended the step red on that list alone. In Boutik+ that red skipped the photo step after it; Séra has the same two steps. No object writes on start (constructors read nothing, write nothing), so the list is behind the objects.

**What changed (`scripts/remise-a-zero.mjs`, the same file in all four repos).** The verdict now rests on each object's own answer through the door: a run is red if any object refused, or if an object that was NOT in the run's « before » list shows data after (written while the run went). An emptied object Cloudflare's list still marks is reported as a notice (« every object answered that it was emptied; the list still marks N ») and the step ends green, so the next step runs. `compter` is unchanged and reads the list again later.

**Evidence.** Red first in the fund desk's e2e (a stand-in list frozen at « holding data »): new case failed, then passed. Two mutations caught (object answers not recorded; appeared objects ignored), anchors matched once, restored. Every repo's driver e2e green with the new file: fund desk 8/8, offer 9/9, media 8/8, custody 9/9, logistics 8/8, storefront 9/9. No service code, money rule or shape changed; nothing to deploy.

---

## 2026-12-10 · The fresh start on the fund desk — a one-time erase of all test data, built, on the branch, not merged, not run

**Founder.** His ask (2026-12-10 16:36 UTC): the orders, suppliers, earnings and the rest were only for testing, erase everything so the apps start fresh. His card « All three apps and the fund desk » (16:43 UTC): erase in Boutik+, Séra, Shop+ and the fund desk. In Séra this is a one-time exception to the never-erase custody record, for test data only. Nothing runs before his « go » and his tap on each run.

**What changed.** The fund desk (protection-service, book FONDS) gets the fresh-start door `POST /ops/remise-a-zero` behind its one-run key `REMISE_A_ZERO_CLE`; any path holding `/__remise-a-zero/` is a 404 before every key.
- *The driver* `scripts/remise-a-zero.mjs` (the same file in all four repos): asks Cloudflare which objects exist for this Worker and class, restarts each, empties it through the door, restarts it again, counts before and after; stops before erasing on any setup failure; safe to run again. Prints counts only, never an id.
- *The workflow* `remise-a-zero.yml`: `compter` (counts) or `effacer` (needs EFFACER TOUT); the guard first; `production` approval; the door key made for this run only, always deleted and proven gone.

**Evidence.** Typecheck green; protection-service 204 tests then the new e2e 7/7 after the verifier fix; mutations (erase removed, 404 guard removed, door not calling the book) each caught; gate board green except the secret-scan hit on a test token, renamed. The ONE fresh-context verifier (all four repos, read-only): no blocker. Its two important points were fixed once: a timer job could write after the erase (the driver now restarts each object BEFORE emptying it as well as after), and the apps can refill each other while not all are empty (run order below, then a count in all four). Minor points: the object list now also stops on an empty page; the photo bin's daily sweep report comes back in the Boutik+ bucket by design.

**Run order once he says go (each run waits for his tap).** Merge and release the door in each repo, then `effacer` in Shop+, Boutik+, Séra, then the fund desk; then `compter` in all four; `effacer` again wherever data shows. The test phones keep their own copy: clear each app's data after (supplier, reseller, rider apps; buyer site storage).

**Still open.** The door and workflow are for this one fresh start: remove them in a follow-up once the counts show empty. Cloudflare's 30-day rewind is not relied on to undo an erase: treat it as permanent.

---

## 2026-12-07 · Batch 20 on platform — canon 3.35.0, the shared library and retired-name checks, the live check three times a day, the log check reads addresses and full pages, the fund desk retries and reopens its key door, the fund service's answers say « do not keep » · coordinator + lane O10 · on the branch, NOT merged, NOT deployed

**Founder.** « You can start working on the next batch » (2026-12-06 17:07 UTC): build only; nothing merges or deploys before his word on the batch report. His batch 19 choices card (« Yes, all of them », 2026-12-03 18:39 UTC) gave the library check and the live check three times a day; his batch 20 choices card (« Yes, all of them », 2026-12-06 17:58 UTC) gave canon 3.35.0; his card « Yes, « Réessayer » » (2026-12-06 22:03 UTC) gave the fund desk's button word.

**What changed.**
- *Canon.* contracts, kernel-types and i18n move to canon 3.34.0, then 3.35.0 (`806efdf`: the same version with four Séra desk doors recorded in the shared test answers). ui-tokens keeps its older pin. Canon 3.34.0 declares zod ^4.6.7, so the zod release with a published warning leaves the fund service and the lock. The twelve docs are copied and drift-checked.
- *Shared checks.* The retired-names gate is canon's file byte for byte and reads whole file text, so the two words are refused across a line break, an escape, a tag or a joined string; each new form has a negative fixture run alone. The library check asks the registry live and fails on any published warning for a library under the root, a service or a shared package; no report back is a red (exit 2), never « nothing found ».
- *Live check.* The ops console deploy writes `release.json` (commit and canon) beside the page, and the watch reads it. The board runs at 05:00, 11:00 and 17:00 UTC and the watch half an hour after each; its first step prints how long ago each last passed on main. The deploy gate holds both schedules and the age step, each with a negative fixture. The watch-age proof's stand-in key has the test- shape every secret scan here recognises.
- *The log check.* A request address (any url or path value, any value that is wholly a URL or a path, Cloudflare's own request fields included) may hold only fixed route words and template parts. A map tile counts as « point sur la carte »; a list's key, a shop's name (in an address or inside words), any other part and any query count as « code, secret, nom ou adresse ». A six-digit run written as text counts there too, after ids, dates, times and tile coordinates are masked. An answer holding as many events as the check asks for reads « NON LU en entier : la vérification lit 100 lignes au plus, et la fenêtre de N h en a peut-être d'autres — relancer avec moins d'heures » and exits 1. The workflow's header says so. No new kind, and no other run-page line changed.
- *The fund desk.* When the book cannot be read, « Réessayer » (`fonds.relire`, neutral) reads it again with the key already given. When the service refuses the key on an act or on « Voir les réclamations plus anciennes », the key door comes back with « Clé refusée — entrer la bonne clé pour ouvrir le registre. », and the refused key is forgotten: leaving for another desk and coming back opens on the door and sends nothing.
- *The fund service.* Every answer but GET /health carries `Cache-Control: private, no-store`, stamped once at the Worker's entry: the book, every refusal, the preflight, the restore door, any other method on /health.

**What did not change.** No money rule, claim rule, shape, binding, secret or setting. No dependency added (zod moved to the version the canon names).

**Evidence.**
- Lane: every new case red first, then green; 20 mutations, each anchor matched once, each red, each file restored and checked with `cmp`.
- Log-check proof: every case OK, the shop name inside words included.
- Fund service on its real Worker under Miniflare: the « do not keep » walk takes every path on the Worker's route list by GET, HEAD, POST, PUT, PATCH and DELETE, with no key, a wrong key and each real key, plus the preflight (more than 230 answers).
- Ops console: the fund desk walked against the real protection service, never stubbed; the walk only cuts reads or swaps the key header of GET reads, and every 401 it asserts is the service's own.

**Verifier (ONE pass, fresh context, handled once by the coordinator, not re-inspected).** 0 blocker, 1 major, 2 minor, 1 note; 18 of its 20 mutations turned the proof red. Fixed in this build, each red first and with a mutation (anchor matched once, red, restored, `cmp`): a shop's name written inside words is now found (two proof cases); the « do not keep » walk also tries PATCH and DELETE (a mutation exempting them turns two tests red); after a refused key, the walks leave for another desk and come back and assert the door and that nothing is sent (removing the line that forgets the key turns the matching walk red, for the act and for « see older »). The note (green log-check runs will be rare, because any service that served an id or a query in the window reads À REGARDER) goes to the founder's report.

**Board (coordinator, at `50d250e`).** Frozen install clean; build 2 / 2; 151 gate steps, each as expected. The screen walk gate is green on its re-run (16 / 16): on the first run the browser could not start, because the board had set a temporary folder whose path is too long for it — a machine setting, not the code. Typecheck and tests 6 / 6 tasks: fund service 197 / 197 over 16 files, ops console 87 / 87 over 13 files. drift-check OK at 3.35.0 (12 docs). ALL GATES GREEN.

**Still open.** Paging through Cloudflare's window is not built (nothing local documents it). Whether Cloudflare's own page is smaller than the check's is shown by the first real run. Other open items are held in the private batch record until their fixes deploy.

---

## 2026-12-06 · Batch 20 — two protection runs of 2026-11-28 added to the record

Two runs of the protection service's release workflow were never written in this journal. Both were dispatched while the `production` environment's reviewer rule was being checked (the batch 6 entry below says « the environment's reviewer setting is being checked »). Neither changed the code that was live: both ran on `513b1a8`, the commit protection-deploy 7 had already put live.

- **protection-deploy 8** (id 46087935433), dispatched 2026-11-28 00:27 UTC on `main` `513b1a8`. GitHub started its job 4 s after it was created, with no approval recorded: the reviewer rule was not yet enforced, which is what this run showed. The guard passed (« deploy allowed — 513b1a8… is main's newest commit and ci passed on it »), the Worker was uploaded again (version `04e8fe33`), the ops key was written again from the same repository secret, and « PROVENANCE OK — live protection Worker is 513b1a83… speaking canon 1.2.0 ». Approved by nobody; the founder's chat go for the batch 6 release covered this commit.
- **protection-deploy 9** (id 46088309667), dispatched 2026-11-28 00:31 UTC on the same commit, after the founder saved the reviewer rule again. This time the job waited in the `production` environment. The founder rejected it at 00:36 UTC (it was only a test of the hold), so nothing ran and GitHub marks it `failure`. It is the first run here that waited for him.

From protection-deploy 10 on, every entry says whether the run waited for his approval, and every one did. Every protection-deploy run since the release rules came in (runs 5 to 13) now appears in this journal by number.

---

## 2026-12-04 · Batch 18 on platform (RESTAURATION-TRACE-4 + canon 3.33.0) — MERGED; protection service DEPLOYED; ops console PUBLISHED

**Founder.** « Go for batch 18 » (2026-12-03 23:12 UTC): push, open the pull requests and release in the report's order. Each deploy waited for his approval in the `production` environment.

**Merge.** PR #11 merged as `031d5b5` (merge commit). On main: ci 55 green.

**Deployed from main at `031d5b5`, protection first (the deploy order).** protection-deploy 13 (id 47226665927) green at 00:21 UTC: « PROVENANCE OK — live protection Worker is 031d5b5… speaking canon 3.33.0 », and the rewind key is not on the protection service. ops-console-deploy 6 (id 47235625134) green at 03:32 UTC: « deploy allowed — 031d5b5094b0e9d9c323abdccf611d188b391647 is main's newest commit and ci passed on it », the console's two files uploaded and its Pages deployment complete.

**Correction to the slice entry below.** It says « contracts and kernel-types leave the July pin ». Platform pins contracts alone (with i18n and ui-tokens, which keep theirs); it has no kernel-types pin. The pull request's text was right.

**Not checked.** The live services were not called from here beyond what the release steps do.

---

## 2026-12-03 · RESTAURATION-TRACE-4 + canon 3.33.0 — a fund-book rewind leaves a trace, and platform leaves its July canon pin · lane O9 + coordinator · on the branch, NOT merged, NOT deployed

**Founder.** Batch 18 « You can start building the next batch » (2026-12-03 08:10 UTC); his « Ok » on the rule-book items (12:06 UTC) gave canon 3.33.0. This work stays on this machine until he answers the batch report.

**What changed.**
- *The fund book's rewind names its object by fingerprint.* The rewind door names the object by the SHA-256 of `<classe>:<nom>` in every 2xx answer and in its one log line, never by the name. The run prints that fingerprint once and writes it, with the act and every bookmark it printed, to the run's summary.
- *A restart is confirmed or said as not.* The restart answers 202 only when the book stopped itself for the rewind; any other failure answers 503 `redemarrage_non_confirme`. After a rewind's restart, a book still at the bookmark of just before turns the run red (« Rewind still waiting »).
- *A rewind key left behind turns a release red.* protection-deploy and rollback end with a step, run always, that reads the key names of the live versions and turns red when the rewind key is there. It never takes a key off.
- *The secret scan knows a rewind key.* It reads every tracked text file and zip member and runs on the board with its positive, legal and negative fixtures.
- *Runbook.* How to tell whether the book was rewound (a summary with the fingerprint and no return line is not enough: open the log), to write the whole fund desk down before a rewind and compare it after, how long a run takes, what each answer means; a look changes no data, and like every run it can be the restart a waiting rewind needs. ROLLBACK.md points to « Rewind key still on this service ».
- *Canon 3.33.0.* contracts and kernel-types leave the July pin for platform-contracts 803a35d; ui-tokens and i18n keep theirs; 12 docs copied and drift-checked; rules notes (Law 1's fees at 0; the canon's section 5 is each app's view).

**What did not change.** No money rule, no fund-desk answer, no console screen.

**Evidence.** Protection service on its real Worker under Miniflare: 192 / 192 over 15 files on the slice; the secret scan's positive fixture passes and each of its nine negatives fails alone; deploy-chain-locked OK. A summary that keeps an instant is proven by a mutation (red, restored, checked with `cmp`).

**Verifier (ONE pass, fresh context, handled once by the coordinator, not re-inspected).** 0 blocker, 0 major, 2 minor, 5 notes. Fixed: the summary's instant is tested; the runbook's « Was this book rewound? » is exact; a look changes no data and can be a waiting rewind's restart; ROLLBACK.md's pointer. Journalled, not changed: two optional summary lines, and an empty « after » list the real door cannot produce.

**Board (coordinator, at `971d1c1`).** Build 2 / 2, typecheck 3 / 3, ops-console 87, protection-service 193, drift-check OK at 3.33.0; ALL GATES GREEN.

**Release.** The protection service is deployed (its inputs moved) and the ops console published, after his word.

---

## 2026-11-30 · BOITE-CLES-1 — MERGED

**Founder.** On the batch 11 report he wrote « Go » (2026-11-30 18:26 UTC): push, open the pull requests, wait for green, then merge and release in the reported order. Every deploy waited for his approval in the `production` environment.

**Merge.** PR #10 merged as `023139a` (merge commit, the branch shas kept), right after the canon. On main: ci 51 green on its first attempt. Nothing here deploys in this batch: the change is the release check alone.

---

## 2026-11-30 · BOITE-CLES-1 — the release check keeps every key a workflow reads inside its environment · coordinator · on the branch, NOT merged

**Founder.** Batch 11 « go » (2026-11-30 16:13 UTC), on the plan shown to him, and his card « Only after your go » (this work stays on this machine until he answers the report).

**What changed.** `scripts/gates/deploy-chain-locked.mjs`, identical in body to the three app repositories', gains three rules: a key is read only inside the environment that holds it, and never handed over whole (`toJSON(secrets)`, `secrets[…]`, `secrets: inherit`); `pages` and `id-token` write are never top-level; a hidden dispatch input never passes through `${{ }}`. Here the « log-check » environment holds its two keys and « production » the release keys; outside any environment only the canon read token and the job's own token may be read. No workflow here changes: all of them already keep their keys in their environment.

**Evidence.** The gate passes on this repository's workflows and on both legal fixtures. Every earlier fixture gives exactly its earlier messages (checked before and after, line numbers aside). The nine new fixtures (no environment, wrong environment, unknown environment, keys handed over whole three ways, a key outside the jobs, top-level `pages` and `id-token` write) each fail alone, for one reason.
**Verifier (ONE pass, fresh context, on the coordinator's key and release work in all five repositories, given the plan's quotes, the five diffs and the claims): 0 BLOCKER · 2 MAJOR · 7 MINOR · 6 NOTE.** Handled once, not re-inspected (`2dc1abf` here). *Fixed:* the key check now reads what GitHub reads: every `${{ }}` and every bare `if:`, in any letter case, over several lines and inside a block's own comments. A key handed over in any unnamed form, a YAML anchor or alias, a jobs block in any form but each job id bare at two spaces, a top-level `write-all` and a one-line `pages` or `id-token` write are refused. Ten new fixtures, one per form: each fails alone, once, and each passed the gate as it stood before. The fixtures for a release or a rollback without an environment, and for an environment the gate does not name, now read no key, so each proves its own rule alone. The earlier gate and this one answer every existing fixture identically. The other findings concern the app repositories' workflows and are in their journals.
**Board (coordinator, at `9cee52b`).** ALL GATES GREEN, exit 0, every test task run: protection-service 149, ops-console 87; all 24 deploy-chain fixtures as expected.

---

## 2026-11-28 · RESTAURATION-1 — MERGED; protection service DEPLOYED

**Founder.** On the batch 9 report he answered the card « Keep rewinds as a disaster tool started by your tap alone? » with « Yes, my tap alone » (22:25 UTC), then wrote « and go you can all merge them » (22:27 UTC); he approved the deploy in the `production` environment and wrote « all done » (23:05 UTC).

**His ruling beside the canon.** The master reference §9.1 says « Ops never edits the ledger. No human ever "just fixes" money. » A rewind brings a whole book back to an earlier moment by hand. By his ruling it stays as built: a disaster tool only, started by his own approval alone, with the workflow run and the service log as its record. No second approver is added.

**Merge.** PR #9 merged as `6c05fbd` (merge commit, the branch shas kept). On main: ci 47 green on its first attempt.

**Deployed from main at `6c05fbd`.** protection-deploy 12 (id 46197048079) green: it waited for the founder's approval, the guard passed, the key and the next-key step ran, and « PROVENANCE OK — live protection Worker is 6c05fbdd9ffa918ba223daeeb97c769c5a6baca3 speaking canon 1.2.0. »

**Not checked.** The live service was not called from here. The practice run on a copy has not been run; it is started only on the founder's own word naming it, and so is every real rewind.

**Still open.** As named in the slice entry below.

---

## 2026-11-28 · RESTAURATION-1 — the fund book can be brought back to an earlier moment, behind a key that lives for one run; a practice run on a copy · lane O · on the branch, NOT merged, NOT deployed

**Founder.** The batch 9 plan he approved: « Every ledger gets a way to restore it to an earlier moment, using Cloudflare's own 30-day restore, behind your key. We practise it once on a copy. » « once you done with this batch, release all of them and automatically start working on the next batch » (2026-11-28 10:25 UTC).

**Lane.** Lane O, slice O8, two local commits `0733312` and `f165884` on `bd94cd9` (main after the batch 8 merge), integrated unchanged by fast-forward.

**Spec.**
- Execution Contract §7.4: « Backup frequency · RPO/RTO · point-in-time recovery · R2 versioning/retention · restore drills · Durable Object recovery · … A backup never restored in a drill does not count. » §8 item 6: « Restore has been tested in a drill. » §5: « Each runbook: trigger · owner · step-by-step recovery · version. »
- Cloudflare's SQLite storage API (read 2026-11-28): a bookmark for now, a bookmark for a moment within the last 30 days, and a restore that takes effect at the object's next restart and answers a bookmark that undoes it. Not available in local development.

**What changed.**
- *The book.* The fund book answers three restore requests itself (look, rewind, restart), only on its own side. The Worker answers 404 to every request whose path holds that side's prefix, as sent or with each segment decoded once, before any key or route, so no existing door can reach it.
- *The door.* `POST /ops/restauration` opens only with `RESTAURATION_CLE`, a key written for one workflow run and always deleted at its end. It has no second key (it is never rotated), the fund key never opens it, and an unset key keeps it shut. Every field is checked against a fixed list before the book is touched; the log line names the book and the act, never the object's name. Locally the honest answer to a rewind is 501.
- *The workflows.* `restauration.yml` (look, rewind, restart) and `restauration-exercice.yml` (the practice run: deploy the same bundle as a copy, write, mark, write again, rewind, undo, delete the copy). Both are started by hand, run only from main's newest green commit, wait for the founder's approval, refuse a Re-run of a rewind, print the moment to cancel to before asking for a rewind, and say plainly when nothing was set and when a rewind may be set.
- *The runbook.* `docs/runbooks/RESTAURATION.md`: a rewind is for a disaster that damaged the whole book, never to change or undo one record; ops never edits a single record. It names the 30-day limit, the cancel (itself a rewind), the order when a rollback and a rewind are both needed (roll back, release the fix from main, then rewind), and when the key must be removed by hand.

**Evidence.**
- Lane: every new test red first for the right reason, then green; mutations, each anchor matched once, red, restored byte-identical; the « not reached » checks pin the book's look count before and after.
- Coordinator: diffs read line by line; slice tests re-run 31 of 31; the deploy-chain and deploy-tool gates re-run green; full board on the accepted head in a fresh clone: « ALL GATES GREEN ».

**Verifier.** One fresh-context pass on the first accepted head, handled once, never re-verified: 0 blocker, 2 should-fix, 6 nits, 3 notes. Fixed here: a lost answer to the rewind was read as « nothing set »; an empty undo bookmark still restarted the book; and the nits. Ported from the sibling repositories' reviews in the same round: a refused restore reads « nothing was set », a Re-run of a rewind is refused, a key that cannot be put stops with a named error (Cloudflare refuses key changes while a rolled-back version is live).

**Journalled, not changed.** A wrong method answers 405 in its own shape. Every 5xx during a rewind other than the restore's own refusal reads « may be set », the safe direction. Messages that say « run this again » could say « start a new run » (a Re-run is refused safely).

**Not checked.** Cloudflare was not called from here: whether point-in-time restore is available on this account, whether the deploy token can create and delete the practice copy, and whether a key delete is refused while a rolled-back version is live are proven only by the founder's practice run.

**Still open.** The practice run waits for the founder's tap after the merge.

---

## 2026-11-28 · VERIFICATION-JOURNAUX-1 + CLE-SUIVANTE-1 — MERGED; protection service DEPLOYED

**Founder.** « once you done with this batch, release all of them and automatically start working on the next batch » (2026-11-28 10:25 UTC); he approved the deploy in the `production` environment and wrote « i have approved everything » (19:14 UTC).

**Merge.** PR #8 merged as `bd94cd9` (merge commit, the branch shas kept). On main: ci 44 green on its first attempt.

**Deployed from main at `bd94cd9`.** protection-deploy 11 (id 46138109107) green: it waited for the founder's approval, the guard passed, the key and the next-key step ran, and « PROVENANCE OK — live protection Worker is bd94cd9642fc87e3c7f502514a7bae8ecb207bf5 speaking canon 1.2.0. »

**Not checked.** The live service was not called from here. The log check has not been run; its first real run is the founder's.

**Still open.** As named in the slice entry below.

---

## 2026-11-28 · VERIFICATION-JOURNAUX-1 + CLE-SUIVANTE-1 — a hand-started, read-only check of what the six live services write in their logs; the fund key can change with no gap · lane O · on the branch, NOT merged, NOT deployed

**Founder.** « yes add a small read-only check in the next batch » (2026-11-28 06:12 UTC), on what he was told: a check he starts by hand, that reads a few recent log lines of each live service, looks for phone numbers, addresses, amounts and drop codes, and shows only a count and pass or fail, never the lines, because the run page is public. « you can start the next batch » (06:17 UTC), batch 8 of the plan he approved: « During a change, the old and new keys both work for a short window, so nothing stops. »

**Lane.** Lane O, slice O7, one local commit `459bef9` on `04e7768`, integrated unchanged as `0383b4a`; the review's fixes as one local commit `a6b81fc`, integrated unchanged as `f3dae90`. The coordinator's own commits: `8799a02` (the protection deploy writes or removes the next fund key), `ce068e6` (the log check's workflow) and `348700f` (its token lives in a main-only environment).

**Spec.**
- Execution Contract §3 (l.90): « Token/contract versions support **overlapping validation windows** + explicit **deprecation/retirement**. »; §11 (l.190): « secrets management · **key rotation incl. attribution-token signing key (custody, rotation, overlapping windows, compromise response, version retirement)** ».
- The batch 7 log rule of this repository (« no amount, reason or personal data ») and of each app repository (« no personal data »); Ten Laws #3 (`buyerDropCode` never leaves its path).
- The batch 8 key rule: a Worker that checks a key `X` also accepts `X_NEXT` while it is set; it passes iff (`X` non-empty and equal) or (`X_NEXT` non-empty and equal); both constant-time compares always run; `X_NEXT` opens exactly what `X` opens; the one 401 is unchanged; nothing says which value matched.

**What changed.**
- *The fund key.* `authorized(request, secret, nextSecret)` runs both house compares together and only then combines them; each value is fail-closed on its own. `PROTECTION_OPS_SECRET_NEXT` opens the one fund door and nothing else. The deploy writes it while the repository holds it, after the key itself, deletes it from the Worker once the repository no longer does, and warns « Changement de clé en cours » while one is set. Names only.
- *The log check.* `scripts/log-check.mjs`, dependency-free, one read query per service over the last 72 hours (1 to 168), the six live Workers by default. It reads every key and value of Cloudflare's answer, JSON kept as text included (whole, after a few words, or encoded twice), and counts phone numbers (spaces, dots or dashes between pairs; ISO dates and times are not phones), e-mail addresses, map points, codes and other private key names, and amounts; under the protection service also a reason, a reference, an evidence bundle or a bare key. It prints, per service, the lines read, a count per kind, the key paths where hits sat (only names on a fixed list; any other key shows as « [clé non affichée] »), and OK, À REGARDER or NON LU. An event counts as one of a service's lines only when it names that service and holds the frame every house logger writes (`correlation_id` and `msg` on one object), so a wrong guess about the answer's shape can only read NON LU, never OK. It never prints a value, a line, an id or the answer. Exit 0 only when every service was read and none flagged; 2 when an input is missing.
- *The workflow (coordinator).* `log-check.yml`, started by hand only, runs only from main, `contents: read`, actions pinned by commit. Its two secrets belong to the `log-check` environment, whose deployment branches are main only, so no other branch is ever handed the token. The token holds one Cloudflare permission, « Workers Observability Write », the only one the log query accepts; the run only reads, and it is never the deploy token.

**Evidence.**
- Lane: every new test red first for the right reason, then green; mutations, each anchor matched once, red, restored byte-identical.
- Coordinator: diffs read line by line. The fund door's next key through the real Worker: 6 of 6. The proof `scripts/gates/log-check-proof.mjs` on the fixed head: « log-check-proof OK », including the real lines of all six services found clean, every planted kind found at its path, an answer holding nothing a service wrote read as NON LU, and nothing read ever printed. Re-run by the coordinator: three of the lane's mutations (the frame rule removed, the fixed list removed, protection's words removed), each anchor matched once, each red, the file restored byte-identical. With no environment the script exits 2 with a plain sentence. Full board on `0383b4a` in a fresh clone: « ALL GATES GREEN ».

**Verifier.** One fresh-context pass on `0383b4a`, handled once, never re-verified: 0 blocker, 1 major, 6 minor, 5 notes. It killed five mutants of the fund door itself.
- Major, fixed here: an event that named the service but held nothing the service wrote counted as a line read, so an answer of a shape nobody expected could read OK. Now the house frame must sit within the event.
- Minor, fixed here: a key path could print a value used as a key (a person's name); only names on a fixed list print now. The digit rule for key names is now covered by a fixture. Phone numbers written with dots or dashes were missed. JSON after a few words, or encoded twice, was read only as text. The protection service's reason, reference, evidence bundle and bare key were not flagged. The token was a repository secret; it now lives in the main-only environment.
- Notes: an e-mail whose local part is an id is now proven found (fixed here). The first real run may flag Cloudflare's own event fields; that is the safe direction, and only that run can show it. A rollback into a key-change window brings back the next key a version had; re-running the protection deploy removes it. A change window closes only when the founder re-runs the deploy; the warning on each run is the reminder, as designed. The operator output is plain French in the script, as every operator script here is; the catalog law binds app strings.

**Not checked.** Cloudflare was not called from here: the answer's real shape, the event fields and the page size are proven only by the founder's first real run.

**Still open.** Key names that are not on the fixed list (for example a private field's own name) show as « [clé non affichée] »: the founder sees the kind and the parent path, not the key. A JSON line followed by more words is read as text only. A dotted address with two-digit parts, or a date written day first, can read as a phone, toward À REGARDER.

---

## 2026-11-28 · JOURNAL-SERVICE-1 — MERGED; protection service DEPLOYED

**Founder.** « Release everything » (2026-11-28 05:13 UTC, decision card, on the batch 7 report), which named for platform: the merge, then the protection service. It ran before Boutik+'s deploys, which were held by a red check on Boutik+'s main; the protection service answers exactly as before in this batch (it only adds log lines), so that order changes nothing.

**Merge.** PR #7 merged as `04e7768` (merge commit, the branch shas kept). On main: ci 42 green on its first attempt.

**Deployed from main at `04e7768`.** protection-deploy 10 (id 46112098915) green: it waited for the founder's approval in the `production` environment, the guard passed, the key armed as on the previous deploy, and « PROVENANCE OK — live protection Worker is 04e776801542753853af4e73c9d9be37be6a86c6 speaking canon 1.2.0. »

**Not checked.** The live service was not called from here. Whether the logging service adds anything of its own to each line is read on one real line before anyone says the log holds no address.

**Still open.** As named in the slice entry below. Other open items are held in the private batch record until their fixes deploy.

---

## 2026-11-28 · JOURNAL-SERVICE-1 — the protection service keeps a log with no amount, reason or personal data · lane O · on the branch, NOT merged, NOT deployed

**Founder.** « done, now you can start the next batch » (2026-11-28 00:38 UTC), batch 7 of the plan he approved: « Every service, one lane per app. Each one keeps a log of what it did and what went wrong, with no personal data in it. » This slice is the claims book's Worker (`services/protection-service/`); the ops console is out of scope.

**Lane.** Lane O, local commits `d0de732` and `19bf949` on `513b1a8`. Integrated on `claude/project-thread-jqj97g` as `cbcfde8` on `f109c31`; files byte-identical to the lane's `19bf949`.

**Spec.** Execution Contract §6 « **Standards:** structured logs »; §8 item 8 « A support agent can reconstruct any transaction from the correlation chain. »; CLAUDE.md Laws 2 and 4: this book records money decisions made outside and moves none, so a line may carry no amount, reason, reference or key.

**What changed.**
- One JSON line per request, written by one wrapper in `worker/index.ts` after the answer (the preflight, `/health`, the 401 and the book's answers included): route template (`/health`, `/claims`, `/claims/:orderId/advance`, `/fund`, `/journal`, else `unmatched`), method from a closed set, status, duration, correlation id (the inbound header cut to 64; missing or empty, a minted one), and the order id only on the advance route and only in Shop+'s minted shape, tested on the raw segment. Levels: error for a 5xx, warn for 401, 403, 413 and 429, info otherwise. A throw writes an error line with the error's class only and is re-thrown; the answer never carries the id back. A small local module (`worker/log.ts`) writes the line in the app repos' shape; no shared package, no dependency.
- `wrangler.toml`: `[observability]` on at full sampling, queries redacted, the per-invocation log off. No secret, binding or route changed.
- The book itself (`worker/fund-do.ts`) is unchanged: it has no outbox, no alarm and no swallowed fault.

**Evidence.** Lane: every new test red first, then green, on the real bundle under Miniflare at the deploy's own compatibility date, with the runtime's output captured; mutations each red with the anchor matched once, restored byte-identical (the wrapper's call, the raw path, the query, an amount on a claim's line; then the re-throw, both anchors of the minted shape, an id echoed on the answer, an empty id kept). Service 112/112, typecheck green. Coordinator: the diff read line by line; the log test re-run 29/29 at the lane head. Full board on `cbcfde8` (`CI=true`, the local browser named): ALL GATES GREEN. Its first run named no browser and the console's browser tests could not start; nothing else differed.

**Verifier.** One fresh-context pass, handled once: pass with notes. The re-throw, both ends of the minted shape, the answer never carrying the id, and the empty id are now asserted. The rest is journalled below.

**Release.** The merge, then protection-deploy from main.

**Still open.**
- Only the 401 and 5xx levels can be raised on the real Worker; 403, 413 and 429 are read in code only. Whether the logging service keeps and redacts lines as configured, and what it adds of its own, is checked on one real line after the release.
- The test capture does not tell the two output streams apart, and the duration is checked only as a number.
- The ops console sends no correlation id, so the chain stops at this book.
- Other open items are held in the private batch record until their fixes deploy.

---

## 2026-11-27 · SORTIES-SURES-1 — MERGED; protection service DEPLOYED; the rollback drill done

**Founder.** « Release all five » (2026-11-27 22:43 UTC, decision card, on the batch 6 report), which named for platform: the merge, then the protection service, then the drill (back one version and forward again, timed). The ops console did not change in this batch and was not deployed.

**Merge.** platform-contracts PR #5 merged first (`b36e360`). PR #6 merged as `513b1a8` (merge commit, the branch shas kept). On main: ci 40 green on its first attempt.

**Deployed from main at `513b1a8`.** protection-deploy 7 (id 46078838990) green: the guard passed; versions `167c1c71` (upload) and `1231fdba` (the keys written). The job names the `production` environment, but GitHub started it without waiting for an approval; the founder approved in chat, and the environment's reviewer setting is being checked.

**The drill.**
- rollback 1 (id 46078994033), no version named: wrangler went back to the previous Worker *version*, which is the same release's upload (`167c1c71`); every health read after still said `513b1a8`. A release makes two versions (the upload, then the keys), so « the previous version » is not « the previous release ». Follow-on: the rollback page and workflow must name the previous release's last version, or pick it.
- rollback 2 (id 46079252439), version `3dc59033` (the previous release's last version, 2026-11-27 00:45 UTC): the switch took about 1 s, and the first health read 5 s later said `d509c76`, the previous release. No key warning was printed.
- rollback 3 (id 46079492119), version `1231fdba`: back on `513b1a8` at the first health read, 5 s after the switch. Each run reads health 12 times over a minute, so each prints « rollback done in 63–64 s »; the service itself changed in under 6 s.

**Not checked.** The first scheduled live watch (05:30 UTC on 2026-11-28) is the check that the protection service runs `main`.

**Still open.** As named in the slice entry below, plus the rollback follow-on above. Other open items are held in the private batch record until their fixes deploy.

---

## 2026-11-27 · SORTIES-SURES-1 — a service goes live only from main's newest green commit, with the founder's approval; a rollback page and its drill; the board and a live check every day · lane O5 · on the branch, NOT merged, NOT deployed

**Founder.** « Go on for batch 6 » (2026-11-27 19:38 UTC), batch 6 of the plan he approved: « A service goes live only after its checks passed on that exact version, with your approval in front of it. One page per app says how to roll back, and we practise it once. The boards run every day, not only when someone pushes. A daily watch checks that the live services run `main`. » His card on the GitHub approval is still open; this is built on its recommended answer (service releases wait for his approval).

**Lane.** Lane O5 (all five repositories), platform commits `77c3db8` (red first), `499ca88` and the review's fixes `9f4eec1` on `89e2939`. Integrated on `claude/project-thread-jqj97g` as `0125a02` on `81a64e6`. Files byte-identical to the lane's.

**Spec.** Execution Contract §7.1 (« promotion rules … Required approvals on money/custody/attribution releases ») and §11 (« secrets management · key rotation »).

**What changed.**
- *Service releases* (`protection-deploy`, `ops-console-deploy`): the first step is a new `scripts/deploy-only-main.sh` (the Boutik+ rule): main's newest commit only, a push ci run on it green, and its most recently created finished ci run green; read with the job's own token, no secret, no input. Both jobs name `environment: production`, so each run waits for the founder's approval in GitHub.
- *Rollback.* A `rollback` workflow (dispatch on main only, `production`) lists the protection service's newest versions and points it back at the previous or a named version, rebuilding nothing; it names each key that went back with the version and how to write it again (`protection-deploy` writes it). `docs/runbooks/ROLLBACK.md` in plain words, with the ops console's Pages rollback and the drill: practised once on the protection service at release.
- *Every day.* ci at 05:00 UTC. A new `live-watch` at 05:30 UTC asks the live protection Worker which commit it was built from and goes red unless main has changed nothing it is built from (its folder, the lock file, the workspace files, `tsconfig.base.json`, `turbo.json`); a missing input, an unknown release or « dev » is red.
- *The gate.* `scripts/gates/deploy-chain-locked.mjs` (new here: pinned actions, `permissions:` on every workflow, no secret in a `run:` text, no `npx wrangler`, the guard first in every deploying job, the release rules) with its legal and negative fixtures, and the proofs `deploy-only-main-proof` and `live-watch-proof`, each driving the real script.

**Evidence.** Lane: each new gate and proof red on main for the right reason, then green; mutations each red, restored byte-identical. Coordinator: every workflow and script change read; the gate and proofs re-run at the lane heads. Full board on `0125a02`, turbo forced: ALL GATES GREEN (ops console 87, protection 83).

**Verifier.** One fresh-context pass across the five repositories, handled once: the gate checks every deploying job starts with its guard; the watch refuses an input missing from main and lists the shared TypeScript base and the build plan; the rollback page says keys go back with the version.

**Release.** The merge, then protection-deploy and ops-console-deploy from main, each through the guard and his approval; then the rollback drill on the protection service.

**Still open.** Held in the private batch record until their fixes deploy. The daily watch reads red for the protection service until it is deployed from main.

---

## 2026-11-27 · ACCENTS-INVISIBLES-1 (pin) — MERGED

**Founder.** « Release all five » (2026-11-27 17:59 UTC, decision card, on the batch 5 report), which named the platform: merge only, after the platform-contracts pull request.

**Merge.** platform-contracts PR #4 merged first (`dcf9740`). main re-checked unchanged at `eaad8b9`; PR #5 merged as `89e2939` (merge commit, the branch shas kept). On main: ci 38 green.

**No deploy.** No product code, sentence or screen changed; the next console deploy carries the pin.

---

## 2026-11-27 · ACCENTS-INVISIBLES-1 (pin) — the copy-lint here now compares words without their accents and without invisible characters · coordinator · on the branch, NOT merged

**Founder.** Batch 5 of the plan he approved (« Now you start working on the next batch », 2026-11-27 15:13 UTC): « The French wording check catches « sequestre » without its accent. » The rule lives in the shared record (`platform-contracts` `34c1569`, see its journal); this repository only moves its pin.

**What changed.** The branch first fast-forwarded to main `eaad8b9`. `@platform/i18n` repinned from `199bc2a` to `34c1569` in the root and ops-console `package.json` and the lock file. A new negative fixture, `scripts/gates/fixtures/negative/catalog.accents.json`, holds four sentences whose ONLY faults are a missing accent, a soft hyphen or a zero-width space inside a banned word, and the §10.5 bad example; `scripts/run-gates.sh` runs it as a must-fail step (0 violations on the old pin, 4 on the new). No product code, no sentence and no screen changed: the ops console's 125 strings lint clean on the new pin.

**Evidence (524336a).** Board: turbo build, typecheck and test green; `run-gates.sh` ALL GATES GREEN, the accent fixture failing with 4 as required.

**Release.** Merge only.

---

## 2026-11-27 · LOIS-PARTOUT-1 — the standing laws are checked here too, and every tracked file refuses the retired names · on the branch, NOT merged

**Founder.** « after everything is released, you can start the next batch 3 » (2026-11-27 04:21 UTC, project chat). The plan he approved says, for this batch: « the standing rules are checked in the platform repository too, and every repository checks for the retired names. »

**Lane.** Lane O, slice O4. The lane commits `28ef86f`, `1e4fe2a` and `2e96527` were integrated on `claude/project-thread-jqj97g` as one commit, `cde5eb8`.

**Spec.**
- CLAUDE.md §4: « every invariant gate + the copy-lint + the contracts drift-check live from the first PR in every repo … A gate added later is a gate that already let something through. »
- CLAUDE.md §3: Laws 2, 4, 5, 9 and 10.
- ECOSYSTEM-MASTER-REFERENCE §9.2 Desk 1, and the canon `ProtectionFundSchema`. The fund keeps its own book; no earner has a balance.

**What changed (gate files only).**
- **New law gates**, copied with their patterns byte-equal from the app repositories: single-level, no-ML, no-wallet-no-funds, no-seller-deposit, no-seller-debit, and the pattern-coverage gate. Each has English and French negative fixtures, and single-level has its legal positive. Every pattern is in `gates/pattern-roster.json`.
- **No-ML also reads the root manifest.** A board step plants a banned dependency in a root manifest only and requires a refusal.
- **The fund's own book passes on nine ruled entries.** Each entry is pinned to its file, its pattern and its exact trimmed line, and is printed on every run.
  - Five ops-console lines show or declare the fund's own balance.
  - The fund-book test lines assert that no seller-balance or seller-debit key exists. One of them is excused for two wallet patterns.
  - An edited line loses its excuse. Board steps copy an excused file to a temp folder, plant an earner's balance beside the ruled line, and require a refusal.
- **An earner's balance is refused** (seller, reseller, supplier, rider and the other earners), as a whole word or with its currency. `fund` is left out on purpose.
- **The retired-names gate** is the same file in all five repositories. The board pins its sha256 (`cdfd9208…02dd`).
  - It reads every tracked file except a printed list: the 12 canon files by name, `design-reference/`, CLAUDE.md, AGENTS.md, JOURNAL.md, `_review/`, the gate itself, the roster, and its own negative fixtures.
  - A throwaway-repository probe pins both edges of that list.
  - It refuses the two names whatever separates the words: white space, an escaped space or an HTML entity. It still refuses them right after an escape that ends in a letter, and it refuses « Mon shop » in lowercase.
  - « ma boutique », « mon Shop+ » and « mon shopping » stay legal, proven by a legal fixture.

**Coordinator change at integration.** The left-out reason for the canon said the canon « states Law 10 itself ». It does not: no canon file names the old brand. It now reads « product truth, changed only by a canon slice ». The hash was re-pinned on all five boards.

**Evidence.**
- `pnpm build` exit 0. `TURBO_CONCURRENCY=1 bash scripts/run-gates.sh` on `cde5eb8`: « ALL GATES GREEN », exit 0, no failed step.
- Red first, by the lane: on main `d509c76`, a planted ML dependency, a seller balance and the retired names pass; the branch refuses each one.
- Mutations re-run by the coordinator on `cde5eb8`. Each anchor matched, and each file was restored with an empty `git status`. Each mutation turns its step green, so the board goes red:
  - the gap between the words back to a plain space: the escaped-space and HTML-entity fixtures each pass alone;
  - the leading edge reverted: the escaped-lead fixture passes alone;
  - the lowercase form reverted: its fixture passes alone;
  - the earner tail reverted: its fixture passes alone, and coverage exits 1;
  - `apps/` left out: the `apps/` probe exits 0;
  - `docs/` put back: the runbook probe exits 0;
  - the root-manifest read removed: the root probe exits 0;
  - the line pin dropped: the `vendeurBalance` and `supplierBalance` plants exit 0.
- The lane ran 15 mutations, with the same discipline.

**Independent review.** One fresh-context pass, handled once: 0 blocker, 2 major, 6 minor, 6 notes. Every major and minor was fixed in this build. The notes were fixed, or kept in the private batch record.

**Still open.** Follow-ons for the gates are held in the private batch record.

**Where it stands.** On the branch, not merged. Gate files only: merging is the whole release, and there is no deploy.

---

## 2026-11-27 · FONDS-3 — DEPLOYED and MERGED

**Founder.** « Release all four » (2026-11-27 00:42 UTC, in the project chat, on the batch report), which named for the platform: merge, then put the fund service live, then the console.

**Merge.** main re-checked unchanged at `ae0b76e`; PR #3 merged as `d509c76` (merge commit, the branch shas kept). PR gates green on `871ebc4`.

**Deploys, from main at `d509c76`, in the noted order.**
- protection-deploy 6 (id 45918511048): « PROVENANCE OK — live protection Worker is `d509c76…` speaking canon 1.2.0 ».
- ops-console-deploy 5 (id 45918586168): wrangler 4.130.0 from the lock file; Pages deployment of `d509c76` complete.

**Deploy note, as reported.** The first desk view runs the one-time build of the running total and indexes inside its request; its answer is the same as before. The founder's check: that first view shows the same balance, committed amount and solvency as before the deploy.

**Still open.** As named in the slice entry below. Other open items are held in the private batch record until their fixes deploy.

---

## 2026-11-26 · FONDS-3 — the fund desk reads only what it shows; the seller-fault line says what is true · on the branch, NOT merged, NOT deployed

**Founder.** « Start batch 1 » (2026-11-26 22:03 UTC, decision card on the batch plan). Lane O, integrated on `claude/project-thread-jqj97g` (lane commits `2e19c82`, `c8c502d`; merges `0a66fc8`, `53e23f6`).

**Spec.** ECOSYSTEM-MASTER-REFERENCE §9.1 (« Ops never edits the ledger ») and §9.2 Desk 1 (B+I-13: « A buyer owed money is paid whether the fund is healthy or empty »); Execution Contract §7.3 (measured budgets); CLAUDE.md Law 6.

**What changed (protection service).**
- The committed amount is a running total `total:committed`, moved by the same policy function (`computeCommittedClaimsAmount`) applied to the one claim a write changes, in the same atomic write. It carries its policy basis and the journal sequence its write left; a total under another basis, or behind the journal (a write it never saw, such as the previous release's after a rollback), is rebuilt, never trusted.
- `open:<orderId>` indexes every non-terminal claim; `closed:<n>` numbers terminal claims in closing order. A step to a terminal state is one storage transaction (the delete from the open set rides in it).
- `GET /fund` reads one `get` of four values (`seq:decl`, `total:committed`, `seq:journal`, the latest declaration by its sequence), whatever the history, and answers byte-identical to the previous release (books of 10× and 100× a typical day).
- A book written before these keys is built once, in one transaction with a `build:<n>` record (reason, counts, amount, counters before and after). No claim, declaration, journal or receipt row is written or deleted.
- New paged reads: `GET /claims?part=open` (every open claim, never paged), `GET /claims?part=closed[&limit=1-100, default 20][&before=N]` → `{ claims, nextBefore }`, `GET /journal?limit=L[&before=N]`; bad parameters → 400 `invalid_page`. Requests with no page parameters keep their full answers unchanged.

**What changed (ops console).**
- The fund desk reads the summary, the open claims and the 20 most recently closed on every view, with « Voir les réclamations plus anciennes » while a next page exists. A service that ignores the page (the previous release) is read once, with no button; an order in both lists keeps its closed copy.
- `fonds.refund_required` is replaced by `fonds.refund_not_by_claim` (money/status): « Cette réclamation ne rembourse pas la cliente — vérifier son remboursement dans Commandes, sur la console Boutik+. » New `fonds.closed_older` (neutral/label).

**Evidence.** Protection service 83/83 on the real Worker with SQLite-backed storage as in production (reads counted by wrapping the real storage, no app code stubbed; running total equal to full recomputation after every step of seeded 300-step runs, including a book written by the previous release's own bundle; paging: every claim once, in closing order, on new and upgraded books; a rollback-and-forward book exact again after one rebuild). Ops console unit 87/87, Playwright 13/13 (the desk on the real Worker, and on the previous release's bundle). Typecheck clean. Full board after `pnpm build`: ALL GATES GREEN. Mutations, each anchor matched once, bundle rebuilt, restored byte-identical, all red: total not moved on an open, on a step, at a terminal step, on a declaration; open index kept at a terminal step; one-time build skipped; policy-basis check removed; journal-sequence check removed; closing sort removed; old sentence key restored (in the view, and with its catalog entry); the desk's de-duplication removed; its cursor check removed; its previous-service branch removed (red in the unit test only, since the de-duplication also hides doubled rows in the walk).

**Verifier (one pass, handled once).** One blocker (a rollback to the previous release, then forward, left the total and indexes stale) and two should-fix (the desk against the previous service's answer; closing order unproven on an upgraded book): all fixed with their tests and mutations. Notes taken: tests moved to SQLite-backed storage; the previous-release fixture fully frozen. Not re-inspected (NO-LOOP).

**Deploy note.** protection-deploy BEFORE ops-console-deploy. The first read that needs the total or an index runs the one-time build inside that request (one full listing of claims, then bounded for ever); its answer is the same as before the deploy. Check: the first desk view after the deploy shows the same balance, committed amount and solvency as just before it. After a rollback and forward again, the first read rebuilds once (reason `unseen_writes`); closing numbers may be renumbered.

**Still open, named.** « Voir les réclamations plus anciennes » redraws the desk, so text typed but not sent is lost; the unreadable-record count covers the pages loaded. A claim closed between the open read and the closed read is missing from that view until the next refresh. Closing ties in a build are ordered by order id, and a rebuild can move a held cursor by one claim once. This desk cannot show whether the buyer was refunded, only where to check (Commandes on the Boutik+ console, whose desk moves in its own slice).

---

## 2026-11-26 · DEPLOY-TOOL-PIN-1 MERGED on the founder's approval (PR #2)

**Founder.** « Merge all three, deploy shop » (2026-11-26 07:15 UTC, decision card after the report of Shop+ PR #2, Séra PR #2 and platform PR #2).
- **Merged:** `main` re-checked unchanged at `09c366c` just before; merged as `ae0b76e` (merge commit, the branch shas kept). PR gates green on `1afc89d`.
- **On `main`:** ci 32 green.
- **Nothing deployed:** this repository deploys only by dispatch. The next protection or console deploy must print wrangler 4.130.0 from the lock file.
- **Still open, named:** the remaining items written in the entry below.

---

## 2026-11-26 · DEPLOY-TOOL-PIN-1 — deploys run the lock file's wrangler 4.130.0 · on the branch, NOT merged, NOT deployed

**Founder ruling (2026-11-26 03:05 UTC, « agree with all of them »).** Pin Cloudflare's deploy tool in Séra and platform at the version Shop+ and Boutik+ already deploy with (4.130.0).

**What changed.** Built by the coordinator in its own worktree (`37c9e40`, then the review fixes `3aa3d90`), merged here `--no-ff`.
- `services/protection-service/package.json`: `"wrangler": "4.130.0"` (devDependency). `pnpm-lock.yaml`: +416 lines, additive only (0 removed, no existing resolution moved); the 41 added packages carry the same integrity as Shop+'s lock.
- `protection-deploy.yml`: `pnpm exec wrangler` (3 commands). `ops-console-deploy.yml`: the protection service's lock-file binary `"$GITHUB_WORKSPACE/services/protection-service/node_modules/.bin/wrangler"` (3 commands; the repo root has no wrangler of its own). No argument, stdin pipe, condition or step order changed. Every deploy job runs `pnpm install --frozen-lockfile` first.
- New gate `scripts/gates/deploy-tool-pinned.mjs` (byte-identical in Séra). Over the workflow files it refuses: any line that runs wrangler through a download runner (npx, pnpx, bunx, pnpm dlx, yarn dlx, npm exec/x) wherever it sits on the line; installing wrangler outside the lock file; any wrangler command (a known subcommand, a flag, or a line continuation after it) not run as `pnpm exec wrangler` or a lock-file binary; a wrangler action. Only whole-line comments are skipped. Over the manifests: a range instead of one exact version, two packages pinned differently, workflows that call wrangler while no package declares it. It exits 2 when it sees no wrangler command at all.
- `run-gates.sh`: `capture` accepts an exact expected exit code (as Séra's already did), so « saw nothing » (2) is told apart from « found a violation » (1). 14 negative fixtures (one per refusal and per call form) plus the positive and the nothing-seen case.

**Evidence.** Gate on main's workflows: 6 violations, exit 1. On the branch: 6 commands, all from the lock file, exit 0. It also reads Shop+'s and Boutik+'s workflows clean (7 and 9 commands), so it has no false refusal on the forms in use. Each new rule was mutation-tested on a scratch copy (anchor matched once): narrowing the comment rule, removing the install rule, the flag-first form, the continuation form or a subcommand each turned its fixture to exit 0 or 2. Narrowing the download rule alone stays at exit 1 because the lock-file rule also refuses those lines (two rules cover them). Board of record (`TURBO_CONCURRENCY=1 bash scripts/run-gates.sh` on `3aa3d90`): ALL GATES GREEN — protection-service 51 tests, ops-console 84, Playwright 10, 20 negative fixtures failed with exit 1 and the nothing-seen case with exit 2. All three workflow files parse as YAML.

**Verifier.** One fresh-context pass over both repos, handled once: 1 blocker, 0 major, 3 minor, 4 notes.
- Blocker, fixed: the console's Pages deploy line began with a quote, so the YAML read it as a quoted string and the whole file stopped parsing (GitHub would have refused to run the console deploy). It is a block again.
- Minor, fixed: npx hidden inside quotes or backticks counted as a lock-file call; download runners were caught only before a listed subcommand; the comment strip cut at the first « # » even inside a string.
- Notes: the two refusals with no fixture now have one. Installing wrangler outside the lock file is now refused. Still open: a `…/node_modules/.bin/` path is not checked to belong to a package that declares wrangler, and the gate does not check that the step's working directory resolves the binary. Both today resolve to 4.130.0 (checked by hand), and a wrong one fails loudly at deploy time.
- Not re-inspected.

**Release.** A merge changes no live Worker or page. The next protection or console deploy must print wrangler 4.130.0.

**Still open (not in this slice).** Pinning GitHub actions to commit SHAs; `permissions:` blocks on the deploy jobs; the workflow change that attaches deploy jobs to the `production` environment (HELD for the founder); deploying only from `main` (it changes the release order).

## 2026-11-26 · O1 fund desk DEPLOYED on the founder's « go » — console first, then the fund service

**Founder order (2026-11-26 04:24 UTC).** « go », answering « Putting the fund service live and updating the libraries both still wait for your go », then 04:26 « i want to approve the deploy here and you will deploy it ».
- **Order kept.** The receiving side first: Boutik+'s fund desk (B1, refuses a 0-franc claim and names the refusal) merged and published (Boutik+ expo-preview 260 green) BEFORE this service could answer `zero_claim_amount`. Then the console, whose own form refuses 0, then the service.
- **ops-console-deploy 4 green** on `main` `09c366c` (Pages project found, deploy uploaded).
- **protection-deploy 5 green** on `main` `09c366c`: « PROVENANCE OK — live protection Worker is 09c366c7864ac758b7cb2989ed8448e994680397 speaking canon 1.2.0. » The ops key was re-armed from the repository secret, piped.
- **Undeployed changes shipped:** only this slice. Since the last deploys (`142f4f7` for the service, `5cfbd69` for the console), the only commit under `services/protection-service` or `apps/ops-console` is `e2a112a`.
- **Not done before deploy, said plainly:** the one-time read that the fund book's stored counters match its rows (Open, above). It needs the founder's ops key, which never leaves him. Not a new risk: a row left ahead of its counter by an old torn write is overwritten by the next act under the old code and the new code alike, and the new code makes no new tears. It stays open.
- **Approval gate:** neither deploy job carries `environment: production` yet (that workflow-only slice is held), so GitHub asked for no click. The founder's word in the project chat is the approval.
- **Deploy tool:** these two workflows still run `wrangler@4` unpinned (this run: 4.168.0). Pinning it at 4.130.0 is founder ruling D-6, approved and not yet built here.

---

## 2026-11-26 · O1 fund desk MERGED on the founder's approval (PR #1)

**Founder order (2026-11-26, 03:50 UTC).** « you merge PR 1 » — on pull request #1, the fund desk slice, after its checks were green and it was up to date with `main`.
- **This repository:** `main` `58d2695 → 09c366c`, a merge commit of PR #1 (head `4e7723d`, which held the lane commit `e2a112a`, the Wave 0 journal entry and the O1 journal entry). `main` had not moved between the approval and the merge; `main`'s tree equals the PR head's tree.
- **CI:** gates on the PR head `4e7723d`: green (protection-service 51/51, ops-console 84/84, Playwright 10/10, ALL GATES GREEN). ci 30 on `main` `09c366c`: green.
- **No deploy workflow was dispatched.** The protection service and the ops console run their deploys only by dispatch. Their release waits on the Boutik+ fund desk refusing a 0-franc claim (lane B, slice B1) and on the founder's « go » for each deploy.
- **This entry** is on the designated branch only; it reaches `main` with the next merge the founder approves.

---

## 2026-11-26 · O1 — fund desk: every fund write lands whole; money fields read as written · on the branch, NOT merged

**Order.** Wave 1, back-office lane (O), one slice in this repository. Lane commit `e2a112a` (from `main` `58d2695`), merged with `--no-ff` onto the designated branch so the lane commit keeps its sha.

**What changed.**
- **Protection service (fund book).** Opening a claim, advancing it and declaring the fund each commit their change, sequence counter, replay receipt and journal rows in ONE atomic storage write. A declaration writes at most 8 keys, far under the 128-key batch limit. The solvency a declaration journals is derived in memory from the new declaration with the same arithmetic `GET /fund` uses, and a test pins that the two agree. The buyer-refund record for a seller fault stays inside the claim's own write, unconditional, and no solvency read sits on its path (B+I-13 unchanged).
- **A claim cannot open at 0 francs:** `POST /claims` with `amountFcfa` 0 answers 400 `zero_claim_amount`. A declaration still accepts 0, because an empty fund is a true fact and no spec text says otherwise.
- **Ops console.** The claim amount, the balance and the opening capital are text fields with the numeric keypad, read digits only (trim, `/^\d+$/`, safe integer), the same rule Boutik+ uses. A claim opening refuses 0. An empty opening capital means "not declared", never 0. No new string: refusals use `fonds.error_form_incomplete` (register `neutral`).
- **Not changed:** money rules, the claim ladder, one claim per order, contract shapes, events, `http.ts`, package files, the lock file, workflows, the i18n catalog.

**Proof (lane, re-run by the coordinator).**
- A whole-write suite fails every storage write boundary over a stand-in no kinder than real storage (bounds written at the top of the file), then reloads and retries. Every act lands whole or not at all.
- fund-book e2e covers the zero opening, and requests with a missing or empty key on read and write routes when the secret is absent or empty: exact 401 body.
- A seam test drives the console's own fund port against the real service bundle under Miniflare (declare, open, review, resolve with a payment reference, load) and asks the service's own `/claims` and `/journal` for the outcome.
- A fund-desk walk in Chromium against the real bundle (ports 4275–4276, added to the Playwright config; 4273/4274 untouched).
- Lane mutations: 11, each anchor matched once, each red, each restored byte-identical.
- **Coordinator re-run:** protection-service 51/51, ops-console 84/84, typecheck green. `main`'s product code turns the new boundary and zero tests red. The key-guard mutation went red and was restored byte-identical. Boutik+'s fund-desk screen proof passed 2/2 against this bundle.
- **Board of record** on `e2a112a`: `pnpm build`, then `TURBO_CONCURRENCY=1 bash scripts/run-gates.sh` → ALL GATES GREEN (Playwright 10/10).

**The one independent verification pass** (given the order's spec quotes, the diff and the definition of done): **0 blocker, 0 major, 0 minor, 5 notes.** Its own mutations all went red: the whole old fund code, the key length guard, solvency computed before the write, the money input as a number field, and the parser back to plain coercion. The notes were handled once, with no change needed:
1. Rows written before this change are not re-checked against their counters. This is out of the order's scope; see Open.
2. With one write per act, the "landed, then retried" branch of the boundary suite cannot occur. Duplicate and replay stay covered by fund-book e2e.
3. The console refuses a 0-franc claim itself, so its mapping of `zero_claim_amount` is a backstop. Both are kept.
4. A 0-franc claim with a Séra fault now answers `zero_claim_amount` before the routing refusal, in the same position as `invalid_amount`.
5. The walk clears the feedback area between tries, which makes it stricter. Rows from one declaration share one timestamp.

**Open.**
- Before the protection service is deployed: a one-time read that the fund book's stored counters match its rows.
- Release order: Boutik+'s own fund desk must refuse a 0-franc claim and name the refusal before this service is deployed. Today it would show its "could not reach" sentence. That small Boutik+ follow-up comes first, then the service and console deploys, each only on the founder's « go » through the `production` gate.
- Other follow-ups are on the coordinator's board.

**Where it stands.** On the designated branch, in a pull request to `main`. Not merged, not deployed. Merging deploys nothing: this repository's two deploys run only by dispatch.

---

## 2026-11-26 · Wave 0 MERGED on the founder's « go » (RÈGLES-UNIFIÉES-1)

**Founder order (2026-11-26, 03:00 UTC).** « you can go » — on the Wave 0 report (RÈGLES-UNIFIÉES-1 in all five repositories; LOCK-LABELS-1 in Shop+, which also carried the 2026-10-02 journal commit `90e3653`).
- **Order kept:** platform-contracts first — `main` `7459af0 → 17c2357` (fast-forward), **ci 164 green** — then the four apps, each `main` fast-forwarded to the commit the report named.
- **This repository:** `main` `430dd17 → 58d2695` (fast-forward). **ci 28 green.** Its two deploys (ops console, protection service) run only by dispatch; none was dispatched.
- **No deploy workflow was dispatched.** The change is docs and lock-file labels only; the publish runs that a push to `main` starts re-published unchanged code.
- **This entry** is on the designated branch only; it reaches `main` with the next merge the founder approves.

---

## 2026-11-26 · RÈGLES-UNIFIÉES-1 — CLAUDE.md and AGENTS.md identical in all five repositories, with the 2026-11-25 order · on the branch, NOT merged

**Founder order (2026-11-25).** « I want it to act as a coordinator that will create 2-3 tasks agents that will be working safely and securely coordinating with each other for it to move faster. Make sure they are working safely and securely and always coordinating with other. »

**What was wrong.** The rules files had drifted: Shop+ carried every founder order up to 2026-09-09; Boutik+ and Séra lacked the 2026-09-09 order (plain-words reports); platform-contracts lacked the 2026-08-14 and 2026-09-09 orders; platform had neither file.

**What moved (docs only).** Base: Shop+'s `CLAUDE.md` (main `76bbb96`). Two edits, nothing else: (1) the 2026-11-25 order inserted in §6bis directly after the 2026-09-09 block and before « When you have enough information to act, act. »; (2) in the 2026-08-14 block, the first « How it binds » bullet now reads « Delegation is bounded … For building work, the 2026-11-25 order sets the team: one coordinator and up to three task agents, under its rules … » in place of « One subagent, or none. ». The result is written as `CLAUDE.md` and `AGENTS.md` in platform-contracts, boutik-plus, shop-plus, sera and platform (created there).

**Evidence.** `cmp` of every pair silent; `md5sum` of all ten files: one hash, `b87d9a8ed374002469d213a023163975`. `diff` against Shop+'s old file: exactly the inserted block and the one replaced bullet. No code, pin, workflow or test changed.

**On merge.** Docs only, but a push to `main` re-runs the publish workflows with unchanged code: the buyer site and the reseller app (Shop+), the rider app (Séra), the supplier app (Boutik+). Merge order on « go »: platform-contracts first, then the four apps.

**Baseline board (2026-11-26, before this slice, `TURBO_CONCURRENCY=1 bash scripts/run-gates.sh`):** ALL GATES GREEN (Playwright 9/9).

**Verifier (one fresh-context pass, given the amendment text, the five diffs and the definition of done).** 0 BLOCKER · 0 MAJOR · 1 MINOR · 4 NOTE. It rebuilt the expected file itself from the base and the amendment: all ten files match it byte for byte (one blob, `f7dcb08`); the only change is the inserted block and the one bullet; each commit touches only the two files. Handled once: MINOR — in Shop+ this branch also carries LOCK-LABELS-1 and the 2026-10-02 journal commit `90e3653`, so the report names them as part of the Shop+ batch. NOTES, journalled, not changed (the text is the founder's, inserted verbatim): the new order's « only lane, status and a neutral slice name reach the journals » is read as limiting what passes from the board, while §6bis 2026-09-09 still keeps the full technical record here, without finding ids or open holes before deploy; the heading says « two or three » where the body says « up to three »; platform now inherits the base's model-calibration heading and §4's « three apps = three repos » sentence. This journal entry lands before the report, so the reported tip includes it.

---

## 2026-09-30 · PROFIL-PUBLIÉ MERGED AND DEPLOYED on the founder's « go »

**Founder order (2026-09-30).** « go » — on the report of the entry below; this console went last, as the report named.
- **Merged** `main` `142f4f7 → 5cfbd69` (fast-forward), **ci 26 green** (Playwright 9/9 inside it).
- **Deployed: ops-console-deploy 3 green** — the build step's env read back from its log: `VITE_PROFILE: production` and the protection base set; turbo « cache miss, executing » for both packages (a real build, not a replayed one); Pages deployment complete.
- **Not verified from here:** the live page itself — this session's network refuses the Pages host (proxy 403). The evidence is the deploy log above plus `profil-publie.spec.ts` on a build made the same way. His eyes on the live console are the last check.

---

## 2026-09-30 · PROFIL-PUBLIÉ (founder ruling « No live pages should show any test mode banner. Retire them. ») — the published ops console shows no preview ribbon and no sample records · on the branch, NOT merged, NOT deployed

**Before.** The console deployed on Pages (`ops-console-deploy` run 2, 2026-08-06) showed « APERÇU — BAC À SABLE » (or « Aperçu — autorisation exceptionnelle » / « Aperçu — échelle de refus ») over SAMPLE records on four desks: the fund book (without its base URL), the moderation queue, a break-glass case naming two operators, and a refusal ladder of buyers. Taking only the ribbon off would have passed those samples off as real records.

**Now.** `src/main.ts` reads `VITE_PROFILE`; unset = the preview (vite dev, and the build `shell.spec.ts` walks), which keeps its ribboned samples. The deploy's build step sets `VITE_PROFILE: 'production'`, and there a desk with no live source shows the honest empty shell the other four desks already showed (« Aucune donnée — cet établi n'est pas encore branché. »); the fund book stays live when `PROTECTION_BASE` is configured.

**Evidence.** New Playwright spec `e2e/profil-publie.spec.ts` against a second build made the deploy's way (VITE_PROFILE production, no base) served on :4274 (a second `webServer`; `dist-publie/` ignored): (1) the deploy's build step carries the literal; (2) each of the eight desks, reached by its nav button, has no ribbon, no « bac à sable »/« aperçu » words, no sample surface, and shows the empty shell. Red first (fonds desk wore the ribbon), green after; the seven `shell.spec.ts` walks unchanged and green (**9/9**). Platform board on the final tree: **ALL GATES GREEN** (ops-console 67 unit, Playwright 9/9, protection-service 43). Mutations KILLED: P1 the deploy sets no profile · P2 the console is always the preview · P3 the three sample desks show on the published profile · P4 the sample fund book shows on it (anchors matched once, restored byte-identical).

**Verifier.** The one pass for this build is recorded in Boutik+'s journal. No blocker. Here: two stale comments corrected (the deploy workflow header and `main.ts` said an unconfigured Desk 1 shows its ribboned sample).

**Not changed.** The desks' views, their sample builders and their tests; the fund book's live road. The ribbon's label still ships as data inside `@platform/ui-tokens`; nothing on the published profile renders it. Deploying waits for his word.

---

## 2026-08-06 · FONDS — MERGED + DEPLOYED (founder order « merge and deploy »)
- **main** = `596064a` (fast-forward from `397d667`; the FONDS slice `89b2716` + the Pages-bootstrap fix).
- **Worker LIVE and PROVEN:** `https://protection-service.ilboudobernard2.workers.dev` — the F9 assertion passed from CI: « health 200 — live canon=1.2.0 release=89b2716… PROVENANCE OK ». Bindings confirmed in the deploy log: `env.FONDS (FondsDO) Durable Object` + `env.PROTECTION_CONSOLE_ORIGIN Environment Variable`. `PROTECTION_OPS_SECRET` uploaded via piped `wrangler secret put` (« ✨ Success! »), founder-held, never in any bundle.
- **Console LIVE:** Cloudflare Pages project `platform-ops-console` (created by the workflow on first run — `pages deploy` does NOT create a missing project; that was the first dispatch's failure). Production URL `https://platform-ops-console.pages.dev`; this deployment `65fff836.platform-ops-console.pages.dev`.
- **⚠ EXACT-ORIGIN CORS:** the Worker allows exactly `https://platform-ops-console.pages.dev`. Opening the console at a **deployment-specific** `<hash>.platform-ops-console.pages.dev` URL leaves Desk 1's browser calls refused by CORS while everything else looks fine. Use the production URL.
- **Deploy order respected:** Worker (with the console origin var) BEFORE the console build that calls it.
- **Two config failures on the way, both configuration not code, both fixed by the founder:** `CLOUDFLARE_API_TOKEN` absent in THIS repo (each repo carries its own copy; the founder minted a new token rather than rolling the one the other repos use), then `PROTECTION_BASE`/`PROTECTION_CONSOLE_ORIGIN` variables absent — the provenance assertion refused to report success without a URL to check, which is exactly its job.
- **NOT verified from the build container:** its egress proxy 403s both `workers.dev` and `pages.dev`, so no live probe ran from here — the CI-side assertion is the evidence for the Worker. Whether the console bundle inlined `VITE_PROTECTION_BASE` is INFERRED (the same repo variable was non-empty in a run 3 minutes earlier), not observed. **The founder can tell in one glance:** Desk 1 showing the « APERÇU — BAC À SABLE » ribbon = not inlined (sandbox); Desk 1 showing the key door = live against the Worker.

## 2026-08-06 · FONDS-1/2 — the Protection Fund claims book + Desk 1 goes live · MERGED (see the entry above)

**FOUNDER OVERRIDE, LOGGED (2026-08-06):** Protection Fund claims tooling is E2/E3-adjacent work started before E1 closes — built on the founder's explicit « You can start working on them » after the CTO's written proposal (offline money, in-software claim). The founder also ruled the fund's MONEY moves OFFLINE: opening capital and claim payouts are manual; software records claims and dated balance declarations so pilot loss is measured (§12 ⏳ « seed conservative, calibrate to pilot loss »).

- **What was built.**
  1. `services/protection-service` — the FIRST deployable service in this repo: one Worker, one singleton `FondsDO` (`idFromName('fonds-de-protection')`), one Bearer door (`PROTECTION_OPS_SECRET`, fail-closed, uniform 401, constant-time compare mirrored from `@boutik/service-auth` — that package is boutik-workspace-only). Routes: open claim · advance claim · list claims · declare fund balance · fund view · journal · /health (provenance-stamped). `pnpm-workspace.yaml` grew `services/*`.
  2. Desk 1 (`fonds-de-protection`) in the ops console is LIVE — the fourth live desk. Sandbox preview (ribboned, read-only, figures derived through the REAL fund core via the new `@platform/protection-service` workspace dep — the preview cannot drift from the book's arithmetic) and an HTTP mode when `VITE_PROTECTION_BASE` is configured: key door (key in page memory only, never bundled/stored), claims by faultClass, state advance, balance declaration.
  3. Two dispatch-only deploy workflows: `protection-deploy.yml` (wrangler + piped `secret put` + the F9 provenance poll against repo var `PROTECTION_BASE`) and `ops-console-deploy.yml` (Vite → Cloudflare Pages `platform-ops-console`). First-run notes are in the workflow headers.
- **The laws, enforced and TESTED (28 service tests + evolved console suites):**
  - **B+I-13 under fire:** with the fund driven to CRITICAL, a seller-fault claim STILL records `refundRequired` with literal `buyerPriority: true` — no code path from solvency to the refund record.
  - **Desk 2 routing:** `faultClass: 'sera'` is refused BY NAME (422, `instrument: custody_liability_claim`) — « Séra's own instrument, separate from the fund ».
  - **B+I-12:** no seller balance/debit/reserve surface anywhere (asserted on the wire).
  - One claim per order first-wins · forward-only states · `resolved` REQUIRES a `settlementRef` (the offline payment's reference — the founder-ruling link) · declarations append-only with idempotent replay · restart persistence on real workerd.
- **SAFEST DEFAULTS, FLAGGED (⏳ §12 sizing open — no invented numbers):** solvency derives from arithmetic only — `null` until a balance is declared (never a fake HEALTHY), `CRITICAL` iff balance < committed claims, else `HEALTHY`. **WATCH/RESTRICTED are UNREACHABLE** until the founder closes the sizing decision; the wire says so (`solvencyNote`).
- **NAMED DEBTS:**
  - **Maker-checker deferred** (§9.1) — the founder is the sole operator; a second-identity approval today is theater or a dead end. Mitigations: nothing moves a franc (declarations record external facts), every write journalled, declarations keep full history. Revisit when a second ops identity exists.
  - **Actor identity** is the constant `ops:protection:fondateur` (the secret IS the founder's identity today).
  - **Claim-state vocabulary** stays the LOCAL `protection-claim-states.v1` (carried verbatim from `@boutik/fulfillment-service`) — canon's `ProtectionClaimSchema.state` is a bare string; a canon enumeration remains a founder decision.
  - **No producer wires yet:** Séra services have no deploy workflow, so no pickup-refusal signal exists in production — claims enter through the operator door; producer intake is a later slice (deploy-order law respected by construction).
- **Evidence:** full gate board green (typecheck · vitest 60/60 console + 28/28 service · zero-hardcode + negative · copy-lint 118 entries clean + 3 negatives firing · lockfile · drift-check + negatives · Playwright 7/7 incl. the new Desk 1 spec: law line renders FIRST, figures to the franc, groups by faultClass, no lever in sandbox).
- **NOT armed by this merge:** nothing deploys until the founder dispatches the two workflows and sets `CLOUDFLARE_API_TOKEN` / `PROTECTION_OPS_SECRET` (secrets) + `PROTECTION_BASE` / `PROTECTION_CONSOLE_ORIGIN` (variables). Until then the console's Desk 1 renders the ribboned sandbox and the Worker (if deployed keyless) refuses everything — fail-closed, not broken.

### FOUNDER RULING (2026-08-06) — « On the money question the answer is the coverage list » — ⏳ CLOSED
The which-faultClasses-count question is decided: the **§6 coverage list** (« payment/refund fees · failed pickup attempts · seller-fault return logistics · approved buyer goodwill · unrecovered operational loss ») governs `committedClaimsAmountFcfa`, not the Desk 2 routing table. Implemented as versioned policy DATA (`FUND_COMMITMENT_POLICY_V1`, fund-core.ts): **seller COUNTS · platform_system COUNTS** (« unrecovered operational loss » — the one class where the two documents diverged; resolved in the coverage list's favor) · **unresolved COUNTS** (conservative until reviewed) · **buyer does NOT** (a buyer-FAULT claim is the forfeit case; « approved buyer goodwill » is an approved payout, not a fault — record one under platform_system) · **payment_provider does NOT** (provider arrangement) · sera stays refused at the door. An unknown class defaults to counting. Tests pin every branch (unit) and the wire behavior (e2e: open buyer claim commits ZERO; seller claim counts to the franc; closing a seller claim removes exactly its amount; closing the buyer claim changes nothing). Playwright Desk 1 figures updated to the ruling (committed 8 000 · available 92 000). Also tightened per re-verifier note 1: the trailing-space e2e now pins 201 + the trimmed id exactly.
⚠ Honest observation (corrected after verifier round 3): one service-suite failure occurred on the first local run after this edit round, uncaptured, then 18+ consecutive green runs. An earlier revision of this entry claimed « if it recurs in CI the capture will say which assertion » — **that mitigation could not fire for the cache-shaped failure mode round 3 then demonstrated** (CI caches only the pnpm store, never `.turbo`, so CI cannot reproduce a poisoned turbo cache). The run-1 failure itself remains strictly unexplained (`pretest` re-bundles on every direct `pnpm test`, so the demonstrated turbo mechanism does not obviously cover it); capture discipline is in place, and the mechanism that COULD silently corrupt the artifact is now closed (next paragraph).

### Verifier round 3 (fresh-context, on the coverage-list diff) — 1 BLOCKER → fixed by its own prescription, attack replayed
- **BLOCKER (FIXED):** `turbo.json` declared `outputs: ["dist/**"]` for a `build` task that ran only `tsc` — the worker bundle at `dist/worker/worker.mjs` (the exact path `wrangler.toml` deploys) was produced by `pretest`, so the turbo cache tar snapshotted WHATEVER bundle was lying there. The verifier demonstrated, twice, a warm-cache replay REVERTING the bundle to pre-ruling money semantics under a green-looking board. **Fix:** `bundle:worker` is now part of the `build` script, so the cached artifact is always built from the same sources the cache hashed. Proven by replaying the verifier's attack: a deliberately poisoned bundle at the wrangler path is overwritten by the warm-cache replay with the correct policy-carrying artifact (grep `fund-commitment-policy.v1` = 1 after replay). The governed paths were never exposed (CI runners are cold; `protection-deploy.yml` re-runs `bundle:worker` explicitly with the provenance stamps, after `pnpm build` — its later bundle wins, stamps intact).
- **Round-3 confirmations on the ruling itself:** translation faithful, no smuggled interpretation (its challenge on « payment/refund fees » held: a cost category riding inside seller-fault amounts, not a fault attribution); B+I-13 untouched (policy referenced ONLY by the displayed committed/solvency figures); mutation kills verified at all three layers (unit, e2e, Playwright) for both `buyer→true` and `seller→false` flips.
- **Named residual (round-3 note 2):** the goodwill mapping (« approved buyer goodwill » → record under `platform_system`) is comment-and-journal only — nothing mechanical stops an operator recording a goodwill payout as `faultClass=buyer`, which would understate committed. Acceptable at this granularity; revisit when goodwill gets its own surface (`goodwill.granted.v1` exists in canon).

### Verifier round 1 (fresh-context, 2026-08-06) — NOT MERGEABLE → fixed → re-verified
The verifier (given only the quoted specs, the diff `397d667..4dcc4e0`, and the DoD) returned **2 blockers + 6 notes**; it explicitly confirmed clean: B+I-13 mutation-killing test, no-debit surface, sera-smuggling probes, arithmetic-only solvency, fail-closed auth, workflows' secret handling, and that the evolved guards still discriminate.
- **Blocker 1 (FIXED):** the e2e shared ONE DO-persist dir across concurrent Miniflare instances — workerd `SQLITE_BUSY` killed 19 tests on 1 of the verifier's 5 runs. Each instance now has its own dir; only the restart test reuses one, after disposing its predecessor (that reuse IS the durability assertion). 5/5 consecutive full runs green after the fix.
- **Blocker 2 (FIXED in mechanics; money question FLAGGED to founder):** `committedClaimsAmountFcfa` counted claims the fund can never pay (Desk 2: « Buyer fault → Buyer forfeits ») and such claims had NO honest exit — `resolved` demands a payment reference that will never exist. Fix: local claim-state vocabulary **v2** adds the terminal `closed_no_payout` (from opened/under_review, REQUIRES a stated reason, excluded from committed, terminal forever); console grows the matching « Classer sans paiement » action. **What was NOT decided (⏳ for the founder):** which faultClasses count toward `committedClaimsAmountFcfa` — Desk 2's routing (buyer forfeits · provider arrangement · platform loss account) vs §6 coverage (« payment/refund fees · approved buyer goodwill · unrecovered operational loss ») pull in different directions. Interim safest default: EVERY open claim counts (conservative — solvency errs toward CRITICAL, never away), flagged in `fund-core.ts`.
- **Notes fixed:** ZodError-on-the-wire → uniform 400 with trimmed ids (+ test) · missing-`commandId` declaration → 400 (+ test) · console never silently drops unrecognized money records (counted + visible warning) · `CSS.escape` on the row selector · declaration `commandId` minted at form RENDER so a double-tap replays idempotently · `protection.capitalized.v1` journalled ONLY when opening capital is declared (routine declarations journal as local `fund:declare`) · new structural guard `fonds-key-discipline.test.ts` (no persistence API may ever touch the fonds surface; key stays a module variable, cleared on 401).
- **Note deferred (named debt):** the live key door + recording actions are not driven end-to-end through a browser against a real Worker — sandbox is Playwright-covered; the HTTP adapter is covered by the service e2e shapes it consumes. A console-against-miniflare harness is a later slice if the founder wants it.
- Evidence after fixes: gate board fully green; service suite 35/35 × 5 consecutive runs; console 67 unit tests + 7/7 Playwright.

## 2026-08-06 · AUDIT-B+1 F12 — the copy-lint learns administrative register, and the pin is GATED · DONE (branch)
- **What changed here:** `@platform/i18n` re-pinned to `199bc2ab` (canon), plus a new negative fixture `catalog.administrative-register.json` wired into the gate board.
- **Why the pin alone was not enough (verifier round 2 blocker).** Canon carried the new word list while every app still resolved the OLD package, so the lint was unchanged for users and the journal said DONE. The pin lives in **two places per repo** — the root `package.json` AND each workspace package's own; moving only the root reports success and changes nothing.
- **Why the fixture (verifier round 3 blocker).** The existing negative fixture violates « Veuillez » and « séquestre », which are in BOTH the old and new lists — so it discriminates nothing, and a pin regression left the board GREEN while the bureaucratic escape passed again. **Proven by execution.** The new fixture violates ONLY a token F12 added, so reverting the pin makes it stop failing and turns the board RED. §4: enforced by construction, not by discipline.
- **The list RETREATED on evidence before shipping.** A verifier found honest sentences the first list refused — « Pas de formalité compliquée. », « Sans formalités : votre boutique est prête. », « Suivez l'instruction du livreur. » Negation copy is the promise this platform makes to an informal-sector seller. `formalité(s)`, `procédure(s)` and bare `instruction` were REMOVED; the escape is caught by the phrase « cours d'instruction » instead. Those four sentences are now CONTROLS in the canon tests.
- **Evidence:** every catalog in this repo lints clean through the newly installed package; gate board green with the new negative fixture failing for the right reason (« cours d'instruction »).
- **⚠ MERGE ORDER:** the pin references a `platform-contracts` commit that is on the branch only. **platform-contracts merges to main BEFORE this repo does**, or the pin dangles.

## WO-OPS-0 — stand up `platform`, the ops console — TIER: AMBER — **IN REVIEW (do NOT merge)**

**Founder decision D22** (ratified 2026-07-11): the cross-app ops console lives
in its own repo, `platform` — the home canon's Part 9 called for and the
decision register marked *"Undecided — ops functions are specified but
homeless."* D22 closes that flag. This repo **consumes** canon; it never defines
it, and it never writes another domain's database.

### CTO rulings taken this slice (in-session via AskUserQuestion, 2026-07-13)

These are **CTO rulings — overturnable by the CTO, NOT founder rulings.** The
founder ruled on neither; under the directive-provenance law a founder directive
exists only as a founder-labelled paste in-session. I stopped and asked rather
than guess, and the CTO answered. (Earlier drafts of this file mislabelled these
"founder rulings" — corrected 2026-07-13.)

1. **Canon pin sha** — the WO reserved this pick to the founder ("THE FOUNDER
   SUPPLIES IT — if it is not in this paste, STOP AND ASK. Never guess a sha").
   It was not in the paste, so I stopped and asked; the CTO supplied it.
   **CTO ruling: pin `4440ce0f217372051d9876cf6aaefda8d006a3ba`** (canon
   **v0.9.1**; its canon commit message records "founder review passed"). All
   `@platform/*` in `apps/ops-console/package.json` + the `pnpm-workspace.yaml`
   overrides are pinned to it. (Current `origin/main` `3ed4e93` was the
   alternative — byte-identical in `packages/` and `assets/icons/`, differing
   only in JOURNAL.md; sera pins the older `fa2ff2` = v0.9.0, which does NOT
   carry the 29-icon set, so sera's pin could not be reused.)

2. **Audit vocabulary — CTO ruling** — canon has `EventEnvelopeSchema`
   (`actor`·`serverTime`·`command_id`·`correlation_id`·`aggregateVersion`·
   `version`) but its **closed `EVENT_NAMES` registry contains no ops / audit /
   maker-checker command event**, and canon explicitly forbids inventing event
   names — refusing to invent one was correct. **CTO ruling: consume
   `EventEnvelopeSchema` verbatim; the ops action-type ("what") is a QUARANTINED
   LOCAL CLOSED UNION — a NAMED DEBT (`src/ops-action.ts`), to be derived later
   from commands that actually exist.** Implemented as `OpsActionType` (one debt
   sentinel today — `'pending:no-ops-command-defined'`, explicitly not a
   command), consumed by `src/maker-checker.ts` (`IssuedCommand.action`) and
   `src/audit-log.ts` (`AuditEntry.action`). **⏳ DEBT:** when canon names an
   ops-command vocabulary, derive the union's members from the commands that
   actually exist and retire the sentinel. Not this repo's to define — this repo
   consumes canon.

### Safest default applied (a default I took; flagged)

- **No `platform`/ops theme exists in `@platform/ui-tokens`** (only
  `boutik-plus`, `shop-plus`, `sera`). Per `docs/design/components.md` the
  console uses "the same tokens" ink-on-warm-paper. The shell is built on the
  shared/neutral palette (`sharedColour`) — no app accent. If the founder wants
  a distinct ops theme, that is a canon (ui-tokens) change, not this repo's.

### What was built — the shell and the spine only

- **The skeleton**, mirroring sera's app repos: pnpm workspace · TypeScript
  strict · vitest · Playwright · `scripts/run-gates.sh` · CI on push. The
  ops-console is vanilla TS + Vite, **zero framework** (mirrors sera's
  `apps/dispatch-console`).
- **The eight desks as hash ROUTES** (`src/desks/*.ts`, one file per desk,
  canon order Desk 1→8), each with the honest empty state « Aucune donnée — cet
  établi n'est pas encore branché. » **No desk is wired to real data; no command
  exists.** The law heads every desk file + README verbatim.
- **The maker-checker primitive** (`src/maker-checker.ts`) — same-identity is
  UNREPRESENTABLE: a type-level impossibility (`DistinctChecker` collapses the
  checker parameter to `never` when checker == maker) **and** a runtime refusal
  (string-compared ids throw `MakerCheckerSameIdentityError`). Both proven.
- **The audit-log primitive** (`src/audit-log.ts`) — append-only: who
  (`envelope.actor`) · what (`action`) · why (`reason`) · when
  (`envelope.serverTime`) · against which entity (`entity`) · with what evidence
  (`evidence`). Entries are deep-frozen and the store is a private `#field` with
  no remove/delete/update affordance. Mutation and deletion both refuse.
- **The 29-icon set** consumed byte-verbatim from canon (copied into
  `apps/ops-console/assets/icons/`; `src/icons.ts` generated by
  `scripts/gen-icons.mjs`); `test/icons.test.ts` proves each embedded glyph's
  sha256 == the canon manifest.

### Evidence (grounded in this session's tool results)

- `pnpm typecheck` — green. Includes `tsc -p tsconfig.typetest.json`; the
  same-identity `approve` is rejected with **`TS2345: Argument of type
  'Actor<"alice">' is not assignable to parameter of type 'never'`**. A probe
  without the `@ts-expect-error` directive fails to compile (guard bites); with
  the real directive present, typecheck is clean → the compile-impossibility is
  real, not a passing directive on nothing.
- `pnpm test` — **20 passed** (icons 4 · audit-log 4 · maker-checker 5 ·
  catalog 4 · desks 3). `vite build` green (18 modules, 17.15 kB bundle).
- `scripts/run-gates.sh` — **ALL GATES GREEN**: zero-hardcode (15 src files, no
  literals) · copy-lint (11 entries, 0 violations) · drift-check (11 canonical
  docs match v0.9.1) · Playwright (3/3: shell boots on tokens, eight routes
  render honest empty states, unknown route falls back). Every negative fixture
  failed with exit 1 exactly (zero-hardcode, copy-lint, drift-check).

### Fresh-context verifier (CLAUDE.md §6bis + WO VERIFIER MANDATE)

A verifier subagent with no memory of the build attempted the subversions
itself and returned **OVERALL PASS**: (A) same-identity `approve` fails to
compile (`TS2345` → `never`) and deleting the shipped `@ts-expect-error` makes
typecheck fail — the directive guards a real error; (B) the subverted-types
same-identity call throws `MakerCheckerSameIdentityError`, a different identity
is accepted; (C) audit entry field + nested-envelope mutation throw, `pop`/
`delete` throw, no remove/delete/update affordance, length unchanged; (D) no
desk touches real data — the spine is imported nowhere in `src/`, desks render
only the honest empty state. Repo left clean. Verdict verbatim in the packet.

### Isolation-evidence + packet

Cold clone of the committed tip (`383fc2b`, == working HEAD) with an isolated
pnpm store + frozen lockfile ran **ALL GATES GREEN**. Evidence packet:
`_review/WO-OPS-0-review.zip` (README · COLD-PROOF · MAKER-CHECKER-COMPILE-PROOF
· VERIFIER-VERDICT · gates/*). **Not merged.**

### Not done here (out of scope, by the WO)

Wiring any desk to real data · any command that moves money · defining canon ·
writing another repo's DB · inventing an event name. None were done.

---

## WO-OPS-0 — CTO RULING 2026-07-13: **PASS (AMBER) · MERGED**

The CTO read `maker-checker.ts` and `audit-log.ts` line by line and ruled PASS,
authorizing merge under the standard guards (heads agree · not behind main ·
closing commit · packet positively present). Merged to `main` as the closing
commit. Pin `4440ce0` rides (CTO-authorized: the v0.9.2 delta is
packageVersion-only + purely additive ui-tokens — nothing consumed moved; re-pin
next slice). Three findings are recorded as **NAMED DEBTS** — **none fixed in
this slice, by CTO direction.**

**NAMED DEBT ① — the type guard does not survive a service boundary.**
*Executioner: the slice that defines the FIRST real ops command.*
`DistinctChecker<M,C>` bites only when `M` and `C` are LITERAL types. Real ops
actor ids arrive from a session token as `string`, and `string extends string`
is true, so `DistinctChecker<string,string>` collapses to `never` and **every
real call must cast** — after which the RUNTIME check is the ONLY guard. It is
sound, but there is **ONE layer in production, not two.** Correction of the
record: the earlier packet/message framing of "two layers in production" was an
overclaim — the compile-time impossibility is a test/literal-type guarantee, not
a runtime-id guarantee. A future slice must not assume the compiler is watching
when it is not.

**NAMED DEBT ② — `approve()` trusts an invariant it never re-checks.**
*Fix in the same slice as ①.*
`IssuedCommand` is an exported interface; anyone can build one as an object
literal, bypassing `issue()`. `approve()` checks `envelope.actor === checker.id`
but never re-asserts `command.envelope.actor === command.maker.id`, so a
hand-built command carrying a lying maker envelope passes. One line closes it:
`if (command.envelope.actor !== command.maker.id) throw new MakerCheckerError(…)`.
An invariant established by a constructor and not preserved by the type is not an
invariant.

**NAMED DEBT ③ — the drift-check has two anchors and nothing couples them.**
*Executioner: the next canon re-pin (v0.9.2, next slice).*
Deps pin the SHA (`4440ce0`); `scripts/run-gates.sh` pins the STRING
(`--pinned-version 0.9.1`). They agree today by hand; nothing asserts they still
will. Derive the version from the pinned sha, or assert they match, or a re-pin
silently drifts the docs check. Same class as the MAP/OWNED_GROUPS gate-coverage
hole being closed in CANON WO-5.7.

---

## WO-OPS-0.1 — the one re-pin (canon v0.9.1 → v0.9.4) — TIER: AMBER — **IN REVIEW (do NOT merge — founder review)**

CTO directive 2026-07-13. A first re-pin takes the CURRENT canon release: **pin
`04af4b5266d53866a2b6d5800e270d3fffac2b35` (canon v0.9.4** — "the lockfile
URL-form gate (standing law; SSH-form URLs forbidden); founder review passed";
canon moved twice since v0.9.1, this is one re-pin to the current release).

- **DO-FIRST assertion:** `grep -c 'git@github.com:' pnpm-lock.yaml` at 4440ce0
  = **0** (all-https, as the CTO read — asserted, not assumed).
- **Re-pinned** `@platform/{contracts,i18n,ui-tokens}` deps (root + app) AND the
  `pnpm-workspace.yaml` overrides (contracts/kernel-types/ui-tokens) to
  `04af4b5`. Lockfile regenerated. **GUARD (DoD):**
  `node -p "require('@platform/contracts/package.json').version"` → **`0.9.4`**
  (ui-tokens + i18n also 0.9.4). Lockfile: 0 `git@github.com:`, 0 proxy leakage.
- **/docs refreshed** from canon@04af4b5: only **ECOSYSTEM-MASTER-REFERENCE.md**
  and **Ecosystem-Engineering-Execution-Contract.md** moved (D22 rename era);
  both now match the v0.9.4 manifest sha256 exactly. Drift-check green at 0.9.4.
- **Lockfile URL-form gate (NEW, permanent):** `scripts/gates/no-ssh-git-url.mjs`
  — zero SSH-form git URLs (`git@github.com:` / `ssh://git@`) in the committed
  lockfile, with a planted negative fixture that fires (2 hits, exit 1).
  **Relationship:** canon **v0.9.4 carries the STANDING-LAW, authoritative
  version** of this gate; this repo's copy is **defense in depth** on its own
  lockfile — not a redefinition of canon.
- **NAMED DEBT ③ — CLOSED.** The drift-check's version anchor is now DERIVED from
  the installed `@platform/contracts` version (which the sha pin determines):
  `--pinned-version "$(node -p "…version")"`. No hand-kept string. The CLI
  already refuses when `pinnedVersion !== manifest.packageVersion`
  (drift-check.ts L34), so a mismatch fires — **proven** by the planted-mismatch
  negative: `--pinned-version 0.0.0-planted-mismatch` → *"pinned package version
  0.0.0-planted-mismatch does not match manifest packageVersion 0.9.4"* (exit 1).
- **Gates green** (all positives; every negative fires exit 1): typecheck (ui-tokens
  v0.9.4 is additive — consumption unbroken) · 20 tests · zero-hardcode · copy-lint
  · lockfile URL-form · drift-check (derived 0.9.4) · Playwright.

**UNTOUCHED (by CTO direction):** debts ① (literal-only type guard) and ②
(`approve()` maker-envelope re-check) wait for the first-real-ops-command slice —
not fixed early. The spine (`maker-checker.ts`, `audit-log.ts`) is unchanged.
Icons were not refreshed (repo assets, not the pinned package; out of this
slice's scope).

---

## WO-OPS-1a — DESK 3 GOES LIVE: the first real ops command — TIER: 🔴 RED — **IN REVIEW (do NOT merge — founder review)**

Gated on canon WO-5.10. I held until it merged, then the founder relayed the
pin. **Self-anchored by content before a line was written:** `ba6f16d` is on
canon origin/main, is the **v0.9.6** merge ("moderation decision shapes; Boutik
A1 ratified v1; silent + reasonless rejection unrepresentable; ops-only actor —
founder review passed"), and the BUILT package prints `0.9.6` and exports
`ModerationDecisionSchema` + `ModerationReasonCodeSchema` (the six ratified
codes) + `mintCommandId`/`CommandIdSchema`. Re-pinned all three surfaces to
`ba6f16d`; `EventEnvelopeSchema.command_id` stays `z.string().min(1)` (no
breaking change).

**The first real ops command — `moderation:decide`** (`src/moderation/decide.ts`):
- **Payload is canon** `ModerationDecisionSchema` (v0.9.6): two outcomes only
  (approved | changes_requested), a reasonless/silent rejection is
  unrepresentable, `decided_by` must be `ops:moderation:*` — so a **SUPPLIER is
  refused at ISSUE by the schema itself** (no self-moderation).
- **`command_id` is minted by canon** `mintCommandId()` (v0.9.5 rule: UUIDv4 · OS
  CSPRNG · never Math.random) — not fabricated.
- Maker = the reviewing operator; checker = a **second** operator — the
  maker-checker seam on a franc-adjacent action. A **supplier is refused at
  APPROVE** too (checker validated through canon's rule; canon models only the
  decider, so the checker's ops-actor requirement is the platform seam's).
- **`OpsActionType` grew** to its first real member `'moderation:decide'`; the
  `pending:*` sentinel is retired (the named debt paid). Canon still names no ops
  event; `'moderation:decide'` is a LOCAL closed-union label.

**NAMED DEBTS — this slice was their executioner:**
- **① CLOSED (documented).** Written down here and in `decide.ts` /
  `test-d/moderation-decide.type-test.ts`: `DistinctChecker` bites only for
  LITERAL ids; real operator ids are runtime `string`, where the type guard is
  VACUOUS — **production rests on the runtime identity check alone.** Proven on
  the REAL command under a full `any` bypass (`moderation-decide.test.ts` "DEBT
  ①" → throws `MakerCheckerSameIdentityError`). One layer in production, not two.
- **② CLOSED (fixed).** `approve()` gained one line:
  `command.envelope.actor !== command.maker.id → throw`. A hand-built
  `IssuedCommand` with a lying maker envelope is refused (`moderation-decide.test.ts`
  "DEBT ②").

**Desk 3 is LIVE.** The router renders the moderation queue (pending / decided,
reasons verbatim in French Voice) from a **preview (bac à sable) that exercises
the REAL command path** — the approved/changes rows are genuine two-operator
issue→approve results, not fabricated. No boutik DB is read (a real source is a
later slice). The **other seven desks stay honest shells**, proven structurally
(`test/desk-isolation.test.ts`: every desk descriptor imports only `./types`;
the queue is wired only by the router under the `moderation` id) and in the e2e
(the seven show the empty shell, zero `.mod-queue`).

**RED ceremony:** adversarial tests written and run RED *before* implementation
(`moderation-decide.test.ts`, 8 tests: supplier refused at issue + approve,
maker≠decided_by, debt ① runtime, debt ② forged envelope, reasonless refused,
verbatim reasons, minted UUIDv4). 32 tests + typecheck (incl. the type-test)
green; warm run + clean-HOME cold proof (auth line shown); zero-hardcode (19
files) · copy-lint (22 entries) · lockfile URL-form · drift-check (derived
0.9.6) · Playwright (4/4) all green, every negative exit 1. Icons byte-stable
v0.9.1→v0.9.6 (not re-copied); provenance swept to `ba6f16d`/v0.9.6.

**FORBIDDEN respected:** no payment/break-glass issuing (that is OPS-1b) · no
franc moves · the audit-log append-only spine is untouched.

### WO-OPS-1a — packet refresh: RED-PROOF artifact added (CTO hold, self-executing)

CTO held WO-OPS-1a on one missing artifact: the DoD claimed "RED captured before
impl" but the packet carried no failing-run capture. Added
`_review/WO-OPS-1a-review/logs/red-proof.txt` — the moderation adversarial test
run at BASE (origin/main 36907a0, before a77f993) with ONLY the test files copied
in and the implementation absent: vitest fails to load `../src/moderation/decide`
(1 failed, no tests). Proves the tests bite — non-vacuous. Code head unchanged
(a77f993); this is a packet-refresh (_review/ + JOURNAL only).

---

## WO-OPS-1b — THE ISSUING HALF OF BREAK-GLASS — TIER: 🔴 RED — **IN REVIEW (do NOT merge — founder review)**

The last platform slice of E4. Branched from the merged 1a head (5ef51cb); NO
re-pin (canon v0.9.6 / ba6f16d already carries the machinery). Self-anchored the
canon surface before writing: `HandoffAuthorizationSchema` (exactAmount [Fcfa] ·
authorizationSource [`provider_webhook`|`break_glass`] · breakGlassCaseId
[required for break_glass] · signature [the fourth secret] · state [7-state
enum]), consumed via `IdSchema`/`FcfaSchema`/`IsoTimestampSchema`/`mintCommandId`.
Sera's D5 (WO-6.9-e, merged) confirmed the premise: its dispatcher `BreakGlassView`
has no issuing lever and omits signature + franc; issuing is this console's.

**THE ACTOR BOUNDARY — FOUNDER RULING (Beurni, 2026-07-13), quoted verbatim:**
> "The payment-operator actor pattern is ops:payment:* … Break-glass issuance
> validates by ALLOW-LIST: at BOTH halves, only an actor matching
> ^ops:payment:[A-Za-z0-9._:-]+$ validates; every other actor — supplier,
> dispatcher, ops:moderation:*, anything — is refused by non-match. No block-list
> exists to maintain. Canon will encode this constraint (WO-5.12); until that pin
> exists, PLATFORM enforces the pattern app-side, quoted verbatim from this ruling."

Implemented as `PAYMENT_OPERATOR_PATTERN` in `src/breakglass/issue.ts`, applied at
issue AND approve. **⏳ NAMED INTERIM DEBT:** app-side enforcement is temporary —
**executioner = the re-pin after canon WO-5.12 lands**, at which point the guard
delegates to canon's constraint (the A1→MENUM arc repeated). Journaled per CTO.

**The command — `breakglass:issue`** (`OpsActionType`'s second member): a first
payment operator requests issuance for a named break-glass case (orderId, riderId,
buyerRef, exactAmount, providerTransactionReference, breakGlassCaseId, reason);
a SECOND payment operator approves (maker-checker seam). command_id minted by
canon `mintCommandId`. Refusal fixtures are REAL, not guessed: supplier ·
**`logistics-service:dispatch`** (sera's shipped dispatcher actor literal,
grepped) · `ops:moderation:*` (cross-domain ops refused) · empty-suffix
`ops:payment:` — all refused at both halves.

**The fourth secret stays operator-side.** This slice models request→approve
only; `provider_confirmed`/`issued`/`consumed` are E3-gated and render « en
attente » — transitions NOT modeled (per CTO confirmation; the certified
provider-confirm mock is a later slice's). The `signature` is not in this slice's
data at all — `BreakGlassRequest`/board carry none — proven structurally
(`test/desk-isolation.test.ts`: no `signature` in break-glass code, no logging).

**Desk 5 (reconciliation-operateur — the authorized payment operator's desk,
§9.3) is LIVE:** renders the case honestly (state machine with « en attente »
downstream, both operators named, the operator-verified `exactAmount` in canon
money format — it never leaves the console). The other **six** desks stay honest
shells; moderation (Desk 3) untouched beyond shared plumbing. Absence proven
structurally (only two router branches: moderation, reconciliation-operateur) and
in the e2e (six shells show zero `.mod-queue`/`.bg-case`).

**RED ceremony:** the adversarial test (`test/breakglass-issue.test.ts`, 8 tests)
was written and run RED before implementation — the failing run is captured in the
packet (`logs/red-proof.txt`: `Failed to load url ../src/breakglass/issue`).
41 tests + typecheck (incl. the compile-guard type-test) green; zero-hardcode
(23 files) · copy-lint (39 entries) · lockfile URL-form · drift-check (derived
0.9.6) · Playwright (5/5); every negative exit 1.

**FORBIDDEN respected:** no franc computed/displayed beyond canon's `exactAmount`
inside the operators' payload (it never leaves) · audit-log append-only spine
untouched · no payout/refund lever · moderation desk untouched beyond shared
plumbing.

---

## WO-OPS-1c — THE INTERIM'S EXECUTIONER: delegate the payment-operator allow-list to canon — TIER: 🟠 AMBER — **IN REVIEW (do NOT merge — founder review)**

WO-OPS-1b was ruled **PASS (RED)** and **MERGED (`298f67f`)** — a `--no-ff`
merge onto the 1a head (`5ef51cb`). This slice restarts the branch from that
merged `main` and does the MENUM arc, exactly: the app-side allow-list interim
from 1b is now retired because canon owns the constraint.

**Gate verified by own fetch (not trusted from the relay).** Canon
`origin/main` carries `67bda02` (v0.9.8 release merge — "the payment-operator
namespace: `ops:payment:*` allow-list; `authorizedBy` constrained"). Built
contracts prints `0.9.8` and exports **`PaymentOperatorActorSchema`**
(`packages/contracts/src/shapes/custody.ts`), which is the **same schema that
types `HandoffAuthorizationSchema.authorizedBy`**. Its regex is
`/^ops:payment:[A-Za-z0-9._:-]+$/` — **byte-identical** to the founder ruling
the 1b interim carried; so the delegation is a semantics-preserving move of the
guard down to the contract layer, not a re-interpretation. Confirmed at runtime:
parses `ops:payment:sanou`, refuses `supplier:aicha`, refuses empty suffix.

**(1) The one re-pin — `ba6f16d`/v0.9.6 → `67bda02`/v0.9.8.** Six live pin
sites (`package.json` ×3, `pnpm-workspace.yaml` overrides ×3) swapped;
`apps/ops-console/package.json` ×3; provenance strings swept in `README.md` and
the `pnpm-workspace.yaml` comment. Lockfile **regenerated** by `pnpm install`
(not hand-edited): old-sha 0 · new-sha 28 · `git@github.com:` 0. Docs: the canon
manifest did **not** move for platform — the 11 mirrored specs are byte-identical
between v0.9.6 and v0.9.8 (only `packageVersion` bumped; canon's changed docs
`derivations/QR-DIMENSIONS.md` + `design/tokens.json` are not in platform's
mirrored set), so **no `/docs` re-sync** was required. drift-check confirms:
`11 canonical docs match manifest (packageVersion 0.9.8)`, version DERIVED.

**(2) The delegation — `src/breakglass/issue.ts`.** The exported app-side
`PAYMENT_OPERATOR_PATTERN` regex is **removed**; `assertPaymentOperator` now
delegates to `PaymentOperatorActorSchema.safeParse(id)` at BOTH halves (still
throwing `BreakGlassActorError` so the app's error contract is unchanged).
Because the guarded identity is the actor that would populate
`HandoffAuthorization.authorizedBy`, and it is now validated by the very schema
that types that field, **a non-`ops:payment` authorizedBy is unconstructable at
the contract layer**. Change was imports + the delegation only — no test needed
editing (per CTO's STOP-AND-FLAG condition; not triggered).

**(3) ⏳→✅ NAMED INTERIM DEBT (from WO-OPS-1b) — CLOSED.** "app-side
enforcement is temporary; executioner = the re-pin after canon WO-5.12 lands."
**This slice is that executioner.** The pattern is no longer maintained in app
code; it lives once, in canon.

**(4) Refusal fixtures unchanged and green.** `test/breakglass-issue.test.ts`
still refuses supplier · **`logistics-service:dispatch`** (sera's real
dispatcher literal) · `ops:moderation:diallo` · empty-suffix `ops:payment:` at
both halves — now against canon's schema. 41 tests + typecheck (incl. the
compile-guard type-test) green; zero-hardcode · copy-lint · lockfile URL-form ·
drift-check (derived 0.9.8) · Playwright 5/5; every negative exit 1.

**FORBIDDEN respected:** no new command, surface, or franc · maker-checker,
audit-log, moderation, and the break-glass request/board shapes untouched
(delegation is guard-internal) · the fourth secret still absent · no `/docs`
edit beyond what canon dictates (none) · the ssh-url negative fixture left
frozen (it tests URL form, not pin currency).

---

## GP-OPS — GROUNDING PASS: the six remaining desks — 🟢 (JOURNAL-only; no product code)

Grounding for the CTO's desk build orders. Method: read canon §9.2 (the desks),
the canon shape/event inventory (`platform-contracts@67bda02`, v0.9.8), grep the
three app repos for what is actually emitted/consumed, and record what platform
renders today. No product code; the diff is this entry only.

### 0. Scope reconciliation — the CTO's names vs the repo's six shells (FLAG)

The order named the scope as "incidents · reconciliation · payouts · refunds/
claims · protection fund · riders/fleet". That list does NOT map 1:1 to the six
REMAINING shells. Ground truth from `apps/ops-console/src/desks/*.ts` + canon
§9.2 (Desk N titles are canon):

| CTO name | Maps to | Note |
|---|---|---|
| protection fund | **Desk 1 — Protection Fund** | direct |
| refunds/claims | **Desk 2 — Claims adjudication** | direct (refund LEVER is E3, see §2) |
| reconciliation | **Desk 5 — Provider reconciliation** | **already LIVE** (break-glass issuing half, WO-OPS-1b/1c) — NOT a remaining shell |
| incidents | **Desk 4 — Trust & safety** (`incident.opened`, `safety.sos`) | closest; T&S also owns related-party |
| payouts | *(no distinct desk)* | payouts = the settlement waterfall / `payout.*`; surfaced under Desk 5 reconciliation + Desk 2 claims, not a shell of its own |
| riders/fleet | *(no ops desk)* | fleet/HR is a **Séra** surface (§9.3 "Ops/fleet manager"); no fleet desk exists in platform's eight |

**The six actual remaining shells are Desk 1, 2, 4, 6, 7, 8.** Desks 3 (Moderation)
and 5 (Reconciliation-operateur) are live. I grounded the six real shells below
and mapped the CTO's names onto them; **"payouts" and "riders/fleet" have no
remaining-shell home** — flag for the founder/CTO before writing orders against
those two names.

### 1. Presence-check — canon shapes/events + emission hit-counts

Canon SHAPES (defined @ v0.9.8) and EVENTS (`events.ts` `EVENT_NAMES`) per desk,
with app-repo emission hit-counts (grep `--include=*.ts`, excl node_modules/
_review/docs) and what **platform** consumes TODAY.

| Desk | Canon shapes (DEFINED) | Canon events | App-repo emission (hits) | Platform today |
|---|---|---|---|---|
| **1 Protection Fund** | `ProtectionFundSchema` (solvency/balances/allocation/in-outflows), `ProtectionClaimSchema`, `FUND_SOLVENCY_STATES`, `FAULT_CLASSES` | `protection.capitalized`, `protection.solvency_changed`, `protection.claim_opened` | `ProtectionClaim` boutik 11; `protection.claim_opened` boutik 5 / sera 10. **`ProtectionFund` solvency shape: 0 emission anywhere** | shell only |
| **2 Claims adjudication** | `ProtectionClaimSchema`, `CustodyLiabilityClaimSchema`, `CUSTODY_LIABILITY_CAUSES`, `FaultClassSchema`, `DELIVERY_OUTCOME_FAMILIES` | `protection.claim_opened`, `custody_liability.claim_opened`, `package.lost/damaged`, `goodwill.granted` | `CustodyLiabilityClaim` sera 11; `custody_liability.claim` sera 2; `protection.claim_opened` boutik 5 / sera 10 | shell only |
| **4 Trust & safety** | `SellerTrustStateSchema`, `SELLER_TRUST_TIERS`; **NO related-party shape** | `seller.trust_state_changed`, `incident.opened`, `safety.sos_created/acknowledged`, `supplier.verification_restricted` | `SellerTrustState` boutik 19 / shop 2; `incident.opened` sera 6 / shop 4; `safety.sos` sera 13 | shell only |
| **6 Refusal ladder** | `PayAtDoorEligibilitySchema` (refusalCount/riskState/requiredDeposit/prepayOnlyUntil), `ProbationLimitsSchema` | `buyer.eligibility_changed`, `delivery.refused` | `PayAtDoorEligibility` shop 16 | shell only |
| **7 Flags & kill-switches** | **NONE** (no flag/kill-switch/capability shape in contracts) | none | 0 | shell only |
| **8 Audit log** | `EventEnvelopeSchema`, `PlatformEventSchema` (the append-only surface) | *(every event)* | *(every event)* | **`AuditLog` primitive exists** (append-only, in-memory) |

Platform's total contract consumption today (both live desks): `EventEnvelope(Schema)`,
`ModerationDecision(Schema)`, `PaymentOperatorActorSchema`, `Id/Fcfa/IsoTimestampSchema`,
`mintCommandId`, `HANDOFF_AUTHORIZATION_STATES`. Every shell renders `t('desk.empty_state')`.

### 2. Per-desk: the E3 line + maker-checker + restore/replay

Iron rule over all of it (§9.1, quoted): *"Ops never edits the ledger. No human
ever 'just fixes' money … maker-checker on anything touching money or custody. If
a human can silently move a franc, every guarantee in this document is theater."*

**Desk 1 — Protection Fund.** NOW (read-model): solvency/balance/claims-by-faultClass
view — the shapes exist. **Gap:** `ProtectionFund` solvency numbers are emitted by
NO app yet (0 hits), so the honest-view half needs either an upstream emitter or a
§3 certified-mock projection; the claims list CAN read `protection.claim_opened`
(emitted). GATED lever (aggregator/Real-Money): capitalizing with real money and
PAYING a claim — money movement. Doctrine, B+I-13 (quoted): *"buyer refunds are
NEVER gated on the fund's solvency."* Maker-checker: recording capitalization /
adjudicating a payout = money → maker-checker (union grows); solvency view =
render-only.

**Desk 2 — Claims adjudication.** NOW (read-model): the fault→instrument routing
TABLE (canon §9.2, fixed) + the open-claims list (`protection.claim_opened` +
`custody_liability.claim_opened`, both emitted). GATED: the "who pays" EXECUTION
(route/pay to fund · `CustodyLiabilityClaim` · loss account) and the refund/
earning-reversal saga. Doctrine (`events.ts`, quoted): *"The specs list NO refund/
reversal event names (the refund/earning-reversal saga is E3 …) — none are invented
here"*; Real-Money Gate §8: *"Refunds work end-to-end (incl. the earning-reversal
saga)."* So the lever is E3/E5, buildable only as a §3 certified mock. Maker-checker:
adjudicate/route = money command (union grows).

**Desk 4 — Trust & safety / related-party.** NOW (read-model): `SellerTrustState`
view (emitted), incident + SOS lists (emitted). Auto-void tier is deterministic
(no human). **STOP-AND-FLAG:** the related-party manual-review lever (SP-I17) has
**no canon shape** — you cannot build a read model against a shape that does not
exist. This is *shape-gated*, not aggregator-gated: it needs a canon shape first
(or a FOUNDER DECISION on where related-party state lives). Doctrine (§9.2 Desk 4,
quoted): *"a low-confidence signal may not auto-void a legitimate reward or order.
Suspicion is not proof."* Maker-checker: manual-review void = command (union grows);
auto-void = automatic.

**Desk 6 — Buyer refusal ladder oversight.** NOW (read-model, the cleanest of the
six): `PayAtDoorEligibility` is actively emitted by shop (16) — refusalCount,
riskState, requiredDeposit (a CEILING, never a held amount — zero-deposit law),
prepayOnlyUntil, `ProbationLimits`. The whole oversight VIEW is buildable now; the
ladder writes automatically upstream. GATED: none money-moving. Doctrine (§9.2 Desk
6, quoted): *"Justified refusals never count against a buyer."* Maker-checker:
render-first; a policy-tuning command (if any) is permissioned but not money/custody.

**Desk 7 — Flags & kill-switches.** **STOP-AND-FLAG:** no canon shape at all. Kill-
switches are **E0 service infrastructure**, not a contract shape — Execution Contract
§7 (quoted): *"Every high-risk capability ships behind a remotely controlled flag;
rollback MUST NOT require a new mobile build … Kill switches: checkout · dispatch ·
payout · any single product category."* Building this desk means wiring to the flag/
kill-switch SERVICE (infra), which platform consumes nowhere today — its interface
must be named first. Maker-checker: toggling a money kill-switch (payout, checkout)
= high-stakes command → maker-checker.

**Desk 8 — The audit log.** NOW (read-model): platform ALREADY has the `AuditLog`
primitive (append-only, deep-frozen, in-memory). Every `EventEnvelope` is the audit
surface; the desk is a read VIEW over the ops command journal — buildable now, no
gate. Doctrine (§9.2 Desk 8, quoted): *"Append-only. Every ops action: who, what,
why, when, against which order, with which evidence."* Maker-checker: render-only.

### 3. Restore / replay audit surface (in THIS repo)

Platform holds **no domain database** (per its own charter: *"reads through the
authoritative services and NEVER writes another domain's database"*). So a rollback
drill in platform restores exactly two things: **(a) the ops command journal** (the
audit entries — who/what/why/when) and **(b) any local read-model projections**
(none exist yet — the two live desks build in-memory boards per session). **Write
paths to replay-check = the only four command emitters:** `issueModerationDecision`
/ `approveModerationDecision` (`moderation/decide.ts`) and `issueBreakGlass` /
`approveBreakGlass` (`breakglass/issue.ts`). Replay = re-applying their
`EventEnvelope`s reproduces the same audit log deterministically (canonical-json,
byte-stable). **Prerequisite gap:** the `AuditLog` is in-memory only — a restore
drill has nothing to restore FROM until the ops command journal is persisted.
Persistence + a replay harness is the first restore/replay slice, and it underpins
Desk 8.

### 4. Proposed split (tiers + fixtures) — for the CTO's build orders

Recommendation, not a work order. RED = money/custody-adjacent; AMBER = read-model
over an emitted shape; GREEN = render/no lever.

- **Desk 8 audit-log VIEW (AMBER)** — build FIRST: a read view over the ops command
  journal; unblocks the restore/replay narrative. Fixture: replay a fixed envelope
  sequence → byte-identical rendered log.
- **Desk 6 refusal-ladder oversight (AMBER)** — cleanest read model; `PayAtDoorEligibility`
  is emitted today. Fixture: a population of eligibility states → the three-rung
  ladder renders; "justified refusal" row unchanged.
- **Desk 1 solvency view + Desk 2 claims list (AMBER read / RED lever)** — render
  solvency + the routing table + open claims from emitted `*.claim_opened`; the
  PAY/refund lever stays a §3 certified mock behind the Real-Money Gate. Fixture:
  claims by faultClass route to the canon table; buyer-refund row proves B+I-13
  (never gated on the fund).
- **Desk 4 T&S (AMBER for trust/incident/SOS view; BLOCKED for related-party)** —
  build the trust-state/incident/SOS read views; **hold** the related-party lever
  pending a canon shape (§2 flag).
- **Desk 7 flags/kill-switches (BLOCKED)** — needs the flag-service interface named
  before any desk work; no contract shape exists.
- **Restore/replay persistence (RED, cross-cutting)** — persist the ops command
  journal + a replay harness; prerequisite for a real rollback drill.

**Two hard flags for the founder/CTO before orders:** (1) Desk 7 and Desk 4's
related-party half have **no canon shape/interface** — building either now would be
inventing canon; (2) the CTO's "payouts" and "riders/fleet" names have no
remaining-shell home in platform's eight.

---

## WO-OPS-DESK-6 — THE REFUSAL-OVERSIGHT READ MODEL (Desk 6 live) — TIER: 🟠 AMBER — **IN REVIEW (do NOT merge — founder review)**

Desk 6 (`echelle-de-refus`) goes live as the third live desk — **RENDER-ONLY**.
The `OpsActionType` union does NOT grow; there is no command, no lever, no write.
GP-OPS grounded this as the cleanest live-able desk (`PayAtDoorEligibility`
emitted by shop, 16 hits).

**Derive-or-stop → the shape is real, the feed is not (flagged, not invented).**
The read model consumes canon `PayAtDoorEligibility` from platform's own pinned
bytes (v0.9.8). But that shape is emitted **inside shop-plus** and does **not**
cross into platform's boundary — there is no live feed here (confirmed: platform
has zero inbound transport; the desk-isolation gate even forbids `fetch`/socket
in desk code). Per the WO's derive-or-stop, this **transport gap** is flagged,
not papered over. Following the house pattern of the two live desks, the desk
renders a **certified preview** (« Aperçu ») seeded from a DATA file
(`preview.json`) — every record parsed through `PayAtDoorEligibilitySchema` so
the states are shape-true, would-throw-if-not. **No feed is invented**; a real
shop feed replaces `preview.json` byte-for-byte at the integration slice.

**Custody of truth, verbatim.** Every field (`state`, `buyerRiskState`,
`buyerRefusalCount`, `reason`, `requiredDeposit`, `prepayOnlyUntil`) is carried
through untouched. The ONLY derived values are a presentation `rung` +
`eligibility`, and they follow **shop's OWN precedence**, quoted from its bytes
(`shop-plus/packages/commerce-core/src/pay-at-door-policy.ts`): `state !==
'allowed'` → suspended · active `prepayOnlyUntil` → prepay-only · `requiredDeposit
> 0` → deposit-required · else good-standing. It is a MIRROR of a decision shop
already made — not a new decision, and it touches no franc.

**« Vue sans levier » — the house pattern, fourth application** (after sera D1/D3
and the platform live desks). `ladder.ts` imports ONLY the canon TYPE
`PayAtDoorEligibility` (no runtime schema, no spine) → it structurally cannot
write. Proven: desk-isolation extends with a render-only gate (no
`maker-checker`/`OpsAction`/`issue(`/`approve(`/`fetch`/`console.` in `refusal/`;
`ladder.ts` imports type-only); a **planted mutation lever fails it** (verified:
a planted `fetch(`/`console.log` turns the gate red, reverted). A `test-d`
type-test proves the board + rows are read-only (`@ts-expect-error` on every
write). Three desks live, **five** honest shells; no live surface leaks into a
shell (e2e).

**French Voice, trust register.** A ladder state is a consequence, never blame —
« Bon standing / Acompte / Paiement d'avance / À la porte suspendu », eligibility
« Permis à la porte / Restreint ». All strings register-tagged in the catalog;
the `reason` is DATA (shop's, rendered verbatim), so it lives in `preview.json`,
never inline (the no-inline-French gate stays green). Fixed-clock preview
(`SANDBOX_NOW`) renders the degradation: one buyer per rung.

**Evidence:** 51 tests + typecheck (incl. the read-only type-test) green;
zero-hardcode · copy-lint · lockfile URL-form · drift-check (derived 0.9.8) ·
Playwright 6/6; every negative exit 1. Screenshot (390px, low-end width) in the
packet.

**HONEST FRAMING (per the WO).** At zero real orders, this desk watches DEMO
refusals — the preview, not a live population. Its meaning arrives with the
pilot's first live day; it is built now **so the eyes exist before the traffic
does**. The refusal ladder is an operational safety mechanism: a human must see
eligibility degrading before it becomes a street problem. The wiring of the real
shop feed (closing the transport gap) is a later integration slice.

**FORBIDDEN respected:** no command · union unchanged (still
`moderation:decide | breakglass:issue`) · no franc computed (the `requiredDeposit`
is canon Fcfa, shown verbatim via digit-grouping, never computed) · no write
path · the other five shells untouched · no invented feed.

**CTO PRE-MERGE FIX (ruling on WO-OPS-DESK-6):** the `prepayOnlyUntil` rendered
raw ISO (`2026-07-21T00:00:00.000Z`) on a French trust surface. The ecosystem
has **no** date convention (its `fr-FR` usage is all money/number formatting), so
per the ruling the view now renders the simplest honest human French form —
« 21 juillet 2026 » — with the 12 month names in the catalog (`date.month_01..12`,
register-tagged, never inline). Formatted deterministically from the UTC parts
(no locale/ICU), so the fixed-clock preview stays byte-stable. Custody of truth
is untouched: the read model still carries the raw ISO; only the VIEW presents it
humanly (exactly as `formatFcfa` digit-groups a verbatim franc). e2e asserts the
human date renders and the raw ISO is absent from the desk.

---

## WO-OPS-DESK-6-FEED — the eligibility feed (consumer + certified mock, fresh-or-fail) — TIER: 🟠 AMBER — **IN REVIEW (do NOT merge — founder review)**

Desk 6 gains its FEED: the transport consumer, freshness, and the console's
consume/block states. Still RENDER-ONLY (the `OpsActionType` union does not grow).

**Re-grounding at build time (verified against pinned SHAs — my earlier grounding
held, and corrected the order).** SW-1 (boutik-plus, the SERVER) at
`3c052161e757…` — parents `99dadef` + `74123bd`, on boutik `origin/main`
(`5193b9a`), endpoint bytes identical at the merge and main. SW-2 (shop-plus, the
CONSUMER) at `79a89534…`, on shop `origin/main` (`f0cbf02`), identical at merge
and main. Three order-premises were corrected and the CTO accepted the
correction: (1) there is **no shipped cross-repo auth** to reuse — supply's wire
is an unauthenticated GET (`offer-service/src/supply-endpoint.ts:150-151`,
correlation header only); (2) SW-2 does **not** "serve stale within 90s" — it
**blocks** (`consumer.ts:77`, `canBackAgreement === fresh`) at a **15-min** bound
(`read-model.ts:18`); (3) SW-1 is a server, not a "pull skeleton" — the real HTTP
client is deferred behind a synchronous port + mock, no `fetch`/poll. seed.json
is still present (`shop-plus/apps/reseller-app/src/demo/store.ts:3`).

**Built to that reality — consumer + certified mock, wire deferred.**
`src/refusal/feed.ts`: the pull PORT (`EligibilityProjectionPort.readEligibility`),
the read-model envelope `{version, asOf, value}` validated with **canon schemas**
(`IsoTimestampSchema` + strict `PayAtDoorEligibilitySchema` — no new dependency,
no zod added), `consumeEligibility` → verdict, and `consumeEligibilityFeed` →
`{confirmed, blocked}`. `src/refusal/mock.ts`: the **certified** misbehaving mock
(§3) — fresh / stale / absent / unreachable / malformed (a planted `buyerPhone`
key, refused closed by the strict value schema). `preview.json`/`sandbox.ts`
upgraded from a static seed into the mock's config. The real HTTP client + the
auth DECISION are **deferred** to `ELIGIBILITY-WIRE-AUTH` (below).

**The transport is ASSUMED authenticated (defer the decision, not the
assumption).** The port models an authenticated channel: `{ok:false}` is a
transport failure, where a real client's auth/network failure lands →
`unreachable` → block. The deferred client lands with auth as a precondition this
contract already expects.

**FRESH-OR-FAIL — 60s, FOUNDER RULING (2026-07-20), rationale verbatim in
`feed.ts`:** "eligibility is a point-in-time authorization, not a staleness
tolerance like supply's 15-min TTL — so it is fresh-or-fail, the bound absorbing
pull latency only. Reads older than 60s OR a failed/absent pull → 'cannot confirm
eligibility right now' and BLOCKS the gated action. Never serve a stale verdict;
never assume eligible on cold start / empty cache. If testing shows real pull
latency spiking past ~60s (false blocks), lengthen ON EVIDENCE — the safe error
is too-fresh, never too-stale." Only `status==='fresh'` gates (`canGateAction`);
stale/absent/unreachable/rejected all render « impossible de confirmer
l'éligibilité maintenant », never a verdict. Cold start / empty channel →
`absent` → block (proven in `test/eligibility-feed.test.ts`).

**PROJECTION — NO GAP.** Consumes the canon `PayAtDoorEligibility` shape
(settlement.ts:145) verbatim. `asOf` (freshness) and `version` live on the
**read-model envelope**, not in the canon value — exactly as supply's `asOf`
lives in `SupplyReadModel`, not `SupplyProjection`. So the block state needs no
field the canon shape lacks; **nothing was invented.**

**Divergence from SW-2 (built to the finding, not copied).** SW-2 already blocks
on stale, but at 15 min for a shared dataset; eligibility is per-buyer, gates a
point-in-time decision, so 60s fresh-or-fail. Supply's identity-leak REGEX
(supplier phone/pickup) is **not** copied — eligibility's sensitive surface is
buyer data; the guard is the strict envelope+value schema (a planted non-contract
key is refused), and a dedicated buyer-PII policy is deferred with the wire (we
don't yet know what a real shop endpoint might over-serve).

**Still « vue sans levier ».** No command, union unchanged; `feed.ts`/`mock.ts`
have no `fetch`/socket/`console.`/command — desk-isolation's render-only gate
scans them and stays green (a planted lever still fails it). 59 tests + typecheck
(incl. the read-only type-test); zero-hardcode · copy-lint · lockfile URL-form ·
drift-check (0.9.8) · Playwright 6/6 (the Desk-6 e2e drives the stale-and-fail
path and asserts the console BLOCKS, serving no stale verdict); every negative
exit 1.

**ELIGIBILITY-WIRE-AUTH (named E3-shaped follow-on, DEFERRED — journalled).** The
real HTTP client for the shop→platform eligibility pull, and the cross-repo auth
decision. E3-shaped (real transport, real accounts downstream stay gated). The
port already assumes auth; this WO makes the assumption real. Not built here.

**ONE UNIFIED CROSSING OR TWO? — the code implies TWO WIRES ON ONE PATTERN.**
The producers and consumers differ per edge: supply is **boutik→shop** (boutik's
offer-service serves; shop consumes), eligibility is **shop→platform** (shop's
Risk domain would serve; platform consumes). One-repo-one-writer means these are
two distinct edges — they cannot be one wire. BUT the transport MECHANISM (HTTP
read-model pull · `{version,asOf,value}` envelope · fresh-or-fail/block consume ·
certified mock · service auth) should be **one shared pattern**, not the current
duplication (SW-1 defines the envelope as an interface, SW-2 as a schema, and
this slice as a canon-schema parse — three copies). Recommendation: when either
deferred client is built, land the shared transport+auth pattern FIRST (a small
shared convention/package), then each wire instantiates it — so ELIGIBILITY-WIRE-
AUTH and supply's deferred client are two WOs on one pattern, and no third copy
is born. The auth SCHEME can be a single service-to-service decision applied to
both edges even though the edges are two.

---

## WO-OPS-DESK-6-KIT — migrate feed.ts onto the canon read-model kit + re-pin — TIER: 🟠 AMBER — **IN REVIEW (do NOT merge — founder review)**

The eligibility feed's hand-rolled envelope + consume are replaced by the shared
canon **read-model kit** (`makeReadModelSchema` / `consumeReadModel`, contracts
v1.2.0), which canon extracted from the two consumers that shipped it verbatim
(shop-plus SW-2 supply consumer + this feed).

**Re-grounded the canon (not trusted from the order).** `d7b27bb` is on
platform-contracts `origin/main` (`db6b8b3`), version **1.2.0**; the kit lives at
`packages/contracts/src/read-model.ts` (exported via the package index) and its
`consumeReadModel` reproduces feed.ts's raw-consume STEP FOR STEP (absent →
optional leakSweep → strict parse classified by `hasEnvelope` → age `> maxAgeMs`
stale, equality fresh → fresh). `PayAtDoorEligibilitySchema` is **byte-identical**
0.9.8 → 1.2.0 (settlement.ts unchanged), so the verdicts are unchanged.

**The migration (feed.ts).** `EligibilityReadModel` + the hand-rolled
`parseEligibilityReadModel` are gone; the envelope is
`makeReadModelSchema(PayAtDoorEligibilitySchema)` and `consumeEligibility` wraps
`consumeReadModel({ schema, maxAgeMs: ELIGIBILITY_MAX_AGE_MS (60s), now })` — **NO
leakSweep** (buyer-PII is refused by the strict PayAtDoor value parse alone), then
maps `fresh|stale|absent|rejected` back to `EligibilityVerdict`. The transport
`unreachable` stays OUTSIDE the kit (it is not in the kit's union), and
`canGateAction` + the `consumeEligibilityFeed` wrapper are **unchanged**. The
verdict tests are **byte-identical** before/after (no assertion touched — only the
drift-guard added); `OpsActionType` byte-frozen; the e2e stale-and-fail block path
still passes (Playwright 6/6).

**DRIFT-GUARD (verifier N2).** `test/eligibility-feed.test.ts` now asserts feed.ts
builds via `makeReadModelSchema(` + `consumeReadModel(` and that the hand-rolled
parse (`parseEligibilityReadModel`/`ENVELOPE_KEYS`) stays gone — so it cannot drift
back to a private copy. Runs in CI (vitest).

**⚠ PIN SPLIT — FLAGGED, DELIBERATE (a surprise the WO did not scope).** The WO
said "re-pin @platform/contracts to d7b27bb". Done: `@platform/contracts` +
`@platform/kernel-types` (its transitive dep) → `d7b27bb`/v1.2.0. But
**`@platform/ui-tokens` 1.2.0 restructures its token API** (new faso-premium
palette; `money` / `spacing` / `interaction` / `band` / `touch` / `ribbon` and
`sharedColour.sand`/`onInk` are gone), which breaks main.ts / board-view /
ladder-view / e2e across ALL desks — a console-wide restyle far beyond this WO.
So **`@platform/ui-tokens` + `@platform/i18n` stay at `67bda02`/v0.9.8**,
deliberately. The split is transitively clean: `ui-tokens` depends on no
`@platform` package (deps `{}`), and `contracts@1.2.0` needs only
`kernel-types@1.2.0` (pinned with it). This violates the standing "same sha
everywhere" comment on purpose — updated to document the split. **The ui-tokens
1.2.0 design migration is a separate future WO.** Docs: the 6 mirrored specs that
moved 0.9.8 → 1.2.0 (DESIGN-LANGUAGE, ECOSYSTEM-MASTER-REFERENCE,
Execution-Contract, GRAND-TEINT, Shop-Plus Build-Spec + Building-Plan) were
re-synced from canon `d7b27bb`; drift-check derives 1.2.0 and passes (11 docs).

**Note on the design docs.** DESIGN-LANGUAGE.md + GRAND-TEINT.md now mirror canon
1.2.0 while the console still renders on ui-tokens 0.9.8 — the design docs sit
ahead of the consumed tokens until the ui-tokens migration WO lands. Flagged, not
a gate failure (drift-check is copy-fidelity, not semantic).

**Evidence:** 60 tests + typecheck; zero-hardcode · copy-lint (i18n 0.9.8) ·
lockfile URL-form (https, 0 ssh) · drift-check (derived 1.2.0, 11 docs) ·
Playwright 6/6; every negative exit 1. **ELIGIBILITY-WIRE-AUTH stays gated** — no
real HTTP client, no auth, no E3-downstream shipped.

---

## UI-TOKENS-1.2.0-CONSOLE-RESTYLE — named follow-on (DEFERRED) — TIER: to be scoped

Opened by WO-OPS-DESK-6-KIT's deliberate pin split. The console (`platform`)
consumes `@platform/ui-tokens` **v0.9.8** (`67bda02`) while `@platform/contracts`
is pinned to **v1.2.0** (`d7b27bb`) for the read-model kit. ui-tokens 1.2.0
restructured its token API — the console references `money`, `spacing`,
`interaction`, `band`, `touch`, `ribbon`, and `sharedColour.sand`/`onInk`, which
1.2.0 removes/renames (new `faso-premium` palette + `type`/`radius`/`geometry`/
`motion` groups) — so bumping ui-tokens would break `main.ts` (all CSS vars),
`breakglass/board-view.ts` + `refusal/ladder-view.ts` (`money` format), and the
e2e (`sharedColour.sand`, `money`). That is a console-wide restyle, not a re-pin.

**Scope when it opens:** migrate the console's token consumption to ui-tokens
1.2.0 (map the old exports to the new palette/groups; re-derive the CSS vars;
update the two `formatFcfa` money helpers and the e2e token asserts), then move
`@platform/ui-tokens` + `@platform/i18n` to `d7b27bb`/v1.2.0 so the whole repo is
on one sha again (restoring the "same sha everywhere" invariant). **Also
reconcile the docs-ahead-of-tokens gap:** `docs/DESIGN-LANGUAGE.md` +
`docs/GRAND-TEINT.md` already mirror canon 1.2.0 (re-synced for the contracts
drift-check) while the rendered console is still on 0.9.8 tokens — the restyle
closes that gap. Gate as a UI slice (5-second/trust tests, screenshots,
device-matrix). Not started; tracked here so it is not lost.
