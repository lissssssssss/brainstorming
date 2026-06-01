# 投篮高手 - 产品需求文档

## 一、产品概述

**产品名称：** 投篮高手

**一句话描述：** 滑动手指投篮，调整力度和角度把球投进篮筐——连续进球combo越高分越高。

**核心玩法：** 手指从球的位置向上滑动投出篮球，篮筐位置和距离随机变化，连续进球获得高combo。

## 二、目标用户

- 篮球爱好者
- 喜欢手感类休闲游戏的人
- 碎片时间用户

## 三、核心功能

### 3.1 游戏流程

```
首页 → 开始(限时60秒) → 滑动投篮 → 进球/不进 → 篮筐切换位置 → 时间到 → 结果
```

### 3.2 游戏模式

| 模式 | 规则 |
|------|------|
| 限时模式 | 60秒内尽可能多进球 |
| 连续模式 | 不进球就结束，看连进几个 |
| 移动靶 | 篮筐在移动，增加难度 |

### 3.3 计分规则

| 进球方式 | 基础分 | 说明 |
|----------|--------|------|
| 普通进球 | 2分 | 球碰到篮筐进 |
| 空心入网 | 3分 | 球没碰筐直接进 |
| 连续进球 | ×combo倍率 | 连续2/3/5/10倍率递增 |

### 3.4 物理模拟

```javascript
class Basketball {
  constructor() {
    this.x = screenWidth / 2;
    this.y = screenHeight - 150;
    this.radius = 20;
    this.vx = 0;
    this.vy = 0;
    this.gravity = 980;
    this.rotation = 0;
    this.isFlying = false;
  }
  
  shoot(power, angle) {
    this.vx = power * Math.cos(angle);
    this.vy = -power * Math.sin(angle);
    this.isFlying = true;
  }
  
  update(dt) {
    if (!this.isFlying) return;
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += this.vx * 0.02;
  }
}

class Hoop {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 60;
    this.rimRadius = 5;
  }
  
  checkScore(ball) {
    // 球从上方穿过篮筐
    if (ball.vy > 0 && // 球在下落
        Math.abs(ball.x - this.x) < this.width / 2 - ball.radius &&
        Math.abs(ball.y - this.y) < 10) {
      const isSwish = Math.abs(ball.x - this.x) < 10; // 空心球
      return isSwish ? 'swish' : 'normal';
    }
    return null;
  }
}
```

### 3.5 投篮操控

- 按住球，向投篮方向滑动
- 滑动距离 = 力度
- 滑动方向 = 投射角度
- 显示抛物线预测（虚线）
- 松手投射

### 3.6 裂变设计

- **得分PK：** "60秒我投进了XX球，你行吗？"
- **连续记录：** "连续XX球不落空，篮球之神！"
- **空心球：** "我投出了XX个空心球！"
- **体育属性：** NBA球星平均XX%命中率，你呢？

## 四、技术方案

### 4.1 渲染方案

- Canvas 2D绘制
- 球的旋转动画
- 篮筐的网格效果（简单线条模拟）
- 球进筐时的网兜变形动画

### 4.2 碰撞检测

- 球与篮筐边缘碰撞（弹开/擦边进）
- 球与篮板碰撞（反弹）
- 进球判定（从筐上方穿过）

### 4.3 篮筐位置变化

```javascript
function nextHoopPosition(level, combo) {
  // combo越高，篮筐越远/越偏
  const baseX = screenWidth / 2;
  const offsetX = (Math.random() - 0.5) * (100 + combo * 10);
  const baseY = 200;
  const offsetY = -combo * 5; // combo越高篮筐越高
  
  return { x: baseX + offsetX, y: Math.max(100, baseY + offsetY) };
}
```

## 五、页面设计

### 5.1 游戏页

- 背景：简洁篮球场色
- 上方：篮筐+篮板（2D侧视图）
- 下方：篮球+操控区
- 顶部浮层：分数 + 倒计时 + combo数

### 5.2 视觉效果

- 投篮轨迹：虚线抛物线
- 进球：篮网晃动 + 火焰特效(高combo)
- 空心球：彩虹特效 + "SWISH!"
- 不进：球弹开 + combo清零动画

### 5.3 结果页

- 总得分
- 进球数/投球数 = 命中率
- 最高连续进球
- 空心球数
- MVP/全明星/替补 称号
- 分享

## 六、上瘾机制分析

| 机制 | 说明 |
|------|------|
| 手感培养 | 投篮力度有肌肉记忆，越投越准 |
| Combo快感 | 连续进球的递增爽感 |
| 运气时刻 | 擦边进球的惊喜 |
| 体育情怀 | 篮球文化的广泛受众 |
| 短周期 | 60秒一局，随时来一把 |

## 七、开发周期

预计 2 天完成开发 + 测试
