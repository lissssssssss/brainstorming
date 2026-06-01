# 翻牌记忆 - 技术文档

## 一、目录结构

```
12-翻牌记忆/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── game-logic.js    # 核心配对逻辑
│   ├── card-data.js     # 卡牌图案数据
│   ├── scoring.js       # 评分系统
│   └── share.js
└── components/
    └── flip-card/       # 翻牌动画组件
```

## 二、核心模块

### 2.1 游戏逻辑 (utils/game-logic.js)

```javascript
class MemoryGame {
  constructor(rows, cols) {
    this.rows = rows;
    this.cols = cols;
    this.totalPairs = (rows * cols) / 2;
    this.cards = [];
    this.flipped = [];       // 当前翻开的牌（最多2张）
    this.matched = new Set(); // 已配对的牌索引
    this.steps = 0;
    this.startTime = 0;
    this.isLocked = false;   // 翻牌锁定（等待翻回动画）
  }

  init(icons) {
    // 生成配对卡牌并打乱
    const selectedIcons = icons.slice(0, this.totalPairs);
    const pairs = [...selectedIcons, ...selectedIcons];
    this.cards = this.shuffle(pairs).map((icon, index) => ({
      id: index,
      icon,
      faceUp: false
    }));
    this.startTime = Date.now();
  }

  flip(index) {
    // 不可翻的情况
    if (this.isLocked) return { action: 'locked' };
    if (this.matched.has(index)) return { action: 'already_matched' };
    if (this.flipped.includes(index)) return { action: 'already_flipped' };
    if (this.flipped.length >= 2) return { action: 'wait' };

    this.cards[index].faceUp = true;
    this.flipped.push(index);

    if (this.flipped.length === 2) {
      this.steps++;
      const [a, b] = this.flipped;

      if (this.cards[a].icon === this.cards[b].icon) {
        // 配对成功
        this.matched.add(a);
        this.matched.add(b);
        this.flipped = [];

        const isComplete = this.matched.size === this.cards.length;
        return {
          action: 'match',
          indices: [a, b],
          isComplete,
          time: isComplete ? Date.now() - this.startTime : 0
        };
      } else {
        // 配对失败，延迟翻回
        this.isLocked = true;
        return {
          action: 'mismatch',
          indices: [a, b],
          unlockCallback: () => {
            this.cards[a].faceUp = false;
            this.cards[b].faceUp = false;
            this.flipped = [];
            this.isLocked = false;
          }
        };
      }
    }

    return { action: 'flip', index };
  }

  getState() {
    return {
      cards: this.cards.map((c, i) => ({
        ...c,
        faceUp: c.faceUp || this.matched.has(i)
      })),
      steps: this.steps,
      matched: this.matched.size / 2,
      total: this.totalPairs
    };
  }

  shuffle(arr) {
    const result = [...arr];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
}

module.exports = MemoryGame;
```

### 2.2 卡牌数据 (utils/card-data.js)

```javascript
// 使用Emoji作为卡牌图案，无需加载图片资源
const CARD_ICONS = {
  fruits: ['🍎', '🍊', '🍋', '🍇', '🍓', '🍑', '🍒', '🥝', '🍌'],
  animals: ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🦁', '🐯'],
  nature: ['🌸', '🌺', '🌻', '🌹', '🍀', '🌙', '⭐', '🔥', '💎'],
  food: ['🍕', '🍔', '🍟', '🌮', '🍣', '🍰', '🧁', '🍩', '🍪'],
  sports: ['⚽', '🏀', '🎾', '🏐', '🎱', '🏓', '🥊', '⛷️', '🏊']
};

function getIcons(theme, count) {
  const pool = CARD_ICONS[theme] || CARD_ICONS.fruits;
  return pool.slice(0, count);
}

module.exports = { CARD_ICONS, getIcons };
```

### 2.3 游戏页 (pages/game/game.js)

```javascript
const MemoryGame = require('../../utils/game-logic');
const { getIcons } = require('../../utils/card-data');

Page({
  data: {
    cards: [],
    steps: 0,
    matchedCount: 0,
    totalPairs: 0,
    time: '00:00',
    gridCols: 4,
    previewCountdown: 3,
    phase: 'preview' // preview | playing | complete
  },

  onLoad(query) {
    const rows = parseInt(query.rows) || 4;
    const cols = parseInt(query.cols) || 4;

    this.game = new MemoryGame(rows, cols);
    const icons = getIcons('fruits', (rows * cols) / 2);
    this.game.init(icons);

    this.setData({
      cards: this.game.cards.map(c => ({ ...c, faceUp: true })), // 预览
      gridCols: cols,
      totalPairs: (rows * cols) / 2
    });

    this.startPreview(parseInt(query.previewTime) || 3);
  },

  startPreview(seconds) {
    let countdown = seconds;
    this.setData({ previewCountdown: countdown });

    const timer = setInterval(() => {
      countdown--;
      this.setData({ previewCountdown: countdown });

      if (countdown <= 0) {
        clearInterval(timer);
        // 翻回所有牌
        this.game.cards.forEach(c => c.faceUp = false);
        this.setData({
          cards: this.game.cards,
          phase: 'playing'
        });
        this.startTimer();
      }
    }, 1000);
  },

  startTimer() {
    this.gameTimer = setInterval(() => {
      const elapsed = Date.now() - this.game.startTime;
      const seconds = Math.floor(elapsed / 1000);
      const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
      const ss = String(seconds % 60).padStart(2, '0');
      this.setData({ time: `${mm}:${ss}` });
    }, 1000);
  },

  onCardTap(e) {
    if (this.data.phase !== 'playing') return;

    const { index } = e.currentTarget.dataset;
    const result = this.game.flip(index);

    switch (result.action) {
      case 'flip':
        this.updateCards();
        break;

      case 'match':
        this.updateCards();
        this.setData({
          steps: this.game.steps,
          matchedCount: this.game.matched.size / 2
        });
        tt.vibrateShort({ type: 'medium' });
        if (result.isComplete) this.onComplete(result.time);
        break;

      case 'mismatch':
        this.updateCards();
        this.setData({ steps: this.game.steps });
        setTimeout(() => {
          result.unlockCallback();
          this.updateCards();
        }, 800);
        break;
    }
  },

  updateCards() {
    this.setData({ cards: [...this.game.cards] });
  },

  onComplete(time) {
    clearInterval(this.gameTimer);
    this.setData({ phase: 'complete' });
    setTimeout(() => {
      tt.navigateTo({
        url: `/pages/result/result?steps=${this.game.steps}&time=${time}&pairs=${this.game.totalPairs}`
      });
    }, 1000);
  }
});
```

## 三、翻牌动画组件

```css
/* 3D翻牌效果 */
.card-container {
  perspective: 1000rpx;
}

.card {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  transform-style: preserve-3d;
}

.card.face-up {
  transform: rotateY(180deg);
}

.card-face {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-back {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.card-front {
  transform: rotateY(180deg);
  background: #fff;
  font-size: 56rpx;
}

.card.matched {
  animation: matchPulse 0.5s;
  opacity: 0.6;
}

@keyframes matchPulse {
  50% { transform: rotateY(180deg) scale(1.1); }
}
```

## 四、评分系统

```javascript
function calculateScore(steps, pairs, time) {
  const optimalSteps = pairs; // 最少步数 = 配对数（全记住）
  const stepRatio = optimalSteps / steps;
  const timeBonus = Math.max(0, 1 - time / (pairs * 5000)); // 5秒/对为基准

  const stars = stepRatio >= 0.8 ? 3 : stepRatio >= 0.5 ? 2 : 1;
  return { stars, stepRatio, timeBonus };
}
```

## 五、数据存储

```javascript
{
  "records": {
    "3x4": { bestSteps: 8, bestTime: 15000, stars: 3 },
    "4x4": { bestSteps: 12, bestTime: 28000, stars: 2 },
    "4x5": null, // 未通关
    "5x6": null
  }
}
```
