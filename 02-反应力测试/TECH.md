# 反应力测试 - 技术文档

## 一、技术架构

```
┌────────────────────────────┐
│       UI展示层 (TTML)       │
├────────────────────────────┤
│     状态机管理 (FSM)        │
│  idle→waiting→ready→result │
├────────────────────────────┤
│     高精度计时引擎          │
│   performance.now()        │
├────────────────────────────┤
│     数据持久化              │
│   tt.setStorageSync        │
└────────────────────────────┘
```

## 二、目录结构

```
02-反应力测试/
├── pages/
│   ├── index/             # 首页
│   ├── test/              # 测试页（核心）
│   └── result/            # 结果页
├── utils/
│   ├── timer.js           # 高精度计时器
│   ├── statistics.js      # 统计计算（去极值取平均）
│   ├── rating.js          # 称号评级
│   └── share.js           # 分享卡片
└── assets/
    └── sounds/            # 可选音效资源
```

## 三、核心模块实现

### 3.1 状态机 (pages/test/test.js)

```javascript
const STATES = {
  IDLE: 'idle',           // 等待开始
  WAITING: 'waiting',     // 红色等待
  READY: 'ready',         // 绿色可点击
  TOO_EARLY: 'too_early', // 抢跑
  RESULT: 'result'        // 单轮结果
};

Page({
  data: {
    state: STATES.IDLE,
    bgColor: '#333',
    centerText: '点击屏幕开始',
    round: 0,
    totalRounds: 5,
    results: [],
    currentReaction: 0
  },

  waitTimer: null,
  greenTime: 0,

  onTap() {
    switch (this.data.state) {
      case STATES.IDLE:
        this.startRound();
        break;
      case STATES.WAITING:
        this.tooEarly();
        break;
      case STATES.READY:
        this.recordReaction();
        break;
      case STATES.TOO_EARLY:
      case STATES.RESULT:
        this.nextRound();
        break;
    }
  },

  startRound() {
    this.setData({
      state: STATES.WAITING,
      bgColor: '#e74c3c',
      centerText: '等待变绿...'
    });

    // 随机延迟1-5秒
    const delay = 1000 + Math.random() * 4000;
    this.waitTimer = setTimeout(() => {
      this.greenTime = Date.now(); // 使用Date.now兜底
      this._greenHighRes = typeof performance !== 'undefined'
        ? performance.now() : Date.now();

      this.setData({
        state: STATES.READY,
        bgColor: '#27ae60',
        centerText: '点击!'
      });
    }, delay);
  },

  tooEarly() {
    clearTimeout(this.waitTimer);
    this.setData({
      state: STATES.TOO_EARLY,
      bgColor: '#e67e22',
      centerText: '太急了! 点击重试本轮'
    });
  },

  recordReaction() {
    const now = typeof performance !== 'undefined'
      ? performance.now() : Date.now();
    const reaction = Math.round(now - this._greenHighRes);

    const results = [...this.data.results, reaction];
    const round = this.data.round + 1;

    this.setData({
      state: STATES.RESULT,
      bgColor: '#2c3e50',
      centerText: `${reaction}ms\n点击继续`,
      currentReaction: reaction,
      results,
      round
    });

    if (round >= this.data.totalRounds) {
      setTimeout(() => this.showFinalResult(), 1500);
    }
  },

  nextRound() {
    if (this.data.round >= this.data.totalRounds) {
      this.showFinalResult();
      return;
    }
    this.startRound();
  },

  showFinalResult() {
    const { results } = this.data;
    const stats = this.calculateStats(results);
    tt.navigateTo({
      url: `/pages/result/result?data=${JSON.stringify(stats)}`
    });
  },

  calculateStats(results) {
    // 去掉最高和最低，取平均
    const sorted = [...results].sort((a, b) => a - b);
    const trimmed = sorted.length > 2
      ? sorted.slice(1, -1)
      : sorted;

    const average = Math.round(
      trimmed.reduce((a, b) => a + b, 0) / trimmed.length
    );

    return {
      results,
      average,
      best: sorted[0],
      worst: sorted[sorted.length - 1]
    };
  },

  onUnload() {
    clearTimeout(this.waitTimer);
  }
});
```

### 3.2 高精度计时说明

```javascript
// 精度对比
// Date.now()       → 毫秒级，1ms精度
// performance.now() → 亚毫秒级，0.1ms精度（小程序环境可能不支持）

// 兜底方案：优先使用performance.now，不支持则回退Date.now
function getHighResTime() {
  if (typeof performance !== 'undefined' && performance.now) {
    return performance.now();
  }
  return Date.now();
}

// 减少测量误差的手段：
// 1. touchstart 替代 tap（减少约40ms事件延迟）
// 2. 绿色背景使用预渲染（setData的异步性会引入误差）
// 3. 使用 wx:if 预渲染绿色状态隐藏层，触发时仅切换display
```

### 3.3 评级系统 (utils/rating.js)

```javascript
const RATINGS = [
  { max: 150, name: '闪电侠', emoji: '⚡', desc: '超越人类极限' },
  { max: 200, name: '猎豹级', emoji: '🐆', desc: '反应极快' },
  { max: 250, name: '正常人类', emoji: '🧑', desc: '标准水平' },
  { max: 350, name: '慢半拍', emoji: '🐢', desc: '需要多练习' },
  { max: Infinity, name: '树懒本懒', emoji: '🦥', desc: '你是不是睡着了' }
];

const REFERENCES = {
  proGamer: 150,    // 职业电竞选手
  f1Driver: 180,    // F1赛车手
  average: 250,     // 人类平均
  elderly: 400      // 老年人平均
};

function getRating(averageMs) {
  return RATINGS.find(r => averageMs <= r.max);
}

function getComparison(averageMs) {
  const comparisons = [];
  Object.entries(REFERENCES).forEach(([key, refMs]) => {
    const diff = averageMs - refMs;
    comparisons.push({
      label: key,
      refMs,
      diff,
      faster: diff < 0
    });
  });
  return comparisons;
}

module.exports = { getRating, getComparison, REFERENCES };
```

## 四、页面实现

### 4.1 测试页 (pages/test/test.ttml)

```html
<view
  class="test-container"
  style="background-color: {{bgColor}}"
  bindtouchstart="onTap"
>
  <!-- 轮次指示 -->
  <view class="round-indicator">
    <view
      tt:for="{{totalRounds}}"
      tt:key="*this"
      class="dot {{index < round ? 'completed' : ''}} {{index === round ? 'current' : ''}}"
    ></view>
  </view>

  <!-- 中心文字 -->
  <view class="center-content">
    <text class="main-text">{{centerText}}</text>
    <text class="sub-text" tt:if="{{state === 'waiting'}}">
      变绿后立即点击！
    </text>
  </view>

  <!-- 单轮结果 -->
  <view class="round-result" tt:if="{{state === 'result'}}">
    <text class="reaction-time">{{currentReaction}}ms</text>
  </view>
</view>
```

## 五、数据存储

```javascript
{
  "bestAverage": 198,           // 历史最佳平均
  "bestSingle": 156,            // 历史最佳单轮
  "totalTests": 23,             // 总测试次数
  "recentTests": [              // 最近5次完整测试
    { "average": 215, "results": [230, 198, 220, 210, 225], "date": "2026-05-29" }
  ]
}
```

## 六、注意事项

| 问题 | 解决方案 |
|------|----------|
| setData异步延迟影响计时 | 绿色状态预渲染，仅切换class |
| touchstart vs tap延迟 | 统一使用touchstart |
| 小程序后台切换 | onHide时暂停，onShow时重置当前轮 |
| 锁屏/通知打断 | 监听visibilitychange重置 |
| performance.now不可用 | 兜底到Date.now，结果标注精度等级 |

## 七、测试用例

```javascript
// 单元测试伪代码
describe('ReactionTest', () => {
  it('正常反应应在100-500ms范围内', () => {});
  it('抢跑应正确识别（greenTime为0时点击）', () => {});
  it('5轮去极值取平均计算正确', () => {});
  it('评级边界值正确（150/200/250/350）', () => {});
  it('随机延迟在1-5秒范围内', () => {});
});
```
