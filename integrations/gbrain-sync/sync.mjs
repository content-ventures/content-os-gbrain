#!/usr/bin/env node
// Publish reviewed committed source files; never publish the source repository's history.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REMOTE = 'git@github.com:content-ventures/content-os-gbrain.git';
const PREFIX = 'clients/naturaltech/current/';
const BRANCH = 'naturaltech-sync';
const digest = b => createHash('sha256').update(b).digest('hex');
const git = (cwd, args, encoding = 'utf8') => execFileSync('git', ['-C', cwd, ...args], {
  encoding, maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000,
});
function refuse(reason) { throw new Error(reason); }
export function safePath(p) {
  return p.length < 500 && !p.startsWith('/') && !p.includes('\\') &&
    p.split('/').every(s => s && s !== '.' && s !== '..') && !/[\x00-\x1f\x7f]/.test(p);
}
export function excluded(p) {
  return /(^|\/)(\.git|\.gbrain|\.env[^/]*|trabalho|_removidos)(\/|$)/i.test(p) ||
    /\.(csv|pglite|sqlite|db|pem|key|zip|tar|gz|bak)$/i.test(p) ||
    /(^|\/)(memory\/unattributed\.md|\.gbrain-owner\.json)$/.test(p);
}
function privateMarkers(text) {
  return new Set([
    ...text.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi),
    ...text.matchAll(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g),
    ...text.matchAll(/(?:\+55\s*)?\(\d{2}\)\s*9?\d{4}[-\s]\d{4}\b/g),
  ].map(m => m[0]));
}
export function validateContent(oldBytes, newBytes) {
  if (oldBytes.equals(newBytes)) return;
  const text = newBytes.toString('utf8');
  if (text.includes('\ufffd') || text.includes('\0')) refuse('binary_change_requires_review');
  if (/-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|cos(?:op|r)_[A-Za-z0-9_-]{16,}|sk-[A-Za-z0-9_-]{20,})/.test(text)) {
    refuse('credential_pattern');
  }
  const approved = privateMarkers(oldBytes.toString('utf8'));
  for (const item of privateMarkers(text)) if (!approved.has(item)) refuse('new_contact_requires_review');
}
function writeStatus(state, value) {
  fs.mkdirSync(state, { recursive: true, mode: 0o700 });
  const tmp = path.join(state, 'status.tmp');
  fs.writeFileSync(tmp, JSON.stringify({ at: new Date().toISOString(), ...value }, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(tmp, path.join(state, 'status.json'));
}
function workFingerprint(mirror) {
  const h = createHash('sha256');
  h.update(git(mirror, ['diff', 'HEAD', '--binary'], 'buffer'));
  for (const name of git(mirror, ['ls-files', '--others', '--exclude-standard', '-z']).split('\0').filter(Boolean).sort()) {
    if (!safePath(name)) refuse('unsafe_mirror_entry');
    const target = path.join(mirror, name);
    if (!fs.lstatSync(target).isFile()) refuse('unsafe_mirror_entry');
    h.update(name); h.update(fs.readFileSync(target));
  }
  return h.digest('hex');
}
export function publisherFailure(error) {
  const known = ['refused_visibility', 'blocked_secrets', 'blocked_tracked_deny',
    'blocked_unscannable', 'blocked_history', 'pull_conflict', 'push_failed',
    'writer_coordinator_required', 'pglite_busy'];
  const output = String(error.stdout ?? '') + '\n' + String(error.stderr ?? '');
  for (const code of known) if (output.includes(code)) return code;
  if (/not initialized|no configuration|config.*not found|config.*missing/i.test(output)) return 'scan_home_not_initialized';
  if (/Permission denied.*publickey|authentication failed/i.test(output)) return 'ssh_auth_failed';
  return 'publisher_failed';
}
export function run({ source, mirror, state, policy, check = false }) {
  const sourceHead = git(source, ['rev-parse', 'HEAD']).trim();
  if (!/^[a-f0-9]{40}$/.test(sourceHead)) refuse('invalid_source_head');
  if (git(mirror, ['remote', 'get-url', 'origin']).trim() !== REMOTE) refuse('wrong_remote');
  if (git(mirror, ['branch', '--show-current']).trim() !== BRANCH) refuse('wrong_branch');
  const pendingFile = path.join(state, 'pending.json');
  if (git(mirror, ['status', '--porcelain', '--untracked-files=all']).trim()) {
    const pending = fs.existsSync(pendingFile) ? JSON.parse(fs.readFileSync(pendingFile)) : null;
    if (!pending || !/^[a-f0-9]{40}$/.test(pending.sourceHead) || pending.fingerprint !== workFingerprint(mirror)) refuse('mirror_dirty');
    try { git(source, ['merge-base', '--is-ancestor', pending.sourceHead, sourceHead]); }
    catch { refuse('pending_source_not_ancestor'); }
  }
  const records = git(source, ['ls-tree', '-rz', '--full-tree', sourceHead], 'buffer').toString('utf8').split('\0').filter(Boolean);
  const allowed = new Set(policy.paths);
  const changes = [];
  const present = new Set();
  for (const record of records) {
    const match = /^(\d+) blob ([a-f0-9]{40})\t(.+)$/.exec(record);
    if (!match) refuse('non_file_entry');
    const [, mode, object, name] = match;
    if (!safePath(name) || !['100644', '100755'].includes(mode)) refuse('unsafe_source_entry');
    if (excluded(name)) continue;
    if (!allowed.has(name)) refuse('new_path_requires_review');
    present.add(name);
    const relative = PREFIX + name;
    const target = path.join(mirror, relative);
    // A symlink in any parent must never redirect writes outside the snapshot.
    for (let parent = target; parent !== mirror; parent = path.dirname(parent)) {
      if (fs.existsSync(parent) && fs.lstatSync(parent).isSymbolicLink()) refuse('mirror_symlink');
    }
    const bytes = git(source, ['cat-file', 'blob', object], 'buffer');
    // Validate against committed history, including when resuming an intact pending tree.
    let previous;
    try { previous = git(mirror, ['show', `HEAD:${relative}`], 'buffer'); }
    catch { previous = Buffer.alloc(0); }
    validateContent(previous, bytes);
    const current = fs.existsSync(target) ? fs.readFileSync(target) : Buffer.alloc(0);
    if (!current.equals(bytes)) changes.push({ target, relative, bytes });
  }
  // Deletions are not propagated automatically: a bad source commit must not erase the archive.
  for (const name of allowed) if (!present.has(name)) refuse('deletion_requires_review');
  if (check) return { state: 'checked', sourceHead, files: present.size, changed: changes.length };
  for (const item of changes) {
    fs.mkdirSync(path.dirname(item.target), { recursive: true, mode: 0o700 });
    fs.writeFileSync(item.target, item.bytes, { mode: 0o600 });
  }
  const manifest = {
    sourceCommit: sourceHead, sourceId: 'default', policyVersion: policy.version,
    files: [...present].sort().map(name => ({ path: name, sha256: digest(fs.readFileSync(path.join(mirror, PREFIX, name))) })),
    excludes: ['contacts', 'runtime database', 'credentials', 'conversations', 'original git history'],
  };
  fs.writeFileSync(path.join(mirror, 'sources/current-sync.json'), JSON.stringify(manifest, null, 2) + '\n');
  writeStatus(state, { state: 'publishing', sourceHead });
  fs.writeFileSync(pendingFile, JSON.stringify({ sourceHead, fingerprint: workFingerprint(mirror) }), { mode: 0o600 });
  // Installed GBrain refuses unverified/public remotes and scans every outgoing commit.
  // No allow-unverified, scan bypass, raw git push, or secret-redaction mode.
  try { execFileSync('gbrain', ['sources', 'push', '--path', mirror, '--branch', BRANCH,
    '--message', `chore(brain): sync reviewed source ${sourceHead.slice(0, 12)}`, '--json'], {
    stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1024 * 1024, timeout: 360000,
    env: { ...process.env, GBRAIN_ALLOW_UNVERIFIED_REMOTE: '0' },
  }); } catch (error) { refuse(publisherFailure(error)); }
  if (git(mirror, ['status', '--porcelain', '--untracked-files=all']).trim()) refuse('publication_not_committed');
  const committed = JSON.parse(git(mirror, ['show', 'HEAD:sources/current-sync.json']));
  if (committed.sourceCommit !== sourceHead || digest(Buffer.from(JSON.stringify(committed))) !== digest(Buffer.from(JSON.stringify(manifest)))) {
    refuse('manifest_not_confirmed');
  }
  const local = git(mirror, ['rev-parse', 'HEAD']).trim();
  const remote = git(mirror, ['ls-remote', 'origin', `refs/heads/${BRANCH}`]).split(/\s/)[0];
  if (local !== remote) refuse('remote_not_confirmed');
  const result = { state: 'synced', sourceHead, remoteCommit: remote, files: present.size };
  writeStatus(state, result);
  fs.rmSync(pendingFile, { force: true });
  return result;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [source, mirror, state, policyFile, mode] = process.argv.slice(2);
  try {
    if (![source, mirror, state, policyFile].every(p => p && path.isAbsolute(p))) refuse('absolute_paths_required');
    const result = run({ source, mirror, state, policy: JSON.parse(fs.readFileSync(policyFile)), check: mode === '--check' });
    process.stdout.write(JSON.stringify(result) + '\n');
  } catch (error) {
    const reason = /^[a-z_]+$/.test(error.message) ? error.message : 'operation_failed';
    if (state && path.isAbsolute(state)) writeStatus(state, { state: 'blocked', reason });
    process.stderr.write(JSON.stringify({ state: 'blocked', reason }) + '\n');
    process.exitCode = 1;
  }
}
