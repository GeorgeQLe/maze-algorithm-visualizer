import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bfsEntry } from '../src/algorithms/bfs.ts';
import { dijkstraEntry } from '../src/algorithms/dijkstra.ts';
import { idaStarEntry } from '../src/algorithms/ida-star.ts';
import { iddfsEntry } from '../src/algorithms/iddfs.ts';
import { createEmptyGrid } from '../src/types/grid.ts';
import { parseGrid, pathCost, runToEnd, seededGrid } from './helpers.ts';

test('IDDFS and IDA* finish on an open grid', () => {
  const grid = createEmptyGrid(25, 45);
  const shortest = runToEnd(bfsEntry, grid).result.path.length;

  for (const entry of [iddfsEntry, idaStarEntry]) {
    const { result } = runToEnd(entry, grid, 300_000);
    assert.equal(result.path.length, shortest, entry.meta.id);
  }
});

test('IDDFS and IDA* match BFS and Dijkstra on grids with walls', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const grid = seededGrid(9, 13, 0.3, seed);
    const bfs = runToEnd(bfsEntry, grid).result;
    const dijkstra = runToEnd(dijkstraEntry, grid).result;
    const iddfs = runToEnd(iddfsEntry, grid).result;
    const idaStar = runToEnd(idaStarEntry, grid).result;

    assert.equal(iddfs.path.length, bfs.path.length, `iddfs, seed ${seed}`);
    assert.equal(idaStar.pathFound, dijkstra.pathFound, `ida-star, seed ${seed}`);
    assert.equal(pathCost(grid, idaStar.path), pathCost(grid, dijkstra.path), `ida-star, seed ${seed}`);
  }
});

test('IDA* takes the cheaper way around weighted cells', () => {
  const grid = parseGrid(`
    .....
    S999E
    .....
  `);
  const { result } = runToEnd(idaStarEntry, grid);
  assert.equal(pathCost(grid, result.path), 6);
});
