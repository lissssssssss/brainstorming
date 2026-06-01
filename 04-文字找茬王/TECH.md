# 文字找茬王 - 技术文档

## 一、技术架构

```
┌──────────────────────────┐
│      视图层 (Grid布局)    │
├──────────────────────────┤
│      字库管理器           │
│   形近字对 + 难度分级     │
├──────────────────────────┤
│      关卡控制器           │
│   网格生成 + 位置随机     │
├──────────────────────────┤
│      本地数据持久化       │
└──────────────────────────┘
```

## 二、目录结构

```
04-文字找茬王/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── char-pairs.js      # 形近字库
│   ├── level-config.js    # 关卡配置
│   └── share.js
└── components/
    └── char-grid/         # 文字网格组件
```

## 三、核心模块

### 3.1 形近字库 (utils/char-pairs.js)

```javascript
const CHAR_PAIRS = [
  // 难度1：差异明显
  { base: '己', diff: '已', hint: '"己"字中间不出头，"已"字出头', level: 1 },
  { base: '大', diff: '犬', hint: '"犬"比"大"多一点', level: 1 },
  { base: '木', diff: '本', hint: '"本"字下方多一横', level: 1 },
  { base: '王', diff: '玉', hint: '"玉"右下多一点', level: 1 },
  { base: '万', diff: '方', hint: '注意撇的方向', level: 1 },

  // 难度2：需要仔细看
  { base: '日', diff: '曰', hint: '"曰"比"日"更扁', level: 2 },
  { base: '未', diff: '末', hint: '"未"上短下长，"末"上长下短', level: 2 },
  { base: '土', diff: '士', hint: '"土"上短下长，"士"上长下短', level: 2 },
  { base: '午', diff: '牛', hint: '"牛"多一横出头', level: 2 },
  { base: '天', diff: '夫', hint: '"夫"第一横有出头', level: 2 },
  { base: '人', diff: '入', hint: '撇捺长短不同', level: 2 },
  { base: '田', diff: '由', hint: '"由"下方出头', level: 2 },
  { base: '甲', diff: '由', hint: '"甲"上方出头，"由"下方出头', level: 2 },

  // 难度3：形极其近似
  { base: '乌', diff: '鸟', hint: '"鸟"多一个点（眼睛）', level: 3 },
  { base: '刀', diff: '刃', hint: '"刃"多一个点', level: 3 },
  { base: '太', diff: '犬', hint: '点的位置不同', level: 3 },
  { base: '贝', diff: '见', hint: '下方结构不同', level: 3 },
  { base: '折', diff: '拆', hint: '右上结构不同', level: 3 },

  // 难度4：细微差别
  { base: '戊', diff: '戌', hint: '"戌"里面多一横', level: 4 },
  { base: '壁', diff: '璧', hint: '"璧"下面是玉', level: 4 },
  { base: '拨', diff: '拔', hint: '右边结构微差', level: 4 },
  { base: '辫', diff: '辨', hint: '中间部分不同', level: 4 },
  { base: '候', diff: '侯', hint: '"候"多一竖', level: 4 },

  // 难度5：极难
  { base: '赢', diff: '嬴', hint: '下方结构不同', level: 5 },
  { base: '冒', diff: '冐', hint: '上部微差', level: 5 },
  { base: '裹', diff: '褒', hint: '包裹结构不同', level: 5 },
];

function getPairForLevel(gameLevel) {
  // 游戏关卡映射到字库难度
  const charLevel = Math.min(5, Math.ceil(gameLevel / 4));
  const pool = CHAR_PAIRS.filter(p => p.level <= charLevel);
  return pool[Math.floor(Math.random() * pool.length)];
}

module.exports = { CHAR_PAIRS, getPairForLevel };
```

### 3.2 关卡配置 (utils/level-config.js)

```javascript
function getLevelConfig(level) {
  // 网格大小递增
  const gridSize = Math.min(7, 3 + Math.floor((level - 1) / 5));

  // 时限递减
  const timeLimit = Math.max(4000, 15000 - (level - 1) * 500);

  // 字体大小递减（rpx）
  const fontSizeMap = { 3: 80, 4: 64, 5: 52, 6: 44, 7: 36 };
  const fontSize = fontSizeMap[gridSize] || 36;

  return { gridSize, timeLimit, fontSize };
}

module.exports = { getLevelConfig };
```

### 3.3 游戏逻辑 (pages/game/game.js)

```javascript
const { getPairForLevel } = require('../../utils/char-pairs');
const { getLevelConfig } = require('../../utils/level-config');

Page({
  data: {
    level: 1,
    grid: [],
    gridSize: 3,
    fontSize: 80,
    timePercent: 100,
    showHint: false,
    hintText: ''
  },

  onLoad() {
    this.loadLevel(1);
  },

  loadLevel(level) {
    const config = getLevelConfig(level);
    const pair = getPairForLevel(level);

    // 生成网格
    const total = config.gridSize * config.gridSize;
    const diffIndex = Math.floor(Math.random() * total);

    const grid = Array.from({ length: total }, (_, i) => ({
      id: i,
      char: i === diffIndex ? pair.diff : pair.base,
      isDiff: i === diffIndex
    }));

    this.currentPair = pair;

    this.setData({
      level,
      grid,
      gridSize: config.gridSize,
      fontSize: config.fontSize,
      timePercent: 100,
      showHint: false,
      hintText: pair.hint
    });

    this.startTimer(config.timeLimit);
  },

  startTimer(duration) {
    clearInterval(this.timer);
    const start = Date.now();
    this.timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const percent = Math.max(0, (1 - elapsed / duration) * 100);
      this.setData({ timePercent: percent });
      if (percent <= 0) this.gameOver('timeout');
    }, 50);
  },

  onCharTap(e) {
    const { index } = e.currentTarget.dataset;
    const cell = this.data.grid[index];

    if (cell.isDiff) {
      clearInterval(this.timer);
      this.showCorrectAnimation(index);
    } else {
      this.gameOver('wrong');
    }
  },

  showCorrectAnimation(index) {
    // 展示答案对比
    this.setData({ showHint: true });
    tt.vibrateShort({ type: 'medium' });

    setTimeout(() => {
      this.loadLevel(this.data.level + 1);
    }, 1500);
  },

  gameOver(reason) {
    clearInterval(this.timer);
    const level = this.data.level;
    // 保存最高纪录
    const best = tt.getStorageSync('bestLevel') || 0;
    if (level > best) tt.setStorageSync('bestLevel', level);

    tt.navigateTo({
      url: `/pages/result/result?level=${level}&reason=${reason}`
    });
  }
});
```

## 四、UI实现

### 4.1 文字网格样式

```css
.char-grid {
  display: grid;
  gap: 8rpx;
  padding: 32rpx;
  background: #1a1a2e;
  border-radius: 24rpx;
}

.char-cell {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #16213e;
  border-radius: 12rpx;
  color: #eee;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  transition: all 0.2s;
}

.char-cell:active {
  transform: scale(0.9);
  background: #0f3460;
}

.char-cell.correct {
  background: #27ae60;
  animation: bounceIn 0.5s;
}

.char-cell.wrong {
  animation: shake 0.3s;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-8rpx); }
  75% { transform: translateX(8rpx); }
}

@keyframes bounceIn {
  0% { transform: scale(0.5); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}
```

### 4.2 答案对比弹窗

```html
<view class="hint-overlay" tt:if="{{showHint}}">
  <view class="hint-card">
    <view class="compare-row">
      <view class="compare-item">
        <text class="compare-char">{{currentPair.base}}</text>
        <text class="compare-label">基础字</text>
      </view>
      <text class="vs-text">VS</text>
      <view class="compare-item">
        <text class="compare-char highlight">{{currentPair.diff}}</text>
        <text class="compare-label">不同字</text>
      </view>
    </view>
    <text class="hint-text">{{hintText}}</text>
  </view>
</view>
```

## 五、字体适配

```javascript
// 确保所有形近字对在目标字体下确实看起来相似
// 推荐字体优先级：
// iOS: PingFang SC
// Android: Noto Sans CJK / Microsoft YaHei

// 字体设置
.char-cell {
  font-family: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
  -webkit-font-smoothing: antialiased;
}

// 注意：某些形近字在不同字体下差异可能不同
// 需要在真机上逐一验证每对形近字的视觉相似度
```

## 六、性能与体验

| 项目 | 方案 |
|------|------|
| 文字渲染 | 系统字体，无需加载字体文件 |
| 网格动画 | CSS transition，GPU加速 |
| 关卡切换 | 原地更新数据，不重新创建DOM |
| 触摸精度 | 每个格子最小44×44px触摸区域 |
| 答案展示 | 1.5秒展示后自动下一关 |
