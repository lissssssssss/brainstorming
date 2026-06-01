# 手指舞挑战 - 产品需求文档

## 一、产品概述

**产品名称：** 手指舞挑战

**一句话描述：** 屏幕上随机出现箭头/符号指令，你需要在正确区域快速点击/滑动——像DDR一样的手指版跳舞机。

**核心玩法：** 指令从上方落下（类似音游下落式），到达判定线时玩家按正确方向/区域操作。

## 二、目标用户

- 音游/节奏游戏爱好者
- 喜欢手速挑战的年轻人
- 抖音"手指舞"话题关注者

## 三、核心功能

### 3.1 游戏流程

```
首页(选速度) → 3秒准备 → 指令下落 → 判定操作 → 连续60秒 → 结果页(评分+连击)
```

### 3.2 操作类型

| 指令 | 操作 | 图标 |
|------|------|------|
| ← | 点击左侧区域 | 左箭头 |
| → | 点击右侧区域 | 右箭头 |
| ↑ | 向上滑动 | 上箭头 |
| ↓ | 向下滑动 | 下箭头 |
| ○ | 双手同时点击 | 圆圈 |

### 3.3 速度等级

| 等级 | BPM | 指令间隔 | 适合 |
|------|-----|----------|------|
| 慢速 | 60 | 1000ms | 新手 |
| 中速 | 90 | 667ms | 普通 |
| 快速 | 120 | 500ms | 进阶 |
| 极速 | 150 | 400ms | 高手 |
| 鬼畜 | 180 | 333ms | 手速王 |

### 3.4 判定等级

| 判定 | 时间窗口 | 得分 |
|------|----------|------|
| Perfect | ±50ms | 100分 |
| Great | ±100ms | 80分 |
| Good | ±200ms | 50分 |
| Miss | >200ms | 0分 + 断连 |

### 3.5 裂变设计

- **分数PK：** "我得了XXXX分，你能打败我吗？"
- **连击炫耀：** "全连！XX个Perfect！"
- **速度等级：** "我能跟上150BPM，你的极限是？"
- **视频属性：** 操作过程天然适合录屏分享

## 四、技术方案

### 4.1 下落式引擎

```javascript
class NoteManager {
  constructor(bpm) {
    this.interval = 60000 / bpm;
    this.notes = [];
    this.scrollSpeed = 300; // px/s
  }
  
  generateSequence(duration) {
    const sequence = [];
    const types = ['left', 'right', 'up', 'down', 'both'];
    let time = 0;
    
    while (time < duration) {
      sequence.push({
        type: types[Math.floor(Math.random() * types.length)],
        time: time,
        y: -50 // 从屏幕外开始
      });
      time += this.interval;
    }
    return sequence;
  }
  
  update(deltaTime) {
    this.notes.forEach(note => {
      note.y += this.scrollSpeed * deltaTime;
    });
  }
}
```

### 4.2 判定逻辑

```javascript
function judge(inputTime, noteTime) {
  const diff = Math.abs(inputTime - noteTime);
  if (diff <= 50) return 'perfect';
  if (diff <= 100) return 'great';
  if (diff <= 200) return 'good';
  return 'miss';
}
```

### 4.3 渲染方案

- 使用 CSS transform + requestAnimationFrame
- 固定判定线位置（屏幕下方1/4处）
- 箭头使用CSS绘制或SVG，避免图片资源

### 4.4 触摸区域

- 屏幕下半分为左右两大触摸区
- 滑动方向通过touch事件计算
- 双击检测（两个touch同时发生）

## 五、页面设计

### 5.1 游戏页

- 顶部：分数 + 连击数
- 中间：下落轨道（4条）
- 判定线：横线 + 发光效果
- 底部：左右操作区域标识

### 5.2 判定动画

- Perfect：金色爆炸 + 大字
- Great：蓝色闪烁
- Good：白色闪烁
- Miss：灰色 + combo断裂动画

### 5.3 结果页

- 总分（大字）
- 评级（S/A/B/C/D）
- Perfect/Great/Good/Miss 各多少
- 最大连击
- 分享挑战

## 六、上瘾机制分析

| 机制 | 说明 |
|------|------|
| 节奏快感 | 跟上节奏的身体愉悦 |
| 连击追求 | 全连是终极目标 |
| 速度挑战 | 更快BPM的征服欲 |
| 肌肉记忆 | 越练越好的成长感 |
| 社交表演 | 高速操作的炫技属性 |

## 七、开发周期

预计 2-3 天完成开发 + 测试
