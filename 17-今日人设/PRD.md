# 今日人设 - 产品需求文档

## 一、产品概述

**产品名称：** 今日人设

**一句话描述：** 每天生成一个随机"今日人设"卡片——今天你是"背锅侠"还是"摸鱼大王"？生成精美卡片一键分享。

**核心玩法：** 基于日期+用户昵称生成伪随机结果，每天不同，生成可分享的精美人设卡片。

## 二、目标用户

- 18-35岁社交活跃用户
- 喜欢星座/性格测试的人
- 每日签到型用户

## 三、核心功能

### 3.1 游戏流程

```
首页(输入昵称) → 抽取动画 → 展示今日人设卡片 → 分享到抖音/保存图片
```

### 3.2 人设库（100+条）

**职场类：**
- 摸鱼大王：今天的你，摸鱼技术已臻化境
- 背锅侠：今天什么锅都往你身上扣
- PPT之神：今天做PPT灵感爆棚
- 会议终结者：你今天说"散会"的能力+100
- 社畜本畜：今天的996格外充实

**社交类：**
- 话题终结者：你一说话空气就安静了
- 人间显眼包：今天的你格外引人注目
- 社恐本恐：今天请尽情享受独处
- 氛围组组长：你就是今天的快乐源泉

**运势类：**
- 锦鲤附体：今天做什么都顺
- 水逆体质：今天建议少做决定
- 财运亨通：今天可能捡到钱
- 桃花朵朵：今天魅力值爆表

**能力类：**
- 手速王者：今天打字速度突破天际
- 记忆力MAX：今天过目不忘
- 运动达人：今天体能充沛
- 美食鉴赏家：今天味觉灵敏度×10

### 3.3 生成算法（伪随机）

```javascript
function generatePersona(nickname, date) {
  // 用昵称+日期生成固定种子（同一天同一人结果一致）
  const seed = hashCode(nickname + formatDate(date));
  const rng = seededRandom(seed);
  
  // 选择人设类别和具体项
  const category = categories[Math.floor(rng() * categories.length)];
  const persona = category.items[Math.floor(rng() * category.items.length)];
  
  // 生成附加属性
  const luckyColor = colors[Math.floor(rng() * colors.length)];
  const luckyNumber = Math.floor(rng() * 9) + 1;
  const compatibility = nicknames[Math.floor(rng() * nicknames.length)];
  
  return { persona, luckyColor, luckyNumber, compatibility, category };
}

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}
```

### 3.4 卡片内容

- 今日人设标题
- 人设描述（一句话）
- 幸运颜色
- 幸运数字
- 今日建议（一句话）
- 适配度最高的人（输入好友昵称可测CP）

### 3.5 裂变设计

- **每日变化：** 每天不同，引发每日打卡
- **@好友：** "我是摸鱼大王，看看你是什么"
- **CP测试：** 输入两个名字测今日适配度
- **评论互动：** "今天谁也是锦鲤附体？"
- **好奇心：** 明天会是什么？制造期待

## 四、技术方案

### 4.1 关键设计

- **确定性随机：** 相同昵称+日期永远得到相同结果（让用户可以验证）
- **无后端：** 所有计算纯前端完成
- **卡片生成：** Canvas绘制精美分享卡片
- **缓存：** 今日结果缓存到localStorage

### 4.2 卡片渲染

```javascript
function renderCard(persona, ctx, canvas) {
  // 渐变背景
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, persona.bgColor1);
  gradient.addColorStop(1, persona.bgColor2);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 人设标题
  ctx.font = 'bold 36px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(persona.title, canvas.width/2, 100);
  
  // ... 更多内容绘制
}
```

### 4.3 分享功能

- 生成Canvas图片
- 调用tt.canvasToTempFilePath → tt.shareAppMessage
- 卡片包含小程序码，其他人扫码进入

## 五、页面设计

### 5.1 首页

- 简洁输入框："输入你的昵称"
- 大按钮："查看今日人设"
- 底部：昨日人设回顾（灰色）

### 5.2 抽取动画

- 卡牌翻转/老虎机滚动效果
- 2-3秒悬念动画
- 最终结果弹出（有仪式感）

### 5.3 结果卡片

- 精美渐变背景（根据类别不同）
- 大标题：人设名称
- 副标题：描述
- 图标/插图
- 底部信息：幸运色/数字/建议
- 分享按钮突出

## 六、上瘾机制分析

| 机制 | 说明 |
|------|------|
| 每日新鲜 | 每天不同结果，制造好奇 |
| 身份认同 | 人总喜欢对号入座 |
| 社交货币 | 人设卡片是天然聊天话题 |
| 零成本 | 输入名字就行，极低门槛 |
| 仪式感 | 每日打卡查看有小确幸感 |

## 七、开发周期

预计 1-2 天完成开发 + 测试
