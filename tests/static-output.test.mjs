import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const browserDir = path.resolve('dist/glow-sutra/browser');
const serverEntry = path.resolve('dist/glow-sutra/server/server.mjs');
const indexPath = path.join(browserDir, 'index.html');
const notFoundPath = path.join(browserDir, '404/index.html');
const htaccessPath = path.join(browserDir, '.htaccess');

test('prerendered home page contains heading without JavaScript', () => {
  assert.ok(existsSync(indexPath), `Expected ${indexPath} to exist`);
  const html = readFileSync(indexPath, 'utf8');
  assert.match(html, /<h1>Glow Sutra<\/h1>/);
});

test('prerendered home page includes title, description, and Open Graph tags', () => {
  const html = readFileSync(indexPath, 'utf8');
  assert.match(html, /<title>Glow Sutra<\/title>/);
  assert.match(html, /<meta\s+name="description"\s+content="[^"]+"/);
  assert.match(html, /<meta\s+property="og:title"\s+content="[^"]+"/);
  assert.match(html, /<meta\s+property="og:description"\s+content="[^"]+"/);
  assert.match(html, /<meta\s+property="og:type"\s+content="website"/);
});

test('prerendered 404 page and .htaccess are present in static output', () => {
  assert.ok(existsSync(notFoundPath), `Expected ${notFoundPath} to exist`);
  const notFoundHtml = readFileSync(notFoundPath, 'utf8');
  assert.match(notFoundHtml, /Page not found/);

  assert.ok(existsSync(htaccessPath), `Expected ${htaccessPath} to exist`);
  const htaccess = readFileSync(htaccessPath, 'utf8');
  assert.match(htaccess, /ErrorDocument\s+404\s+\/404\/index\.html/);
});

test('static output omits Node server runtime', () => {
  assert.equal(existsSync(serverEntry), false, `Did not expect ${serverEntry} to exist`);
});
