# 投篮高手 - 技术文档

## 一、目录结构

```
16-投篮高手/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── ball-physics.js   # 篮球抛物线物理
│   ├── hoop.js           # 篮筐判定逻辑
│   ├── combo-system.js   # 连击系统
│   ├── renderer.js       # Canvas渲染
│   └── share.js
```

## 二、核心模块

### 2.1 篮球物理 (utils/ball-physics.js)

```javascript
class Basketball {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 16;
    this.rotation = 0;
    this.gravity = 980;
    this.state = 'idle'; // idle | flying | scored | missed
  }

  shoot(power, angle) {
    this.vx = power * Math.cos(angle);
    this.vy = -power * Math.sin(angle); // 负号因为y轴向下
    this.state = 'flying';
  }

  update(dt) {
    if (this.state !== 'flying') return;

    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += this.vx * dt * 0.03;
  }

  isOutOfBounds(screenWidth, screenHeight) {
    return this.y > screenHeight + 100 ||
           this.x < -100 || this.x > screenWidth + 100;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.rotation = 0;
    this.state = 'idle';
  }
}

module.exports = Basketball;
```

### 2.2 篮筐判定 (utils/hoop.js)

```javascript
class Hoop {
  constructor(x, y) {
    this.x = x;          // 篮筐中心X
    this.y = y;          // 篮筐Y
    this.width = 56;     // 筐内径
    this.rimRadius = 5;  // 筐边粗细
    this.netHeight = 40;
    this.scored = false;
    this.lastBallY = 0;  // 追踪球的上一帧Y
  }

  checkScore(ball) {
    if (this.scored) return null;

    // 球从上方穿过篮筐
    const ballInHoopX = Math.abs(ball.x - this.x) < (this.width / 2 - ball.radius * 0.5);
    const ballCrossingY = this.lastBallY <= this.y && ball.y > this.y;
    const ballGoingDown = ball.vy > 0;

    this.lastBallY = ball.y;

    if (ballInHoopX && ballCrossingY && ballGoingDown) {
      this.scored = true;
      // 判断是否空心（球完全在筐内，没碰到边缘）
      const isSwish = Math.abs(ball.x - this.x) < (this.width / 2 - ball.radius);
      return isSwish ? 'swish' : 'normal';
    }

    return null;
  }

  // 球与筐边碰撞（擦边）
  checkRimCollision(ball) {
    const leftRimX = this.x - this.width / 2;
    const rightRimX = this.x + this.width / 2;

    // 左筐边
    const distLeft = Math.sqrt((ball.x - leftRimX) ** 2 + (ball.y - this.y) ** 2);
    if (distLeft < ball.radius + this.rimRadius) {
      return this.bounceOffRim(ball, leftRimX, this.y);
    }

    // 右筐边
    const distRight = Math.sqrt((ball.x - rightRimX) ** 2 + (ball.y - this.y) ** 2);
    if (distRight < ball.radius + this.rimRadius) {
      return this.bounceOffRim(ball, rightRimX, this.y);
    }

    return false;
  }

  bounceOffRim(ball, rimX, rimY) {
    const angle = Math.atan2(ball.y - rimY, ball.x - rimX);
    const speed = Math.sqrt(ball.vx ** 2 + ball.vy ** 2) * 0.5;
    ball.vx = Math.cos(angle) * speed;
    ball.vy = Math.sin(angle) * speed;
    return true;
  }

  moveTo(x, y) {
    this.x = x;
    this.y = y;
    this.scored = false;
    this.lastBallY = 0;
  }
}

module.exports = Hoop;
```

### 2.3 连击与计分 (utils/combo-system.js)

```javascript
class ComboSystem {
  constructor() {
    this.combo = 0;
    this.maxCombo = 0;
    this.score = 0;
    this.shots = 0;
    this.made = 0;
    this.swishCount = 0;
  }

  onScore(type) {
    this.made++;
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);

    let points = type === 'swish' ? 3 : 2;
    if (type === 'swish') this.swishCount++;

    // combo加成
    const multiplier = this.getMultiplier();
    points *= multiplier;
    this.score += points;

    return { points, multiplier, combo: this.combo };
  }

  onMiss() {
    this.combo = 0;
    this.shots++;
  }

  onShot() {
    this.shots++;
  }

  getMultiplier() {
    if (this.combo >= 10) return 5;
    if (this.combo >= 7) return 3;
    if (this.combo >= 4) return 2;
    if (this.combo >= 2) return 1.5;
    return 1;
  }

  getAccuracy() {
    return this.shots > 0 ? (this.made / this.shots * 100).toFixed(1) : 0;
  }

  getStats() {
    return {
      score: this.score,
      shots: this.shots,
      made: this.made,
      accuracy: this.getAccuracy(),
      maxCombo: this.maxCombo,
      swishCount: this.swishCount
    };
  }
}

module.exports = ComboSystem;
```

### 2.4 投篮操控

```javascript
// 手势解析：按住球 → 向篮筐方向滑动 → 松手投射
onTouchStart(e) {
  const touch = e.touches[0];
  // 检查是否在球附近
  const dist = Math.sqrt(
    (touch.clientX - this.ball.x) ** 2 +
    (touch.clientY - this.ball.y) ** 2
  );
  if (dist < 60) {
    this.isDragging = true;
    this.dragStart = { x: touch.clientX, y: touch.clientY };
  }
},

onTouchMove(e) {
  if (!this.isDragging) return;
  const touch = e.touches[0];
  this.dragEnd = { x: touch.clientX, y: touch.clientY };
  // 绘制瞄准抛物线预测
  this.drawAimTrajectory();
},

onTouchEnd(e) {
  if (!this.isDragging) return;
  this.isDragging = false;

  const dx = this.dragStart.x - this.dragEnd.x;
  const dy = this.dragStart.y - this.dragEnd.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  const power = Math.min(800, distance * 3);
  const angle = Math.atan2(dy, -dx); // 计算投射角度

  this.ball.shoot(power, angle);
  this.comboSystem.onShot();
  this.startFlightLoop();
}
```

## 三、渲染实现

```javascript
// Canvas渲染篮筐（侧面2D视图）
renderHoop(ctx, hoop) {
  // 篮板
  ctx.setFillStyle('#fff');
  ctx.fillRect(hoop.x + hoop.width/2 + 5, hoop.y - 50, 8, 60);

  // 筐边（两个小圆）
  ctx.setFillStyle('#e74c3c');
  ctx.beginPath();
  ctx.arc(hoop.x - hoop.width/2, hoop.y, hoop.rimRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hoop.x + hoop.width/2, hoop.y, hoop.rimRadius, 0, Math.PI * 2);
  ctx.fill();

  // 网（简化为几条线）
  ctx.setStrokeStyle('rgba(255,255,255,0.3)');
  ctx.setLineWidth(1);
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(hoop.x + i * 10, hoop.y);
    ctx.lineTo(hoop.x + i * 6, hoop.y + hoop.netHeight);
    ctx.stroke();
  }
}

// 篮球（带旋转）
renderBall(ctx, ball) {
  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.rotation);

  ctx.beginPath();
  ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
  ctx.setFillStyle('#f39c12');
  ctx.fill();

  // 球纹
  ctx.setStrokeStyle('#e67e22');
  ctx.setLineWidth(1.5);
  ctx.beginPath();
  ctx.moveTo(-ball.radius, 0);
  ctx.lineTo(ball.radius, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}
```

## 四、篮筐位置变化逻辑

```javascript
function nextHoopPosition(screenW, combo) {
  const baseX = screenW / 2;
  const maxOffsetX = Math.min(screenW * 0.35, 50 + combo * 8);
  const offsetX = (Math.random() - 0.5) * 2 * maxOffsetX;

  const baseY = 200;
  const offsetY = -Math.min(50, combo * 3); // combo越高筐越高

  return {
    x: clamp(baseX + offsetX, 60, screenW - 60),
    y: clamp(baseY + offsetY, 100, 300)
  };
}
```

## 五、数据存储

```javascript
{
  "bestScore_timed": 280,
  "bestCombo_streak": 12,
  "totalShots": 456,
  "totalMade": 312,
  "overallAccuracy": "68.4"
}
```
