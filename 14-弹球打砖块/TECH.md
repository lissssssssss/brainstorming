# 弹球打砖块 - 技术文档

## 一、目录结构

```
14-弹球打砖块/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── physics.js        # 物理引擎（运动+碰撞）
│   ├── level-data.js     # 关卡数据
│   ├── collision.js      # 碰撞检测
│   ├── renderer.js       # Canvas渲染
│   └── share.js
└── assets/
    └── levels/           # 关卡配置
```

## 二、核心模块

### 2.1 物理引擎 (utils/physics.js)

```javascript
class Ball {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 8;
    this.active = true;
    this.speed = 500; // px/s
  }

  launch(angle) {
    // angle: 弧度，从正上方开始
    this.vx = this.speed * Math.sin(angle);
    this.vy = -this.speed * Math.cos(angle);
  }

  update(dt) {
    if (!this.active) return;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  bounceX() { this.vx = -this.vx; }
  bounceY() { this.vy = -this.vy; }

  // 确保速度恒定（防止浮点误差累积）
  normalizeSpeed() {
    const currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (Math.abs(currentSpeed - this.speed) > 1) {
      const factor = this.speed / currentSpeed;
      this.vx *= factor;
      this.vy *= factor;
    }
  }
}

class Brick {
  constructor(x, y, width, height, hp, type) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.hp = hp;
    this.maxHp = hp;
    this.type = type; // normal | explosive | addball
    this.alive = true;
  }

  hit() {
    this.hp--;
    if (this.hp <= 0) {
      this.alive = false;
      return this.type; // 返回类型用于触发特效
    }
    return 'damaged';
  }
}

module.exports = { Ball, Brick };
```

### 2.2 碰撞检测 (utils/collision.js)

```javascript
// 圆形与矩形碰撞检测（AABB + 最近点法）
function ballBrickCollision(ball, brick) {
  if (!brick.alive) return null;

  // 找到矩形上离圆心最近的点
  const closestX = clamp(ball.x, brick.x, brick.x + brick.width);
  const closestY = clamp(ball.y, brick.y, brick.y + brick.height);

  const distX = ball.x - closestX;
  const distY = ball.y - closestY;
  const distance = Math.sqrt(distX * distX + distY * distY);

  if (distance >= ball.radius) return null;

  // 判断碰撞面（上下左右）决定反弹方向
  const overlapX = ball.radius - Math.abs(distX);
  const overlapY = ball.radius - Math.abs(distY);

  if (overlapX < overlapY) {
    return { axis: 'x', normal: distX > 0 ? 1 : -1 };
  } else {
    return { axis: 'y', normal: distY > 0 ? 1 : -1 };
  }
}

// 球与墙壁碰撞
function ballWallCollision(ball, screenWidth, screenHeight) {
  if (ball.x - ball.radius <= 0) { ball.x = ball.radius; ball.bounceX(); }
  if (ball.x + ball.radius >= screenWidth) { ball.x = screenWidth - ball.radius; ball.bounceX(); }
  if (ball.y - ball.radius <= 0) { ball.y = ball.radius; ball.bounceY(); }
  // 底部不反弹，球消失
  if (ball.y + ball.radius >= screenHeight) { ball.active = false; }
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

module.exports = { ballBrickCollision, ballWallCollision };
```

### 2.3 游戏循环 (pages/game/game.js)

```javascript
const { Ball, Brick } = require('../../utils/physics');
const { ballBrickCollision, ballWallCollision } = require('../../utils/collision');

Page({
  data: {
    phase: 'aiming',   // aiming | flying | result
    score: 0,
    ballCount: 3,
    level: 1,
    aimAngle: 0
  },

  onReady() {
    this.ctx = tt.createCanvasContext('gameCanvas');
    const sysInfo = tt.getSystemInfoSync();
    this.screenW = sysInfo.windowWidth;
    this.screenH = sysInfo.windowHeight;
    this.loadLevel(1);
  },

  loadLevel(level) {
    // 加载砖块布局
    this.bricks = this.createBricks(level);
    this.balls = [];
    this.launchX = this.screenW / 2;
    this.setData({ phase: 'aiming', level });
    this.render();
  },

  createBricks(level) {
    const bricks = [];
    const cols = 6;
    const rows = Math.min(8, 3 + level);
    const brickW = this.screenW / cols;
    const brickH = 30;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (Math.random() > 0.3) { // 70%概率有砖
          const hp = Math.min(3, 1 + Math.floor(level / 3) + (Math.random() > 0.7 ? 1 : 0));
          bricks.push(new Brick(c * brickW, r * brickH + 50, brickW - 2, brickH - 2, hp, 'normal'));
        }
      }
    }
    return bricks;
  },

  // 瞄准操控
  onTouchMove(e) {
    if (this.data.phase !== 'aiming') return;
    const touch = e.touches[0];
    const dx = touch.clientX - this.launchX;
    const dy = touch.clientY - this.screenH + 50;
    const angle = Math.atan2(-dy, dx) - Math.PI / 2;
    this.setData({ aimAngle: angle });
    this.render();
  },

  onTouchEnd() {
    if (this.data.phase !== 'aiming') return;
    this.launchBall(this.data.aimAngle);
  },

  launchBall(angle) {
    const ball = new Ball(this.launchX, this.screenH - 50);
    ball.launch(angle);
    this.balls.push(ball);
    this.setData({ phase: 'flying', ballCount: this.data.ballCount - 1 });
    this.startGameLoop();
  },

  startGameLoop() {
    let lastTime = Date.now();

    const loop = () => {
      const now = Date.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05); // cap at 50ms
      lastTime = now;

      this.update(dt);
      this.render();

      if (this.balls.some(b => b.active)) {
        this.rafId = requestAnimationFrame(loop);
      } else {
        this.onBallsDone();
      }
    };

    this.rafId = requestAnimationFrame(loop);
  },

  update(dt) {
    for (const ball of this.balls) {
      if (!ball.active) continue;

      ball.update(dt);
      ballWallCollision(ball, this.screenW, this.screenH);

      for (const brick of this.bricks) {
        const collision = ballBrickCollision(ball, brick);
        if (collision) {
          if (collision.axis === 'x') ball.bounceX();
          else ball.bounceY();
          const result = brick.hit();
          if (result !== 'damaged') {
            this.setData({ score: this.data.score + 10 });
          }
        }
      }

      ball.normalizeSpeed();
    }

    // 清理死亡砖块
    this.bricks = this.bricks.filter(b => b.alive);
  },

  onBallsDone() {
    if (this.bricks.length === 0) {
      // 通关
      this.loadLevel(this.data.level + 1);
    } else if (this.data.ballCount <= 0) {
      // 游戏结束
      this.gameOver();
    } else {
      this.setData({ phase: 'aiming' });
    }
  },

  render() {
    this.ctx.clearRect(0, 0, this.screenW, this.screenH);

    // 渲染砖块
    for (const brick of this.bricks) {
      const colors = ['#27ae60', '#2980b9', '#8e44ad']; // 按HP着色
      this.ctx.setFillStyle(colors[brick.hp - 1] || colors[0]);
      this.ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
    }

    // 渲染球
    for (const ball of this.balls) {
      if (!ball.active) continue;
      this.ctx.beginPath();
      this.ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      this.ctx.setFillStyle('#fff');
      this.ctx.fill();
    }

    // 瞄准线
    if (this.data.phase === 'aiming') {
      this.drawAimLine();
    }

    this.ctx.draw();
  },

  drawAimLine() {
    const angle = this.data.aimAngle;
    const startX = this.launchX;
    const startY = this.screenH - 50;
    const length = 100;

    this.ctx.setStrokeStyle('rgba(255,255,255,0.5)');
    this.ctx.setLineDash([5, 5]);
    this.ctx.beginPath();
    this.ctx.moveTo(startX, startY);
    this.ctx.lineTo(
      startX + Math.sin(angle) * length,
      startY - Math.cos(angle) * length
    );
    this.ctx.stroke();
  },

  onUnload() {
    cancelAnimationFrame(this.rafId);
  }
});
```

## 三、性能关键

| 项目 | 方案 |
|------|------|
| 帧率 | requestAnimationFrame，目标60fps |
| dt上限 | cap在50ms防止穿墙 |
| 碰撞 | 仅检测活着的砖块，线性扫描 |
| 渲染 | 全量重绘（元素<100，无性能问题） |
| 速度归一化 | 防止浮点累积导致球加速/减速 |
