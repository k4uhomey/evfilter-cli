export type BlockWindow = {
  fromBlock: number;
  toBlock: number;
};

export type TopicValue = string | null | string[];

export type LogFilter = {
  fromBlock: string;
  toBlock: string;
  topics?: TopicValue[];
};

const DECIMAL = /^[0-9]+$/;
const HEX_QUANTITY = /^0x[0-9a-fA-F]+$/;
const TOPIC = /^0x[0-9a-fA-F]+$/;

export function parseBlockNumber(value: string): number {
  const trimmed = value.trim();
  if (DECIMAL.test(trimmed)) {
    const parsed = Number.parseInt(trimmed, 10);
    if (!Number.isSafeInteger(parsed) || parsed < 0) {
      throw new Error(`invalid block number: ${value}`);
    }
    return parsed;
  }
  if (HEX_QUANTITY.test(trimmed)) {
    const parsed = Number.parseInt(trimmed.slice(2), 16);
    if (!Number.isSafeInteger(parsed) || parsed < 0) {
      throw new Error(`invalid block number: ${value}`);
    }
    return parsed;
  }
  throw new Error(`invalid block number: ${value}`);
}

export function toHexQuantity(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`invalid quantity: ${value}`);
  }
  return `0x${value.toString(16)}`;
}

export function parseBlockWindow(input: string): BlockWindow {
  const match = /^([^-]+)-([^-]+)$/.exec(input.trim());
  if (!match) {
    throw new Error(`expected FROM-TO block window: ${input}`);
  }
  const fromBlock = parseBlockNumber(match[1]);
  const toBlock = parseBlockNumber(match[2]);
  if (fromBlock > toBlock) {
    throw new Error(`block window is reversed: ${input}`);
  }
  return { fromBlock, toBlock };
}

function normalizeTopic(value: string): string {
  if (!TOPIC.test(value)) {
    throw new Error(`invalid topic: ${value}`);
  }
  return value.toLowerCase();
}

export function parseTopic(input: string): TopicValue {
  const trimmed = input.trim();
  if (trimmed === '' || trimmed.toLowerCase() === 'null') {
    return null;
  }
  if (trimmed.includes('|')) {
    const parts = trimmed.split('|').map((part) => part.trim());
    if (parts.some((part) => part === '' || part.toLowerCase() === 'null')) {
      throw new Error(`invalid topic alternative list: ${input}`);
    }
    return parts.map((part) => normalizeTopic(part));
  }
  return normalizeTopic(trimmed);
}

export function parseTopics(values: string[]): TopicValue[] {
  return values.map((value) => parseTopic(value));
}

export function parseMaxSpan(value: string | undefined, fallback = 2000): number {
  if (value === undefined) {
    return fallback;
  }
  if (!DECIMAL.test(value)) {
    throw new Error(`invalid max span: ${value}`);
  }
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new Error(`invalid max span: ${value}`);
  }
  return parsed;
}

export function chunkWindow(window: BlockWindow, maxSpan: number): BlockWindow[] {
  if (!Number.isSafeInteger(maxSpan) || maxSpan < 1) {
    throw new Error('max span must be a positive integer');
  }
  const chunks: BlockWindow[] = [];
  let cursor = window.fromBlock;
  while (cursor <= window.toBlock) {
    const end = Math.min(cursor + maxSpan - 1, window.toBlock);
    chunks.push({ fromBlock: cursor, toBlock: end });
    cursor = end + 1;
  }
  return chunks;
}

export function buildLogFilters(
  window: BlockWindow,
  topics: TopicValue[],
  maxSpan: number,
): LogFilter[] {
  const chunks = chunkWindow(window, maxSpan);
  return chunks.map((chunk) => {
    const filter: LogFilter = {
      fromBlock: toHexQuantity(chunk.fromBlock),
      toBlock: toHexQuantity(chunk.toBlock),
    };
    if (topics.length > 0) {
      filter.topics = topics;
    }
    return filter;
  });
}
