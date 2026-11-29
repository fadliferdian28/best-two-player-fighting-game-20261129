// Cinder & Tide — hand-in program. Node 22, standard library only.
// Copies the static game and the real browser screenshots to the output
// directory, then writes the dossier with the kit's vendored library.
// Entry: make.fun "best two-player fighting game" bounty, ref effxtzzc.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  // Copy the four captured browser shots verbatim so both runs ship the same images.
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  // The kit validates caps and emits the JSON metadata for the submission here.
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: dossier refused the entry — ${err.message}`);
  process.exitCode = 1;
}

// The built dossier is the submission artifact: no other file is written
// after it, so both sandbox runs end with the same bytes at every path.
