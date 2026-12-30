/**
 * Template rendering system for code generation
 *
 * Provides functionality to resolve template paths and render template files
 * with placeholder substitution for problem-specific content.
 *
 * @module template/templates
 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createErrorContext, TemplateError } from '../error.ts';
import { LANGUAGES } from '../language/mod.ts';
import type { TemplateKind } from '../language/types.ts';
import type {
  Problem,
  SupportedLanguage,
  TemplateConfig,
  UserPreferences,
} from '../types/global.ts';
import type { Clock } from '../utils/clock.ts';
import { pathExists } from '../utils/fs.ts';

/**
 * Template context containing all data needed for rendering
 */
export interface TemplateContext {
  /** The problem to render */
  problem: Problem;
  /** Template configuration */
  config: TemplateConfig;
  /** Directory holding the templates of all languages */
  templatesDir: string;
  /** Gives the date for the DATE placeholder */
  now: Clock;
  /** Additional custom placeholders (optional) */
  customPlaceholders?: Record<string, string>;
}

/**
 * Template placeholder values
 */
interface PlaceholderValues {
  PROBLEM_TITLE: string;
  PROBLEM_SLUG: string;
  PROBLEM_ID: string;
  PROBLEM_DIFFICULTY: string;
  PROBLEM_DESCRIPTION: string;
  EXAMPLES: string;
  EXAMPLES_LC_INPUT: string;
  EXAMPLES_LC_OUTPUT: string;
  CONSTRAINTS: string;
  HINTS: string;
  TAGS: string;
  COMPANIES: string;
  LANGUAGE: string;
  TEMPLATE_STYLE: string;
  LEETCODE_URL: string;
  DATE: string;
}

/**
 * Resolve a path inside the language's `_shared/` directory.
 *
 * Used for files that are not style-specific (e.g. CMakeLists.txt, input.txt,
 * leetcode.hpp for cpp). Does NOT validate existence — callers handle that.
 */
// fallow-ignore-next-line unused-export -- test/language/registry.test.ts
export function resolveSharedTemplatePath(
  templatesDir: string,
  language: SupportedLanguage,
  fileName: string,
): string {
  return join(templatesDir, language, '_shared', fileName);
}

/**
 * Resolve the template file path for a given language, style, and kind
 *
 * @param templatesDir - The directory holding all templates
 * @param language - The programming language
 * @param style - The template style (minimal, documented, comprehensive)
 * @param kind - The template kind (solution, readme)
 * @returns The absolute path to the template file
 *
 * @throws {TemplateError} If the template file does not exist
 *
 * @example
 * ```ts
 * const path = await resolveTemplatePath(templatesDir, 'cpp', 'minimal', 'solution');
 * // Returns: <templatesDir>/cpp/minimal/solution.tpl
 * ```
 */
// fallow-ignore-next-line unused-export -- test/language/registry.test.ts, test/template/templates.test.ts
export async function resolveTemplatePath(
  templatesDir: string,
  language: SupportedLanguage,
  style: UserPreferences['templateStyle'],
  kind: TemplateKind,
): Promise<string> {
  const templatePath = join(templatesDir, language, style, `${kind}.tpl`);

  if (!(await pathExists(templatePath))) {
    throw new TemplateError(
      `Template file not found: ${kind}.tpl`,
      createErrorContext('resolveTemplatePath', {
        language,
        style,
        kind,
        expectedPath: templatePath,
      }),
    );
  }

  return templatePath;
}

/**
 * Convert a problem slug to a valid function name
 *
 * Converts kebab-case to camelCase and removes special characters
 *
 * @param slug - The problem slug
 * @returns A valid function name
 *
 * @example
 * ```ts
 * slugToFunctionName('two-sum') // 'twoSum'
 * slugToFunctionName('3sum-closest') // 'threeSumClosest'
 * ```
 */
// fallow-ignore-next-line unused-export -- test/template/templates.test.ts
export function slugToFunctionName(slug: string): string {
  return slug
    .split('-')
    .map((word, wordIndex) => {
      const digitWords = [
        'zero',
        'one',
        'two',
        'three',
        'four',
        'five',
        'six',
        'seven',
        'eight',
        'nine',
      ];

      // Find where digits end
      const digitMatch = word.match(/^\d+/);

      if (digitMatch) {
        const digits = digitMatch[0];
        const remainder = word.slice(digits.length);

        // Convert each digit to a word
        const convertedDigits = digits
          .split('')
          .map((d, digitIndex) => {
            const digitWord = digitWords[parseInt(d, 10)];
            // Capitalize each digit word except the very first one
            const shouldCapitalize = !(wordIndex === 0 && digitIndex === 0);
            return shouldCapitalize
              ? digitWord.charAt(0).toUpperCase() + digitWord.slice(1)
              : digitWord;
          })
          .join('');

        // Capitalize the first letter of the remainder if it exists
        const capitalizedRemainder = remainder
          ? remainder.charAt(0).toUpperCase() + remainder.slice(1)
          : '';

        return convertedDigits + capitalizedRemainder;
      }

      // No digits, just capitalize first letter if not the first word
      return wordIndex === 0
        ? word.charAt(0).toLowerCase() + word.slice(1)
        : word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join('');
}

/**
 * Format examples for display in templates
 *
 * @param problem - The problem containing examples
 * @returns Formatted examples string
 *
 * @example
 * ```ts
 * const formatted = formatExamples(problem);
 * // Returns:
 * // Example 1:
 * // Input: nums = [2, 7, 11, 15], target = 9
 * // Output: [0, 1]
 * // Explanation: Because nums[0] + nums[1] == 9...
 * ```
 */
// fallow-ignore-next-line unused-export -- test/template/templates.test.ts
export function formatExamples(problem: Problem): string {
  if (!problem.examples || problem.examples.length === 0) {
    return 'No examples provided.';
  }

  return problem.examples
    .map((example, index) => {
      const lines: string[] = [`Example ${index + 1}:`];

      // Format input
      const inputEntries = Object.entries(example.input);
      if (inputEntries.length === 1) {
        const [key, value] = inputEntries[0];
        lines.push(`Input: ${key} = ${JSON.stringify(value)}`);
      } else {
        const inputParts = inputEntries
          .map(([key, value]) => `${key} = ${JSON.stringify(value)}`)
          .join(', ');
        lines.push(`Input: ${inputParts}`);
      }

      // Format output
      lines.push(`Output: ${JSON.stringify(example.output)}`);

      // Add explanation if present
      if (example.explanation) {
        lines.push(`Explanation: ${example.explanation}`);
      }

      return lines.join('\n');
    })
    .join('\n\n');
}

/**
 * Format constraints as a bulleted list
 *
 * @param constraints - Array of constraint strings
 * @returns Formatted constraints string
 */
function formatConstraints(constraints: string[]): string {
  if (!constraints || constraints.length === 0) {
    return 'No constraints specified.';
  }

  return constraints.map((constraint) => `- ${constraint}`).join('\n');
}

/**
 * Format hints as a numbered list
 *
 * @param hints - Array of hint strings
 * @returns Formatted hints string
 */
function formatHints(hints: string[]): string {
  if (!hints || hints.length === 0) {
    return 'No hints available.';
  }

  return hints.map((hint, index) => `${index + 1}. ${hint}`).join('\n');
}

/**
 * Format tags as a comma-separated list
 *
 * @param tags - Array of tag strings
 * @returns Formatted tags string
 */
function formatTags(tags: string[]): string {
  if (!tags || tags.length === 0) {
    return 'None';
  }

  return tags.join(', ');
}

/**
 * Format companies as a comma-separated list
 *
 * @param companies - Array of company strings
 * @returns Formatted companies string
 */
function formatCompanies(companies?: string[]): string {
  if (!companies || companies.length === 0) {
    return 'None';
  }

  return companies.join(', ');
}

/**
 * Format a single value in LeetCode wire format.
 *
 * Used by the leetcode-driver-style harness for parsing stdin/file input.
 * Matches the format documented in the harness:
 *   - arrays  → `[a,b,c]` (no spaces, recursive)
 *   - strings → `"hello"`
 *   - numbers → bare digits
 *   - bools   → `true` / `false`
 *   - null    → `null` (used as placeholder in TreeNode arrays)
 */
// fallow-ignore-next-line unused-export -- test/template/templates.test.ts
export function formatLCValue(value: unknown): string {
  if (value === null) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map(formatLCValue).join(',')}]`;
  }
  throw new Error(
    `Cannot format value for LC input (unsupported type ${typeof value}): ${JSON.stringify(value)}`,
  );
}

/**
 * Format all examples as LeetCode wire-format input lines.
 *
 * Each example becomes one whitespace-separated line of values, in the order
 * they appear in `example.input`. This matches what `run(...)` expects to read
 * from stdin or `input.txt`.
 *
 * Example for two-sum:
 *   `[2,7,11,15] 9`
 *   `[3,2,4] 6`
 */
// fallow-ignore-next-line unused-export -- test/template/templates.test.ts
export function formatExamplesAsLCInput(problem: Problem): string {
  if (!problem.examples || problem.examples.length === 0) {
    return '';
  }
  return problem.examples
    .map((ex) => Object.values(ex.input).map(formatLCValue).join(' '))
    .join('\n');
}

/**
 * Format all example outputs as the harness would print them, joined with the
 * `---` separator line.
 *
 * For an N-example problem the harness produces:
 *   `<o1>\n---\n<o2>\n...\n---\n<oN>\n`
 *
 * This formatter returns `<o1>\n---\n<o2>\n---\n<oN>` (no trailing newline);
 * the surrounding template adds the final `\n` so the file matches the binary
 * output byte-for-byte.
 */
// fallow-ignore-next-line unused-export -- test/template/templates.test.ts
export function formatExamplesAsLCOutput(problem: Problem): string {
  if (!problem.examples || problem.examples.length === 0) {
    return '';
  }
  return problem.examples.map((ex) => formatLCValue(ex.output)).join('\n---\n');
}

/**
 * Resolve the per-language signature for a problem.
 *
 * Returns the curated signature from `problem.signatures[language]` when
 * present. Falls back to a TODO placeholder so the rendered template at
 * least compiles after the user fills in the declaration.
 */
// fallow-ignore-next-line unused-export -- test/template/templates.test.ts
export function resolveSignature(problem: Problem, language: SupportedLanguage): string | string[] {
  const declared = problem.signatures?.[language];
  const signature = Array.isArray(declared)
    ? declared.map((declaration) => declaration.trim())
    : declared?.trim();
  if (signature?.length) {
    return signature;
  }
  return `auto ${slugToFunctionName(problem.slug)}(/* TODO: declare params */)`;
}

/**
 * Keep the text of a problem from ending the comment that a solution file holds it in
 */
function escapeCommentEnd(text: string): string {
  return text.replaceAll('*/', '* /');
}

/**
 * Build placeholder values from template context
 *
 * @param context - The template context
 * @param formatText - Changes each value that holds text of the problem, not code
 * @returns Object containing all placeholder values
 */
function buildPlaceholderValues(
  context: TemplateContext,
  formatText: (text: string) => string = (text) => text,
): PlaceholderValues & Record<string, string> {
  const { problem, config } = context;
  const signature = resolveSignature(problem, config.language);

  return {
    PROBLEM_TITLE: formatText(problem.title),
    PROBLEM_SLUG: problem.slug,
    PROBLEM_ID: problem.id,
    PROBLEM_DIFFICULTY: problem.difficulty,
    PROBLEM_DESCRIPTION: formatText(problem.description),
    EXAMPLES: formatText(formatExamples(problem)),
    EXAMPLES_LC_INPUT: formatExamplesAsLCInput(problem),
    EXAMPLES_LC_OUTPUT: formatExamplesAsLCOutput(problem),
    CONSTRAINTS: formatText(formatConstraints(problem.constraints)),
    HINTS: formatText(formatHints(problem.hints)),
    TAGS: formatText(formatTags(problem.tags)),
    COMPANIES: formatText(formatCompanies(problem.companies)),
    LANGUAGE: config.language,
    TEMPLATE_STYLE: config.style,
    LEETCODE_URL: formatText(problem.leetcodeUrl || 'N/A'),
    DATE: context.now().toISOString().split('T')[0], // YYYY-MM-DD format
    ...LANGUAGES[config.language].solutionPlaceholders(signature, problem.harness),
  };
}

/**
 * Replace placeholders in template content
 *
 * Replaces all occurrences of {{PLACEHOLDER_NAME}} with corresponding values.
 * A placeholder alone on its line after indentation or a `//`, `///` or `//!`
 * marker has that prefix applied to every line of its value.
 * Unknown placeholders will throw an error by default.
 *
 * @param content - The template content with placeholders
 * @param values - The placeholder values
 * @param allowUnknown - If true, unknown placeholders are left as-is instead of throwing error
 * @returns Content with placeholders replaced
 *
 * @throws {TemplateError} If unknown placeholders are found and allowUnknown is false
 */
// fallow-ignore-next-line unused-export -- test/template/templates.test.ts
export function replacePlaceholders(
  content: string,
  values: Record<string, string>,
  allowUnknown = false,
): string {
  // Find all placeholders in the content
  const placeholderRegex = /\{\{([A-Z_]+)\}\}/g;
  const foundPlaceholders = new Set<string>();

  for (const match of content.matchAll(placeholderRegex)) {
    foundPlaceholders.add(match[1]);
  }

  // Check for unknown placeholders
  if (!allowUnknown) {
    const unknownPlaceholders = Array.from(foundPlaceholders).filter(
      (placeholder) => !(placeholder in values),
    );

    if (unknownPlaceholders.length > 0) {
      throw new TemplateError(
        `Unknown placeholders found in template: ${unknownPlaceholders.join(', ')}`,
        createErrorContext('replacePlaceholders', {
          unknownPlaceholders,
          knownPlaceholders: Object.keys(values),
        }),
      );
    }
  }

  // A placeholder alone on its line after indentation or a line comment marker repeats that
  // prefix on every line of its value, so multi-line values stay inside the block or comment.
  // One pass over the template, so that text inside a value is never taken for a placeholder.
  return content.replace(
    /^([ \t]*)(\/\/[/!]? )?\{\{([A-Z_]+)\}\}[ \t]*$|\{\{([A-Z_]+)\}\}/gm,
    (
      match,
      indent: string | undefined,
      marker: string | undefined,
      lineKey: string | undefined,
      inlineKey: string | undefined,
    ) => {
      const key = lineKey ?? inlineKey ?? '';
      if (!(key in values)) return match;
      if (lineKey === undefined) return values[key];
      const prefix = (indent ?? '') + (marker ?? '');
      const blankLine = marker ? prefix.trimEnd() : '';
      return values[key]
        .split('\n')
        .map((valueLine) => (valueLine ? prefix + valueLine : blankLine))
        .join('\n');
    },
  );
}

/**
 * Render a template file with problem data
 *
 * Resolves the template path, reads the file, and replaces all placeholders
 * with values from the problem and config.
 *
 * @param context - Template context containing problem and config
 * @param kind - The kind of template to render (solution, readme)
 * @returns Rendered template content
 *
 * @throws {TemplateError} If template file is not found or rendering fails
 *
 * @example
 * ```ts
 * const context: TemplateContext = {
 *   problem: myProblem,
 *   config: {
 *     language: 'cpp',
 *     style: 'minimal',
 *     includeImports: true,
 *     includeTypes: true,
 *     includeExample: false,
 *   },
 *   templatesDir,
 *   now,
 * };
 *
 * const solutionCode = await renderTemplate(context, 'solution');
 * ```
 */
// fallow-ignore-next-line unused-export -- test/problem/signatures.test.ts, test/template/templates.test.ts
export async function renderTemplate(
  context: TemplateContext,
  kind: TemplateKind,
): Promise<string> {
  try {
    // Resolve template path
    const templatePath = await resolveTemplatePath(
      context.templatesDir,
      context.config.language,
      context.config.style,
      kind,
    );

    // Read template file
    const templateContent = await readFile(templatePath, 'utf8');

    // Build placeholder values
    const placeholderValues =
      kind === 'solution'
        ? buildPlaceholderValues(context, escapeCommentEnd)
        : buildPlaceholderValues(context);

    // Merge with custom placeholders if provided
    const allValues = {
      ...placeholderValues,
      ...context.customPlaceholders,
    };

    // Replace placeholders
    const rendered = replacePlaceholders(templateContent, allValues, false);

    return rendered;
  } catch (error) {
    if (error instanceof TemplateError) {
      throw error;
    }

    throw new TemplateError(
      `Failed to render template: ${error instanceof Error ? error.message : String(error)}`,
      createErrorContext('renderTemplate', {
        language: context.config.language,
        style: context.config.style,
        kind,
        error: error instanceof Error ? error.message : String(error),
      }),
    );
  }
}

/**
 * Render an extra (shared, non-style) template file with placeholder
 * substitution. Used for cpp's `CMakeLists.txt` and `input.txt`.
 *
 * @throws {TemplateError} If the file is missing or rendering fails.
 */
export async function renderExtraTemplate(
  context: TemplateContext,
  fileName: string,
): Promise<string> {
  try {
    const templatePath = resolveSharedTemplatePath(
      context.templatesDir,
      context.config.language,
      fileName,
    );

    if (!(await pathExists(templatePath))) {
      throw new TemplateError(
        `Shared template file not found: ${fileName}`,
        createErrorContext('renderExtraTemplate', {
          language: context.config.language,
          fileName,
          expectedPath: templatePath,
        }),
      );
    }

    const templateContent = await readFile(templatePath, 'utf8');
    const placeholderValues = buildPlaceholderValues(context);
    const allValues = {
      ...placeholderValues,
      ...context.customPlaceholders,
    };
    return replacePlaceholders(templateContent, allValues, false);
  } catch (error) {
    if (error instanceof TemplateError) {
      throw error;
    }

    throw new TemplateError(
      `Failed to render extra template: ${error instanceof Error ? error.message : String(error)}`,
      createErrorContext('renderExtraTemplate', {
        language: context.config.language,
        fileName,
        error: error instanceof Error ? error.message : String(error),
      }),
    );
  }
}

/**
 * Read a shared asset file verbatim (no placeholder substitution).
 *
 * @throws {TemplateError} If the asset file is missing.
 */
export async function readSharedAsset(
  templatesDir: string,
  language: SupportedLanguage,
  fileName: string,
): Promise<string> {
  const assetPath = resolveSharedTemplatePath(templatesDir, language, fileName);

  if (!(await pathExists(assetPath))) {
    throw new TemplateError(
      `Shared asset not found: ${fileName}`,
      createErrorContext('readSharedAsset', {
        language,
        fileName,
        expectedPath: assetPath,
      }),
    );
  }

  return await readFile(assetPath, 'utf8');
}

/**
 * Render the solution and readme of a problem.
 *
 * @throws {TemplateError} If any template fails to render
 */
export async function renderAllTemplates(
  context: TemplateContext,
): Promise<{ solution: string; readme: string }> {
  const [solution, readme] = await Promise.all([
    renderTemplate(context, 'solution'),
    renderTemplate(context, 'readme'),
  ]);
  return { solution, readme };
}
