import type { AlgorithmStep, AlgorithmResult, AlgorithmEntry } from '../types/algorithm.ts';
import type { Coord, GridState } from '../types/grid.ts';
import { coordKey } from '../types/grid.ts';
import { getNeighbors } from './utils/neighbors.ts';
import { reconstructPath } from './utils/reconstruct-path.ts';

function* iddfs(
  grid: GridState,
  start: Coord,
  end: Coord,
): Generator<AlgorithmStep, AlgorithmResult, void> {
  let nodesVisited = 0;
  const parentMap = new Map<string, Coord>();

  const maxDepth = grid.rows * grid.cols;

  for (let depthLimit = 0; depthLimit <= maxDepth; depthLimit++) {
    const path: Coord[] = [start];
    const pathSet = new Set<string>([coordKey(start)]);
    parentMap.clear();
    // Deepest remaining budget each cell was already searched with this iteration.
    const searched = new Map<string, number>([[coordKey(start), depthLimit]]);

    const result = yield* dls(grid, path, pathSet, parentMap, searched, depthLimit, end);
    nodesVisited += result.visited;

    if (result.found) {
      const finalPath = reconstructPath(parentMap, start, end);
      for (const coord of finalPath) {
        yield { type: 'path', coord };
      }
      return { path: finalPath, nodesVisited, pathFound: true };
    }

    if (!result.remaining) {
      break;
    }
  }

  return { path: [], nodesVisited, pathFound: false };
}

interface DlsResult {
  found: boolean;
  remaining: boolean;
  visited: number;
}

function* dls(
  grid: GridState,
  path: Coord[],
  pathSet: Set<string>,
  parentMap: Map<string, Coord>,
  searched: Map<string, number>,
  limit: number,
  end: Coord,
): Generator<AlgorithmStep, DlsResult, void> {
  const current = path[path.length - 1];
  let visited = 1;

  yield { type: 'visit', coord: current };

  if (current[0] === end[0] && current[1] === end[1]) {
    return { found: true, remaining: false, visited };
  }

  if (limit <= 0) {
    return { found: false, remaining: true, visited };
  }

  let anyRemaining = false;

  for (const neighbor of getNeighbors(grid, current)) {
    const key = coordKey(neighbor);
    if (pathSet.has(key)) continue;
    // An earlier visit with at least this much budget already failed.
    if ((searched.get(key) ?? -1) >= limit - 1) continue;
    searched.set(key, limit - 1);

    parentMap.set(key, current);
    path.push(neighbor);
    pathSet.add(key);

    yield { type: 'frontier', coord: neighbor, parent: current };

    const result = yield* dls(grid, path, pathSet, parentMap, searched, limit - 1, end);
    visited += result.visited;

    if (result.found) {
      return { found: true, remaining: false, visited };
    }
    if (result.remaining) {
      anyRemaining = true;
    }

    path.pop();
    pathSet.delete(key);
  }

  return { found: false, remaining: anyRemaining, visited };
}

export const iddfsEntry: AlgorithmEntry = {
  meta: {
    id: 'iddfs',
    name: 'IDDFS',
    category: 'unweighted',
    description: 'Iterative Deepening DFS combines BFS completeness with DFS space efficiency. Each iteration increases the depth limit, re-exploring nodes until the shallowest goal is found.',
    timeComplexity: 'O(b^d)',
    spaceComplexity: 'O(d)',
    weighted: false,
    guaranteesShortestPath: true,
    directional: '4-dir',
  },
  run: iddfs,
};
