# 数字心算王 - 技术文档

## 一、技术架构

```
┌──────────────────────────┐
│     视图层 (题目+选项)    │
├──────────────────────────┤
│     出题引擎             │
│  动态难度 + 干扰选项生成  │
├──────────────────────────┤
│     计分系统             │
│  连击/扣时/动态难度调整   │
├──────────────────────────┤
│     倒计时管理器         │
└──────────────────────────┘
```

## 二、目录结构

```
06-数字心算王/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── question-generator.js  # 出题算法
│   ├── option-generator.js    # 干扰选项生成
│   ├── difficulty.js          # 难度控制
│   ├── timer.js               # 计时器
│   └── share.js
└── components/
    ├── question-card/
    └── combo-display/
```

## 三、核心模块

### 3.1 出题引擎 (utils/question-generator.js)

```javascript
const OPS = {
  ADD: '+',
  SUB: '-',
  MUL: '×',
  DIV: '÷'
};

class QuestionGenerator {
  constructor(baseDifficulty = 1) {
    this.baseDifficulty = baseDifficulty;
    this.streak = 0;
  }

  setStreak(streak) {
    this.streak = streak;
  }

  generate() {
    const effectiveDiff = this.baseDifficulty + Math.floor(this.streak / 5);
    const level = Math.min(5, effectiveDiff);

    switch (level) {
      case 1: return this.genAddSub(1, 20);
      case 2: return this.genAddSub(10, 50);
      case 3: return this.genWithMul(2, 12);
      case 4: return this.genWithDiv(2, 12);
      case 5: return this.genTwoStep();
      default: return this.genTwoStep();
    }
  }

  genAddSub(min, max) {
    const a = this.randInt(min, max);
    const b = this.randInt(min, max);
    const op = Math.random() > 0.5 ? OPS.ADD : OPS.SUB;

    if (op === OPS.SUB && b > a) {
      // 确保结果非负
      return { expression: `${b} ${op} ${a}`, answer: b - a };
    }

    const answer = op === OPS.ADD ? a + b : a - b;
    return { expression: `${a} ${op} ${b}`, answer };
  }

  genWithMul(min, max) {
    const a = this.randInt(min, max);
    const b = this.randInt(min, max);
    const ops = [OPS.ADD, OPS.SUB, OPS.MUL];
    const op = ops[Math.floor(Math.random() * ops.length)];

    let answer;
    let expression = `${a} ${op} ${b}`;

    switch (op) {
      case OPS.ADD: answer = a + b; break;
      case OPS.SUB:
        if (b > a) {
          expression = `${b} ${op} ${a}`;
          answer = b - a;
        } else {
          answer = a - b;
        }
        break;
      case OPS.MUL: answer = a * b; break;
    }

    return { expression, answer };
  }

  genWithDiv(min, max) {
    // 先生成答案再反推，确保整除
    const answer = this.randInt(min, max);
    const divisor = this.randInt(2, 9);
    const dividend = answer * divisor;

    if (Math.random() > 0.5) {
      return { expression: `${dividend} ÷ ${divisor}`, answer };
    }

    // 混合其他运算
    return this.genWithMul(min, max);
  }

  genTwoStep() {
    // 两步运算：a ○ b ○ c
    const a = this.randInt(2, 15);
    const b = this.randInt(2, 10);
    const c = this.randInt(1, 10);

    const patterns = [
      () => ({ expression: `${a} × ${b} + ${c}`, answer: a * b + c }),
      () => ({ expression: `${a} × ${b} - ${c}`, answer: a * b - c }),
      () => ({ expression: `${a} + ${b} × ${c}`, answer: a + b * c }),
      () => ({ expression: `${a * b} ÷ ${a} + ${c}`, answer: b + c }),
    ];

    return patterns[Math.floor(Math.random() * patterns.length)]();
  }

  randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}

module.exports = QuestionGenerator;
```

### 3.2 干扰选项生成 (utils/option-generator.js)

```javascript
function generateOptions(correctAnswer, count = 4) {
  const options = new Set([correctAnswer]);

  // 策略1：接近正确答案的数（最具迷惑性）
  const nearOffsets = [-3, -2, -1, 1, 2, 3, 5, -5, 10, -10];

  // 策略2：常见计算错误（如进位错误）
  const commonMistakes = [
    correctAnswer + 10,   // 进位错误
    correctAnswer - 10,   // 借位错误
    correctAnswer * 2,    // 运算符搞混
    Math.abs(correctAnswer - 1), // 差一
  ].filter(v => v >= 0 && v !== correctAnswer);

  // 混合策略生成
  const candidates = [
    ...commonMistakes,
    ...nearOffsets.map(o => correctAnswer + o).filter(v => v >= 0)
  ].filter(v => v !== correctAnswer);

  // 随机选取
  const shuffled = shuffle(candidates);
  for (const val of shuffled) {
    if (options.size >= count) break;
    options.add(val);
  }

  // 兜底：如果还不够，生成随机数
  while (options.size < count) {
    const random = correctAnswer + Math.floor(Math.random() * 20) - 10;
    if (random >= 0 && random !== correctAnswer) {
      options.add(random);
    }
  }

  return shuffle([...options]);
}

function shuffle(arr) {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

module.exports = { generateOptions };
```

### 3.3 游戏控制器 (pages/game/game.js)

```javascript
const QuestionGenerator = require('../../utils/question-generator');
const { generateOptions } = require('../../utils/option-generator');

Page({
  data: {
    expression: '',
    options: [],
    score: 0,
    combo: 0,
    maxCombo: 0,
    timeLeft: 60,
    timePercent: 100,
    totalCorrect: 0,
    totalAnswered: 0,
    comboEffect: '',  // '' | 'fire' | 'explosion'
    feedback: ''       // '' | 'correct' | 'wrong'
  },

  onLoad(query) {
    const difficulty = parseInt(query.difficulty) || 1;
    this.generator = new QuestionGenerator(difficulty);
    this.totalTime = 60000;
    this.startGame();
  },

  startGame() {
    this.startTime = Date.now();
    this.timer = setInterval(() => this.updateTimer(), 100);
    this.nextQuestion();
  },

  updateTimer() {
    const elapsed = Date.now() - this.startTime;
    const remaining = Math.max(0, this.totalTime - elapsed);
    this.setData({
      timeLeft: Math.ceil(remaining / 1000),
      timePercent: (remaining / this.totalTime) * 100
    });

    if (remaining <= 0) this.endGame();
  },

  nextQuestion() {
    this.generator.setStreak(this.data.combo);
    const question = this.generator.generate();
    const options = generateOptions(question.answer);

    this.currentAnswer = question.answer;
    this.setData({
      expression: question.expression,
      options: options.map(v => ({ value: v, label: v.toString() })),
      feedback: ''
    });
  },

  onOptionTap(e) {
    if (this.data.feedback) return; // 防重复点击

    const { value } = e.currentTarget.dataset;
    const isCorrect = value === this.currentAnswer;

    if (isCorrect) {
      const newCombo = this.data.combo + 1;
      this.setData({
        score: this.data.score + this.calculateScore(newCombo),
        combo: newCombo,
        maxCombo: Math.max(this.data.maxCombo, newCombo),
        totalCorrect: this.data.totalCorrect + 1,
        totalAnswered: this.data.totalAnswered + 1,
        feedback: 'correct',
        comboEffect: this.getComboEffect(newCombo)
      });
      tt.vibrateShort({ type: 'light' });
    } else {
      // 答错扣3秒
      this.totalTime -= 3000;
      this.setData({
        combo: 0,
        totalAnswered: this.data.totalAnswered + 1,
        feedback: 'wrong',
        comboEffect: ''
      });
      tt.vibrateShort({ type: 'heavy' });
    }

    setTimeout(() => this.nextQuestion(), isCorrect ? 300 : 800);
  },

  calculateScore(combo) {
    // 基础10分，combo倍率
    const multiplier = combo >= 20 ? 5 : combo >= 10 ? 3 : combo >= 5 ? 2 : 1;
    return 10 * multiplier;
  },

  getComboEffect(combo) {
    if (combo >= 15) return 'explosion';
    if (combo >= 5) return 'fire';
    return '';
  },

  endGame() {
    clearInterval(this.timer);
    const { score, totalCorrect, totalAnswered, maxCombo } = this.data;
    tt.navigateTo({
      url: `/pages/result/result?score=${score}&correct=${totalCorrect}&total=${totalAnswered}&combo=${maxCombo}`
    });
  }
});
```

## 四、UI实现要点

```css
/* 选项按钮布局 - 2×2网格 */
.options-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
  padding: 0 32rpx;
}

.option-btn {
  height: 120rpx;
  border-radius: 16rpx;
  background: #2c3e50;
  color: #fff;
  font-size: 40rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.option-btn:active { transform: scale(0.95); }
.option-btn.correct { background: #27ae60; }
.option-btn.wrong { background: #e74c3c; animation: shake 0.3s; }

/* Combo火焰效果 */
.combo-display.fire { color: #e67e22; animation: pulse 0.3s; }
.combo-display.explosion { color: #e74c3c; animation: explode 0.5s; }
```

## 五、动态难度算法

```
难度级别
5 |                        ●●●●●
  |                  ●●●●●
4 |            ●●●●●
  |      ●●●●●
3 |●●●●●
  |
  └──────────────────────────── combo
  0    5    10    15    20    25

基础难度 + floor(combo / 5) = 有效难度
有效难度上限为5
```

## 六、数据存储

```javascript
{
  "bestScore": 520,
  "bestCombo": 23,
  "totalGames": 15,
  "accuracy": 0.87,   // 历史平均正确率
  "difficulty": 2      // 上次选择的难度
}
```
