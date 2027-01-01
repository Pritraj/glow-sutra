import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const workflow = readFileSync(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
const deployDoc = readFileSync(new URL('../docs/deploy.md', import.meta.url), 'utf8');

test('workflow runs checks on pull requests and main', () => {
  assert.match(workflow, /pull_request:/);
  assert.match(workflow, /push:\s*\n\s*branches:\s*\[main\]/);
  assert.match(workflow, /run:\s*npm ci/);
  assert.match(workflow, /run:\s*npm run check/);
});

test('workflow deploys only from main after the check and uses secrets', () => {
  assert.match(workflow, /if:\s*github\.event_name == 'push' && github\.ref == 'refs\/heads\/main'/);
  assert.match(workflow, /if:\s*steps\.deploy_secrets\.outputs\.ready == 'true'/);
  for (const name of ['FTP_HOST', 'FTP_USER', 'FTP_PASSWORD', 'FTP_REMOTE_DIR']) {
    assert.match(workflow, new RegExp(`\\$\\{\\{ secrets\\.${name} \\}\\}`));
  }
  assert.match(workflow, /Deploy skipped/);
  assert.match(workflow, /ready=false/);
});

test('workflow uses FTPS without deleting server files and has a concurrency group', () => {
  assert.match(workflow, /concurrency:/);
  assert.match(workflow, /group:\s*godaddy-deploy-/);
  assert.match(workflow, /--ssl-reqd/);
  assert.match(workflow, /--connect-timeout\s+\d+/);
  assert.match(workflow, /--max-time\s+\d+/);
  assert.match(workflow, /--config\s+-/);
  assert.doesNotMatch(workflow, /--user\b/);
  assert.doesNotMatch(workflow, /dangerous-clean-slate/);
  assert.doesNotMatch(workflow, /--delete\b/);
});

test('workflow picks the shallowest index.html deterministically', () => {
  const match = workflow.match(/index=\$\((find dist -type f -name index\.html.+)\)$/m);
  assert.ok(match, 'expected workflow to locate index.html under dist');
  assert.doesNotMatch(match[1], /\bhead\b/);

  const tempDir = mkdtempSync(join(tmpdir(), 'gs-deploy-test-'));
  try {
    mkdirSync(join(tempDir, 'dist/app/browser/about'), { recursive: true });
    mkdirSync(join(tempDir, 'dist/app/browser/services'), { recursive: true });
    writeFileSync(join(tempDir, 'dist/app/browser/about/index.html'), 'about');
    writeFileSync(join(tempDir, 'dist/app/browser/services/index.html'), 'services');
    writeFileSync(join(tempDir, 'dist/app/browser/index.html'), 'home');

    const picked = execFileSync('bash', ['-euo', 'pipefail', '-c', match[1]], {
      cwd: tempDir,
      encoding: 'utf8',
    }).trim();
    assert.equal(picked, 'dist/app/browser/index.html');
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('workflow pins every action to a full commit SHA', () => {
  const uses = [...workflow.matchAll(/uses:\s*(\S+)/g)].map((match) => match[1]);
  assert.ok(uses.length > 0);
  for (const action of uses) {
    assert.match(action, /^[^@\s]+@[0-9a-f]{40}$/, `${action} is not pinned to a commit SHA`);
  }
});

test('deploy docs list the secrets and GoDaddy steps', () => {
  for (const name of ['FTP_HOST', 'FTP_USER', 'FTP_PASSWORD', 'FTP_REMOTE_DIR']) {
    assert.match(deployDoc, new RegExp(name));
  }
  assert.match(deployDoc, /FTP Accounts/);
  assert.match(deployDoc, /public_html/);
  assert.match(deployDoc, /never deletes|Never deletes/i);
});
