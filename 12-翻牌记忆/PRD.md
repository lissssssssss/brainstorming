# 翻牌记忆 - 产品需求文档

## 一、产品概述

**产品名称：** 翻牌记忆

**一句话描述：** 经典翻牌配对游戏——记住卡牌位置，用最少步数完成所有配对，挑战你的短期记忆极限。

**核心玩法：** N×N卡牌阵列背面朝上，每次翻2张，相同则消除，不同则翻回，用最少步数/时间完成。

## 二、目标用户

- 全年龄段（极低门槛）
- 记忆力训练需求者
- 碎片时间消磨

## 三、核心功能

### 3.1 游戏流程

```
首页(选难度) → 开始(短暂展示所有牌) → 翻牌配对 → 全部消除 → 结果(步数+时间+星级)
```

### 3.2 难度设计

| 难度 | 网格 | 配对数 | 预览时间 |
|------|------|--------|----------|
| 简单 | 3×4 | 6对 | 3秒 |
| 普通 | 4×4 | 8对 | 2秒 |
| 困难 | 4×5 | 10对 | 1秒 |
| 地狱 | 5×6 | 15对 | 0秒 |
| 噩梦 | 6×6 | 18对 | 0秒 |

### 3.3 卡牌图案

使用Emoji作为卡牌图案（无需图片资源）：
```javascript
const cardIcons = [
  '🍎', '🍊', '🍋', '🍇', '🍓', '🍑',
  '🌸', '🌺', '🌻', '🌹', '🍀', '🌙',
  '⭐', '🔥', '💎', '🎵', '🎮', '🏆'
];
```

### 3.4 评分系统

| 指标 | 三星标准 | 二星 | 一星 |
|------|----------|------|------|
| 步数 | ≤配对数×2 | ≤配对数×3 | 完成即可 |
| 时间 | ≤30秒 | ≤60秒 | 不限 |

### 3.5 裂变设计

- **步数PK：** "我只用XX步就配对完成，你需要几步？"
- **时间挑战：** "XX秒通关，谁能更快？"
- **连续配对：** "我连续配对了X次没错，记忆力超强"
- **每日排行：** 每天一套固定牌局，朋友圈比步数

## 四、技术方案

### 4.1 核心逻辑

```javascript
class MemoryGame {
  constructor(rows, cols) {
    this.cards = this.generateCards(rows, cols);
    this.flipped = [];
    this.matched = [];
    this.steps = 0;
  }
  
  generateCards(rows, cols) {
    const pairCount = (rows * cols) / 2;
    const icons = shuffle(cardIcons).slice(0, pairCount);
    const cards = [...icons, ...icons]; // 每个图标两张
    return shuffle(cards);
  }
  
  flipCard(index) {
    if (this.flipped.length === 2) return;
    if (this.matched.includes(index)) return;
    
    this.flipped.push(index);
    
    if (this.flipped.length === 2) {
      this.steps++;
      const [a, b] = this.flipped;
      
      if (this.cards[a] === this.cards[b]) {
        this.matched.push(a, b);
        this.flipped = [];
        if (this.matched.length === this.cards.length) {
          this.gameOver();
        }
      } else {
        setTimeout(() => {
          this.flipped = [];
          this.render(); // 翻回
        }, 800);
      }
    }
  }
}
```

### 4.2 动画效果

- 翻牌：CSS 3D transform rotateY
- 配对成功：两张牌缩小 + 飞入得分区
- 配对失败：抖动 + 翻回
- 全部完成：烟花/撒花特效

### 4.3 预览机制

- 开始时所有牌短暂正面展示
- 倒计时结束后翻回
- 预览时间随难度递减

## 五、页面设计

### 5.1 游戏页

- 顶部：步数 + 计时器 + 配对进度
- 中间：卡牌网格（圆角卡片，有阴影）
- 卡牌背面：统一花纹图案
- 卡牌正面：大号emoji

### 5.2 翻牌动画

- 3D翻转效果（绕Y轴180度）
- 翻转时有轻微弹性
- 正面展示时有微微缩放

### 5.3 结果页

- 大字步数 + 大字时间
- 星级评价（1-3星）
- "记忆效率"百分比
- 再来一次 / 下一难度 / 分享

## 六、上瘾机制分析

| 机制 | 说明 |
|------|------|
| 完美主义 | 想用更少步数通关 |
| 运气成分 | 有时候"蒙对"的惊喜 |
| 短期记忆训练 | "对大脑有好处"的正当理由 |
| 星级收集 | 所有难度三星的目标 |
| 秒开即玩 | 无需理解规则就能上手 |

## 七、开发周期

预计 1-2 天完成开发 + 测试
