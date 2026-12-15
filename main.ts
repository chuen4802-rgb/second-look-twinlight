// Second Look — The Twinlight Gallery (make.fun program/v1 hand-in).
//
// The game is the static site under game/ (plain HTML + ES modules, fully
// offline). This program copies game/ and screenshots/ beside itself into
// the output directory and writes dossier.json there with the vendored
// make.fun library, so the judge reads exactly what a player would open.
//
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader's container MAKEFUN_OUTPUT_DIR is unset and /output is used.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: text_max_bytes shapes the dossier text; the rest refuse
// an entry the scorer would refuse (over 4 screenshots or one over 256 KiB,
// over 993 entries in game/, over 48 MiB of game files, a path over 1000 B).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  if (!existsSync(join(here, 'game', 'index.html'))) {
    throw new Error('game/index.html is missing beside main.ts — nothing to hand in');
  }
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
}

try {
  handIn();
  console.log(`dossier.json written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error('Check screenshots/ (3-4 PNG/JPEG, each at most 256 KiB) and game/ size, then re-run.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
