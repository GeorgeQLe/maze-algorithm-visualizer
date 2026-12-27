import { useCallback } from 'react';
import { runAlgorithm, type RunResult } from '../algorithms/run.ts';
import type { AlgorithmGenerator } from '../types/algorithm.ts';
import type { GridState, Coord } from '../types/grid.ts';

export function useAlgorithmRunner() {
  const run = useCallback(
    (algorithm: AlgorithmGenerator, grid: GridState, start: Coord, end: Coord): RunResult => {
      try {
        return runAlgorithm(algorithm, grid, start, end);
      } catch (error) {
        console.error('Algorithm execution failed:', error);
        return {
          steps: [],
          result: {
            path: [],
            nodesVisited: 0,
            pathFound: false,
            warning: `Algorithm error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        };
      }
    },
    [],
  );

  return { run };
}
