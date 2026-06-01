# 滑动迷宫 - 技术文档

## 一、目录结构

```
13-滑动迷宫/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── maze-generator.js   # 迷宫生成算法
│   ├── pathfinding.js      # 最短路径（BFS）
│   ├── renderer.js         # Canvas渲染
│   ├── controller.js       # 操控器
│   └── share.js
└── components/
    └── maze-canvas/
```

## 二、核心模块

### 2.1 迷宫生成 (utils/maze-generator.js)

```javascript
// 递归回溯法（Recursive Backtracking）生成完美迷宫
class MazeGenerator {
  generate(width, height) {
    const grid = this.initGrid(width, height);
    this.carve(grid, 0, 0);

    return {
      grid,
      width,
      height,
      start: { x: 0, y: 0 },
      end: { x: width - 1, y: height - 1 }
    };
  }

  initGrid(width, height) {
    return Array.from({ length: height }, () =>
      Array.from({ length: width }, () => ({
        walls: { top: true, right: true, bottom: true, left: true },
        visited: false
      }))
    );
  }

  carve(grid, x, y) {
    grid[y][x].visited = true;
    const directions = this.shuffle(['top', 'right', 'bottom', 'left']);

    for (const dir of directions) {
      const [nx, ny] = this.getNeighbor(x, y, dir);

      if (this.isValid(grid, nx, ny) && !grid[ny][nx].visited) {
        // 打通两个相邻格子的墙壁
        grid[y][x].walls[dir] = false;
        grid[ny][nx].walls[this.opposite(dir)] = false;
        this.carve(grid, nx, ny);
      }
    }
  }

  getNeighbor(x, y, dir) {
    switch (dir) {
      case 'top': return [x, y - 1];
      case 'bottom': return [x, y + 1];
      case 'left': return [x - 1, y];
      case 'right': return [x + 1, y];
    }
  }

  opposite(dir) {
    const map = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
    return map[dir];
  }

  isValid(grid, x, y) {
    return x >= 0 && x < grid[0].length && y >= 0 && y < grid.length;
  }

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
}

module.exports = MazeGenerator;
```

### 2.2 最短路径 (utils/pathfinding.js)

```javascript
// BFS求最短路径
function findShortestPath(maze) {
  const { grid, start, end, width, height } = maze;
  const queue = [{ ...start, path: [{ ...start }] }];
  const visited = new Set([`${start.x},${start.y}`]);

  while (queue.length > 0) {
    const { x, y, path } = queue.shift();

    if (x === end.x && y === end.y) {
      return path;
    }

    const cell = grid[y][x];
    const directions = [
      { dir: 'top', dx: 0, dy: -1 },
      { dir: 'right', dx: 1, dy: 0 },
      { dir: 'bottom', dx: 0, dy: 1 },
      { dir: 'left', dx: -1, dy: 0 }
    ];

    for (const { dir, dx, dy } of directions) {
      if (cell.walls[dir]) continue; // 有墙不能走

      const nx = x + dx;
      const ny = y + dy;
      const key = `${nx},${ny}`;

      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      if (visited.has(key)) continue;

      visited.add(key);
      queue.push({ x: nx, y: ny, path: [...path, { x: nx, y: ny }] });
    }
  }

  return null; // 不可达（完美迷宫不会出现）
}

module.exports = { findShortestPath };
```

### 2.3 Canvas渲染 (utils/renderer.js)

```javascript
class MazeRenderer {
  constructor(ctx, canvasWidth, canvasHeight) {
    this.ctx = ctx;
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
  }

  render(maze, ball, playerPath) {
    const cellW = this.canvasWidth / maze.width;
    const cellH = this.canvasHeight / maze.height;

    this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

    // 绘制玩家路径
    if (playerPath.length > 1) {
      this.ctx.beginPath();
      this.ctx.setStrokeStyle('rgba(100, 149, 237, 0.3)');
      this.ctx.setLineWidth(cellW * 0.4);
      this.ctx.setLineCap('round');
      this.ctx.moveTo(
        playerPath[0].x * cellW + cellW / 2,
        playerPath[0].y * cellH + cellH / 2
      );
      for (let i = 1; i < playerPath.length; i++) {
        this.ctx.lineTo(
          playerPath[i].x * cellW + cellW / 2,
          playerPath[i].y * cellH + cellH / 2
        );
      }
      this.ctx.stroke();
    }

    // 绘制墙壁
    this.ctx.setStrokeStyle('#2c3e50');
    this.ctx.setLineWidth(2);

    for (let y = 0; y < maze.height; y++) {
      for (let x = 0; x < maze.width; x++) {
        const cell = maze.grid[y][x];
        const px = x * cellW;
        const py = y * cellH;

        if (cell.walls.top) this.drawLine(px, py, px + cellW, py);
        if (cell.walls.right) this.drawLine(px + cellW, py, px + cellW, py + cellH);
        if (cell.walls.bottom) this.drawLine(px, py + cellH, px + cellW, py + cellH);
        if (cell.walls.left) this.drawLine(px, py, px, py + cellH);
      }
    }

    // 绘制终点
    this.ctx.setFillStyle('#e74c3c');
    this.ctx.fillRect(
      maze.end.x * cellW + cellW * 0.2,
      maze.end.y * cellH + cellH * 0.2,
      cellW * 0.6,
      cellH * 0.6
    );

    // 绘制小球
    this.ctx.beginPath();
    this.ctx.arc(
      ball.x * cellW + cellW / 2,
      ball.y * cellH + cellH / 2,
      cellW * 0.3,
      0, Math.PI * 2
    );
    this.ctx.setFillStyle('#3498db');
    this.ctx.fill();

    this.ctx.draw();
  }

  drawLine(x1, y1, x2, y2) {
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.stroke();
  }
}

module.exports = MazeRenderer;
```

### 2.4 操控器 (utils/controller.js)

```javascript
class MazeController {
  constructor(maze, onMove) {
    this.maze = maze;
    this.position = { ...maze.start };
    this.path = [{ ...maze.start }];
    this.steps = 0;
    this.onMove = onMove;
  }

  move(direction) {
    const { x, y } = this.position;
    const cell = this.maze.grid[y][x];

    // 检查该方向是否有墙
    if (cell.walls[direction]) return false;

    const moves = { top: [0,-1], bottom: [0,1], left: [-1,0], right: [1,0] };
    const [dx, dy] = moves[direction];
    const nx = x + dx;
    const ny = y + dy;

    this.position = { x: nx, y: ny };
    this.path.push({ x: nx, y: ny });
    this.steps++;

    this.onMove(this.position, this.steps);

    // 检查是否到达终点
    if (nx === this.maze.end.x && ny === this.maze.end.y) {
      return 'complete';
    }

    return true;
  }

  // 手势方向转换为移动方向
  handleSwipe(direction) {
    return this.move(direction);
  }
}

module.exports = MazeController;
```

## 三、操控方案

```javascript
// 方案A：滑动方向控制
// 手指任意位置滑动 → 检测方向 → 小球移动一格
onTouchStart(e) {
  this.touchStartX = e.touches[0].clientX;
  this.touchStartY = e.touches[0].clientY;
}

onTouchEnd(e) {
  const dx = e.changedTouches[0].clientX - this.touchStartX;
  const dy = e.changedTouches[0].clientY - this.touchStartY;

  if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; // 忽略轻触

  let direction;
  if (Math.abs(dx) > Math.abs(dy)) {
    direction = dx > 0 ? 'right' : 'left';
  } else {
    direction = dy > 0 ? 'bottom' : 'top';
  }

  this.controller.handleSwipe(direction);
  this.render();
}
```

## 四、性能

| 项目 | 方案 |
|------|------|
| 迷宫生成 | 递归回溯，16×16在<10ms内完成 |
| 渲染 | Canvas 2D，全量重绘（小尺寸性能无忧） |
| 路径记录 | 数组存储，结果页对比用 |
| BFS | 最大16×16=256节点，瞬间完成 |
