# 节奏估时器 - 技术文档

## 一、目录结构

```
07-节奏估时器/
├── pages/
│   ├── index/          # 模式选择
│   ├── timer/          # 核心计时页
│   └── result/         # 结果页
├── utils/
│   ├── precision-timer.js  # 高精度计时
│   ├── rating.js           # 评级系统
│   ├── statistics.js       # 统计分析
│   └── share.js
└── components/
    └── time-axis/      # 时间轴可视化组件
```

## 二、核心模块

### 2.1 高精度计时 (utils/precision-timer.js)

```javascript
class PrecisionTimer {
  constructor() {
    this.startTime = 0;
    this.isRunning = false;
  }

  start() {
    this.startTime = this.now();
    this.isRunning = true;
  }

  stop() {
    if (!this.isRunning) return 0;
    this.isRunning = false;
    return this.getElapsed();
  }

  getElapsed() {
    return (this.now() - this.startTime) / 1000; // 返回秒数
  }

  now() {
    // 优先使用performance.now()获得亚毫秒精度
    if (typeof performance !== 'undefined' && performance.now) {
      return performance.now();
    }
    return Date.now();
  }
}

module.exports = PrecisionTimer;
```

### 2.2 游戏控制 (pages/timer/timer.js)

```javascript
const PrecisionTimer = require('../../utils/precision-timer');
const { getRating } = require('../../utils/rating');

Page({
  data: {
    state: 'ready',    // ready | counting | stopped
    targetTime: 5,
    round: 1,
    totalRounds: 5,
    results: [],
    screenColor: '#1a1a2e',
    buttonText: '开始',
    showTimer: true
  },

  timer: null,

  onLoad(query) {
    const target = parseFloat(query.target) || 5;
    this.setData({ targetTime: target });
    this.precisionTimer = new PrecisionTimer();
  },

  onButtonTap() {
    switch (this.data.state) {
      case 'ready':
        this.startCounting();
        break;
      case 'counting':
        this.stopCounting();
        break;
      case 'stopped':
        this.nextRound();
        break;
    }
  },

  startCounting() {
    this.precisionTimer.start();
    this.setData({
      state: 'counting',
      screenColor: '#16213e',
      buttonText: '停!',
      showTimer: false  // 隐藏所有时间参考
    });
  },

  stopCounting() {
    const elapsed = this.precisionTimer.stop();
    const error = elapsed - this.data.targetTime;
    const absError = Math.abs(error);

    const result = {
      round: this.data.round,
      target: this.data.targetTime,
      actual: parseFloat(elapsed.toFixed(3)),
      error: parseFloat(error.toFixed(3)),
      absError: parseFloat(absError.toFixed(3)),
      rating: getRating(absError),
      direction: error > 0 ? 'late' : 'early'
    };

    const results = [...this.data.results, result];

    this.setData({
      state: 'stopped',
      results,
      screenColor: '#0f3460',
      buttonText: this.data.round >= this.data.totalRounds ? '查看结果' : '下一轮',
      showTimer: true
    });
  },

  nextRound() {
    if (this.data.round >= this.data.totalRounds) {
      this.showFinalResult();
      return;
    }

    this.setData({
      state: 'ready',
      round: this.data.round + 1,
      screenColor: '#1a1a2e',
      buttonText: '开始'
    });
  },

  showFinalResult() {
    const { results, targetTime } = this.data;
    const encoded = encodeURIComponent(JSON.stringify({
      results,
      targetTime,
      stats: this.calcStats(results)
    }));
    tt.navigateTo({ url: `/pages/result/result?data=${encoded}` });
  },

  calcStats(results) {
    const errors = results.map(r => r.absError);
    const sorted = [...errors].sort((a, b) => a - b);
    // 去极值取平均
    const trimmed = sorted.length > 2 ? sorted.slice(1, -1) : sorted;
    const average = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
    return {
      averageError: parseFloat(average.toFixed(3)),
      bestError: sorted[0],
      worstError: sorted[sorted.length - 1],
      consistency: parseFloat((Math.max(...errors) - Math.min(...errors)).toFixed(3))
    };
  }
});
```

### 2.3 评级系统 (utils/rating.js)

```javascript
const RATINGS = [
  { maxError: 0.05, name: 'Perfect', stars: 5, color: '#FFD700' },
  { maxError: 0.1, name: 'Excellent', stars: 4, color: '#27ae60' },
  { maxError: 0.3, name: 'Good', stars: 3, color: '#2980b9' },
  { maxError: 0.5, name: 'Normal', stars: 2, color: '#f39c12' },
  { maxError: 1.0, name: 'Off', stars: 1, color: '#e67e22' },
  { maxError: Infinity, name: 'Miss', stars: 0, color: '#e74c3c' }
];

const TITLES = [
  { maxAvg: 0.1, name: '人体原子钟', desc: '你的体内时钟精确到毫秒' },
  { maxAvg: 0.3, name: '节拍器', desc: '节奏感极佳' },
  { maxAvg: 0.5, name: '时间感正常', desc: '跟大多数人差不多' },
  { maxAvg: 1.0, name: '时间迷糊', desc: '你的时间感觉不太准' },
  { maxAvg: Infinity, name: '时空扭曲体质', desc: '你生活在另一个时间维度' }
];

function getRating(absError) {
  return RATINGS.find(r => absError <= r.maxError);
}

function getTitle(averageError) {
  return TITLES.find(t => averageError <= t.maxAvg);
}

module.exports = { getRating, getTitle };
```

## 三、UI关键实现

### 3.1 时间轴可视化

```html
<!-- 结果页时间轴 -->
<view class="time-axis">
  <view class="axis-line"></view>
  <view class="target-marker" style="left: 50%">
    <text>{{targetTime}}s</text>
  </view>
  <view
    class="actual-marker"
    style="left: {{50 + (result.error / targetTime) * 40}}%"
  >
    <text>{{result.actual}}s</text>
  </view>
  <view
    class="error-line"
    style="left: {{errorLineLeft}}%; width: {{errorLineWidth}}%"
  ></view>
</view>
```

### 3.2 计时页 - 无时间参考的设计

```css
/* 计时中状态：移除所有时间参考 */
.counting-state {
  /* 纯色背景，无动画变化 */
  background: #16213e;
  /* 隐藏状态栏（如果平台支持） */
}

.counting-state .stop-button {
  /* 巨大停止按钮，易于盲按 */
  width: 300rpx;
  height: 300rpx;
  border-radius: 50%;
  background: #e74c3c;
  display: flex;
  align-items: center;
  justify-content: center;
}
```

## 四、防作弊设计

```javascript
// 确保无外部时间参考
// 1. 计时中不显示任何数字变化
// 2. 不使用有规律的动画（如匀速旋转）
// 3. 背景色固定不变
// 4. 盲估模式下屏幕全黑

// 结果异常检测
function checkSuspicious(results, targetTime) {
  // 如果5轮误差都极小（<10ms），可能使用外部计时工具
  const allPerfect = results.every(r => r.absError < 0.01);
  return allPerfect;
}
```

## 五、数据存储

```javascript
{
  "bestRecords": {
    "3": 0.032,    // 3秒模式最佳误差
    "5": 0.048,    // 5秒模式
    "10": 0.089    // 10秒模式
  },
  "totalTests": 18,
  "recentTests": [...]
}
```
