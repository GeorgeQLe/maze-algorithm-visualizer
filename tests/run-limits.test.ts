import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bfsEntry } from '../src/algorithms/bfs.ts';
import { runAlgorithm } from '../src/algorithms/run.ts';
import type { AlgorithmGenerator } from '../src/types/algorithm.ts';
import { createEmptyGrid } from '../src/types/grid.ts';

const grid = createEmptyGrid(10, 10);

const endless: AlgorithmGenerator = function* (_grid, start) {
  for (;;) {
    yield { type: 'visit', coord: start };
    yield { type: 'frontier', coord: start };
  }
};

test('returns every step and the result of a search that finishes', () => {
  const { steps, result } = runAlgorithm(bfsEntry.run, grid, grid.start, grid.end);
  assert.equal(result.pathFound, true);
  assert.equal(result.warning, undefined);
  assert.deepEqual(steps.map((s) => s.index), steps.map((_, i) => i));
});

test('stops at the step limit, keeps the steps and explains why', () => {
  const { steps, result } = runAlgorithm(endless, grid, grid.start, grid.end, {
    maxSteps: 1_000,
    maxMs: 60_000,
  });
  assert.equal(steps.length, 1_000);
  assert.equal(result.pathFound, false);
  assert.equal(result.nodesVisited, 500);
  assert.match(result.warning ?? '', /Stopped after 1,000 steps/);
});

test('stops at the time limit', () => {
  const { result } = runAlgorithm(endless, grid, grid.start, grid.end, {
    maxSteps: Infinity,
    maxMs: 20,
  });
  assert.match(result.warning ?? '', /Stopped after/);
});
