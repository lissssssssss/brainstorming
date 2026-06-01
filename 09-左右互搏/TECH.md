# 左右互搏 - 技术文档

## 一、目录结构

```
09-左右互搏/
├── pages/
│   ├── index/
│   ├── tutorial/      # 教学关
│   ├── game/
│   └── result/
├── utils/
│   ├── task-generator.js   # 任务生成器
│   ├── stroop-engine.js    # Stroop效应引擎
│   ├── gesture.js          # 手势识别
│   ├── input-handler.js    # 左右分区输入处理
│   └── share.js
└── components/
    ├── split-screen/       # 分屏组件
    └── task-display/       # 任务展示组件
```

## 二、核心模块

### 2.1 任务生成器 (utils/task-generator.js)

```javascript
const TASK_TYPES = {
  COLOR_TAP: 'color_tap',     // 点击指定颜色
  DIRECTION: 'direction',      // 滑动指定方向
  STROOP: 'stroop',           // 文字颜色干扰
  COUNT: 'count',             // 数量判断
  SIZE: 'size'                // 大小判断
};

const COLORS = ['red', 'green', 'blue', 'yellow'];
const DIRECTIONS = ['up', 'down', 'left', 'right'];

class TaskGenerator {
  generate(level) {
    const leftType = this.getTaskType(level, 'left');
    const rightType = this.getTaskType(level, 'right');

    return {
      left: this.createTask(leftType, level),
      right: this.createTask(rightType, level),
      timeLimit: Math.max(2500, 5000 - level * 150)
    };
  }

  getTaskType(level) {
    if (level <= 3) return TASK_TYPES.COLOR_TAP;
    if (level <= 6) return this.randomChoice([TASK_TYPES.COLOR_TAP, TASK_TYPES.DIRECTION]);
    if (level <= 10) return this.randomChoice([TASK_TYPES.COLOR_TAP, TASK_TYPES.DIRECTION, TASK_TYPES.STROOP]);
    return this.randomChoice(Object.values(TASK_TYPES));
  }

  createTask(type, level) {
    switch (type) {
      case TASK_TYPES.COLOR_TAP: return this.colorTapTask();
      case TASK_TYPES.DIRECTION: return this.directionTask();
      case TASK_TYPES.STROOP: return this.stroopTask();
      case TASK_TYPES.COUNT: return this.countTask();
      case TASK_TYPES.SIZE: return this.sizeTask();
    }
  }

  colorTapTask() {
    const targetColor = this.randomChoice(COLORS);
    const options = this.shuffle([...COLORS]).slice(0, 2); // 显示2个颜色按钮
    if (!options.includes(targetColor)) options[0] = targetColor;

    return {
      type: TASK_TYPES.COLOR_TAP,
      instruction: `点${this.colorName(targetColor)}`,
      options: this.shuffle(options),
      answer: targetColor,
      inputType: 'tap'
    };
  }

  directionTask() {
    const dir = this.randomChoice(DIRECTIONS);
    return {
      type: TASK_TYPES.DIRECTION,
      instruction: `向${this.dirName(dir)}滑`,
      answer: dir,
      inputType: 'swipe'
    };
  }

  stroopTask() {
    // Stroop效应：文字颜色与含义不一致
    const textColor = this.randomChoice(COLORS);
    let textMeaning;
    do {
      textMeaning = this.randomChoice(COLORS);
    } while (textMeaning === textColor);

    return {
      type: TASK_TYPES.STROOP,
      instruction: '点字的颜色',
      display: { text: this.colorName(textMeaning), color: textColor },
      answer: textColor,
      inputType: 'tap',
      options: this.shuffle([textColor, textMeaning])
    };
  }

  countTask() {
    const leftCount = Math.floor(Math.random() * 5) + 3;
    const rightCount = leftCount + (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 2) + 1);
    const answer = leftCount > rightCount ? 'more_left' : 'more_right';

    return {
      type: TASK_TYPES.COUNT,
      instruction: '点多的',
      display: { leftDots: leftCount, rightDots: Math.max(1, rightCount) },
      answer,
      inputType: 'tap'
    };
  }

  colorName(color) {
    const map = { red: '红色', green: '绿色', blue: '蓝色', yellow: '黄色' };
    return map[color];
  }

  dirName(dir) {
    const map = { up: '上', down: '下', left: '左', right: '右' };
    return map[dir];
  }

  randomChoice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  shuffle(arr) { /* Fisher-Yates */ return arr.sort(() => Math.random() - 0.5); }
}

module.exports = TaskGenerator;
```

### 2.2 手势识别 (utils/gesture.js)

```javascript
class GestureRecognizer {
  constructor(threshold = 30) {
    this.threshold = threshold;
    this.startX = 0;
    this.startY = 0;
  }

  onTouchStart(x, y) {
    this.startX = x;
    this.startY = y;
  }

  onTouchEnd(x, y) {
    const dx = x - this.startX;
    const dy = y - this.startY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < this.threshold) {
      return { type: 'tap', x, y };
    }

    // 判断主方向
    if (Math.abs(dx) > Math.abs(dy)) {
      return { type: 'swipe', direction: dx > 0 ? 'right' : 'left' };
    } else {
      return { type: 'swipe', direction: dy > 0 ? 'down' : 'up' };
    }
  }
}

module.exports = GestureRecognizer;
```

### 2.3 分区输入处理 (utils/input-handler.js)

```javascript
const GestureRecognizer = require('./gesture');

class SplitInputHandler {
  constructor(screenWidth, onLeftInput, onRightInput) {
    this.midX = screenWidth / 2;
    this.leftGesture = new GestureRecognizer();
    this.rightGesture = new GestureRecognizer();
    this.onLeftInput = onLeftInput;
    this.onRightInput = onRightInput;
    this.activeTouches = {};
  }

  handleTouchStart(touches) {
    for (const touch of touches) {
      const side = touch.clientX < this.midX ? 'left' : 'right';
      this.activeTouches[touch.identifier] = { side, touch };

      if (side === 'left') {
        this.leftGesture.onTouchStart(touch.clientX, touch.clientY);
      } else {
        this.rightGesture.onTouchStart(touch.clientX, touch.clientY);
      }
    }
  }

  handleTouchEnd(changedTouches) {
    for (const touch of changedTouches) {
      const record = this.activeTouches[touch.identifier];
      if (!record) continue;

      const gesture = record.side === 'left'
        ? this.leftGesture.onTouchEnd(touch.clientX, touch.clientY)
        : this.rightGesture.onTouchEnd(touch.clientX, touch.clientY);

      if (record.side === 'left') {
        this.onLeftInput(gesture);
      } else {
        this.onRightInput(gesture);
      }

      delete this.activeTouches[touch.identifier];
    }
  }
}

module.exports = SplitInputHandler;
```

## 三、页面实现

```html
<!-- 分屏游戏布局 -->
<view class="game-screen"
  bindtouchstart="onTouchStart"
  bindtouchend="onTouchEnd"
>
  <!-- 左半屏 -->
  <view class="half left {{leftResult}}">
    <text class="instruction">{{leftTask.instruction}}</text>
    <view class="task-area">
      <!-- 根据任务类型渲染不同内容 -->
      <block tt:if="{{leftTask.type === 'color_tap'}}">
        <view tt:for="{{leftTask.options}}" class="color-btn {{item}}" data-color="{{item}}"></view>
      </block>
      <block tt:if="{{leftTask.type === 'stroop'}}">
        <text style="color: {{leftTask.display.color}}" class="stroop-text">{{leftTask.display.text}}</text>
      </block>
    </view>
  </view>

  <!-- 分隔线 -->
  <view class="divider"><text class="vs">VS</text></view>

  <!-- 右半屏 -->
  <view class="half right {{rightResult}}">
    <text class="instruction">{{rightTask.instruction}}</text>
    <view class="task-area">
      <!-- 类似左侧 -->
    </view>
  </view>

  <!-- 顶部信息 -->
  <view class="top-bar">
    <text class="level">第{{level}}关</text>
    <view class="lives">
      <text tt:for="{{lives}}" class="heart {{index < remainingLives ? '' : 'lost'}}">❤️</text>
    </view>
  </view>
</view>
```

## 四、判定逻辑

```javascript
checkInput(side, gesture, task) {
  switch (task.inputType) {
    case 'tap':
      if (gesture.type !== 'tap') return false;
      // 检查点击的颜色/选项是否正确
      return this.checkTapAnswer(gesture, task);

    case 'swipe':
      if (gesture.type !== 'swipe') return false;
      return gesture.direction === task.answer;

    default:
      return false;
  }
}
```

## 五、多点触控处理

```javascript
// 小程序touch事件的多点触控支持
// touches: 当前屏幕上所有触摸点
// changedTouches: 本次事件变化的触摸点
// 通过identifier区分不同手指

onTouchStart(e) {
  this.inputHandler.handleTouchStart(e.touches);
},

onTouchEnd(e) {
  this.inputHandler.handleTouchEnd(e.changedTouches);
}
```

## 六、性能与体验

| 项目 | 方案 |
|------|------|
| 多点触控 | 使用touches数组+identifier精确追踪 |
| 快速响应 | touchstart/touchend原生事件 |
| 视觉分区 | 左蓝/右橙色调区分 |
| 反馈即时 | 200ms内必须给出对错反馈 |
| 状态隔离 | 左右两侧独立判定，互不影响 |
