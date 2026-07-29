import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { buildLogFilters, parseBlockWindow, parseMaxSpan, parseTopics } from './filter.ts';

export function run(argv: string[]): number {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        topic: { type: 'string', multiple: true },
        'max-span': { type: 'string' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (error) {
    printError(error);
    return 2;
  }

  if (parsed.values.help) {
    printHelp();
    return 0;
  }

  if (parsed.positionals.length !== 1) {
    printError(new Error('expected exactly one FROM-TO block window'));
    return 2;
  }

  try {
    const window = parseBlockWindow(parsed.positionals[0]);
    const topics = parseTopics(parsed.values.topic ?? []);
    const maxSpan = parseMaxSpan(parsed.values['max-span']);
    const filters = buildLogFilters(window, topics, maxSpan);
    process.stdout.write(`${JSON.stringify(filters, null, 2)}\n`);
    return 0;
  } catch (error) {
    printError(error);
    return 2;
  }
}

function printError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`evfilter: ${message}\n`);
}

function printHelp(): void {
  process.stdout.write('Usage: evfilter FROM-TO [--topic VALUE] [--max-span N]\n');
  process.stdout.write('\n');
  process.stdout.write('Build eth_getLogs filters for a block window.\n');
  process.stdout.write('Topics can be repeated; use null for a wildcard position.\n');
  process.stdout.write('Alternatives in one position use a pipe, for example 0xaa|0xbb.\n');
}

function isEntryPoint(): boolean {
  const entry = process.argv[1];
  if (!entry) {
    return false;
  }
  return import.meta.url === pathToFileURL(entry).href;
}

if (isEntryPoint()) {
  process.exitCode = run(process.argv.slice(2));
}
