import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLogFilters } from '../src/filter.ts';

test('keeps the topics field absent for empty topic lists', () => {
  const filters = buildLogFilters({ fromBlock: 1, toBlock: 2 }, [], 5);
  assert.equal(filters.length, 1);
  assert.equal('topics' in filters[0], false);
});
