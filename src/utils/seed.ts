/**
 * Repeatable random picks
 *
 * @module utils/seed
 */

const MAX_SEED = 2n ** 64n - 1n;

export const SEED_FORMAT = 'A seed is an integer from 0 to 18446744073709551615';

/**
 * Parse a seed, an integer from 0 to 2^64 - 1.
 *
 * @returns The seed, or undefined if the text is not a valid one
 */
export function parseSeed(text: string): bigint | undefined {
  if (!/^\d+$/.test(text)) {
    return undefined;
  }
  const seed = BigInt(text);
  return seed <= MAX_SEED ? seed : undefined;
}

/**
 * Pick an index below `length`: the first output of the SplitMix64 generator for the seed, as an
 * unsigned 64-bit integer, modulo `length`. The algorithm is fixed so that another implementation
 * of the CLI picks the same problem for the same seed.
 */
export function seededIndex(seed: bigint, length: number): number {
  const u64 = (value: bigint): bigint => BigInt.asUintN(64, value);
  let z = u64(seed + 0x9e3779b97f4a7c15n);
  z = u64((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n);
  z = u64((z ^ (z >> 27n)) * 0x94d049bb133111ebn);
  z ^= z >> 31n;
  return Number(z % BigInt(length));
}
