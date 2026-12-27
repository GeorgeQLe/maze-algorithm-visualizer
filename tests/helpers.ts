import type { AlgorithmEntry, AlgorithmResult } from '../src/types/algorithm.ts';
import { createEmptyGrid, type Coord, type GridState } from '../src/types/grid.ts';

/** Builds a grid from rows of text: S start, E end, # wall, 2-9 weighted, anything else open. */
export function parseGrid(text: string): GridState {
  const rows = text.trim().split('\n').map((row) => row.trim());
  const find = (mark: string): Coord => {
    const row = rows.findIndex((r) => r.includes(mark));
    return [row, rows[row].indexOf(mark)];
  };
  const grid = createEmptyGrid(rows.length, rows[0].length, find('S'), find('E'));
  rows.forEach((row, r) => {
    [...row].forEach((char, c) => {
      if (char === '#') grid.cells[r][c].type = 'wall';
      if (/[2-9]/.test(char)) {
        grid.cells[r][c].type = 'weight';
        grid.cells[r][c].weight = Number(char);
      }
    });
  });
  return grid;
}

/** Same grid every run: walls are placed with a small seeded generator. */
export function seededGrid(rows: number, cols: number, wallRatio: number, seed: number): GridState {
  const grid = createEmptyGrid(rows, cols);
  let state = seed;
  for (const cell of grid.cells.flat()) {
    state = (state * 1103515245 + 12345) % 2147483648;
    if (cell.type === 'empty' && state / 2147483648 < wallRatio) cell.type = 'wall';
  }
  return grid;
}

/** Runs an algorithm to the end, failing if it takes more than `maxSteps`. */
export function runToEnd(
  entry: AlgorithmEntry,
  grid: GridState,
  maxSteps = 1_000_000,
): { steps: number; result: AlgorithmResult } {
  const search = entry.run(grid, grid.start, grid.end);
  for (let steps = 0; steps <= maxSteps; steps++) {
    const next = search.next();
    if (next.done) return { steps, result: next.value };
  }
  throw new Error(`${entry.meta.id} did not finish within ${maxSteps} steps`);
}

export function pathCost(grid: GridState, path: Coord[]): number {
  return path.slice(1).reduce((sum, [r, c]) => sum + grid.cells[r][c].weight, 0);
}
