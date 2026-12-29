import { LineReader } from '../../src/utils/input.ts';

const input = new LineReader();
const results: (string | null)[] = [];
for (let i = 0; i < 5; i++) {
  results.push(await input.readLine(''));
}
input.close();
process.stdout.write(JSON.stringify(results));
