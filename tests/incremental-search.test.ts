import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dStarLiteEntry } from '../src/algorithms/d-star-lite.ts';
import { dijkstraEntry } from '../src/algorithms/dijkstra.ts';
import { lpaStarEntry } from '../src/algorithms/lpa-star.ts';
import { parseGrid, pathCost, runToEnd, seededGrid } from './helpers.ts';

for (const entry of [dStarLiteEntry, lpaStarEntry]) {
  test(`${entry.meta.name} solves a maze with a single route`, () => {
    const grid = parseGrid(`
      S.#....
      #.#.##.
      ..#.#..
      .##.#.#
      .....#E
      .###...
    `);
    const { result } = runToEnd(entry, grid);
    assert.equal(result.pathFound, true);
    assert.deepEqual(result.path[0], grid.start);
    assert.deepEqual(result.path.at(-1), grid.end);
  });

  test(`${entry.meta.name} matches Dijkstra on the grid the user drew`, () => {
    for (let seed = 1; seed <= 100; seed++) {
      const grid = seededGrid(12, 16, 0.3, seed);
      for (const cell of grid.cells.flat()) {
        if (cell.type === 'empty' && (cell.row * 7 + cell.col * 5 + seed) % 6 === 0) {
          cell.type = 'weight';
          cell.weight = 5;
        }
      }
      const expected = runToEnd(dijkstraEntry, grid).result;
      const actual = runToEnd(entry, grid).result;
      assert.equal(actual.pathFound, expected.pathFound, `seed ${seed}`);
      assert.equal(pathCost(grid, actual.path), pathCost(grid, expected.path), `seed ${seed}`);
    }
  });
}
