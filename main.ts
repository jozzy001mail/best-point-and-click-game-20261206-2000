// Hand-in for The Clockmaker's Attic, a point-and-click game for make.fun.
//
// This file is the entrypoint the grader runs: Node 22, standard library
// only, no network, ten seconds. Its whole job is to stage a clean copy
// of the game and its screenshots into the output directory and ask the
// kit library to describe them as a dossier, which is what the judge
// reads. So it does nothing clever: clear, copy, describe, report.
//
// Outside the grader, point it at a directory of your choice:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Where the dossier goes when the caller does not say otherwise. The
// grader provides a writable /output; a local run overrides it with
// MAKEFUN_OUTPUT_DIR instead.
const FALLBACK_OUTPUT = '/output';
const OUTPUT_ENV_VAR = 'MAKEFUN_OUTPUT_DIR';

// The dossier limits the bounty sets: the text budget, how many
// screenshots and how large each may be, and the game's file and byte
// budget. They mirror the gate, so a dossier built here is one the
// scorer accepts.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

// The two trees this entry hands in, both relative to the repository root.
const HANDED_IN_TREES = ['game', 'screenshots'];

// This file lives at the repository root, so the game and the screenshots
// sit beside it.
function repositoryRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function outputDirectory(): string {
  const chosen = process.env[OUTPUT_ENV_VAR];
  if (chosen !== undefined && chosen !== '') {
    return resolve(chosen);
  }
  return FALLBACK_OUTPUT;
}

// Empty the output directory, creating it when it is missing, so a
// second run writes exactly what the repository holds now and nothing
// left over from an earlier run.
async function emptyDirectory(path: string): Promise<void> {
  await rm(path, { recursive: true, force: true });
  await mkdir(path, { recursive: true });
}

// The screenshot names in the order the dossier lists them: plain
// code-unit order, with hidden files skipped.
async function shotNames(directory: string): Promise<string[]> {
  const entries = await readdir(join(directory, 'screenshots'), {
    withFileTypes: true,
  });
  return entries
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();
}

async function handIn(): Promise<void> {
  const root = repositoryRoot();
  const out = outputDirectory();

  await emptyDirectory(out);
  for (const tree of HANDED_IN_TREES) {
    await cp(join(root, tree), join(out, tree), { recursive: true });
  }

  const dossier = buildDossier(out, DOSSIER_LIMITS);
  const dossierPath = join(out, 'dossier.json');
  await writeFile(dossierPath, dossier);

  const shots = await shotNames(out);
  const size = dossier.length.toLocaleString('en-US');
  console.log(
    `main.ts: wrote ${dossierPath} (${size} bytes) from game/ and ` +
      `${shots.length} screenshots (${shots.join(', ')})`,
  );
}

handIn().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`main.ts: ${message}`);
  process.exit(1);
});
