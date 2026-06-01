# 套圈达人 - 技术文档

## 一、目录结构

```
15-套圈达人/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── ring-physics.js   # 圆环物理
│   ├── items-layout.js   # 奖品布局
│   ├── collision.js      # 套中判定
│   ├── renderer.js       # Canvas渲染
│   └── share.js
└── assets/
    └── items/            # 奖品图标（用emoji替代）
```

## 二、核心模块

### 2.1 圆环物理 (utils/ring-physics.js)

```javascript
class Ring {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 28;         // 圈的半径
    this.thickness = 4;       // 圈的粗细
    this.rotation = 0;
    this.gravity = 600;       // 重力加速度
    this.airFriction = 0.99;
    this.groundFriction = 0.85;
    this.bounceCoeff = 0.3;
    this.state = 'flying';    // flying | bouncing | settled
    this.settleTimer = 0;
  }

  launch(power, angle) {
    // power: 0-1归一化力度
    // angle: 投射角度
    const speed = 300 + power * 500;
    this.vx = speed * Math.sin(angle);
    this.vy = -speed * Math.cos(angle);
  }

  update(dt, groundY, items) {
    if (this.state === 'settled') return;

    // 重力
    this.vy += this.gravity * dt;

    // 空气阻力
    this.vx *= this.airFriction;
    this.vy *= this.airFriction;

    // 位移
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // 旋转
    this.rotation += this.vx * dt * 0.01;

    // 地面碰撞
    if (this.y + this.radius >= groundY) {
      this.y = groundY - this.radius;
      this.vy = -this.vy * this.bounceCoeff;
      this.vx *= this.groundFriction;

      if (Math.abs(this.vy) < 10) {
        this.state = 'bouncing';
      }
    }

    // 与物品碰撞（弹开）
    for (const item of items) {
      this.collideWithItem(item);
    }

    // 判断是否稳定
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (speed < 5 && this.state === 'bouncing') {
      this.settleTimer += dt;
      if (this.settleTimer > 0.3) {
        this.state = 'settled';
      }
    } else {
      this.settleTimer = 0;
    }
  }

  collideWithItem(item) {
    const dist = Math.sqrt(
      (this.x - item.x) ** 2 + (this.y - item.y) ** 2
    );
    // 圈碰到物品边缘
    if (dist < this.radius + item.radius && dist > Math.abs(this.radius - item.radius)) {
      // 简化弹开
      const angle = Math.atan2(this.y - item.y, this.x - item.x);
      this.vx += Math.cos(angle) * 50;
      this.vy += Math.sin(angle) * 30;
    }
  }

  // 判断是否套中某物品
  isEnclosing(item) {
    if (this.state !== 'settled') return false;
    const dist = Math.sqrt((this.x - item.x) ** 2 + (this.y - item.y) ** 2);
    // 圈心与物品中心距离 < 圈半径 - 物品半径 = 完全包围
    return dist < this.radius - item.radius * 0.7;
  }
}

module.exports = Ring;
```

### 2.2 奖品布局 (utils/items-layout.js)

```javascript
const ITEMS = [
  { emoji: '🧸', name: '小熊', radius: 18, score: 10 },
  { emoji: '🎮', name: '游戏机', radius: 15, score: 30 },
  { emoji: '📱', name: '手机', radius: 12, score: 50 },
  { emoji: '⌚', name: '手表', radius: 10, score: 80 },
  { emoji: '💎', name: '钻石', radius: 8, score: 100 },
  { emoji: '🎧', name: '耳机', radius: 14, score: 40 },
  { emoji: '🏆', name: '奖杯', radius: 13, score: 60 },
];

function generateLayout(screenWidth, rows = 3, cols = 4) {
  const items = [];
  const cellW = screenWidth / cols;
  const cellH = 80;
  const startY = 100;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const template = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      items.push({
        ...template,
        id: r * cols + c,
        x: c * cellW + cellW / 2 + (Math.random() - 0.5) * 10,
        y: startY + r * cellH + cellH / 2,
        caught: false
      });
    }
  }

  return items;
}

module.exports = { generateLayout, ITEMS };
```

### 2.3 游戏控制 (pages/game/game.js)

```javascript
const Ring = require('../../utils/ring-physics');
const { generateLayout } = require('../../utils/items-layout');

Page({
  data: {
    ringsLeft: 10,
    score: 0,
    caughtItems: [],
    phase: 'ready'  // ready | aiming | flying | settled
  },

  onReady() {
    this.ctx = tt.createCanvasContext('gameCanvas');
    const sys = tt.getSystemInfoSync();
    this.screenW = sys.windowWidth;
    this.screenH = sys.windowHeight;
    this.groundY = this.screenH * 0.6;

    this.items = generateLayout(this.screenW);
    this.rings = [];
    this.currentRing = null;
    this.render();
  },

  onTouchStart(e) {
    if (this.data.phase !== 'ready' || this.data.ringsLeft <= 0) return;
    this.touchStartY = e.touches[0].clientY;
    this.touchStartX = e.touches[0].clientX;
    this.setData({ phase: 'aiming' });
  },

  onTouchMove(e) {
    if (this.data.phase !== 'aiming') return;
    // 显示力度和方向预测
    const dy = this.touchStartY - e.touches[0].clientY;
    const dx = e.touches[0].clientX - this.touchStartX;
    this.aimPower = Math.min(1, dy / 200);
    this.aimAngle = Math.atan2(dx, dy);
    this.render();
  },

  onTouchEnd(e) {
    if (this.data.phase !== 'aiming') return;

    const ring = new Ring(this.screenW / 2, this.screenH - 80);
    ring.launch(this.aimPower || 0.5, this.aimAngle || 0);

    this.currentRing = ring;
    this.rings.push(ring);
    this.setData({
      phase: 'flying',
      ringsLeft: this.data.ringsLeft - 1
    });

    this.startPhysicsLoop();
  },

  startPhysicsLoop() {
    let lastTime = Date.now();

    const loop = () => {
      const now = Date.now();
      const dt = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;

      this.currentRing.update(dt, this.groundY, this.items);
      this.render();

      if (this.currentRing.state === 'settled') {
        this.checkCatch();
        return;
      }

      this.rafId = requestAnimationFrame(loop);
    };

    this.rafId = requestAnimationFrame(loop);
  },

  checkCatch() {
    for (const item of this.items) {
      if (item.caught) continue;
      if (this.currentRing.isEnclosing(item)) {
        item.caught = true;
        const caughtItems = [...this.data.caughtItems, item];
        this.setData({
          score: this.data.score + item.score,
          caughtItems
        });
        tt.vibrateShort({ type: 'heavy' });
      }
    }

    if (this.data.ringsLeft <= 0) {
      setTimeout(() => this.gameOver(), 1000);
    } else {
      this.setData({ phase: 'ready' });
    }
  },

  render() {
    this.ctx.clearRect(0, 0, this.screenW, this.screenH);

    // 渲染物品
    for (const item of this.items) {
      if (item.caught) continue;
      this.ctx.setFontSize(item.radius * 2);
      this.ctx.setTextAlign('center');
      this.ctx.fillText(item.emoji, item.x, item.y + item.radius * 0.7);
    }

    // 渲染所有圆环
    for (const ring of this.rings) {
      this.ctx.beginPath();
      this.ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      this.ctx.setStrokeStyle('#e74c3c');
      this.ctx.setLineWidth(ring.thickness);
      this.ctx.stroke();
    }

    // 瞄准线
    if (this.data.phase === 'aiming') {
      this.drawAimPreview();
    }

    this.ctx.draw();
  },

  drawAimPreview() {
    // 简化抛物线预测
    const startX = this.screenW / 2;
    const startY = this.screenH - 80;
    const power = this.aimPower || 0.5;
    const angle = this.aimAngle || 0;

    this.ctx.setStrokeStyle('rgba(255,255,255,0.3)');
    this.ctx.setLineDash([4, 4]);
    this.ctx.beginPath();
    this.ctx.moveTo(startX, startY);

    for (let t = 0; t < 1; t += 0.05) {
      const speed = 300 + power * 500;
      const x = startX + speed * Math.sin(angle) * t;
      const y = startY - speed * Math.cos(angle) * t + 0.5 * 600 * t * t;
      this.ctx.lineTo(x, y);
    }
    this.ctx.stroke();
  },

  gameOver() {
    const { score, caughtItems, ringsLeft } = this.data;
    tt.navigateTo({
      url: `/pages/result/result?score=${score}&caught=${caughtItems.length}&total=10`
    });
  }
});
```

## 三、关键技术点

| 项目 | 说明 |
|------|------|
| 套中判定 | 圈settled后检查圈心距<圈半径-物品半径 |
| 物理简化 | 仅模拟2D抛物线+地面弹跳+摩擦 |
| 抛出手感 | 滑动距离=力度，滑动方向=角度 |
| 视角 | 纯俯视2D，用物品大小暗示远近 |
