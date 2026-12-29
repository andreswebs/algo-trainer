/**
 * The clock of the application
 *
 * @module utils/clock
 */

const MAX_EPOCH_SECONDS = 8_640_000_000_000;

export const SOURCE_DATE_EPOCH = 'SOURCE_DATE_EPOCH';

/**
 * Read `SOURCE_DATE_EPOCH`, in seconds since the Unix epoch.
 *
 * @returns The time, or undefined if the variable is not set
 * @throws Error if the value is not a non-negative integer that a date can hold
 */
export function getFixedTime(): Date | undefined {
  const text = process.env[SOURCE_DATE_EPOCH]?.trim();
  if (!text) {
    return undefined;
  }
  if (!/^\d+$/.test(text) || Number(text) > MAX_EPOCH_SECONDS) {
    throw new Error(
      `Invalid ${SOURCE_DATE_EPOCH}: "${text}"\nSupported values: seconds since 1970-01-01 UTC, as a non-negative integer`,
    );
  }
  return new Date(Number(text) * 1000);
}

/** Gives the current time */
export type Clock = () => Date;

/**
 * The current time, or the time that `SOURCE_DATE_EPOCH` fixes
 */
export function now(): Date {
  return getFixedTime() ?? new Date();
}
