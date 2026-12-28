/**
 * Teach command handler
 *
 * Manages AI teaching scripts - generate, validate, and view information.
 *
 * @module cli/commands/teach
 */

import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Args } from '@std/cli/parse-args';
import { configManager } from '../../config/manager.ts';
import { TeachingScriptGenerator, validateTeachingScript } from '../../core/ai/mod.ts';
import type { CommandResult } from '../../types/global.ts';
import { emoji, logger } from '../../utils/output.ts';
import { ExitCode, getExitCodeForError } from '../exit-codes.ts';
import { showCommandHelp } from './help.ts';
import { requireProblemManager, resolveProblem } from './shared.ts';

function showHelp(): void {
  showCommandHelp({
    name: 'teach',
    description: 'Manage AI teaching scripts',
    usage: [
      'algo-trainer teach generate <slug>',
      'algo-trainer teach validate <path>',
      'algo-trainer teach info',
    ],
    options: [
      {
        flags: '--output <path>',
        description: 'Output path for generated script',
      },
      { flags: '-h, --help', description: 'Show this help message' },
    ],
    examples: [
      {
        command: 'algo-trainer teach generate two-sum',
        description: 'Generate teaching script for "two-sum"',
      },
      {
        command: 'algo-trainer teach generate two-sum --output ./trainer.yaml',
        description: 'Generate to specific file',
      },
      {
        command: 'algo-trainer teach validate ./trainer.yaml',
        description: 'Validate a teaching script',
      },
      {
        command: 'algo-trainer teach info',
        description: 'Show current teaching session info',
      },
    ],
  });
}

export interface TeachOptions {
  subcommand: string | undefined;
  problemSlug: string | undefined;
  path: string | undefined;
  output: string | undefined;
}

export function extractTeachOptions(args: Args): TeachOptions {
  const positionalArgs = args._.slice(1);
  return {
    subcommand: positionalArgs[0] as string | undefined,
    problemSlug: positionalArgs[1] as string | undefined,
    path: positionalArgs[1] as string | undefined,
    output: args.output as string | undefined,
  };
}

export async function teachCommand(args: Args): Promise<CommandResult> {
  // Handle help flag
  if (args.help || args.h) {
    showHelp();
    return { success: true, exitCode: ExitCode.SUCCESS };
  }

  try {
    const options = extractTeachOptions(args);
    const config = configManager.getConfig();

    if (!options.subcommand) {
      logger.error('Subcommand required. Usage: algo-trainer teach <generate|validate|info>');
      return { success: false, exitCode: ExitCode.USAGE_ERROR };
    }

    switch (options.subcommand) {
      case 'generate':
        return await handleGenerate(options, config);
      case 'validate':
        return await handleValidate(options);
      case 'info':
        return handleInfo(config);
      default:
        logger.error(`Unknown subcommand: ${options.subcommand}`);
        logger.info('Valid subcommands: generate, validate, info');
        return { success: false, exitCode: ExitCode.USAGE_ERROR };
    }
  } catch (error) {
    const exitCode = getExitCodeForError(error);
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Error: ${message}`);
    return {
      success: false,
      exitCode,
      error: message,
    };
  }
}

async function handleGenerate(
  options: TeachOptions,
  config: ReturnType<typeof configManager.getConfig>,
): Promise<CommandResult> {
  if (!options.problemSlug) {
    logger.error('Problem slug required. Usage: algo-trainer teach generate <slug>');
    return { success: false, exitCode: ExitCode.USAGE_ERROR };
  }

  // Get problem
  const manager = await requireProblemManager();
  const problem = resolveProblem(options.problemSlug, manager);
  if (!problem) {
    logger.error(`Problem '${options.problemSlug}' not found.`);
    logger.info(
      'Use "algo-trainer list" to see available problems, or provide a valid problem ID or slug',
    );
    return { success: false, exitCode: ExitCode.PROBLEM_ERROR };
  }

  // Generate script
  logger.info(`Generating teaching script for: ${problem.title}`);
  const generator = new TeachingScriptGenerator();
  const yamlContent = generator.generateYaml(problem);

  // Determine output path
  let outputPath: string;
  if (options.output) {
    outputPath = options.output;
  } else {
    // Default to workspace problem directory
    const problemDir = join(config.workspace, 'problems', problem.slug);
    outputPath = join(problemDir, 'trainer.yaml');
  }

  // Write file
  await writeFile(outputPath, yamlContent);

  logger.success(`Teaching script generated: ${outputPath}`);
  logger.info(`Difficulty: ${problem.difficulty}`);
  logger.info(`Topics: ${problem.tags.join(', ')}`);

  return { success: true, exitCode: ExitCode.SUCCESS };
}

async function handleValidate(options: TeachOptions): Promise<CommandResult> {
  if (!options.path) {
    logger.error('Path required. Usage: algo-trainer teach validate <path>');
    return { success: false, exitCode: ExitCode.USAGE_ERROR };
  }

  // Read and parse YAML file
  logger.info(`Validating teaching script: ${options.path}`);
  const content = await readFile(options.path, 'utf8');
  const script = Bun.YAML.parse(content);

  // Validate
  const result = validateTeachingScript(script);

  if (!result.valid) {
    logger.error('Validation failed:');
    for (const error of result.errors) {
      logger.log(`  ${emoji('❌')}${error}`);
    }
    return { success: false, exitCode: ExitCode.GENERAL_ERROR };
  }

  for (const warning of result.warnings) {
    logger.warn(warning);
  }
  logger.success('Teaching script is valid');

  return { success: true, exitCode: ExitCode.SUCCESS };
}

function handleInfo(config: ReturnType<typeof configManager.getConfig>): CommandResult {
  logger.log(`\n${emoji('📚')}Teaching System Information\n`);
  logger.log(`AI Enabled: ${config.aiEnabled ? `${emoji('✅')}Yes` : `${emoji('❌')}No`}`);
  logger.log(`Workspace: ${config.workspace || '(not set)'}`);

  if (!config.aiEnabled) {
    logger.log(`\n${emoji('💡')}Enable AI features with: algo-trainer config set aiEnabled true`);
  }

  logger.log('');
  return { success: true, exitCode: ExitCode.SUCCESS };
}
