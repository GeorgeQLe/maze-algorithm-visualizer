# Maze Algorithm Visualizer

Draw a maze, run up to four pathfinding algorithms on it side by side, and
watch how each one searches. Runs entirely in the browser.

## Run it

Needs Node.js 22.18 or newer.

```bash
npm install
npm run dev
```

Open the address Vite prints, usually <http://localhost:5173>.

## Use it

1. Pick a preset or a grid size (10x10 to 50x90), or generate a maze:
   recursive backtracker, random walls, Prim's, Kruskal's or recursive division.
2. Click and drag to draw or erase walls. Drag the start and end markers to move them.
3. Select one to four algorithms and run them. A table compares the results.

| Key | Action |
| --- | --- |
| Space | Play or pause |
| Left / Right arrow | One step back / forward |
| R | Reset playback |

## Algorithms

| Kind | Algorithms |
| --- | --- |
| Unweighted, shortest path | BFS, Bidirectional BFS, Wavefront, IDDFS, Jump Point Search (moves diagonally) |
| Weighted, cheapest path | Dijkstra's, Bidirectional Dijkstra, Bellman-Ford, Floyd-Warshall, A*, IDA*, Fringe Search, SMA*, NBA*, D* Lite, LPA* |
| No shortest-path guarantee | DFS, Greedy Best-First, Weighted A*, Beam Search, Swarm, Convergent Swarm, Theta*, Potential Field, RRT, Ant Colony |

Each algorithm is a generator in `src/algorithms/` that yields one step at a
time. To add one, export an `AlgorithmEntry` and register it in
`src/algorithms/index.ts`.

## Limits

- A search runs to the end before playback starts, on the page's main thread.
  IDDFS and IDA* can take a long time on large open grids.
- Floyd-Warshall is skipped on grids with more than 200 open cells.
- D* Lite and LPA* demonstrate replanning by blocking cells on their own path.
- Drawing needs a mouse; touch is not supported yet.

## Develop

```bash
npm test         # algorithm tests, Node's built-in test runner
npm run lint
npm run build    # type-check and build to dist/
```

Planned work is listed in [tasks/todo.md](tasks/todo.md).
