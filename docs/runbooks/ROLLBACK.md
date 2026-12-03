# Rolling back the platform

This page says how to put a live part of the platform back to how it was before a release, in plain words. Read it before you need it.

**The one rule first.** A rollback puts back the *code*, and with it the service's *keys* as they were in that version. It never puts back *data*: orders, custody records, accounts and photos stay as they are now. If a release wrote bad data, a rollback does not undo it.

---

## 1. A live service (Cloudflare Worker): `protection-service`

Cloudflare keeps the last 100 versions of each service. Rolling back points the service at one of them again. Nothing is rebuilt and nothing is uploaded.

### The easy road: the « rollback » workflow

1. On GitHub, open **Actions → rollback → Run workflow**, on the branch **main**.
2. Pick the **service**. Leave **rollback** unticked the first time: the run only lists the newest versions (date and version id) and reads what runs live now. Nothing changes.
3. Run it again with **rollback** ticked:
   - leave **version** empty to go back to the version before the current one, or
   - paste a version id from the list to go back to that one.
4. You approve the run (it waits for you, like every release). It then reads the service's health page for one minute and prints the live release before and after, with the time it took.

### The other road: the Cloudflare dashboard

Cloudflare dashboard → **Workers & Pages** → the service → **Deployments** → **Version history** → on the older version, **Deploy**. Then open the service's `/health` page and check the `release` it names.

### The keys go back too

Each version of a service carries its own keys (its secrets). Going back to an older version puts back the key values that version had. If a key was changed since, Cloudflare first asks to confirm; the workflow cannot answer, so the answer is « yes » and the rollback goes ahead with the older keys. The dashboard asks you the same question.

So after a rollback, read the run's yellow warnings: each one names a key that went back (the name only, never the value) and says how to write today's value again:

- `PROTECTION_OPS_SECRET`: run **protection-deploy** on `main` (it writes it on every run).

Until that is done, whatever relies on that key (another service, the console, a phone) can be refused.

Every rollback run, the ones that only list versions too, ends by reading the key names of the live versions. If `RESTAURATION_CLE` (the rewind door's key) is on one of them, the run turns red with « Rewind key still on this service », even though the rollback itself went through. `RESTAURATION.md` says why and how to remove it.

### When Cloudflare refuses

Cloudflare will not roll back across a change to the service's stored objects (a Durable Object class added, renamed or deleted, or a migration), or to a version whose links to other parts (bindings) were since removed. Then there is no way back, only forward: undo the change on `main` (a revert, reviewed like any change), let the checks go green, and release again.

### Afterwards

The daily **live-watch** goes red while a service runs an older version than `main`. That is correct: it means a release is owed. It turns green again once the fix is released from `main`.

## 2. The ops console (Cloudflare Pages)

Cloudflare dashboard → **Workers & Pages** → the Pages project `platform-ops-console` → **Deployments** → on an earlier production deployment, **⋯ → Rollback to this deployment**. It is live again within a minute. Nothing is rebuilt.

## The drill: practise once, at release

Practised on the **protection service**, the part with the least risk, at release time, after the founder's go:

1. Read `/health` and note the live release (A).
2. Run **rollback** with **rollback** ticked and **version** empty. Note the time and the release it now names (B, the version before A).
3. Run **rollback** again with **version** set to A's version id from the list. Check `/health` names A again.
4. Write down both times and both releases in the journal.

---

*Why this page exists:* a release now goes out only from a commit whose checks passed, and only after the founder approves it. This page is the other half: how to go back when a release that passed still turns out wrong.
