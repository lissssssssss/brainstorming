# 真心话生成器 - 技术文档

## 一、目录结构

```
18-真心话生成器/
├── pages/
│   ├── index/          # 模式选择
│   ├── wheel/          # 转盘页
│   ├── question/       # 题目展示页
│   └── custom/         # 自定义题目页
├── utils/
│   ├── questions-db.js    # 题目数据库
│   ├── wheel-physics.js   # 转盘物理
│   ├── dedup.js           # 去重管理
│   └── share.js
└── components/
    ├── spin-wheel/        # 转盘组件
    └── question-card/     # 题目卡片组件
```

## 二、核心模块

### 2.1 题目数据库 (utils/questions-db.js)

```javascript
const QUESTIONS = {
  truth: {
    light: [
      { id: 't_l_01', text: '你手机里最不想让别人看到的APP是什么？' },
      { id: 't_l_02', text: '你最近一次说谎是什么时候？关于什么？' },
      { id: 't_l_03', text: '在座的人里你觉得谁最好看？' },
      { id: 't_l_04', text: '你最想删掉的一条朋友圈是哪条？' },
      { id: 't_l_05', text: '说出你手机锁屏壁纸是什么' },
      { id: 't_l_06', text: '你最近买的最后悔的东西是什么？' },
      { id: 't_l_07', text: '你觉得自己最大的优点是什么？' },
      { id: 't_l_08', text: '你最怕什么？' },
      { id: 't_l_09', text: '你最近一次偷偷哭是因为什么？' },
      { id: 't_l_10', text: '你手机相册最后一张照片是什么？展示一下' },
      // ... 更多
    ],
    medium: [
      { id: 't_m_01', text: '你暗恋过在座的谁吗？' },
      { id: 't_m_02', text: '你做过最社死的事是什么？' },
      { id: 't_m_03', text: '你最想撤回的一条微信是发给谁的？' },
      { id: 't_m_04', text: '说出你的初恋故事' },
      { id: 't_m_05', text: '你偷偷关注过谁的朋友圈？' },
      // ... 更多
    ],
    heavy: [
      { id: 't_h_01', text: '你现在最想删除谁的微信？为什么？' },
      { id: 't_h_02', text: '如果在座必须淘汰一个人，你选谁？' },
      { id: 't_h_03', text: '你对在座某人有过不满吗？什么事？' },
      // ... 更多
    ]
  },
  dare: {
    light: [
      { id: 'd_l_01', text: '给你妈发一条"我想你了"并展示回复' },
      { id: 'd_l_02', text: '用方言说一段绕口令' },
      { id: 'd_l_03', text: '模仿在座某人的标志性动作' },
      { id: 'd_l_04', text: '闭眼转圈10下然后走直线' },
      { id: 'd_l_05', text: '用表情包回复最近聊天列表第3个人' },
      // ... 更多
    ],
    medium: [
      { id: 'd_m_01', text: '给最近聊天列表第一个人发"在吗？我有事跟你坦白"' },
      { id: 'd_m_02', text: '看着左边的人的眼睛说"我喜欢你"' },
      { id: 'd_m_03', text: '发一条"我恋爱了"到朋友圈保留5分钟' },
      // ... 更多
    ],
    heavy: [
      { id: 'd_h_01', text: '把手机锁屏换成在座某人的照片保留一天' },
      { id: 'd_h_02', text: '让在座的人翻你最近10条聊天记录' },
      { id: 'd_h_03', text: '录一段15秒的搞笑视频发到朋友圈' },
      // ... 更多
    ]
  },
  couple: [
    { id: 'c_01', text: '说出对方让你最心动的一个瞬间' },
    { id: 'c_02', text: '模仿对方生气时的样子' },
    { id: 'c_03', text: '说出你们之间你一直想说但没说的话' },
    // ... 更多
  ]
};

module.exports = QUESTIONS;
```

### 2.2 转盘物理 (utils/wheel-physics.js)

```javascript
class SpinWheel {
  constructor() {
    this.angle = 0;          // 当前角度（弧度）
    this.velocity = 0;       // 角速度
    this.friction = 0.97;    // 摩擦系数
    this.isSpinning = false;
    this.sectors = ['truth', 'dare']; // 两个扇区
  }

  spin() {
    // 随机初始角速度（确保转3-6圈）
    const minSpins = 3;
    const maxSpins = 6;
    const targetSpins = minSpins + Math.random() * (maxSpins - minSpins);
    this.velocity = targetSpins * Math.PI * 2 / 50; // 约2-3秒停下
    this.isSpinning = true;
  }

  update() {
    if (!this.isSpinning) return null;

    this.angle += this.velocity;
    this.velocity *= this.friction;

    // 停止判定
    if (Math.abs(this.velocity) < 0.001) {
      this.isSpinning = false;
      return this.getResult();
    }

    return null;
  }

  getResult() {
    // 归一化角度到0-2π
    const normalized = ((this.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    // 根据指针位置（假设指针在顶部）判断落在哪个扇区
    const sectorAngle = (Math.PI * 2) / this.sectors.length;
    const index = Math.floor(normalized / sectorAngle) % this.sectors.length;
    return this.sectors[index];
  }

  getAngleDegrees() {
    return (this.angle * 180 / Math.PI) % 360;
  }
}

module.exports = SpinWheel;
```

### 2.3 去重管理 (utils/dedup.js)

```javascript
class DedupManager {
  constructor(maxHistory = 20) {
    this.history = [];
    this.maxHistory = maxHistory;
  }

  getQuestion(pool) {
    const available = pool.filter(q => !this.history.includes(q.id));

    // 如果都出过了，清空历史重新来
    if (available.length === 0) {
      this.history = [];
      return pool[Math.floor(Math.random() * pool.length)];
    }

    const selected = available[Math.floor(Math.random() * available.length)];
    this.history.push(selected.id);

    // 限制历史长度
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }

    return selected;
  }

  reset() {
    this.history = [];
  }
}

module.exports = DedupManager;
```

### 2.4 游戏控制

```javascript
const QUESTIONS = require('../../utils/questions-db');
const SpinWheel = require('../../utils/wheel-physics');
const DedupManager = require('../../utils/dedup');

Page({
  data: {
    mode: 'normal',     // easy | normal | hard | couple
    wheelAngle: 0,
    isSpinning: false,
    currentQuestion: null,
    showQuestion: false,
    skipCount: 3
  },

  onLoad(query) {
    this.setData({ mode: query.mode || 'normal' });
    this.wheel = new SpinWheel();
    this.dedup = new DedupManager();
  },

  onSpin() {
    if (this.data.isSpinning) return;

    this.wheel.spin();
    this.setData({ isSpinning: true });
    this.animateWheel();
  },

  animateWheel() {
    const result = this.wheel.update();

    this.setData({ wheelAngle: this.wheel.getAngleDegrees() });

    if (result) {
      // 转盘停止
      this.setData({ isSpinning: false });
      this.showQuestionForType(result);
    } else {
      requestAnimationFrame(() => this.animateWheel());
    }
  },

  showQuestionForType(type) {
    const pool = this.getPool(type);
    const question = this.dedup.getQuestion(pool);

    this.setData({
      currentQuestion: { ...question, type },
      showQuestion: true
    });
  },

  getPool(type) {
    const { mode } = this.data;
    if (mode === 'couple') return QUESTIONS.couple;

    const db = QUESTIONS[type];
    switch (mode) {
      case 'easy': return db.light;
      case 'normal': return [...db.light, ...db.medium];
      case 'hard': return [...db.light, ...db.medium, ...db.heavy];
      default: return db.light;
    }
  },

  onSkip() {
    if (this.data.skipCount <= 0) return;
    this.setData({ skipCount: this.data.skipCount - 1 });
    const type = this.data.currentQuestion.type;
    this.showQuestionForType(type);
  },

  onNext() {
    this.setData({ showQuestion: false, currentQuestion: null });
  }
});
```

## 三、转盘UI实现

```html
<view class="wheel-container">
  <view class="wheel" style="transform: rotate({{wheelAngle}}deg)">
    <view class="sector truth-sector">真心话</view>
    <view class="sector dare-sector">大冒险</view>
  </view>
  <view class="pointer">▼</view>
  <view class="spin-btn" bindtap="onSpin">转!</view>
</view>
```

```css
.wheel {
  width: 500rpx;
  height: 500rpx;
  border-radius: 50%;
  position: relative;
  transition: none; /* 用JS控制旋转 */
}

.sector {
  position: absolute;
  width: 50%;
  height: 100%;
  /* 扇形裁切 */
}

.pointer {
  position: absolute;
  top: -20rpx;
  left: 50%;
  transform: translateX(-50%);
  font-size: 40rpx;
  color: #e74c3c;
}
```

## 四、自定义题目

```javascript
// 用户自定义题目存储到localStorage
function saveCustomQuestion(text, type, level) {
  const customs = tt.getStorageSync('customQuestions') || [];
  customs.push({
    id: `custom_${Date.now()}`,
    text,
    type,
    level,
    createdAt: Date.now()
  });
  tt.setStorageSync('customQuestions', customs);
}

function getCustomQuestions() {
  return tt.getStorageSync('customQuestions') || [];
}
```

## 五、数据存储

```javascript
{
  "preferredMode": "normal",
  "customQuestions": [...],
  "usageCount": 12,
  "lastUsed": "2026-05-29"
}
```
