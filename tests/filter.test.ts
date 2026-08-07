import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLogFilters,
  chunkWindow,
  parseBlockNumber,
  parseBlockWindow,
  parseMaxSpan,
  parseTopics,
  toHexQuantity,
} from '../src/filter.ts';

test('parses decimal and hex block numbers', () => {
  assert.equal(parseBlockNumber('18000000'), 18000000);
  assert.equal(parseBlockNumber('0x112a880'), 18000000);
});

test('rejects malformed block numbers', () => {
  assert.throws(() => parseBlockNumber('latest'), /invalid block number/);
  assert.throws(() => parseBlockNumber('-1'), /invalid block number/);
});

test('parses inclusive block windows', () => {
  assert.deepEqual(parseBlockWindow('10-12'), { fromBlock: 10, toBlock: 12 });
  assert.deepEqual(parseBlockWindow('0x10-0x12'), { fromBlock: 16, toBlock: 18 });
  assert.throws(() => parseBlockWindow('12-10'), /reversed/);
});

test('converts quantities to lower-case hex', () => {
  assert.equal(toHexQuantity(0), '0x0');
  assert.equal(toHexQuantity(18000000), '0x112a880');
});

test('parses repeated topic positions', () => {
  const topics = parseTopics(['0xAA', 'null', '0xbb|0xcc']);
  assert.deepEqual(topics, ['0xaa', null, ['0xbb', '0xcc']]);
  assert.throws(() => parseTopics(['0xzz']), /invalid topic/);
});

test('splits windows into inclusive chunks', () => {
  const chunks = chunkWindow({ fromBlock: 10, toBlock: 15 }, 3);
  assert.deepEqual(chunks, [
    { fromBlock: 10, toBlock: 12 },
    { fromBlock: 13, toBlock: 15 },
  ]);
});

test('builds filters with hex quantities and topics', () => {
  const filters = buildLogFilters({ fromBlock: 10, toBlock: 12 }, ['0xdd'], 10);
  assert.deepEqual(filters, [
    { fromBlock: '0xa', toBlock: '0xc', topics: ['0xdd'] },
  ]);
});

test('omits topics when none are supplied', () => {
  const filters = buildLogFilters({ fromBlock: 10, toBlock: 10 }, [], 10);
  assert.deepEqual(filters, [{ fromBlock: '0xa', toBlock: '0xa' }]);
});

test('validates max span values', () => {
  assert.equal(parseMaxSpan(undefined), 2000);
  assert.equal(parseMaxSpan('500'), 500);
  assert.throws(() => parseMaxSpan('0'), /invalid max span/);
});
