# 记忆序列大师 - 技术文档

## 一、技术架构

```
┌──────────────────────────┐
│    视图层 (4色块布局)     │
├──────────────────────────┤
│    序列管理器            │
│    生成/播放/验证        │
├──────────────────────────┤
│    音频引擎（可选）      │
│    Web Audio API         │
├──────────────────────────┤
│    动画控制器            │
│    色块闪烁序列播放      │
└──────────────────────────┘
```

## 二、目录结构

```
05-记忆序列大师/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── sequence-manager.js  # 序列生成与管理
│   ├── audio-engine.js      # 音效引擎
│   ├── animation.js         # 动画控制
│   └── share.js
└── assets/
    └── sounds/              # 四个音高的音效文件
        ├── tone-red.mp3
        ├── tone-green.mp3
        ├── tone-blue.mp3
        └── tone-yellow.mp3
```

## 三、核心模块

### 3.1 序列管理器 (utils/sequence-manager.js)

```javascript
const COLORS = ['red', 'green', 'blue', 'yellow'];

class SequenceManager {
  constructor() {
    this.sequence = [];
    this.playerIndex = 0;
    this.isPlaying = false;    // 系统正在播放序列
    this.isInputting = false;  // 玩家正在输入
  }

  addStep() {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.sequence.push(color);
    return color;
  }

  reset() {
    this.sequence = [];
    this.playerIndex = 0;
    this.isPlaying = false;
    this.isInputting = false;
  }

  startPlayerInput() {
    this.playerIndex = 0;
    this.isPlaying = false;
    this.isInputting = true;
  }

  checkInput(color) {
    if (!this.isInputting) return null;

    if (color === this.sequence[this.playerIndex]) {
      this.playerIndex++;
      if (this.playerIndex >= this.sequence.length) {
        // 本轮全部正确
        this.isInputting = false;
        return 'round_complete';
      }
      return 'correct';
    } else {
      this.isInputting = false;
      return 'wrong';
    }
  }

  getCurrentLength() {
    return this.sequence.length;
  }

  getSequence() {
    return [...this.sequence];
  }

  // 获取播放速度（随难度递增）
  getPlaySpeed() {
    const length = this.sequence.length;
    // 基础600ms，每增加一步减少20ms，最低250ms
    return Math.max(250, 600 - (length - 1) * 20);
  }

  getGapDuration() {
    // 色块间间隔
    return Math.max(100, 200 - this.sequence.length * 5);
  }
}

module.exports = SequenceManager;
```

### 3.2 动画控制器 (utils/animation.js)

```javascript
class AnimationController {
  constructor(options) {
    this.onLightUp = options.onLightUp || (() => {});
    this.onLightDown = options.onLightDown || (() => {});
    this.onSequenceComplete = options.onSequenceComplete || (() => {});
    this.isPlaying = false;
    this.cancelFlag = false;
  }

  async playSequence(sequence, speed, gap) {
    this.isPlaying = true;
    this.cancelFlag = false;

    // 开始前短暂停顿
    await this.wait(500);

    for (let i = 0; i < sequence.length; i++) {
      if (this.cancelFlag) break;

      const color = sequence[i];
      this.onLightUp(color, i);
      await this.wait(speed);

      this.onLightDown(color, i);
      await this.wait(gap);
    }

    this.isPlaying = false;
    if (!this.cancelFlag) {
      this.onSequenceComplete();
    }
  }

  cancel() {
    this.cancelFlag = true;
  }

  wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // 玩家点击时的短闪烁
  async flashColor(color, duration = 200) {
    this.onLightUp(color, -1);
    await this.wait(duration);
    this.onLightDown(color, -1);
  }
}

module.exports = AnimationController;
```

### 3.3 游戏页逻辑 (pages/game/game.js)

```javascript
const SequenceManager = require('../../utils/sequence-manager');
const AnimationController = require('../../utils/animation');

Page({
  data: {
    phase: 'watch',  // watch | input | success | fail
    activeColor: '', // 当前点亮的颜色
    steps: 0,
    playerProgress: 0,  // 玩家当前轮已输入的步数
    statusText: '观察序列...',
    colors: [
      { id: 'red', bg: '#e74c3c', activeBg: '#ff6b6b' },
      { id: 'green', bg: '#27ae60', activeBg: '#6bff6b' },
      { id: 'blue', bg: '#2980b9', activeBg: '#6bb5ff' },
      { id: 'yellow', bg: '#f1c40f', activeBg: '#fff06b' }
    ]
  },

  onLoad() {
    this.seqManager = new SequenceManager();
    this.animator = new AnimationController({
      onLightUp: (color) => this.setData({ activeColor: color }),
      onLightDown: () => this.setData({ activeColor: '' }),
      onSequenceComplete: () => this.onPlaybackDone()
    });

    this.startNewGame();
  },

  startNewGame() {
    this.seqManager.reset();
    this.nextRound();
  },

  nextRound() {
    this.seqManager.addStep();
    const steps = this.seqManager.getCurrentLength();

    this.setData({
      phase: 'watch',
      steps,
      playerProgress: 0,
      statusText: '观察序列...'
    });

    // 播放序列
    const speed = this.seqManager.getPlaySpeed();
    const gap = this.seqManager.getGapDuration();
    this.animator.playSequence(this.seqManager.getSequence(), speed, gap);
  },

  onPlaybackDone() {
    this.seqManager.startPlayerInput();
    this.setData({
      phase: 'input',
      statusText: '你的回合，按顺序点击'
    });
  },

  onColorTap(e) {
    if (this.data.phase !== 'input') return;

    const { color } = e.currentTarget.dataset;
    this.animator.flashColor(color, 150);

    const result = this.seqManager.checkInput(color);

    switch (result) {
      case 'correct':
        this.setData({ playerProgress: this.data.playerProgress + 1 });
        break;

      case 'round_complete':
        this.setData({
          phase: 'success',
          statusText: '正确! 下一轮...'
        });
        tt.vibrateShort({ type: 'medium' });
        setTimeout(() => this.nextRound(), 1000);
        break;

      case 'wrong':
        this.gameOver();
        break;
    }
  },

  gameOver() {
    this.setData({ phase: 'fail', statusText: '记错了!' });
    tt.vibrateLong();

    const steps = this.seqManager.getCurrentLength() - 1; // 失败前的最高步数
    const best = tt.getStorageSync('bestSteps') || 0;
    if (steps > best) tt.setStorageSync('bestSteps', steps);

    setTimeout(() => {
      tt.navigateTo({
        url: `/pages/result/result?steps=${steps}`
      });
    }, 1500);
  },

  onUnload() {
    this.animator.cancel();
  }
});
```

## 四、UI实现

### 4.1 四色块布局

```html
<!-- 2×2 大色块布局 -->
<view class="game-board">
  <view
    tt:for="{{colors}}"
    tt:key="id"
    class="color-block {{item.id}} {{activeColor === item.id ? 'active' : ''}}"
    style="background: {{activeColor === item.id ? item.activeBg : item.bg}}"
    data-color="{{item.id}}"
    bindtap="onColorTap"
  ></view>
</view>

<!-- 进度指示 -->
<view class="progress-dots">
  <view
    tt:for="{{steps}}"
    tt:key="*this"
    class="dot {{index < playerProgress ? 'filled' : ''}}"
  ></view>
</view>
```

```css
.game-board {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 16rpx;
  width: 600rpx;
  height: 600rpx;
  margin: 0 auto;
}

.color-block {
  border-radius: 24rpx;
  transition: all 0.1s;
  opacity: 0.7;
}

.color-block.active {
  opacity: 1;
  transform: scale(1.03);
  box-shadow: 0 0 40rpx currentColor;
}

.progress-dots {
  display: flex;
  justify-content: center;
  gap: 12rpx;
  margin-top: 40rpx;
  flex-wrap: wrap;
  max-width: 600rpx;
}

.dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: rgba(255,255,255,0.3);
}

.dot.filled {
  background: #27ae60;
}
```

## 五、音效方案（可选）

```javascript
// 四个色块对应四个不同频率的音调
// C4(262Hz), E4(330Hz), G4(392Hz), C5(523Hz)
// 使用预录制的短音效文件

class AudioEngine {
  constructor() {
    this.audioMap = {
      red: tt.createInnerAudioContext(),
      green: tt.createInnerAudioContext(),
      blue: tt.createInnerAudioContext(),
      yellow: tt.createInnerAudioContext()
    };

    Object.entries(this.audioMap).forEach(([color, audio]) => {
      audio.src = `/assets/sounds/tone-${color}.mp3`;
    });
  }

  play(color) {
    const audio = this.audioMap[color];
    if (audio) {
      audio.stop();
      audio.seek(0);
      audio.play();
    }
  }

  destroy() {
    Object.values(this.audioMap).forEach(a => a.destroy());
  }
}
```

## 六、性能考量

| 项目 | 方案 |
|------|------|
| 动画流畅度 | 色块闪烁用opacity+transform，触发GPU |
| 音频延迟 | 预加载音频文件，play时无需重新请求 |
| 序列播放 | async/await + setTimeout 精确控制时序 |
| 内存 | 固定4个色块节点，无DOM增减 |
| 状态同步 | 播放期间禁用触摸，避免状态混乱 |
