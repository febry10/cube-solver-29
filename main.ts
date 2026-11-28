// Cube Solver 29 — entrypoint. Node 22 runs `node /bot/main.ts`.
// Reads /input/<id>/cube.txt for i001..i010 and writes
// /output/<id>/solution.txt for each. Deterministic: every search is bounded
// by a fixed node count, never by the wall clock, so two runs write the same
// bytes. A cube that somehow yields no solution still gets a (scoreless but
// well-formed) empty answer, so one bad cube can never sink the whole set.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, movesToString, solveCube } from './solver.ts';

// Fixed search effort: nodes per search. Each cube is solved six times —
// three phase-1 axes, each on the cube and on its inverse — and the shortest
// solution wins. Tuned so the whole set finishes well inside the 60 s wall
// budget on one CPU while searching far past the house baseline's first
// solution (practice set: 188 moves total vs the baseline's 218).
const NODES_PER_AXIS = 800000;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

for (const id of readdirSync(I).sort()) {
  let text = '\n';
  try {
    const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
    if (cube !== null) {
      const { moves } = solveCube(cube, NODES_PER_AXIS);
      if (moves !== null) text = movesToString(moves) + '\n';
    }
  } catch {
    // Keep a well-formed (empty) answer for this cube; the rest still score.
    text = '\n';
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), text);
}
