/**
 * BFS Shortest Path finder for maze
 * Used to calculate optimal path length for scoring comparison
 */

function bfsShortestPath(maze, start, end) {
  const rows = maze.length;
  const cols = maze[0].length;

  const visited = [];
  for (let r = 0; r < rows; r++) {
    visited[r] = [];
    for (let c = 0; c < cols; c++) {
      visited[r][c] = false;
    }
  }

  const queue = [];
  const parent = {};

  const startKey = `${start.row},${start.col}`;
  const endKey = `${end.row},${end.col}`;

  queue.push(start);
  visited[start.row][start.col] = true;
  parent[startKey] = null;

  while (queue.length > 0) {
    const current = queue.shift();
    const currentKey = `${current.row},${current.col}`;

    if (currentKey === endKey) {
      // Reconstruct path
      const path = [];
      let key = endKey;
      while (key !== null) {
        const [r, c] = key.split(',').map(Number);
        path.unshift({ row: r, col: c });
        key = parent[key];
      }
      return path;
    }

    const cell = maze[current.row][current.col];
    const directions = [
      { dRow: -1, dCol: 0, wall: 'top' },
      { dRow: 1, dCol: 0, wall: 'bottom' },
      { dRow: 0, dCol: -1, wall: 'left' },
      { dRow: 0, dCol: 1, wall: 'right' }
    ];

    for (const dir of directions) {
      if (cell.walls[dir.wall]) continue;

      const newRow = current.row + dir.dRow;
      const newCol = current.col + dir.dCol;

      if (newRow < 0 || newRow >= rows || newCol < 0 || newCol >= cols) continue;
      if (visited[newRow][newCol]) continue;

      visited[newRow][newCol] = true;
      const newKey = `${newRow},${newCol}`;
      parent[newKey] = currentKey;
      queue.push({ row: newRow, col: newCol });
    }
  }

  return null; // No path found
}

module.exports = { bfsShortestPath };
