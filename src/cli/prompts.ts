/**
 * Interactive prompts system for CLI
 *
 * Provides interactive prompt utilities for gathering user input when
 * required arguments are missing. Handles both interactive terminals
 * and non-interactive environments (CI/pipelines).
 *
 * @module cli/prompts
 */

import type { Difficulty } from '../types/global.ts';
import type { LineReader } from '../utils/input.ts';

/**
 * Checks if the current environment is interactive (TTY).
 *
 * Returns false in CI environments or when stdin/stdout are not TTY devices.
 * This prevents hanging in automated environments.
 *
 * @returns true if running in an interactive terminal, false otherwise
 */
// fallow-ignore-next-line unused-export -- test/cli/prompts.test.ts
export function isInteractive(): boolean {
  return process.stdin.isTTY === true && process.stdout.isTTY === true;
}

/**
 * Prompts user for text input.
 *
 * Displays a prompt message and waits for user input. Optionally validates
 * the input using a provided validation function.
 *
 * @param input - Standard input
 * @param message - Prompt message to display
 * @param options - Optional configuration
 * @returns Promise resolving to user input string, or null if non-interactive
 *
 * @example
 * ```ts
 * const name = await promptText(input, 'Enter your name:');
 * const email = await promptText(input, 'Enter email:', {
 *   validate: (answer) => answer.includes('@') || 'Invalid email format'
 * });
 * ```
 */
export async function promptText(
  input: LineReader,
  message: string,
  options: {
    defaultValue?: string;
    validate?: (input: string) => true | string;
    allowEmpty?: boolean;
  } = {},
): Promise<string | null> {
  // Check if interactive
  if (!isInteractive()) {
    return options.defaultValue ?? null;
  }

  const { defaultValue, validate, allowEmpty = false } = options;

  while (true) {
    // Display prompt
    const defaultIndicator = defaultValue ? ` [${defaultValue}]` : '';
    const line = await input.readLine(`${message}${defaultIndicator}: `);

    if (line === null) {
      // EOF or error, return default or null
      return defaultValue ?? null;
    }

    // Parse input
    const answer = line.trim();

    // Use default if empty and default exists
    if (answer === '' && defaultValue !== undefined) {
      return defaultValue;
    }

    // Check if empty is allowed
    if (answer === '' && !allowEmpty) {
      process.stderr.write('Input cannot be empty\n');
      continue;
    }

    // Validate input if validator provided
    if (validate) {
      const validationResult = validate(answer);
      if (validationResult !== true) {
        process.stderr.write(`${validationResult}\n`);
        continue;
      }
    }

    return answer;
  }
}

/**
 * Prompts user to select from a list of options.
 *
 * Displays numbered options and waits for user to enter a number or option text.
 * Supports both numeric selection (1-based) and text matching.
 *
 * @param input - Standard input
 * @param message - Prompt message to display
 * @param options - Array of options to choose from
 * @param config - Optional configuration
 * @returns Promise resolving to selected option, or null if non-interactive
 *
 * @example
 * ```ts
 * const language = await promptSelect(
 *   'Choose a language:',
 *   ['minimal', 'documented', 'comprehensive'],
 *   { defaultValue: 'documented' }
 * );
 * ```
 */
export async function promptSelect<T extends string>(
  input: LineReader,
  message: string,
  options: T[],
  config: {
    defaultValue?: T | undefined;
  } = {},
): Promise<T | null> {
  // Check if interactive
  if (!isInteractive()) {
    return config.defaultValue ?? null;
  }

  const { defaultValue } = config;

  // Display message and options
  process.stderr.write(`${message}\n`);
  for (let i = 0; i < options.length; i++) {
    const isDefault = options[i] === defaultValue;
    const marker = isDefault ? ' (default)' : '';
    process.stderr.write(`  ${i + 1}. ${options[i]}${marker}\n`);
  }

  while (true) {
    // Prompt for selection
    const defaultIndicator = defaultValue ? ` [${defaultValue}]` : '';
    const line = await input.readLine(`Enter number or name${defaultIndicator}: `);

    if (line === null) {
      // EOF or error, return default or null
      return defaultValue ?? null;
    }

    // Parse input
    const answer = line.trim();

    // Use default if empty and default exists
    if (answer === '' && defaultValue !== undefined) {
      return defaultValue;
    }

    // Try to parse as number (1-based)
    const numChoice = parseInt(answer, 10);
    if (!Number.isNaN(numChoice) && numChoice >= 1 && numChoice <= options.length) {
      return options[numChoice - 1];
    }

    // Try to match as option text (case-insensitive)
    const matchedOption = options.find((opt) => opt.toLowerCase() === answer.toLowerCase());
    if (matchedOption) {
      return matchedOption;
    }

    // Invalid input
    process.stderr.write(
      `Invalid selection. Enter a number (1-${options.length}) or option name.\n`,
    );
  }
}

/**
 * Prompts user to select a difficulty level.
 *
 * Specialized prompt for selecting problem difficulty.
 * Displays difficulty options with descriptions.
 *
 * @param defaultValue - Default difficulty if user just presses Enter
 * @returns Promise resolving to selected difficulty, or null if non-interactive
 *
 * @example
 * ```ts
 * const difficulty = await promptDifficulty(input, 'medium');
 * console.log(`Selected difficulty: ${difficulty}`);
 * ```
 */
export async function promptDifficulty(
  input: LineReader,
  defaultValue?: Difficulty,
): Promise<Difficulty | null> {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  return await promptSelect<Difficulty>(
    input,
    'Select difficulty level:',
    difficulties,
    defaultValue !== undefined ? { defaultValue } : {},
  );
}
