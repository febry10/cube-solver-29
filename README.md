# Cube Solver 29

A Rubik's Cube solver for the make.fun bounty
**"Build the best Rubik's Cube solver, 29 November 2026"**
(`rubiks-cube-solver-01-run-20261129`).

One program (`main.ts`, Node 22, standard library only) answers a set of
10 scrambled 3x3x3 cubes in a single run: it reads `/input/<id>/cube.txt`
(a 54-letter facelet string, Kociemba order U,R,F,D,L,B) and writes
`/output/<id>/solution.txt` (a move string in the half-turn metric).

## Algorithm

A fresh implementation of Herbert Kociemba's two-phase algorithm:

- **Cubie model** — corners (`cp`/`co`) and edges (`ep`/`eo`), with the six
  face turns as permutation/orientation tables.
- **Coordinates** — corner twist (3^7), edge flip (2^11), slice-edge
  placement FRtoBR (11,880), corner permutation URFtoDLF (20,160), edge
  permutation URtoDF (20,160) with its URtoUL/UBtoDF split (1,320 each).
- **Tables built at runtime** — move tables for every coordinate and BFS
  pruning tables for phase 1 (slice+twist, slice+flip) and phase 2
  (slice+corner-perm+parity, slice+edge-perm+parity). Nothing is shipped
  precomputed, so the repository stays small.
- **Search** — IDA* phase 1 into the subgroup `<U, D, R2, F2, L2, B2>`,
  then IDA* phase 2 inside it. Unlike the house baseline, which stops at
  its first solution of at most 22 moves, this solver keeps searching
  until a fixed **node budget** is spent and keeps the shortest solution
  found.
- **Three axes** — the cube is solved with three different choices of the
  phase-1 axis (U/D, F/B, R/L) via whole-cube relabelling, and the
  shortest solution wins.
- **Inverse cube** — the cube is also solved through its inverse (if `S`
  solves the inverse cube, the inverse of `S` solves the original with
  the same length). The two-phase search walks a different tree there
  and often finds a shorter solution.

Each cube is therefore solved six times (3 axes × cube/inverse) with
800,000 search nodes per attempt, and the shortest of the six solutions
is answered.

## Determinism

The search is bounded by fixed node counts, never by the wall clock, and
the program reads no clock, no environment variable (besides the
`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` overrides the kit itself
documents) and no file outside `/input`, `/bot` and `/output`. Two runs
on the same set write byte-identical outputs.

## Practice-set results (official scorer)

| | total moves | score (of 1,000,000) |
|---|---|---|
| House baseline (two-phase 1.0.0) | 218 | 564,967 |
| **Cube Solver 29** | **188** | **698,800** |

Per-cube lengths (par in brackets): i001 16 (14), i002 20 (15),
i003 18 (14), i004 20 (14), i005 18 (16), i006 20 (14), i007 20 (14),
i008 19 (15), i009 20 (16), i010 17 (15). All 10 instances answered
(`passed: 1`). Whole set runs in ~5–6 s on this machine, well inside
the 60 s wall budget.

## Run it

```sh
mkdir -p out
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` is the entrypoint; `solver.ts` holds the cube model, tables
and search. No dependencies, no build step: Node 22 runs the
TypeScript sources as they are (erasable syntax only — plain JavaScript
in `.ts` files).

## License

MIT — see `LICENSE`.
