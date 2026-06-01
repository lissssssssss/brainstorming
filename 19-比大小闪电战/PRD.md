# 比大小闪电战 - 产品需求文档

## 一、产品概述

**产品名称：** 比大小闪电战

**一句话描述：** 两个数字/图形同时出现，极速判断哪个大——越到后面越快越难，拼的就是瞬间判断力。

**核心玩法：** 屏幕左右两侧各显示一个数字/数量/图形大小，玩家需在极短时间内点击大的那个。

## 二、目标用户

- 所有年龄段（极低门槛）
- 喜欢反应力游戏的人
- 学生（数感训练）

## 三、核心功能

### 3.1 游戏流程

```
首页 → 开始 → 左右出现对比项 → 快速点大的 → 正确继续/错误结束 → 结果
```

### 3.2 对比模式（难度递增混合）

| 模式 | 内容 | 示例 | 难度 |
|------|------|------|------|
| 数字比大小 | 两个数字 | 37 vs 42 | ★ |
| 数量比多少 | 随机圆点 | ●●●● vs ●●●●● | ★★ |
| 算式比大小 | 两个算式 | 3×4 vs 2×7 | ★★★ |
| 分数比大小 | 两个分数 | 3/7 vs 2/5 | ★★★★ |
| 面积比大小 | 两个不规则形状 | 图形A vs 图形B | ★★★ |
| 字数陷阱 | 数字vs汉字 | "八" vs "6" | ★★★★ |
| 负数比大小 | 含负数 | -3 vs -7 | ★★★ |

### 3.3 速度递增

```javascript
function getTimeLimit(round) {
  // 初始3秒，每轮减少，最低0.8秒
  return Math.max(800, 3000 - round * 100);
}
```

### 3.4 干扰设计

| 干扰类型 | 说明 | 出现关卡 |
|----------|------|----------|
| 字体大小欺骗 | 小数字用大字体显示 | 5关后 |
| 颜色干扰 | 大的数字用灰色显示 | 8关后 |
| 动画干扰 | 小的数字在闪烁 | 12关后 |
| 位置交换 | 上一题大的在左，这题大的还在左（制造惯性） | 全程 |

### 3.5 裂变设计

- **反应速度：** "我连对了XX题，你的判断力如何？"
- **陷阱截图：** "这道你觉得哪个大？XX%的人选错了"
- **段位制：** "闪电判官/龟速选手"
- **教育属性：** "练习快速比较能力"

### 3.6 称号系统

| 连对数 | 称号 |
|--------|------|
| 1-10 | 比较新手 |
| 11-20 | 敏锐判断 |
| 21-35 | 闪电之眼 |
| 36-50 | 瞬间计算机 |
| 51+ | 人体超算 |

## 四、技术方案

### 4.1 出题算法

```javascript
function generateQuestion(round) {
  const mode = getMode(round);
  let left, right, leftValue, rightValue;
  
  switch(mode) {
    case 'number':
      leftValue = randInt(1, 100 + round * 5);
      rightValue = leftValue + randInt(1, Math.max(1, 20 - round));
      if (Math.random() > 0.5) [leftValue, rightValue] = [rightValue, leftValue];
      left = { display: leftValue.toString(), value: leftValue };
      right = { display: rightValue.toString(), value: rightValue };
      break;
      
    case 'dots':
      leftValue = randInt(3, 12);
      rightValue = leftValue + randInt(1, 3);
      left = { display: generateDots(leftValue), value: leftValue };
      right = { display: generateDots(rightValue), value: rightValue };
      break;
      
    case 'expression':
      // 生成两个接近的算式
      leftValue = randInt(5, 50);
      rightValue = leftValue + randInt(1, 5);
      left = { display: makeExpression(leftValue), value: leftValue };
      right = { display: makeExpression(rightValue), value: rightValue };
      break;
  }
  
  // 加入视觉干扰
  if (round > 5) applyVisualTrick(left, right, round);
  
  return { left, right, answer: leftValue > rightValue ? 'left' : 'right' };
}
```

### 4.2 视觉干扰实现

```javascript
function applyVisualTrick(left, right, round) {
  if (round > 5 && Math.random() > 0.5) {
    // 字体大小欺骗：小的数字用大字体
    const smaller = left.value < right.value ? left : right;
    smaller.fontSize = 'large';
  }
  if (round > 8 && Math.random() > 0.6) {
    // 颜色干扰：大的数字颜色淡
    const bigger = left.value > right.value ? left : right;
    bigger.color = '#999';
  }
}
```

## 五、页面设计

### 5.1 游戏页

- 屏幕垂直均分为左右两半（大面积点击区）
- 中间分隔线 + "VS"标志
- 左右各显示对比内容
- 顶部：连对数 + 倒计时进度条

### 5.2 反馈动画

- 选对：该侧绿色闪 + "✓" + 连对数+1
- 选错：该侧红色闪 + "✗" + 正确答案放大
- 倒计时快到：进度条变红 + 屏幕边缘闪烁

### 5.3 结果页

- 连对总数
- 平均反应时间
- 正确率
- 被骗次数（视觉干扰导致的错误）
- 称号 + 分享

## 六、上瘾机制分析

| 机制 | 说明 |
|------|------|
| 速度压力 | 时间越来越短制造紧迫感 |
| 陷阱惊喜 | 被视觉欺骗时的"啊！"时刻 |
| 反直觉 | 明知小字体是大数字但就是手快点错 |
| 极简操作 | 只需要左右点击 |
| 连击追求 | 不断想打破连对记录 |

## 七、开发周期

预计 1-2 天完成开发 + 测试
