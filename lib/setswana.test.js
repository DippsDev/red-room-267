import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PAGES } from './pages.js';
import { MAX_PARTY, TIMES, validate } from './reservation.js';
import { SETSWANA } from './setswana.js';

test('form errors and footer pages have Setswana wording', () => {
  const now = new Date('2026-03-11T18:15:00Z'); // 20:15 in Gaborone
  const errors = [{}, { date: '2026-03-10' }, { date: '2026-03-11', time: TIMES[0], party: MAX_PARTY + 1 }].flatMap((data) => Object.values(validate(data, now)));
  assert.equal(new Set(errors).size, 6);
  for (const text of [...errors, ...Object.values(PAGES)]) assert.ok(SETSWANA[text], text);
});

test('wording marked for translation in the code has Setswana', () => {
  const files = ['app/page.jsx', ...readdirSync('components').map((name) => `components/${name}`)];
  const marked = files.flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/<T>([^<{]+)<\/T>|\bt\('([^']+)'\)/g)].map((m) => m[1] ?? m[2]));
  assert.ok(marked.length > 20);
  for (const text of marked) assert.ok(SETSWANA[text], text);
});
