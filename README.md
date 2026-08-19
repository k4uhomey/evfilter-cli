# evfilter-cli

Builds eth_getLogs filter ranges from a block window and repeated topic flags. Each block number is emitted as a hex quantity, and long windows are split so one RPC request stays inside the configured span.

```sh
node --experimental-strip-types src/cli.ts 18000000-18001000 --topic 0xdd --max-span 500
```

The command prints a JSON array that can be sent to eth_getLogs. Run `npm test` for the parser and chunking checks.
