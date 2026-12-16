// Twinlight Atelier — make.fun hand-in program (Node 22, standard library
// only). The game itself is the static site under game/ (index.html plus ES
// modules, all art drawn in canvas, no network). This program copies game/
// and screenshots/ beside it into the output directory — /output in the
// grader, MAKEFUN_OUTPUT_DIR anywhere else — and writes dossier.json there
// with the kit's vendored buildDossier, byte for byte as the gate rebuilds
// it. It is deterministic: same repository in, same bytes out, every run.
//
// Play locally with `node serve.ts`, then open the printed address.
// Hand in locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, mirrored so a local run refuses exactly what the gate
// would refuse instead of handing in a dossier the gate then rejects.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(here, name);
  if (!existsSync(from)) {
    throw new Error(`${name}/ is missing beside main.ts`);
  }
  cpSync(from, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
copyTree('game');
copyTree('screenshots');

try {
  const dossier = buildDossier(out, caps);
  // The gate caps dossier.json at 1.5 MiB; refuse here, loudly, rather
  // than handing in a file the scorer would turn away unread.
  const dossierBytes = Buffer.byteLength(dossier);
  if (dossierBytes > 1.5 * 1024 * 1024) {
    throw new Error(`dossier.json would be ${dossierBytes} bytes, over the 1.5 MiB cap`);
  }
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  console.log(
    `Twinlight Atelier handed in: game/, ${shots.length} screenshots `
    + `(cover ${shots[0] ?? 'none'}) and dossier.json (${dossierBytes} bytes) in ${out}`,
  );
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
