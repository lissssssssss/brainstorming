# 手指舞挑战 - 技术文档

## 一、目录结构

```
11-手指舞挑战/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── note-engine.js      # 音符/指令引擎
│   ├── judge-system.js     # 判定系统
│   ├── sequence-gen.js     # 序列生成
│   ├── renderer.js         # 下落渲染器
│   └── share.js
└── components/
    ├── falling-notes/      # 下落音符组件
    └── judge-line/         # 判定线组件
```

## 二、核心模块

### 2.1 音符引擎 (utils/note-engine.js)

```javascript
const NOTE_TYPES = {
  LEFT: { id: 'left', lane: 0, icon: '←' },
  RIGHT: { id: 'right', lane: 1, icon: '→' },
  UP: { id: 'up', lane: 2, icon: '↑' },
  DOWN: { id: 'down', lane: 3, icon: '↓' }
};

class NoteEngine {
  constructor(options) {
    this.bpm = options.bpm || 120;
    this.interval = 60000 / this.bpm;       // 音符间隔ms
    this.scrollSpeed = options.scrollSpeed || 400; // px/s
    this.judgeLineY = options.judgeLineY || 0;   // 判定线Y坐标
    this.notes = [];
    this.nextId = 0;
    this.startTime = 0;
    this.isRunning = false;
  }

  start() {
    this.startTime = Date.now();
    this.isRunning = true;
  }

  generateSequence(duration) {
    const sequence = [];
    const types = Object.values(NOTE_TYPES);
    let time = 1000; // 第一个音符1秒后出现

    while (time < duration) {
      const type = types[Math.floor(Math.random() * types.length)];
      sequence.push({
        id: this.nextId++,
        type: type.id,
        lane: type.lane,
        targetTime: time, // 应该到达判定线的时间
        hit: false,
        judged: false
      });
      time += this.interval;
    }

    this.notes = sequence;
    return sequence;
  }

  update() {
    if (!this.isRunning) return [];

    const now = Date.now() - this.startTime;

    // 计算每个音符当前Y位置
    return this.notes
      .filter(n => !n.judged)
      .map(n => {
        const timeUntilJudge = n.targetTime - now;
        const pixelsAboveJudge = (timeUntilJudge / 1000) * this.scrollSpeed;
        return {
          ...n,
          y: this.judgeLineY - pixelsAboveJudge
        };
      })
      .filter(n => n.y > -100 && n.y < this.judgeLineY + 200);
  }

  getNoteAtTime(lane, currentTime) {
    // 找到指定lane中距离判定线最近的未判定音符
    return this.notes.find(n =>
      n.lane === lane &&
      !n.judged &&
      Math.abs(n.targetTime - currentTime) < 300 // 300ms判定窗口
    );
  }
}

module.exports = NoteEngine;
```

### 2.2 判定系统 (utils/judge-system.js)

```javascript
const JUDGE_WINDOWS = {
  PERFECT: 50,    // ±50ms
  GREAT: 100,     // ±100ms
  GOOD: 200,      // ±200ms
  MISS: 300       // >200ms
};

const JUDGE_SCORES = {
  PERFECT: 100,
  GREAT: 80,
  GOOD: 50,
  MISS: 0
};

class JudgeSystem {
  constructor() {
    this.results = { PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0 };
    this.combo = 0;
    this.maxCombo = 0;
    this.score = 0;
  }

  judge(note, inputTime) {
    if (!note || note.judged) return null;

    const diff = Math.abs(inputTime - note.targetTime);
    let result;

    if (diff <= JUDGE_WINDOWS.PERFECT) {
      result = 'PERFECT';
    } else if (diff <= JUDGE_WINDOWS.GREAT) {
      result = 'GREAT';
    } else if (diff <= JUDGE_WINDOWS.GOOD) {
      result = 'GOOD';
    } else {
      result = 'MISS';
    }

    note.judged = true;
    note.hit = result !== 'MISS';
    this.results[result]++;

    if (result === 'MISS') {
      this.combo = 0;
    } else {
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.score += JUDGE_SCORES[result] * this.getComboMultiplier();
    }

    return {
      result,
      combo: this.combo,
      score: this.score,
      diff
    };
  }

  getComboMultiplier() {
    if (this.combo >= 50) return 4;
    if (this.combo >= 30) return 3;
    if (this.combo >= 10) return 2;
    return 1;
  }

  // 检测漏掉的音符（超出判定窗口未击中）
  checkMissed(notes, currentTime) {
    const missed = notes.filter(n =>
      !n.judged && (currentTime - n.targetTime) > JUDGE_WINDOWS.GOOD
    );
    missed.forEach(n => {
      n.judged = true;
      this.results.MISS++;
      this.combo = 0;
    });
    return missed;
  }

  getGrade() {
    const total = Object.values(this.results).reduce((a, b) => a + b, 0);
    const accuracy = (this.results.PERFECT + this.results.GREAT * 0.8 + this.results.GOOD * 0.5) / total;

    if (accuracy >= 0.95) return 'S';
    if (accuracy >= 0.85) return 'A';
    if (accuracy >= 0.70) return 'B';
    if (accuracy >= 0.50) return 'C';
    return 'D';
  }
}

module.exports = { JudgeSystem, JUDGE_WINDOWS };
```

### 2.3 游戏渲染循环 (pages/game/game.js)

```javascript
const NoteEngine = require('../../utils/note-engine');
const { JudgeSystem } = require('../../utils/judge-system');
const GestureRecognizer = require('../../utils/gesture');

Page({
  data: {
    visibleNotes: [],
    combo: 0,
    score: 0,
    lastJudge: '',      // PERFECT/GREAT/GOOD/MISS
    judgeLineY: 0,
    lanes: 4,
    isPlaying: false
  },

  onLoad(query) {
    const bpm = parseInt(query.bpm) || 120;
    const duration = 60000; // 60秒

    const sysInfo = tt.getSystemInfoSync();
    const judgeLineY = sysInfo.windowHeight * 0.75;

    this.noteEngine = new NoteEngine({
      bpm,
      scrollSpeed: 400,
      judgeLineY
    });
    this.judgeSystem = new JudgeSystem();
    this.gesture = new GestureRecognizer(20);

    this.setData({ judgeLineY });
    this.noteEngine.generateSequence(duration);
  },

  startGame() {
    this.noteEngine.start();
    this.setData({ isPlaying: true });
    this.gameStartTime = Date.now();
    this.renderLoop();
  },

  renderLoop() {
    if (!this.data.isPlaying) return;

    const currentTime = Date.now() - this.gameStartTime;
    const visibleNotes = this.noteEngine.update();

    // 检测漏掉的音符
    this.judgeSystem.checkMissed(this.noteEngine.notes, currentTime);

    this.setData({ visibleNotes });

    // 60秒结束
    if (currentTime >= 60000) {
      this.endGame();
      return;
    }

    // requestAnimationFrame循环
    this.rafId = requestAnimationFrame(() => this.renderLoop());
  },

  // 输入处理
  onTouchStart(e) {
    const touch = e.touches[0];
    this.gesture.onTouchStart(touch.clientX, touch.clientY);
  },

  onTouchEnd(e) {
    const touch = e.changedTouches[0];
    const result = this.gesture.onTouchEnd(touch.clientX, touch.clientY);

    const currentTime = Date.now() - this.gameStartTime;
    let lane;

    if (result.type === 'tap') {
      // 根据X坐标判断lane
      const sysInfo = tt.getSystemInfoSync();
      lane = touch.clientX < sysInfo.windowWidth / 2 ? 0 : 1;
    } else if (result.type === 'swipe') {
      const dirToLane = { left: 0, right: 1, up: 2, down: 3 };
      lane = dirToLane[result.direction];
    }

    if (lane !== undefined) {
      const note = this.noteEngine.getNoteAtTime(lane, currentTime);
      if (note) {
        const judgeResult = this.judgeSystem.judge(note, currentTime);
        if (judgeResult) {
          this.setData({
            combo: judgeResult.combo,
            score: judgeResult.score,
            lastJudge: judgeResult.result
          });
          this.showJudgeEffect(judgeResult);
        }
      }
    }
  },

  showJudgeEffect(result) {
    // 短暂显示判定结果后清除
    setTimeout(() => this.setData({ lastJudge: '' }), 300);
  },

  endGame() {
    this.setData({ isPlaying: false });
    cancelAnimationFrame(this.rafId);

    const stats = {
      score: this.judgeSystem.score,
      maxCombo: this.judgeSystem.maxCombo,
      results: this.judgeSystem.results,
      grade: this.judgeSystem.getGrade()
    };

    tt.navigateTo({
      url: `/pages/result/result?data=${encodeURIComponent(JSON.stringify(stats))}`
    });
  }
});
```

## 三、渲染方案

```css
/* 下落音符使用transform实现60fps */
.note {
  position: absolute;
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  will-change: transform;
  /* 使用transform而非top，触发GPU加速 */
}

.judge-line {
  position: absolute;
  width: 100%;
  height: 4rpx;
  background: rgba(255,255,255,0.5);
  box-shadow: 0 0 10rpx rgba(255,255,255,0.3);
}

/* 判定效果 */
.judge-effect.PERFECT { color: #FFD700; font-size: 36rpx; }
.judge-effect.GREAT { color: #4FC3F7; font-size: 32rpx; }
.judge-effect.GOOD { color: #fff; font-size: 28rpx; }
.judge-effect.MISS { color: #e74c3c; font-size: 28rpx; }
```

## 四、性能关键点

| 项目 | 方案 |
|------|------|
| 帧率 | requestAnimationFrame 保证60fps |
| DOM节点 | 仅渲染可见音符（屏幕内），离屏即移除 |
| 位移计算 | 纯数学计算，不依赖CSS动画 |
| 输入延迟 | touchstart事件，减少事件传播层级 |
| 内存 | 已判定音符标记后不再参与渲染循环 |
