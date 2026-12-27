// Welche Dateien in `solution/` und `starter/` identisch sind.
// Die Lösung ist die Quelle: `node sync-starter.mjs` kopiert diese Dateien in den Starter,
// `node verify-both.mjs` prüft, dass sie dort unverändert sind.
export const sharedFiles = [
  'package.json',
  'tsconfig.json',
  'tsconfig.errors.json',
  'vitest.config.ts',
  '.gitignore',
  'scripts/verify.mjs',
  'scripts/hint.mjs',
  'src/sample-data.ts',
  'src/test-helpers.ts',
  'src/types.check.ts',
  'src/ticket.test.ts',
  'src/ticket.service.read.test.ts',
  'src/ticket.service.change.test.ts',
  'explore/type-errors.ts',
];

// Nur im Starter (Platzhalter statt Lösung) bzw. nur in der Lösung:
export const differingFiles = ['src/ticket.ts', 'src/ticket.service.ts', 'explore/playground.ts'];
