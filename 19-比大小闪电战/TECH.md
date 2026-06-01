# 比大小闪电战 - 技术文档

## 一、目录结构

```
19-比大小闪电战/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── question-engine.js  # 多模式出题引擎
│   ├── visual-tricks.js    # 视觉干扰系统
│   ├── difficulty.js       # 难度曲线
│   └── share.js
└── components/
    ├── comparison-view/    # 左右对比组件
    └── countdown-bar/      # 倒计时条组件
```

## 二、核心模块

### 2.1 出题引擎 (utils/question-engine.js)

```javascript
const MODES = {
  NUMBER: 'number',           // 数字比大小
  DOTS: 'dots',               // 点数比多少
  EXPRESSION: 'expression',   // 算式比大小
  FRACTION: 'fraction',       // 分数比大小
  NEGATIVE: 'negative',       // 含负数
  CHINESE: 'chinese',         // 汉字数字
};

class QuestionEngine {
  generate(round) {
    const mode = this.getModeForRound(round);
    let question;

    switch (mode) {
      case MODES.NUMBER:
        question = this.genNumber(round);
        break;
      case MODES.DOTS:
        question = this.genDots(round);
        break;
      case MODES.EXPRESSION:
        question = this.genExpression(round);
        break;
      case MODES.FRACTION:
        question = this.genFraction(round);
        break;
      case MODES.NEGATIVE:
        question = this.genNegative(round);
        break;
      case MODES.CHINESE:
        question = this.genChinese(round);
        break;
    }

    question.mode = mode;
    question.timeLimit = this.getTimeLimit(round);
    return question;
  }

  getModeForRound(round) {
    if (round <= 5) return MODES.NUMBER;
    if (round <= 10) return this.randomChoice([MODES.NUMBER, MODES.DOTS]);
    if (round <= 15) return this.randomChoice([MODES.NUMBER, MODES.DOTS, MODES.EXPRESSION]);
    if (round <= 20) return this.randomChoice([MODES.EXPRESSION, MODES.FRACTION, MODES.CHINESE]);
    return this.randomChoice(Object.values(MODES));
  }

  getTimeLimit(round) {
    // 3000ms起步，每轮-100ms，最低800ms
    return Math.max(800, 3000 - round * 100);
  }

  genNumber(round) {
    const range = 10 + round * 5;
    const a = this.randInt(1, range);
    // 差值随关卡递减（更难分辨）
    const diff = Math.max(1, Math.floor(20 / (round + 1)));
    const b = a + this.randInt(1, diff) * (Math.random() > 0.5 ? 1 : -1);
    const bClamped = Math.max(1, b);

    return {
      left: { value: a, display: a.toString() },
      right: { value: bClamped, display: bClamped.toString() },
      answer: a > bClamped ? 'left' : 'right'
    };
  }

  genDots(round) {
    const base = this.randInt(3, 9);
    const diff = Math.max(1, 4 - Math.floor(round / 5));
    const other = base + diff * (Math.random() > 0.5 ? 1 : -1);
    const otherClamped = Math.max(1, Math.min(15, other));

    return {
      left: { value: base, display: this.generateDotsLayout(base) },
      right: { value: otherClamped, display: this.generateDotsLayout(otherClamped) },
      answer: base > otherClamped ? 'left' : 'right',
      displayType: 'dots'
    };
  }

  genExpression(round) {
    const makeExpr = () => {
      const a = this.randInt(2, 12);
      const b = this.randInt(2, 12);
      const ops = ['+', '-', '×'];
      const op = this.randomChoice(ops);
      let value;
      switch (op) {
        case '+': value = a + b; break;
        case '-': value = Math.abs(a - b); break;
        case '×': value = a * b; break;
      }
      return { display: `${a}${op}${b}`, value };
    };

    const left = makeExpr();
    let right;
    do { right = makeExpr(); } while (right.value === left.value);

    return {
      left,
      right,
      answer: left.value > right.value ? 'left' : 'right'
    };
  }

  genFraction(round) {
    const makeFrac = () => {
      const num = this.randInt(1, 9);
      const den = this.randInt(num + 1, 12);
      return { display: `${num}/${den}`, value: num / den };
    };

    const left = makeFrac();
    let right;
    do { right = makeFrac(); } while (Math.abs(right.value - left.value) < 0.01);

    return {
      left,
      right,
      answer: left.value > right.value ? 'left' : 'right'
    };
  }

  genNegative(round) {
    const a = -this.randInt(1, 20);
    const b = -this.randInt(1, 20);
    if (a === b) return this.genNegative(round);

    return {
      left: { value: a, display: a.toString() },
      right: { value: b, display: b.toString() },
      answer: a > b ? 'left' : 'right'
    };
  }

  genChinese(round) {
    const numToChinese = { 1:'一',2:'二',3:'三',4:'四',5:'五',6:'六',7:'七',8:'八',9:'九',10:'十' };
    const a = this.randInt(1, 10);
    let b;
    do { b = this.randInt(1, 10); } while (b === a);

    // 陷阱：一个用汉字一个用数字
    const leftIsChinese = Math.random() > 0.5;

    return {
      left: { value: a, display: leftIsChinese ? numToChinese[a] : a.toString() },
      right: { value: b, display: leftIsChinese ? b.toString() : numToChinese[b] },
      answer: a > b ? 'left' : 'right'
    };
  }

  generateDotsLayout(count) {
    // 生成随机分布的点坐标
    const dots = [];
    for (let i = 0; i < count; i++) {
      dots.push({
        x: 10 + Math.random() * 80, // 百分比坐标
        y: 10 + Math.random() * 80
      });
    }
    return dots;
  }

  randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  randomChoice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
}

module.exports = QuestionEngine;
```

### 2.2 视觉干扰系统 (utils/visual-tricks.js)

```javascript
function applyVisualTricks(question, round) {
  if (round < 5) return question; // 前5关无干扰

  const tricks = [];

  // 字体大小干扰（小值用大字）
  if (round >= 5 && Math.random() > 0.5) {
    const smaller = question.left.value < question.right.value ? 'left' : 'right';
    const bigger = smaller === 'left' ? 'right' : 'left';
    question[smaller].fontSize = 'large';  // 小值大字
    question[bigger].fontSize = 'small';   // 大值小字
    tricks.push('fontSize');
  }

  // 颜色干扰（大值颜色淡）
  if (round >= 8 && Math.random() > 0.6) {
    const bigger = question.left.value > question.right.value ? 'left' : 'right';
    question[bigger].color = '#999';
    tricks.push('color');
  }

  // 动画干扰（小值在闪烁吸引注意）
  if (round >= 12 && Math.random() > 0.7) {
    const smaller = question.left.value < question.right.value ? 'left' : 'right';
    question[smaller].animation = 'blink';
    tricks.push('animation');
  }

  question.tricks = tricks;
  return question;
}

module.exports = { applyVisualTricks };
```

### 2.3 游戏页

```javascript
const QuestionEngine = require('../../utils/question-engine');
const { applyVisualTricks } = require('../../utils/visual-tricks');

Page({
  data: {
    round: 0,
    question: null,
    timePercent: 100,
    streak: 0,
    feedback: '',
    avgReactionTime: 0
  },

  onLoad() {
    this.engine = new QuestionEngine();
    this.reactionTimes = [];
    this.nextQuestion();
  },

  nextQuestion() {
    const round = this.data.round + 1;
    let question = this.engine.generate(round);
    question = applyVisualTricks(question, round);

    this.setData({ round, question, timePercent: 100, feedback: '' });
    this.questionStartTime = Date.now();
    this.startCountdown(question.timeLimit);
  },

  startCountdown(duration) {
    clearInterval(this.timer);
    const start = Date.now();
    this.timer = setInterval(() => {
      const percent = Math.max(0, (1 - (Date.now() - start) / duration) * 100);
      this.setData({ timePercent: percent });
      if (percent <= 0) this.onTimeout();
    }, 30);
  },

  onSideTap(e) {
    const { side } = e.currentTarget.dataset; // 'left' | 'right'
    clearInterval(this.timer);

    const reactionTime = Date.now() - this.questionStartTime;
    this.reactionTimes.push(reactionTime);

    if (side === this.data.question.answer) {
      const streak = this.data.streak + 1;
      this.setData({ streak, feedback: 'correct' });
      tt.vibrateShort({ type: 'light' });
      setTimeout(() => this.nextQuestion(), 300);
    } else {
      this.gameOver('wrong');
    }
  },

  onTimeout() {
    this.gameOver('timeout');
  },

  gameOver(reason) {
    clearInterval(this.timer);
    const avgTime = this.reactionTimes.length > 0
      ? Math.round(this.reactionTimes.reduce((a,b) => a+b, 0) / this.reactionTimes.length)
      : 0;

    tt.navigateTo({
      url: `/pages/result/result?streak=${this.data.streak}&avgTime=${avgTime}&reason=${reason}`
    });
  }
});
```

## 三、UI实现

```html
<view class="game-container" style="display:flex;">
  <!-- 左半屏 -->
  <view class="side left {{feedback === 'correct' && question.answer === 'left' ? 'flash-green' : ''}}"
    data-side="left" bindtap="onSideTap">
    <text class="value {{question.left.fontSize || ''}} {{question.left.animation || ''}}"
      style="color: {{question.left.color || '#fff'}}">
      {{question.left.display}}
    </text>
  </view>

  <!-- VS分隔 -->
  <view class="divider">VS</view>

  <!-- 右半屏 -->
  <view class="side right" data-side="right" bindtap="onSideTap">
    <text class="value {{question.right.fontSize || ''}}"
      style="color: {{question.right.color || '#fff'}}">
      {{question.right.display}}
    </text>
  </view>
</view>
```

```css
.side {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.value { font-size: 64rpx; font-weight: bold; }
.value.large { font-size: 96rpx; }
.value.small { font-size: 40rpx; }
.value.blink { animation: blink 0.5s infinite; }

.flash-green { animation: greenFlash 0.3s; }

@keyframes blink { 50% { opacity: 0.3; } }
@keyframes greenFlash { 0%,100% { background: transparent; } 50% { background: rgba(39,174,96,0.3); } }
```

## 四、点数模式渲染

```html
<!-- dots模式：随机分布的圆点 -->
<view class="dots-container" tt:if="{{question.displayType === 'dots'}}">
  <view tt:for="{{question.left.display}}" tt:key="index"
    class="dot"
    style="left:{{item.x}}%; top:{{item.y}}%">
  </view>
</view>
```

## 五、数据存储

```javascript
{
  "bestStreak": 35,
  "avgReactionTime": 680,
  "totalGames": 28,
  "trickedCount": 12  // 被视觉干扰骗到的次数
}
```
