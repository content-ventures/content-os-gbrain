import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { excluded, safePath, validateContent, publisherFailure, run, REMOTE } from './sync.mjs';

test('publisher failures disclose only a fixed reason code', () => {
  assert.equal(publisherFailure({ stdout: '{"status":"refused_visibility","reason":"private details"}' }), 'refused_visibility');
  assert.equal(publisherFailure({ stderr: 'sensitive unknown details' }), 'publisher_failed');
});

test('reviewed edits pass while fresh private contacts and keys stop', () => {
  validateContent(Buffer.from('reviewed guide'), Buffer.from('updated guide'));
  validateContent(Buffer.from('public@example.test'), Buffer.from('public@example.test\nupdated'));
  for (const text of ['new@example.test', '(11) 99999-1234', '123.456.789-01',
    '-----BEGIN OPENSSH PRIVATE KEY-----', 'cosop_' + 'x'.repeat(24)]) {
    assert.throws(() => validateContent(Buffer.from('guide'), Buffer.from(text)));
  }
  assert.throws(() => validateContent(Buffer.from('binary'), Buffer.from([0, 255])));
});
test('paths exclude contacts, runtime state and traversal', () => {
  assert.equal(safePath('agentes/04-criador.md'), true);
  for (const p of ['/etc/passwd', '../x', 'a/../x', 'a\\x', 'a\nx']) assert.equal(safePath(p), false);
  for (const p of ['radar/_arquivo/contacts.csv', '.env', '.gbrain/owner.json', 'trabalho/log.md',
    'memory/unattributed.md', 'backup.zip']) assert.equal(excluded(p), true);
});
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brain-sync-proof-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const source = path.join(dir, 'source'); const mirror = path.join(dir, 'mirror');
  const git = (cwd, ...args) => execFileSync('git', ['-C', cwd, ...args], { stdio: 'pipe' });
  for (const p of [source, mirror]) {
    fs.mkdirSync(p); git(p, 'init', '-b', 'naturaltech-sync');
    git(p, 'config', 'user.name', 'Synthetic fixture');
    git(p, 'config', 'user.email', 'fixture@example.test');
  }
  fs.writeFileSync(path.join(source, 'guide.md'), 'approved');
  fs.mkdirSync(path.join(source, 'radar'));
  fs.writeFileSync(path.join(source, 'radar', 'contacts.csv'), 'must never copy');
  git(source, 'add', '.'); git(source, 'commit', '-m', 'fixture');
  fs.mkdirSync(path.join(mirror, 'clients/naturaltech/current'), { recursive: true });
  fs.writeFileSync(path.join(mirror, 'clients/naturaltech/current/guide.md'), 'approved');
  git(mirror, 'add', '.'); git(mirror, 'commit', '-m', 'fixture');
  git(mirror, 'remote', 'add', 'origin', REMOTE);
  return { source, mirror, state: path.join(dir, 'state'), policy: { version: 1, paths: ['guide.md'] },
    check: true, git };
}
test('committed approved source is checked; CSV and dirty source are never imported', t => {
  const f = fixture(t);
  fs.writeFileSync(path.join(f.source, 'guide.md'), 'uncommitted new@example.test');
  const result = run(f);
  assert.equal(result.files, 1); assert.equal(result.changed, 0);
  assert.equal(fs.existsSync(path.join(f.mirror, 'clients/naturaltech/current/radar')), false);
});
test('committed safe edit is accepted but fresh contact is refused', t => {
  const f = fixture(t); const p = path.join(f.source, 'guide.md');
  fs.writeFileSync(p, 'updated guide'); f.git(f.source, 'commit', '-am', 'edit');
  assert.equal(run(f).changed, 1);
  fs.writeFileSync(p, 'new@example.test'); f.git(f.source, 'commit', '-am', 'private');
  assert.throws(() => run(f), /new_contact_requires_review/);
  assert.equal(fs.readFileSync(path.join(f.mirror, 'clients/naturaltech/current/guide.md'), 'utf8'), 'approved');
});
test('new paths, deletion, and symlinks stop before copying', t => {
  const f = fixture(t);
  fs.writeFileSync(path.join(f.source, 'unreviewed.md'), 'new');
  f.git(f.source, 'add', '.'); f.git(f.source, 'commit', '-m', 'new');
  assert.throws(() => run(f), /new_path_requires_review/);
  f.git(f.source, 'rm', 'unreviewed.md', 'guide.md'); f.git(f.source, 'commit', '-m', 'delete');
  assert.throws(() => run(f), /deletion_requires_review/);
  fs.symlinkSync('/etc/passwd', path.join(f.source, 'guide.md'));
  f.git(f.source, 'add', '.'); f.git(f.source, 'commit', '-m', 'symlink');
  assert.throws(() => run(f), /unsafe_source_entry/);
});
test('dirty mirror and wrong destination are refused', t => {
  const f = fixture(t);
  fs.writeFileSync(path.join(f.mirror, 'unexpected'), 'data');
  assert.throws(() => run(f), /mirror_dirty/);
  fs.rmSync(path.join(f.mirror, 'unexpected'));
  f.git(f.mirror, 'remote', 'set-url', 'origin', 'git@github.com:other/repo.git');
  assert.throws(() => run(f), /wrong_remote/);
});
test('a successful publication requires an exact remote receipt', t => {
  const f = fixture(t); const base = path.dirname(f.source);
  const remote = path.join(base, 'remote.git'); const bin = path.join(base, 'bin');
  fs.mkdirSync(bin); fs.mkdirSync(path.join(f.mirror, 'sources'));
  execFileSync('git', ['init', '--bare', remote], { stdio: 'pipe' });
  const ssh = path.join(bin, 'ssh-fixture');
  fs.writeFileSync(ssh, `#!/bin/sh
case "$*" in
  *git-receive-pack*) exec git-receive-pack '${remote}' ;;
  *git-upload-pack*) exec git-upload-pack '${remote}' ;;
  *) exit 30 ;;
esac
`, { mode: 0o700 });
  fs.writeFileSync(path.join(bin, 'gbrain'), `#!/bin/sh
test "$1 $2 $3" = "sources push --path" || exit 20
test "$5 $6" = "--branch naturaltech-sync" || exit 21
test ! -f '${base}/simulate-skipped' || exit 0
git -C "$4" add -- clients/naturaltech/current sources/current-sync.json
git -C "$4" diff --cached --quiet || git -C "$4" commit -m synthetic-proof >/dev/null
git -C "$4" push origin HEAD:refs/heads/naturaltech-sync >/dev/null 2>&1
`, { mode: 0o700 });
  const oldPath = process.env.PATH;
  const oldSsh = process.env.GIT_SSH_COMMAND;
  process.env.PATH = bin + path.delimiter + oldPath;
  process.env.GIT_SSH_COMMAND = ssh;
  t.after(() => {
    process.env.PATH = oldPath;
    if (oldSsh === undefined) delete process.env.GIT_SSH_COMMAND;
    else process.env.GIT_SSH_COMMAND = oldSsh;
  });
  fs.writeFileSync(path.join(f.source, 'guide.md'), 'updated guide');
  f.git(f.source, 'commit', '-am', 'edit');
  fs.writeFileSync(path.join(base, 'simulate-skipped'), 'synthetic single-flight skip');
  assert.throws(() => run({ ...f, check: false }), /publication_not_committed/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(f.state, 'status.json'))).state, 'publishing');
  fs.rmSync(path.join(base, 'simulate-skipped'));
  fs.writeFileSync(path.join(f.source, 'guide.md'), 'new-private@example.test');
  f.git(f.source, 'commit', '-am', 'private candidate must stay local');
  assert.throws(() => run({ ...f, check: false }), /new_contact_requires_review/);
  fs.writeFileSync(path.join(f.source, 'guide.md'), 'approved');
  f.git(f.source, 'commit', '-am', 'newer edit while upload was pending');
  const result = run({ ...f, check: false });
  assert.equal(result.state, 'synced');
  assert.equal(result.remoteCommit, f.git(f.mirror, 'rev-parse', 'HEAD').toString().trim());
  assert.equal(fs.readFileSync(path.join(f.mirror, 'clients/naturaltech/current/guide.md'), 'utf8'), 'approved');
  assert.equal(JSON.parse(fs.readFileSync(path.join(f.state, 'status.json'))).remoteCommit, result.remoteCommit);
});
