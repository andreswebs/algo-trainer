import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';

export interface Import {
  /** The importing file, relative to `src/` */
  from: string;
  /** The imported file, relative to `src/` */
  to: string;
}

const RELATIVE_IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.{1,2}\/[^'"]+)['"]/g;
const BLOCK_COMMENT = /\/\*[\s\S]*?\*\//g;

/**
 * Read the relative imports and re-exports of every file under a directory
 */
export async function readImports(root: string): Promise<Import[]> {
  const files = (await readdir(root, { recursive: true })).filter((file) => file.endsWith('.ts'));
  const imports = await Promise.all(
    files.map(async (file) => {
      const source = (await readFile(join(root, file), 'utf8')).replace(BLOCK_COMMENT, '');
      return [...source.matchAll(RELATIVE_IMPORT)].map((match) => ({
        from: file,
        to: relative(root, join(root, dirname(file), match[1])),
      }));
    }),
  );
  return imports.flat();
}
