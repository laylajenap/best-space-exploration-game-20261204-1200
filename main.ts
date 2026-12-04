// main.ts — hands Signalwake in to make.fun.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json with buildDossier from the kit's
// vendor library. Node 22 standard library only; no network, no install.
// Every path is resolved from this file's own location, never from the
// working directory, so it runs the same from anywhere.

import { buildDossier } from './vendor/makefun-game.ts';
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

// Make a file or directory (and everything under it) writable first, so
// removing read-only entries left by an earlier run cannot fail.
function makeWritable(path: string): void {
  const st = lstatSync(path);
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) makeWritable(join(path, name));
    chmodSync(path, 0o755);
  } else {
    chmodSync(path, 0o644);
  }
}

// Clear only the contents of a directory; the directory itself stays.
function clearContents(dir: string): void {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    makeWritable(path);
    rmSync(path, { recursive: true, force: true });
  }
}

// Fresh outputs get plain, predictable modes.
function normalizeModes(path: string): void {
  const st = lstatSync(path);
  if (st.isDirectory()) {
    chmodSync(path, 0o755);
    for (const name of readdirSync(path)) normalizeModes(join(path, name));
  } else {
    chmodSync(path, 0o644);
  }
}

function main(): void {
  if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });
  clearContents(OUT_DIR);

  cpSync(join(REPO_ROOT, 'game'), join(OUT_DIR, 'game'), { recursive: true });
  cpSync(join(REPO_ROOT, 'screenshots'), join(OUT_DIR, 'screenshots'), {
    recursive: true,
  });
  normalizeModes(join(OUT_DIR, 'game'));
  normalizeModes(join(OUT_DIR, 'screenshots'));

  // buildDossier returns raw canonical JSON bytes; write them as-is.
  const dossier: Uint8Array = buildDossier(OUT_DIR, CAPS);
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);
  chmodSync(join(OUT_DIR, 'dossier.json'), 0o644);
}

main();
