import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
  assert.doesNotMatch(workflow, /dangerous-clean-slipstream/);
  assert.doesNotMatch(workflow, /--delete\b/);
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
