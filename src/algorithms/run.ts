import type { AlgorithmGenerator, AlgorithmResult } from '../types/algorithm.ts';
import type { Coord, GridState } from '../types/grid.ts';
import type { StepSnapshot } from '../types/playback.ts';

export interface RunResult {
  steps: StepSnapshot[];
  result: AlgorithmResult;
}

export interface RunLimits {
  maxSteps: number;
  maxMs: number;
}

/** Runs block the page, so a search that explodes has to stop well before the tab hangs. */
export const DEFAULT_RUN_LIMITS: RunLimits = { maxSteps: 500_000, maxMs: 3_000 };

const CLOCK_CHECK_INTERVAL = 1_024;

/**
 * Collects every step of a search. If it passes a limit, the steps so far are
 * kept for playback and the result carries a warning instead of a path.
 */
export function runAlgorithm(
  algorithm: AlgorithmGenerator,
  grid: GridState,
  start: Coord,
  end: Coord,
  { maxSteps, maxMs }: RunLimits = DEFAULT_RUN_LIMITS,
): RunResult {
  const search = algorithm(grid, start, end);
  const steps: StepSnapshot[] = [];
  const deadline = performance.now() + maxMs;

  let next = search.next();
  while (!next.done) {
    const outOfTime =
      steps.length % CLOCK_CHECK_INTERVAL === 0 && performance.now() > deadline;
    if (steps.length >= maxSteps || outOfTime) {
      return { steps, result: stoppedResult(steps) };
    }
    steps.push({ step: next.value, index: steps.length });
    next = search.next();
  }

  return { steps, result: next.value };
}

function stoppedResult(steps: StepSnapshot[]): AlgorithmResult {
  const nodesVisited = steps.filter(
    ({ step }) => step.type === 'visit' || step.type === 'visit-reverse',
  ).length;
  return {
    path: [],
    nodesVisited,
    pathFound: false,
    warning: `Stopped after ${steps.length.toLocaleString('en-US')} steps: this algorithm needs too many steps on this grid. Try a smaller grid or another algorithm.`,
  };
}
