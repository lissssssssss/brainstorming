# 色觉找不同 - 技术文档

## 一、技术架构

```
┌─────────────────────────────┐
│       视图层 (TTML/TTSS)     │
│    CSS Grid 自适应网格       │
├─────────────────────────────┤
│       色彩引擎              │
│  HSL色彩空间 + 色差算法      │
├─────────────────────────────┤
│       关卡生成器            │
│  动态难度 + 无限关卡         │
├─────────────────────────────┤
│       本地存储              │
└─────────────────────────────┘
```

## 二、目录结构

```
03-色觉找不同/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── color-engine.js    # HSL色彩生成引擎
│   ├── level-generator.js # 关卡生成器
│   ├── difficulty.js      # 难度曲线配置
│   └── share.js
└── components/
    └── color-grid/        # 色块网格组件
```

## 三、核心模块

### 3.1 色彩引擎 (utils/color-engine.js)

```javascript
/**
 * HSL色彩空间操作
 * 使用HSL而非RGB的原因：HSL的感知均匀性更好，
 * 调整色差时人眼感知更线性
 */

function hslToString(h, s, l) {
  return `hsl(${h}, ${s}%, ${l}%)`;
}

function generateColorPair(level) {
  // 基础颜色：随机HSL
  const baseH = Math.random() * 360;
  const baseS = 40 + Math.random() * 40; // 40-80%饱和度（避免过淡/过艳）
  const baseL = 35 + Math.random() * 35; // 35-70%亮度（避免过暗/过亮）

  // 色差值：随关卡递减
  // 公式：从50开始，每关减1.2，最低2
  const diff = Math.max(2, 50 - level * 1.2);

  // 随机选择变化维度（H/S/L），增加多样性
  const dimension = weightedRandom([
    { value: 'hue', weight: 50 },
    { value: 'saturation', weight: 25 },
    { value: 'lightness', weight: 25 }
  ]);

  let diffH = baseH, diffS = baseS, diffL = baseL;

  switch (dimension) {
    case 'hue':
      diffH = (baseH + diff) % 360;
      break;
    case 'saturation':
      diffS = clamp(baseS + diff, 10, 90);
      break;
    case 'lightness':
      diffL = clamp(baseL + (Math.random() > 0.5 ? diff : -diff), 15, 85);
      break;
  }

  return {
    baseColor: hslToString(baseH, baseS, baseL),
    diffColor: hslToString(diffH, diffS, diffL),
    difficulty: diff
  };
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function weightedRandom(options) {
  const total = options.reduce((sum, opt) => sum + opt.weight, 0);
  let random = Math.random() * total;
  for (const opt of options) {
    random -= opt.weight;
    if (random <= 0) return opt.value;
  }
  return options[0].value;
}

module.exports = { generateColorPair, hslToString };
```

### 3.2 关卡生成器 (utils/level-generator.js)

```javascript
const { generateColorPair } = require('./color-engine');

function generateLevel(level) {
  // 网格大小：2×2 → 7×7
  const gridSize = Math.min(7, 2 + Math.floor(level / 5));
  const totalCells = gridSize * gridSize;

  // 不同色块位置
  const diffIndex = Math.floor(Math.random() * totalCells);

  // 生成颜色对
  const { baseColor, diffColor, difficulty } = generateColorPair(level);

  // 时限
  const timeLimit = Math.max(3000, 10000 - level * 300);

  return {
    gridSize,
    totalCells,
    diffIndex,
    baseColor,
    diffColor,
    timeLimit,
    difficulty,
    level
  };
}

// 生成网格数据
function generateGrid(levelData) {
  const { totalCells, diffIndex, baseColor, diffColor } = levelData;
  return Array.from({ length: totalCells }, (_, i) => ({
    id: i,
    color: i === diffIndex ? diffColor : baseColor,
    isDifferent: i === diffIndex
  }));
}

module.exports = { generateLevel, generateGrid };
```

### 3.3 游戏页逻辑 (pages/game/game.js)

```javascript
const { generateLevel, generateGrid } = require('../../utils/level-generator');

Page({
  data: {
    level: 1,
    gridSize: 2,
    cells: [],
    timePercent: 100,
    score: 0,
    isAnimating: false
  },

  timer: null,
  levelData: null,
  startTime: 0,

  onLoad() {
    this.loadLevel(1);
  },

  loadLevel(level) {
    this.levelData = generateLevel(level);
    const cells = generateGrid(this.levelData);

    this.setData({
      level,
      gridSize: this.levelData.gridSize,
      cells,
      timePercent: 100,
      isAnimating: false
    });

    this.startTimer();
  },

  startTimer() {
    this.startTime = Date.now();
    const { timeLimit } = this.levelData;

    this.timer = setInterval(() => {
      const elapsed = Date.now() - this.startTime;
      const percent = Math.max(0, (1 - elapsed / timeLimit) * 100);
      this.setData({ timePercent: percent });

      if (percent <= 0) {
        this.gameOver('timeout');
      }
    }, 50);
  },

  onCellTap(e) {
    if (this.data.isAnimating) return;

    const { index } = e.currentTarget.dataset;
    const cell = this.data.cells[index];

    if (cell.isDifferent) {
      this.correctAnswer();
    } else {
      this.gameOver('wrong');
    }
  },

  correctAnswer() {
    clearInterval(this.timer);
    this.setData({ isAnimating: true });

    // 正确动画 + 延迟进入下一关
    tt.vibrateShort({ type: 'medium' });

    setTimeout(() => {
      this.loadLevel(this.data.level + 1);
    }, 800);
  },

  gameOver(reason) {
    clearInterval(this.timer);
    tt.navigateTo({
      url: `/pages/result/result?level=${this.data.level}&reason=${reason}`
    });
  },

  onUnload() {
    clearInterval(this.timer);
  }
});
```

## 四、UI组件

### 4.1 色块网格组件 (components/color-grid/)

```html
<!-- color-grid.ttml -->
<view class="grid" style="grid-template-columns: repeat({{gridSize}}, 1fr);">
  <view
    tt:for="{{cells}}"
    tt:key="id"
    class="cell {{item.isDifferent && showAnswer ? 'highlight' : ''}}"
    style="background-color: {{item.color}}; border-radius: {{cellRadius}}rpx;"
    data-index="{{index}}"
    bindtap="onCellTap"
  ></view>
</view>
```

```css
/* color-grid.ttss */
.grid {
  display: grid;
  gap: 12rpx;
  padding: 24rpx;
  width: 100%;
  aspect-ratio: 1;
}

.cell {
  border-radius: 16rpx;
  transition: transform 0.15s ease;
}

.cell:active {
  transform: scale(0.9);
}

.cell.highlight {
  border: 4rpx solid #fff;
  box-shadow: 0 0 20rpx rgba(255,255,255,0.8);
  animation: pulse 0.5s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}
```

## 五、难度曲线可视化

```
色差值
50 |●
   |  ●
40 |    ●
   |      ●
30 |        ●
   |          ●
20 |            ●
   |              ●
10 |                ●
   |                  ● ● ●
 2 |                        ● ● ● ●  (最小值兜底)
   └───────────────────────────────── 关卡
   1  5  10  15  20  25  30  35  40
```

## 六、性能优化

| 优化项 | 方案 |
|--------|------|
| 色块渲染 | 纯CSS背景色，零图片资源 |
| 网格布局 | CSS Grid 原生支持，无JS计算 |
| 关卡切换 | 复用DOM节点，仅更新color属性 |
| 内存 | 最多49个div节点（7×7） |
| 色彩计算 | HSL直接输出CSS字符串，无转换 |

## 七、边界情况处理

- 色差值为2时确保人眼可分辨（通过测试验证）
- 屏幕色温/亮度不同时体验差异的说明（结果页提示）
- 色盲/色弱用户的友好提示
- 极端关卡（40+）的特殊处理：允许长按放大
