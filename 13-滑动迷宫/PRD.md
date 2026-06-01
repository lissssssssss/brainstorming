# 滑动迷宫 - 产品需求文档

## 一、产品概述

**产品名称：** 滑动迷宫

**一句话描述：** 手指滑动引导小球走出迷宫——限时通关，路越短评分越高，看谁是迷宫逃脱王。

**核心玩法：** 随机生成迷宫，玩家滑动手指控制小球从起点到终点，计时+步数双重评价。

## 二、目标用户

- 喜欢解谜/策略类游戏的用户
- 碎片时间打发
- 全年龄段

## 三、核心功能

### 3.1 游戏流程

```
首页(选难度) → 展示迷宫 → 滑动操控 → 到达终点 → 结果(时间+路径长度+评分)
```

### 3.2 迷宫生成

| 难度 | 迷宫大小 | 死路数 | 时限 |
|------|----------|--------|------|
| 简单 | 5×5 | 少 | 30s |
| 普通 | 8×8 | 中等 | 45s |
| 困难 | 12×12 | 多 | 60s |
| 地狱 | 16×16 | 密集 | 90s |
| 无限 | 递增 | 递增 | 无限 |

### 3.3 迷宫生成算法

```javascript
// 使用递归回溯算法生成完美迷宫
function generateMaze(width, height) {
  const grid = Array(height).fill(null).map(() => 
    Array(width).fill(null).map(() => ({
      walls: { top: true, right: true, bottom: true, left: true },
      visited: false
    }))
  );
  
  function carve(x, y) {
    grid[y][x].visited = true;
    const directions = shuffle(['top', 'right', 'bottom', 'left']);
    
    for (const dir of directions) {
      const [nx, ny] = getNeighbor(x, y, dir);
      if (isValid(nx, ny) && !grid[ny][nx].visited) {
        // 打通墙壁
        grid[y][x].walls[dir] = false;
        grid[ny][nx].walls[opposite(dir)] = false;
        carve(nx, ny);
      }
    }
  }
  
  carve(0, 0);
  return grid;
}
```

### 3.4 操控方式

- **方式A：滑动方向控制** — 手指滑动方向=小球移动方向
- **方式B：虚拟摇杆** — 左下角虚拟摇杆控制
- **方式C：手指跟随** — 小球跟随手指移动（碰墙停）

### 3.5 裂变设计

- **速度PK：** "我XX秒逃出迷宫，你能更快吗？"
- **步数对比：** "我只走了XX步（最短路径XX步）"
- **迷宫截图：** 分享迷宫图"这个你能走出来吗？"
- **每日迷宫：** 固定种子，所有人同一个迷宫比时间

## 四、技术方案

### 4.1 渲染方式

- Canvas 2D 绘制迷宫墙壁
- 小球使用CSS圆形 + transform移动
- 或全Canvas实现

### 4.2 碰撞检测

```javascript
function canMove(ball, direction, maze) {
  const cellX = Math.floor(ball.x / cellSize);
  const cellY = Math.floor(ball.y / cellSize);
  const cell = maze[cellY][cellX];
  
  return !cell.walls[direction];
}
```

### 4.3 路径记录

- 记录玩家走过的路径
- 结束时与最短路径对比
- 可视化展示走过的路和最优路径

## 五、页面设计

### 5.1 游戏页

- 全屏迷宫视图（可缩放）
- 起点标记(绿色) + 终点标记(红旗)
- 小球(蓝色圆形，带拖尾轨迹)
- 顶部浮层：计时器 + 步数

### 5.2 迷宫样式

- 墙壁：深色粗线
- 通道：浅色
- 已走过的路：半透明蓝色
- 死路标记（可选辅助）：走过的死路变灰

### 5.3 结果页

- 通关时间
- 走过步数 vs 最短路径
- "路径效率" 百分比
- 俯视图展示实际路径(蓝) vs 最优(金)
- 评级(S/A/B/C)

## 六、上瘾机制分析

| 机制 | 说明 |
|------|------|
| 空间探索 | 人类天然喜欢探索未知路径 |
| 效率优化 | 想用更短路径通关 |
| 随机性 | 每次迷宫不同，新鲜感持续 |
| 递增挑战 | 更大迷宫的征服欲 |
| 每日社交 | 同一迷宫排名引发比较 |

## 七、开发周期

预计 2 天完成开发 + 测试
