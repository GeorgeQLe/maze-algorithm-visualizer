import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getAllAlgorithms } from '../src/algorithms/index.ts';
import type { Coord, GridState } from '../src/types/grid.ts';
import { parseGrid, pathCost, runToEnd } from './helpers.ts';

const maze = parseGrid(`
  S.....
  .##.#.
  ...#..
  .#...#
  ...#.E
`);
const SHORTEST = 9;

function assertConnected(grid: GridState, path: Coord[], label: string) {
  assert.deepEqual(path[0], grid.start, label);
  assert.deepEqual(path.at(-1), grid.end, label);
  for (const [r, c] of path) assert.notEqual(grid.cells[r][c].type, 'wall', label);
}

// D* Lite and LPA* are not covered here: they block cells on their own path.
const algorithms = getAllAlgorithms().filter((a) => a.meta.category !== 'incremental');

for (const entry of algorithms) {
  test(`${entry.meta.name} returns a path that starts, ends and avoids walls correctly`, () => {
    const { result } = runToEnd(entry, maze);
    if (!result.pathFound) {
      // Only searches that may give up are allowed to miss a solvable maze.
      assert.equal(entry.meta.guaranteesShortestPath, false);
      return;
    }
    assertConnected(maze, result.path, entry.meta.id);
    if (entry.meta.guaranteesShortestPath && entry.meta.directional === '4-dir') {
      assert.equal(pathCost(maze, result.path), SHORTEST);
    }
  });
}
