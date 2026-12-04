# Reviewed source synchronization

Status: active on 2026-12-04. Event proof: source ceb8089 → remote 6a59501.
All 579 manifest hashes passed an independent recovery check. Runtime code is
pinned to 537400f; source text and installation receipts are versioned separately.

One-way flow: committed hosted cofre → isolated checkout → private GitHub branch
`naturaltech-sync`. The original cofre has no GitHub remote and its history is never
pushed. The live GBrain source remains `default`; its existing importer is preserved.

`policy.json` lists approved paths. The archived `_removidos` page remains in the
previous snapshot but is not automatically updated. New files, deletions, changed
binaries, newly introduced contact patterns, credentials and unsafe filesystem
entries stop the entire upload before copying. GBrain 0.60.794.0 supplies a second
secret scan and private-remote verification through `sources push --path`.
These checks reduce accidental disclosure; they are not an approval of a proposed
editorial rule or a general classifier for every kind of personal information.

No paid extraction, embedding, model calls, cron, autopilot or editorial routines
are involved in the sync process itself. The hook runs after local commits and
does not block them. A bounded lock queues concurrent commits. Failed pushes can
retry the identical prepared tree; unexpected local edits require inspection.
No force push, reset, automatic deletion or bidirectional overwrite is used.

## Host layout

Persistent root: `/data/redacao-naturaltech/sync-content-os-gbrain`.

- `code/`: pinned copies of these reviewed scripts and policy, outside the checkout.
- `checkout/`: clone of only the sanitized GitHub history.
- `access/`: repository-only SSH identity and pinned GitHub host key; mode 700/600.
- `scan-home/`: isolated auxiliary PGLite and push configuration, not the active database.
  The publisher requires initialization. It was created empty, without embeddings,
  providers, import or client content; never copy the live brain configuration here.
- `state/status.json`: source SHA, confirmed remote SHA, or failure code; no file text.
- `state/pending.json`: receipt for an interrupted, unchanged prepared tree.

The original post-commit hook must be backed up byte-for-byte. Its wrapper first
runs that original importer hook and separately launches `after-commit.sh` with
`setsid env -i HOME=/data PATH=...`. Never replace the original importer with the
GitHub publisher or use `sources harden` to install unrelated maintenance.

Test with `node --test integrations/gbrain-sync/sync.test.mjs`.
Preview with `node sync.mjs <source> <mirror> <state> <policy.json> --check`.
Activation was verified with matching source preimages, passing local tests on the host,
repository-only access, a private-remote scan, an exact remote receipt and an
event-trigger proof. Report later blocked or stale states explicitly.

## Failure and rollback

Inspect `state/status.json`; never print credentials or source contents. A privacy,
new-path or deletion refusal needs review. A pending clean local commit may be
pushed again with the same guarded publisher. A dirty checkout is accepted only
when it matches its saved pending fingerprint exactly and the source commit is
the same or a descendant. All current content is checked again against committed
mirror history, so a later source commit cannot introduce unchecked contacts.

To disable synchronization, restore the exact original post-commit hook after
verifying its saved hash; the source and index importer continue working. Do not
delete the original cofre, index, checkout or access files as a rollback shortcut.
Revoke a dedicated GitHub deploy key separately if access is no longer needed.

Recovery means cloning the sanitized branch and checking `sources/current-sync.json`
hashes. This restores reviewed sources. It does not restore private database-only
memory, `memory/unattributed.md`, conversations, credentials or the running service.

The installed hook and original backup are archived alongside this file. Preserve
the live importer (20da80da), including its local embedding step; changing this
publisher does not authorize replacing that importer or the active GBrain config.
