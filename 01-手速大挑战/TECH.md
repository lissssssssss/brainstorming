# 手速大挑战 - 技术文档

## 一、技术架构

```
┌─────────────────────────────┐
│        抖音小程序框架         │
│  TTML + TTSS + JavaScript   │
├─────────────────────────────┤
│         业务逻辑层           │
│  GameEngine / ScoreManager  │
├─────────────────────────────┤
│         数据层               │
│  tt.setStorageSync (本地)    │
└─────────────────────────────┘
```

## 二、目录结构

```
01-手速大挑战/
├── app.js                 # 小程序入口
├── app.json               # 全局配置
├── app.ttss               # 全局样式
├── pages/
│   ├── index/             # 首页
│   │   ├── index.ttml
│   │   ├── index.ttss
│   │   └── index.js
│   ├── game/              # 游戏页
│   │   ├── game.ttml
│   │   ├── game.ttss
│   │   └── game.js
│   └── result/            # 结果页
│       ├── result.ttml
│       ├── result.ttss
│       └── result.js
├── components/
│   ├── tap-button/        # 点击按钮组件
│   └── particle-effect/   # 粒子特效组件
├── utils/
│   ├── game-engine.js     # 游戏核心引擎
│   ├── score.js           # 分数计算
│   ├── rank.js            # 段位系统
│   ├── anti-cheat.js      # 防作弊检测
│   └── share.js           # 分享卡片生成
└── assets/
    └── images/            # 段位图标等静态资源
```

## 三、核心模块实现

### 3.1 游戏引擎 (utils/game-engine.js)

```javascript
class GameEngine {
  constructor(options = {}) {
    this.duration = options.duration || 10000; // 10秒
    this.count = 0;
    this.startTime = 0;
    this.isRunning = false;
    this.tapTimestamps = []; // 记录每次点击时间戳
    this.timer = null;
    this.onTick = options.onTick || (() => {});
    this.onEnd = options.onEnd || (() => {});
  }

  start() {
    this.count = 0;
    this.tapTimestamps = [];
    this.startTime = Date.now();
    this.isRunning = true;

    this.timer = setInterval(() => {
      const elapsed = Date.now() - this.startTime;
      const remaining = Math.max(0, this.duration - elapsed);
      this.onTick(remaining, this.count);

      if (remaining <= 0) {
        this.end();
      }
    }, 50); // 50ms精度的倒计时
  }

  tap() {
    if (!this.isRunning) return false;

    const now = Date.now();
    this.tapTimestamps.push(now);

    // 防作弊：两次点击间隔<20ms不计数
    if (this.tapTimestamps.length >= 2) {
      const lastTwo = this.tapTimestamps.slice(-2);
      if (lastTwo[1] - lastTwo[0] < 20) {
        return false;
      }
    }

    this.count++;
    return true;
  }

  end() {
    if (!this.isRunning) return;
    this.isRunning = false;
    clearInterval(this.timer);

    const result = {
      count: this.count,
      cps: (this.count / (this.duration / 1000)).toFixed(1),
      duration: this.duration,
      tapTimestamps: this.tapTimestamps,
      isSuspicious: this.checkSuspicious()
    };

    this.onEnd(result);
    return result;
  }

  checkSuspicious() {
    if (this.tapTimestamps.length < 10) return false;

    // 检测点击间隔标准差是否过低（机器人特征）
    const intervals = [];
    for (let i = 1; i < this.tapTimestamps.length; i++) {
      intervals.push(this.tapTimestamps[i] - this.tapTimestamps[i - 1]);
    }

    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / intervals.length;
    const stdDev = Math.sqrt(variance);

    // 标准差过低说明点击过于规律
    return stdDev < 5;
  }

  getElapsed() {
    return Date.now() - this.startTime;
  }

  getRemaining() {
    return Math.max(0, this.duration - this.getElapsed());
  }
}

module.exports = GameEngine;
```

### 3.2 段位系统 (utils/rank.js)

```javascript
const RANKS = [
  { min: 0, max: 30, name: '青铜手速', icon: 'bronze', color: '#CD7F32' },
  { min: 31, max: 50, name: '白银手速', icon: 'silver', color: '#C0C0C0' },
  { min: 51, max: 70, name: '黄金手速', icon: 'gold', color: '#FFD700' },
  { min: 71, max: 90, name: '钻石手速', icon: 'diamond', color: '#00CED1' },
  { min: 91, max: 110, name: '王者手速', icon: 'king', color: '#FF4500' },
  { min: 111, max: Infinity, name: '超神手速', icon: 'god', color: '#8B00FF' },
];

// 基于正态分布的百分比计算（预设分布参数）
const DISTRIBUTION = { mean: 55, stdDev: 18 };

function getRank(count) {
  return RANKS.find(r => count >= r.min && count <= r.max);
}

function getPercentile(count) {
  // 正态分布CDF近似计算
  const z = (count - DISTRIBUTION.mean) / DISTRIBUTION.stdDev;
  const percentile = normalCDF(z) * 100;
  return Math.min(99.9, Math.max(0.1, percentile)).toFixed(1);
}

function normalCDF(z) {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = z < 0 ? -1 : 1;
  z = Math.abs(z) / Math.sqrt(2);

  const t = 1.0 / (1.0 + p * z);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-z * z);

  return 0.5 * (1.0 + sign * y);
}

module.exports = { getRank, getPercentile, RANKS };
```

### 3.3 防作弊模块 (utils/anti-cheat.js)

```javascript
const MAX_CLICKS_PER_SECOND = 15; // 人类极限约12-14CPS
const MIN_INTERVAL = 20; // ms
const MAX_TOTAL = 150; // 10秒内最高合理值

function validate(result) {
  const { count, tapTimestamps, duration } = result;
  const issues = [];

  // 检查1：总数超出合理范围
  if (count > MAX_TOTAL) {
    issues.push('total_exceeded');
  }

  // 检查2：瞬间CPS过高
  const windowSize = 1000; // 1秒滑动窗口
  for (let i = 0; i < tapTimestamps.length; i++) {
    const windowEnd = tapTimestamps[i] + windowSize;
    const windowCount = tapTimestamps.filter(t => t >= tapTimestamps[i] && t < windowEnd).length;
    if (windowCount > MAX_CLICKS_PER_SECOND) {
      issues.push('burst_detected');
      break;
    }
  }

  // 检查3：间隔均匀度异常
  if (result.isSuspicious) {
    issues.push('robotic_pattern');
  }

  return {
    isValid: issues.length === 0,
    issues
  };
}

module.exports = { validate };
```

### 3.4 分享卡片生成 (utils/share.js)

```javascript
function generateShareCard(canvasContext, result, rank) {
  const ctx = canvasContext;
  const width = 375;
  const height = 600;

  // 渐变背景
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#667eea');
  gradient.addColorStop(1, '#764ba2');
  ctx.setFillStyle(gradient);
  ctx.fillRect(0, 0, width, height);

  // 标题
  ctx.setFillStyle('#ffffff');
  ctx.setFontSize(28);
  ctx.setTextAlign('center');
  ctx.fillText('手速大挑战', width / 2, 60);

  // 分数
  ctx.setFontSize(72);
  ctx.setTextBasicAlignment('middle');
  ctx.fillText(result.count.toString(), width / 2, 200);

  // CPS
  ctx.setFontSize(20);
  ctx.fillText(`${result.cps} 次/秒`, width / 2, 250);

  // 段位
  ctx.setFontSize(32);
  ctx.setFillStyle(rank.color);
  ctx.fillText(rank.name, width / 2, 330);

  // 超越百分比
  ctx.setFillStyle('#ffffff');
  ctx.setFontSize(18);
  ctx.fillText(`超越了${result.percentile}%的玩家`, width / 2, 400);

  // 挑战文案
  ctx.setFontSize(16);
  ctx.setFillStyle('rgba(255,255,255,0.8)');
  ctx.fillText('我10秒点击了' + result.count + '次，你能超过我吗？', width / 2, 480);

  ctx.draw();
}

module.exports = { generateShareCard };
```

## 四、页面实现

### 4.1 游戏页 (pages/game/game.ttml)

```html
<view class="game-container">
  <!-- 倒计时 -->
  <view class="timer-bar">
    <view class="timer-fill" style="width: {{timerPercent}}%"></view>
    <text class="timer-text">{{remainingText}}</text>
  </view>

  <!-- 实时计数 -->
  <view class="count-display">
    <text class="count-number">{{count}}</text>
    <text class="count-label">次</text>
  </view>

  <!-- 点击按钮 -->
  <view
    class="tap-button {{tapping ? 'tapping' : ''}}"
    bindtouchstart="onTap"
    catch:touchmove="preventMove"
  >
    <text class="tap-text">疯狂点击!</text>
  </view>

  <!-- 粒子特效层 -->
  <view class="particles">
    <view
      tt:for="{{particles}}"
      tt:key="id"
      class="particle"
      style="left:{{item.x}}px; top:{{item.y}}px; opacity:{{item.opacity}}"
    ></view>
  </view>
</view>
```

### 4.2 游戏页样式 (pages/game/game.ttss)

```css
.game-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;
}

.timer-bar {
  width: 80%;
  height: 8rpx;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4rpx;
  position: absolute;
  top: 100rpx;
}

.timer-fill {
  height: 100%;
  background: #fff;
  border-radius: 4rpx;
  transition: width 0.05s linear;
}

.timer-text {
  position: absolute;
  top: 20rpx;
  left: 50%;
  transform: translateX(-50%);
  color: #fff;
  font-size: 32rpx;
}

.count-display {
  margin-bottom: 80rpx;
}

.count-number {
  font-size: 120rpx;
  font-weight: bold;
  color: #fff;
}

.count-label {
  font-size: 32rpx;
  color: rgba(255, 255, 255, 0.8);
}

.tap-button {
  width: 400rpx;
  height: 400rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  border: 4rpx solid rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.05s;
}

.tap-button.tapping {
  transform: scale(0.92);
}

.tap-text {
  font-size: 36rpx;
  color: #fff;
  font-weight: bold;
}

.particle {
  position: absolute;
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #fff;
  animation: particleFade 0.5s ease-out forwards;
}

@keyframes particleFade {
  0% { transform: scale(1); opacity: 1; }
  100% { transform: scale(0) translateY(-40rpx); opacity: 0; }
}
```

### 4.3 游戏页逻辑 (pages/game/game.js)

```javascript
const GameEngine = require('../../utils/game-engine');
const { getRank, getPercentile } = require('../../utils/rank');
const { validate } = require('../../utils/anti-cheat');

Page({
  data: {
    count: 0,
    remainingText: '10.0',
    timerPercent: 100,
    tapping: false,
    particles: [],
    gameState: 'ready' // ready | countdown | playing | ended
  },

  onLoad() {
    this.particleId = 0;
    this.engine = null;
  },

  startCountdown() {
    this.setData({ gameState: 'countdown' });
    let cd = 3;
    const cdTimer = setInterval(() => {
      cd--;
      if (cd <= 0) {
        clearInterval(cdTimer);
        this.startGame();
      }
    }, 1000);
  },

  startGame() {
    this.engine = new GameEngine({
      duration: 10000,
      onTick: (remaining, count) => {
        this.setData({
          remainingText: (remaining / 1000).toFixed(1),
          timerPercent: (remaining / 10000) * 100,
          count
        });
      },
      onEnd: (result) => {
        this.handleGameEnd(result);
      }
    });

    this.setData({ gameState: 'playing' });
    this.engine.start();
  },

  onTap(e) {
    if (this.data.gameState === 'ready') {
      this.startCountdown();
      return;
    }
    if (this.data.gameState !== 'playing') return;

    const valid = this.engine.tap();
    if (!valid) return;

    // 按压动画
    this.setData({ tapping: true });
    setTimeout(() => this.setData({ tapping: false }), 50);

    // 粒子特效
    this.spawnParticle(e.touches[0].clientX, e.touches[0].clientY);

    // 震动反馈
    tt.vibrateShort({ type: 'light' });
  },

  spawnParticle(x, y) {
    const particles = [...this.data.particles];
    const id = this.particleId++;
    particles.push({ id, x, y, opacity: 1 });

    // 限制粒子数量
    if (particles.length > 20) particles.shift();

    this.setData({ particles });
    setTimeout(() => {
      this.setData({
        particles: this.data.particles.filter(p => p.id !== id)
      });
    }, 500);
  },

  handleGameEnd(result) {
    this.setData({ gameState: 'ended' });

    const validation = validate(result);
    const rank = getRank(result.count);
    const percentile = getPercentile(result.count);

    // 存储最高分
    const bestScore = tt.getStorageSync('bestScore') || 0;
    if (result.count > bestScore && validation.isValid) {
      tt.setStorageSync('bestScore', result.count);
    }

    // 跳转结果页
    tt.navigateTo({
      url: `/pages/result/result?count=${result.count}&cps=${result.cps}&rank=${rank.name}&percentile=${percentile}&valid=${validation.isValid}`
    });
  },

  preventMove() {
    // 阻止touchmove防止页面滚动
  }
});
```

## 五、数据存储设计

```javascript
// localStorage结构
{
  "bestScore": 85,              // 历史最高分
  "totalGames": 42,             // 总游戏次数
  "history": [                  // 最近10次记录
    { "count": 85, "cps": "8.5", "date": "2026-05-29", "rank": "钻石手速" },
    // ...
  ]
}
```

## 六、性能优化

| 优化项 | 方案 |
|--------|------|
| 点击响应 | 使用touchstart替代tap事件，减少300ms延迟 |
| 计时精度 | setInterval 50ms + Date.now()差值计算 |
| 动画性能 | 粒子数量限制20个，超出则回收 |
| 渲染优化 | 数字变化使用setData局部更新 |
| 震动反馈 | vibrateShort限频，每100ms最多一次 |

## 七、适配方案

- 使用rpx单位自适应屏幕
- 按钮大小根据屏幕宽度动态计算
- 安全区域适配（底部刘海/导航栏）
- 横屏锁定为竖屏

## 八、关键API调用

| API | 用途 |
|-----|------|
| tt.vibrateShort | 点击震动反馈 |
| tt.setStorageSync | 存储最高分 |
| tt.getStorageSync | 读取历史数据 |
| tt.canvasToTempFilePath | 生成分享卡片图片 |
| tt.shareAppMessage | 分享到抖音 |
| tt.navigateTo | 页面跳转 |
