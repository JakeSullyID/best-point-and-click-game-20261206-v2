// main.ts — the entry program for The Lanterns of Pasar Senja.
// Node 22, standard library only. It copies game/ and screenshots/ from
// this repository into MAKEFUN_OUTPUT_DIR (default /output) and writes
// dossier.json there with buildDossier from vendor/makefun-game.ts.
//
// MOUNT-SAFE: on the house grader /output is a Docker mount point, so the
// program empties the output directory's CONTENTS only — it never removes
// the output directory itself.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
} from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const ROOT = resolve(import.meta.dirname);
const OUT = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

function emptyContentsOnly(dir: string): void {
  // Remove each child of the directory, never the directory itself.
  if (!existsSync(dir)) return;
  for (const child of readdirSync(dir)) {
    rmSync(join(dir, child), { recursive: true, force: true });
  }
}

function walk(dir: string, base: string, out: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    const rel = join(base, entry.name);
    if (entry.isDirectory()) walk(p, rel, out);
    else if (entry.isFile()) out.push(rel);
  }
}

// Pixel size of a PNG (IHDR) or JPEG (SOF marker), for the refusal report.
function imageSize(buf: Buffer): { w: number; h: number } | null {
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) break;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }
  return null;
}

function refuse(outDir: string): string[] {
  const problems: string[] = [];
  const gameDir = join(outDir, 'game');
  const indexHtml = join(gameDir, 'index.html');
  if (!existsSync(indexHtml)) {
    problems.push('game/index.html is missing');
  } else {
    const bytes = statSync(indexHtml).size;
    if (bytes > INDEX_HTML_MAX_BYTES) {
      problems.push(`game/index.html is ${bytes} bytes, over the ${INDEX_HTML_MAX_BYTES} a page may be`);
    }
  }
  if (existsSync(gameDir)) {
    const files: string[] = [];
    walk(gameDir, '', files);
    if (files.length > CAPS.game_max_files!) {
      problems.push(`game/ holds ${files.length} files, over the ${CAPS.game_max_files} allowed`);
    }
    let total = 0;
    for (const rel of files) {
      const p = join(gameDir, rel);
      const bytes = statSync(p).size;
      total += bytes;
      if (Buffer.byteLength(rel, 'utf8') > GAME_PATH_MAX_BYTES) {
        problems.push(`game/${rel} path is over ${GAME_PATH_MAX_BYTES} bytes`);
      }
    }
    if (total > CAPS.game_max_bytes!) {
      problems.push(`game/ is ${total} bytes, over the ${CAPS.game_max_bytes} allowed`);
    }
  }
  const shotsDir = join(outDir, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
    if (shots.length < 3 || shots.length > CAPS.screenshots!.max) {
      problems.push(`screenshots/ holds ${shots.length} images, need 3 to ${CAPS.screenshots!.max}`);
    }
    for (const name of shots) {
      if (!/^[A-Za-z0-9._-]{1,128}$/.test(name) || name.startsWith('-')) {
        problems.push(`screenshots/${name}: bad name`);
      }
      const p = join(shotsDir, name);
      const bytes = statSync(p).size;
      if (bytes > CAPS.screenshots!.max_bytes) {
        problems.push(`screenshots/${name} is ${bytes} bytes, over the ${CAPS.screenshots!.max_bytes} allowed`);
      }
      const magic = readFileSync(p).subarray(0, 3);
      const isJpeg = magic[0] === 0xff && magic[1] === 0xd8 && magic[2] === 0xff;
      const isPng = magic[0] === 0x89 && magic[1] === 0x50 && magic[2] === 0x4e;
      if (!isJpeg && !isPng) {
        problems.push(`screenshots/${name}: not a JPEG or PNG file`);
      } else {
        const size = imageSize(readFileSync(p));
        if (size) {
          const longSide = Math.max(size.w, size.h);
          const shortSide = Math.min(size.w, size.h);
          if (longSide > 1280) problems.push(`screenshots/${name}: long side ${longSide}px, over 1280`);
          if (shortSide < 480) problems.push(`screenshots/${name}: short side ${shortSide}px, under 480`);
        } else {
          problems.push(`screenshots/${name}: could not read pixel size`);
        }
      }
    }
  }
  return problems;
}

function main(): void {
  emptyContentsOnly(OUT);
  mkdirSync(OUT, { recursive: true });
  cpSync(join(ROOT, 'game'), join(OUT, 'game'), { recursive: true });
  mkdirSync(join(OUT, 'screenshots'), { recursive: true });
  cpSync(join(ROOT, 'screenshots'), join(OUT, 'screenshots'), { recursive: true });

  try {
    const dossier = buildDossier(OUT, CAPS);
    if (dossier.length > DOSSIER_MAX_BYTES) {
      throw new DossierError(`the dossier is ${dossier.length} bytes, over the ${DOSSIER_MAX_BYTES} one holds`);
    }
    writeFileSync(join(OUT, 'dossier.json'), dossier);
    console.log(`dossier written: ${dossier.length} bytes, ${DOSSIER_MAX_IMAGES} images max, to ${OUT}`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`DossierError: ${err.message}`);
      for (const problem of refuse(OUT)) console.error(`refusal: ${problem}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

main();
