import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate, whatsappUrl, isNumberReady, gaboroneNow, MAX_PARTY } from './reservation.js';

const now = new Date('2026-03-10T22:30:00Z'); // 00:30 on 11 March in Gaborone
const good = { name: 'Neo', date: '2026-03-11', time: '19:00', party: '2' };

test('uses Gaborone time, not UTC', () => {
  assert.equal(gaboroneNow(now), '2026-03-11 00:30');
  assert.deepEqual(validate(good, now), {});
  assert.ok(validate({ ...good, date: '2026-03-10' }, now).date);
});

test('rejects a time already past today', () => {
  const evening = new Date('2026-03-11T17:15:00Z'); // 19:15
  assert.ok(validate(good, evening).time);
  assert.deepEqual(validate({ ...good, time: '19:30' }, evening), {});
});

test('rejects bad party sizes, dates, times and blank names', () => {
  for (const party of ['0', '1.5', '', 'x', String(MAX_PARTY + 1)]) assert.ok(validate({ ...good, party }, now).party);
  assert.deepEqual(validate({ ...good, party: String(MAX_PARTY) }, now), {});
  for (const date of ['', '2026-02-31', '2027-13-01', undefined]) assert.ok(validate({ ...good, date }, now).date);
  assert.ok(validate({ ...good, time: '03:00' }, now).time);
  assert.ok(validate({ ...good, name: '  ' }, now).name);
});

test('message survives encoding', () => {
  const url = new URL(whatsappUrl({ ...good, name: 'Neo & Co #1', note: 'Nut allergy?\nWindow +1' }, '26770000000'));
  assert.equal(url.origin + url.pathname, 'https://wa.me/26770000000');
  assert.equal(url.searchParams.get('text').replace('Wednesday,', 'Wednesday'), // the comma depends on the browser's locale data
    'Hello Red Room, I would like to request a table.\nName: Neo & Co #1\nDate: Wednesday 11 March 2026\nTime: 19:00\nGuests: 2\nNote: Nut allergy?\nWindow +1');
  assert.ok(!whatsappUrl(good, '26770000000').includes('Note'));
});

test('placeholder or malformed number is not ready', () => {
  for (const n of ['[PLACEHOLDER]', '', '+26770000000', '70000000']) assert.equal(isNumberReady(n), false);
  assert.ok(isNumberReady('26770000000'));
});
