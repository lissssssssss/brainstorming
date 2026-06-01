/**
 * Maze Generator using Recursive Backtracking
 * Generates a perfect maze (exactly one solution path between any two cells)
 */

function generateMaze(rows, cols) {
  // Initialize grid with all walls
  const grid = [];
  for (let r = 0; r < rows; r++) {
    grid[r] = [];
    for (let c = 0; c < cols; c++) {
      grid[r][c] = {
        row: r,
        col: c,
        walls: { top: true, bottom: true, left: true, right: true },
        visited: false
      };
    }
  }

  // Recursive backtracking
  const stack = [];
  const startCell = grid[0][0];
  startCell.visited = true;
  stack.push(startCell);

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors = getUnvisitedNeighbors(grid, current, rows, cols);

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      // Choose random unvisited neighbor
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      removeWall(current, next);
      next.visited = true;
      stack.push(next);
    }
  }

  // Clean up visited flags
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      delete grid[r][c].visited;
    }
  }

  return grid;
}

function getUnvisitedNeighbors(grid, cell, rows, cols) {
  const { row, col } = cell;
  const neighbors = [];

  if (row > 0 && !grid[row - 1][col].visited) neighbors.push(grid[row - 1][col]);
  if (row < rows - 1 && !grid[row + 1][col].visited) neighbors.push(grid[row + 1][col]);
  if (col > 0 && !grid[row][col - 1].visited) neighbors.push(grid[row][col - 1]);
  if (col < cols - 1 && !grid[row][col + 1].visited) neighbors.push(grid[row][col + 1]);

  return neighbors;
}

function removeWall(cellA, cellB) {
  const dRow = cellB.row - cellA.row;
  const dCol = cellB.col - cellA.col;

  if (dRow === -1) {
    cellA.walls.top = false;
    cellB.walls.bottom = false;
  } else if (dRow === 1) {
    cellA.walls.bottom = false;
    cellB.walls.top = false;
  } else if (dCol === -1) {
    cellA.walls.left = false;
    cellB.walls.right = false;
  } else if (dCol === 1) {
    cellA.walls.right = false;
    cellB.walls.left = false;
  }
}

module.exports = { generateMaze };
