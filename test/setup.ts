import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Options of test/cases.test.ts, not settings of the program.
const CASE_OPTIONS = ['AT_TEST_BINARY', 'AT_CASES_UPDATE', 'AT_TEST_RUST', 'AT_TEST_PENDING'];

for (const key of Object.keys(process.env)) {
  if (CASE_OPTIONS.includes(key)) continue;
  if (key.startsWith('AT_') || key === 'SOURCE_DATE_EPOCH') {
    delete process.env[key];
  }
}

const root = mkdtempSync(join(tmpdir(), 'algo-trainer-test-'));
for (const kind of ['CONFIG', 'DATA', 'CACHE', 'STATE']) {
  process.env[`XDG_${kind}_HOME`] = join(root, kind.toLowerCase());
}
