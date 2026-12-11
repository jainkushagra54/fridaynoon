import { test } from 'node:test';
import assert from 'node:assert/strict';
import {startofweek , startoflastweek , dayname} from '../src/lib/time.js'

const weekCases = [
  { name: 'Thursday → Monday of same week', input: new Date(2026, 11, 10, 15, 0), expected: new Date(2026, 11, 7) },
  { name: 'Monday midnight → same day',      input: new Date(2026, 11, 7, 0, 0),  expected: new Date(2026, 11, 7) },
  { name: 'Sunday → Monday before it',       input: new Date(2026, 11, 13, 23, 59), expected: new Date(2026, 11, 7) },
  { name: 'crosses month boundary',          input: new Date(2026, 11, 2),        expected: new Date(2026, 10, 30) },
  { name: 'crosses year boundary',           input: new Date(2027, 0, 1),         expected: new Date(2026, 11, 28) },
];

for (const { name, input, expected } of weekCases) {
  test(`startofweek: ${name}`, () => {
    assert.deepEqual(startofweek(input), expected);
  });
}

test('startofweek does not change the date passed in', () => {
  const input = new Date(2026, 11, 10, 15, 0);
  const copy = new Date(input);
  startofweek(input);
  assert.deepEqual(input, copy);
});

test('startoflastweek: Thursday → Monday of previous week', () => {
  assert.deepEqual(startoflastweek(new Date(2026, 11, 10, 15, 0)), new Date(2026, 10, 30));
});

test('dayName returns short English weekday', () => {
  assert.equal(dayname(new Date(2026, 11, 7)), 'Mon');
  assert.equal(dayname(new Date(2026, 11, 13)), 'Sun');
});