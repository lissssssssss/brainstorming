# Emoji猜成语 - 技术文档

## 一、目录结构

```
08-Emoji猜成语/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── quiz-bank.js       # 题库数据
│   ├── quiz-manager.js    # 出题管理（去重、难度）
│   ├── hint-system.js     # 提示系统
│   └── share.js
└── data/
    └── questions.json     # 题库JSON（可分包加载）
```

## 二、核心模块

### 2.1 题库结构 (utils/quiz-bank.js)

```javascript
const QUIZ_BANK = [
  {
    id: 1,
    emoji: '🐔✈️🐕🦘',
    answer: '鸡飞狗跳',
    options: ['鸡飞狗跳', '鸡犬升天', '狗急跳墙', '鸡毛蒜皮'],
    difficulty: 1,
    category: '动物',
    explanation: '鸡在飞，狗在跳，形容混乱慌张的场面'
  },
  {
    id: 2,
    emoji: '9️⃣🐂1️⃣🦰',
    answer: '九牛一毛',
    options: ['九牛一毛', '牛头马面', '汗牛充栋', '初生牛犊'],
    difficulty: 1,
    category: '数字',
    explanation: '九头牛身上的一根毛，比喻极小的数量'
  },
  {
    id: 3,
    emoji: '🐴👀🌸',
    answer: '走马观花',
    options: ['走马观花', '雾里看花', '花前月下', '马到成功'],
    difficulty: 2,
    category: '动物',
    explanation: '骑着马看花，比喻粗略地观察事物'
  },
  {
    id: 4,
    emoji: '🦊🐅💪',
    answer: '狐假虎威',
    options: ['狐假虎威', '虎头蛇尾', '如虎添翼', '狐朋狗友'],
    difficulty: 2,
    category: '动物',
    explanation: '狐狸借老虎的威风，比喻借别人的势力欺压人'
  },
  {
    id: 5,
    emoji: '👋🐑🔒🐄',
    answer: '亡羊补牢',
    options: ['亡羊补牢', '顺手牵羊', '羊入虎口', '替罪羊'],
    difficulty: 2,
    category: '动物',
    explanation: '丢了羊才修补羊圈，比喻出了问题后及时补救'
  },
  // ... 100+ 题目
];

// 按难度分组
function getQuestionsByDifficulty(level) {
  return QUIZ_BANK.filter(q => q.difficulty === level);
}

// 获取随机题目（排除已答过的）
function getRandomQuestion(answeredIds = [], preferDifficulty = null) {
  let pool = QUIZ_BANK.filter(q => !answeredIds.includes(q.id));
  if (preferDifficulty) {
    const preferred = pool.filter(q => q.difficulty === preferDifficulty);
    if (preferred.length > 0) pool = preferred;
  }
  return pool[Math.floor(Math.random() * pool.length)] || null;
}

module.exports = { QUIZ_BANK, getQuestionsByDifficulty, getRandomQuestion };
```

### 2.2 出题管理 (utils/quiz-manager.js)

```javascript
const { getRandomQuestion } = require('./quiz-bank');

class QuizManager {
  constructor(mode = 'challenge') {
    this.mode = mode;           // challenge | timed | daily
    this.answeredIds = [];
    this.correctCount = 0;
    this.wrongCount = 0;
    this.currentQuestion = null;
    this.hintsRemaining = 3;
  }

  getNext() {
    // 动态难度：连对多了出难题
    const difficulty = this.getDynamicDifficulty();
    const question = getRandomQuestion(this.answeredIds, difficulty);
    if (!question) return null; // 题库用完

    this.currentQuestion = question;
    this.answeredIds.push(question.id);

    // 打乱选项顺序
    const shuffledOptions = this.shuffleArray([...question.options]);

    return {
      ...question,
      options: shuffledOptions
    };
  }

  checkAnswer(selectedOption) {
    if (!this.currentQuestion) return null;

    const isCorrect = selectedOption === this.currentQuestion.answer;
    if (isCorrect) {
      this.correctCount++;
    } else {
      this.wrongCount++;
    }

    return {
      isCorrect,
      correctAnswer: this.currentQuestion.answer,
      explanation: this.currentQuestion.explanation
    };
  }

  useHint(type) {
    if (this.hintsRemaining <= 0) return null;
    this.hintsRemaining--;

    switch (type) {
      case 'eliminate':
        // 去掉一个错误选项
        const wrongOptions = this.currentQuestion.options
          .filter(o => o !== this.currentQuestion.answer);
        return { type: 'eliminate', option: wrongOptions[0] };

      case 'meaning':
        return { type: 'meaning', text: this.currentQuestion.explanation };

      case 'firstChar':
        return { type: 'firstChar', char: this.currentQuestion.answer[0] };

      default:
        return null;
    }
  }

  getDynamicDifficulty() {
    const ratio = this.correctCount / Math.max(1, this.correctCount + this.wrongCount);
    if (ratio > 0.8 && this.correctCount > 5) return 3;
    if (ratio > 0.6) return 2;
    return 1;
  }

  shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  getStats() {
    return {
      total: this.answeredIds.length,
      correct: this.correctCount,
      wrong: this.wrongCount,
      accuracy: this.correctCount / Math.max(1, this.answeredIds.length),
      hintsUsed: 3 - this.hintsRemaining
    };
  }
}

module.exports = QuizManager;
```

### 2.3 每日挑战种子 (pages/game/daily.js)

```javascript
// 每日挑战：所有用户同一天拿到同样的5道题
function getDailyQuestions(date) {
  const dateStr = date.toISOString().split('T')[0]; // "2026-05-29"
  const seed = hashCode(dateStr);
  const rng = seededRandom(seed);

  const pool = [...QUIZ_BANK];
  const daily = [];

  for (let i = 0; i < 5; i++) {
    const index = Math.floor(rng() * pool.length);
    daily.push(pool.splice(index, 1)[0]);
  }

  return daily;
}

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function seededRandom(seed) {
  return function() {
    seed = (seed * 1664525 + 1013904223) & 0xFFFFFFFF;
    return (seed >>> 0) / 0xFFFFFFFF;
  };
}
```

## 三、UI要点

```css
/* Emoji展示区 - 大号居中 */
.emoji-display {
  font-size: 80rpx;
  letter-spacing: 16rpx;
  text-align: center;
  padding: 60rpx 32rpx;
  background: rgba(255,255,255,0.05);
  border-radius: 24rpx;
  min-height: 200rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 选项按钮 */
.option-btn {
  width: 100%;
  padding: 32rpx;
  margin: 16rpx 0;
  background: #2c3e50;
  border-radius: 16rpx;
  font-size: 32rpx;
  color: #fff;
  text-align: center;
}

.option-btn.correct { background: #27ae60; }
.option-btn.wrong { background: #e74c3c; }
.option-btn.eliminated { opacity: 0.3; pointer-events: none; }
```

## 四、题库扩展方案

```javascript
// 题库设计原则：
// 1. Emoji组合必须在所有设备上可见（避免平台差异Emoji）
// 2. 至少有2个Emoji暗示答案，增加趣味性
// 3. 干扰选项必须是同类别的成语（动物类/数字类等）
// 4. 避免多义性（一组Emoji不应该对应多个成语）

// 后续可扩展：
// - 用户自创题目提交（UGC）
// - 按主题分类（动物/数字/自然/人物）
// - 季节/节日特别题库
```

## 五、数据存储

```javascript
{
  "bestScore": 15,          // 闯关模式最高
  "dailyHistory": {         // 每日挑战记录
    "2026-05-29": { correct: 4, total: 5 }
  },
  "answeredIds": [1,2,3,5,8],  // 已答题目（防短期重复）
  "totalCorrect": 48,
  "totalAnswered": 65
}
```
