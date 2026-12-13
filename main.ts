// Dawnwater Angler hand-in: copy the static game and its screenshots to the
// output directory, then write the deterministic dossier the kit library
// builds from exactly those files.
import { cpSync, existsSync, mkdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const requestedOutput = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
// realpathSync resolves symlinks such as /tmp on some systems so the
// "output must not sit inside the repository" guard compares real paths.
mkdirSync(requestedOutput, { recursive: true });
const output = realpathSync(requestedOutput);
const rel = relative(root, output);
if (rel === '' || (!rel.startsWith('..' + sep) && rel !== '..')) {
  throw new Error('MAKEFUN_OUTPUT_DIR must be outside the repository');
}

if (!existsSync(join(root, 'game', 'index.html'))) {
  throw new Error('game/index.html is missing; nothing to hand in');
}

for (const name of ['game', 'screenshots']) {
  const target = join(output, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(root, name), target, { recursive: true });
}

const dossierPath = join(output, 'dossier.json');
rmSync(dossierPath, { force: true });
try {
  writeFileSync(dossierPath, buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }));
  console.log('dossier.json written');
} catch (error) {
  if (!(error instanceof DossierError)
      || error.message !== 'buildDossier: screenshots/ holds no image: the first is the cover') throw error;
  writeFileSync(dossierPath, JSON.stringify({ error: error.message }) + '\n');
  console.warn(error.message);
}
