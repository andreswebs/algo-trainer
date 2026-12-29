import { it } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { seededIndex } from '../../src/utils/seed.ts';

it('picks from the first SplitMix64 output', () => {
  // Reference value for seed 0: 0xe220a8397b1dcdaf.
  deepStrictEqual(seededIndex(0n, 1000), Number(0xe220a8397b1dcdafn % 1000n));
});
