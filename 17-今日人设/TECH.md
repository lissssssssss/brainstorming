# 今日人设 - 技术文档

## 一、目录结构

```
17-今日人设/
├── pages/
│   ├── index/          # 输入昵称页
│   ├── reveal/         # 揭晓动画页
│   └── result/         # 结果卡片页
├── utils/
│   ├── persona-data.js    # 人设数据库
│   ├── seed-random.js     # 确定性随机
│   ├── card-renderer.js   # 卡片Canvas渲染
│   └── share.js
└── assets/
    └── bg-patterns/       # 卡片背景图案（可选）
```

## 二、核心模块

### 2.1 确定性随机 (utils/seed-random.js)

```javascript
// 关键：相同昵称+相同日期 = 永远相同的结果
// 这样用户分享后别人验证时结果一致

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // 转为32位整数
  }
  return Math.abs(hash);
}

function createSeededRng(nickname, date) {
  const dateStr = `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`;
  let seed = hashCode(nickname + '|' + dateStr);

  // Mulberry32 PRNG
  return function() {
    seed |= 0;
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// 用seeded rng从数组中选择
function seededChoice(rng, array) {
  return array[Math.floor(rng() * array.length)];
}

module.exports = { createSeededRng, seededChoice, hashCode };
```

### 2.2 人设数据库 (utils/persona-data.js)

```javascript
const PERSONAS = {
  work: [
    { title: '摸鱼大王', desc: '今天的你，摸鱼技术已臻化境', emoji: '🐟', bgGradient: ['#4facfe', '#00f2fe'] },
    { title: '背锅侠', desc: '今天什么锅都往你身上扣', emoji: '🍳', bgGradient: ['#667eea', '#764ba2'] },
    { title: 'PPT之神', desc: '今天做PPT灵感爆棚', emoji: '📊', bgGradient: ['#f093fb', '#f5576c'] },
    { title: '会议终结者', desc: '你说"散会"的能力今天+100', emoji: '🔨', bgGradient: ['#4e54c8', '#8f94fb'] },
    { title: '社畜本畜', desc: '今天的996格外充实', emoji: '🐮', bgGradient: ['#2c3e50', '#3498db'] },
    { title: 'Bug制造机', desc: '今天写的代码bug率超标', emoji: '🐛', bgGradient: ['#e74c3c', '#c0392b'] },
    { title: '老板克星', desc: '今天老板见到你就绕道走', emoji: '👔', bgGradient: ['#2d3436', '#636e72'] },
  ],
  social: [
    { title: '话题终结者', desc: '你一说话空气就安静了', emoji: '🔇', bgGradient: ['#bdc3c7', '#2c3e50'] },
    { title: '人间显眼包', desc: '今天的你格外引人注目', emoji: '✨', bgGradient: ['#f7971e', '#ffd200'] },
    { title: '社恐本恐', desc: '今天请尽情享受独处', emoji: '🏠', bgGradient: ['#636363', '#a2ab58'] },
    { title: '氛围组组长', desc: '你就是今天的快乐源泉', emoji: '🎉', bgGradient: ['#ff6b6b', '#feca57'] },
    { title: '冷场王', desc: '你的段子今天无人get', emoji: '🧊', bgGradient: ['#74b9ff', '#0984e3'] },
    { title: '八卦中转站', desc: '今天所有消息都经过你', emoji: '📡', bgGradient: ['#e056a0', '#000000'] },
  ],
  fortune: [
    { title: '锦鲤附体', desc: '今天做什么都顺', emoji: '🐟', bgGradient: ['#f7971e', '#ffd200'] },
    { title: '水逆体质', desc: '今天建议少做决定', emoji: '🌀', bgGradient: ['#4b6cb7', '#182848'] },
    { title: '财运亨通', desc: '今天可能捡到钱', emoji: '💰', bgGradient: ['#FFD700', '#FFA500'] },
    { title: '桃花朵朵', desc: '今天魅力值爆表', emoji: '🌸', bgGradient: ['#ff758c', '#ff7eb3'] },
    { title: '躺赢体质', desc: '今天不用努力也能赢', emoji: '🛋️', bgGradient: ['#56ab2f', '#a8e063'] },
  ],
  ability: [
    { title: '手速王者', desc: '今天打字速度突破天际', emoji: '⌨️', bgGradient: ['#8e2de2', '#4a00e0'] },
    { title: '记忆力MAX', desc: '今天过目不忘', emoji: '🧠', bgGradient: ['#11998e', '#38ef7d'] },
    { title: '美食鉴赏家', desc: '今天味觉灵敏度×10', emoji: '👨‍🍳', bgGradient: ['#eb3349', '#f45c43'] },
    { title: '时间管理大师', desc: '今天24小时当48小时用', emoji: '⏰', bgGradient: ['#2193b0', '#6dd5ed'] },
    { title: '选择困难终结', desc: '今天做决定出奇地果断', emoji: '🎯', bgGradient: ['#ee0979', '#ff6a00'] },
  ]
};

const LUCKY_COLORS = [
  { name: '中国红', hex: '#e74c3c' },
  { name: '天空蓝', hex: '#3498db' },
  { name: '草木绿', hex: '#27ae60' },
  { name: '阳光橙', hex: '#f39c12' },
  { name: '神秘紫', hex: '#9b59b6' },
  { name: '高级灰', hex: '#95a5a6' },
  { name: '少女粉', hex: '#fd79a8' },
  { name: '薄荷青', hex: '#00cec9' },
];

const ADVICE = [
  '今天适合躺平',
  '今天适合冲一波',
  '今天建议少说多做',
  '今天适合拍照发朋友圈',
  '今天适合独处充电',
  '今天出门带伞',
  '今天适合吃顿好的犒劳自己',
  '今天适合给好朋友发消息',
  '今天适合早睡',
  '今天适合听一首老歌',
];

module.exports = { PERSONAS, LUCKY_COLORS, ADVICE };
```

### 2.3 生成完整人设 (pages/reveal/reveal.js)

```javascript
const { createSeededRng, seededChoice } = require('../../utils/seed-random');
const { PERSONAS, LUCKY_COLORS, ADVICE } = require('../../utils/persona-data');

function generateDailyPersona(nickname) {
  const today = new Date();
  const rng = createSeededRng(nickname, today);

  // 选择类别和人设
  const categories = Object.keys(PERSONAS);
  const category = seededChoice(rng, categories);
  const persona = seededChoice(rng, PERSONAS[category]);

  // 附加属性
  const luckyColor = seededChoice(rng, LUCKY_COLORS);
  const luckyNumber = Math.floor(rng() * 9) + 1;
  const advice = seededChoice(rng, ADVICE);

  return {
    ...persona,
    category,
    luckyColor,
    luckyNumber,
    advice,
    nickname,
    date: today.toLocaleDateString('zh-CN')
  };
}
```

### 2.4 卡片渲染 (utils/card-renderer.js)

```javascript
function renderShareCard(ctx, persona, width, height) {
  // 渐变背景
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, persona.bgGradient[0]);
  gradient.addColorStop(1, persona.bgGradient[1]);
  ctx.setFillStyle(gradient);
  ctx.fillRect(0, 0, width, height);

  // Emoji图标
  ctx.setFontSize(80);
  ctx.setTextAlign('center');
  ctx.fillText(persona.emoji, width / 2, 120);

  // 标题
  ctx.setFillStyle('#ffffff');
  ctx.setFontSize(36);
  ctx.fillText(persona.title, width / 2, 200);

  // 描述
  ctx.setFontSize(18);
  ctx.setFillStyle('rgba(255,255,255,0.8)');
  ctx.fillText(persona.desc, width / 2, 250);

  // 分割线
  ctx.setStrokeStyle('rgba(255,255,255,0.3)');
  ctx.beginPath();
  ctx.moveTo(50, 290);
  ctx.lineTo(width - 50, 290);
  ctx.stroke();

  // 幸运信息
  ctx.setFontSize(14);
  ctx.setFillStyle('rgba(255,255,255,0.7)');
  ctx.fillText(`幸运色: ${persona.luckyColor.name}  |  幸运数字: ${persona.luckyNumber}`, width / 2, 330);
  ctx.fillText(`今日建议: ${persona.advice}`, width / 2, 360);

  // 底部昵称+日期
  ctx.setFontSize(12);
  ctx.setFillStyle('rgba(255,255,255,0.5)');
  ctx.fillText(`${persona.nickname} · ${persona.date}`, width / 2, 420);

  ctx.draw();
}

module.exports = { renderShareCard };
```

## 三、揭晓动画

```javascript
// 翻牌/老虎机式揭晓动画
// 使用CSS动画序列实现悬念感

// 方案：3个阶段
// 1. 卡片从远处飞入（0.5s）
// 2. 卡片翻转/展开（0.8s）
// 3. 内容逐项显示（每项0.3s延迟）

.reveal-card {
  animation: flyIn 0.5s ease-out, flipReveal 0.8s ease-in-out 0.5s;
}

.reveal-title { animation: fadeInUp 0.3s ease-out 1.3s both; }
.reveal-desc { animation: fadeInUp 0.3s ease-out 1.6s both; }
.reveal-info { animation: fadeInUp 0.3s ease-out 1.9s both; }
```

## 四、CP适配度功能

```javascript
// 输入两个名字计算"今日适配度"
function calculateCompatibility(name1, name2) {
  const today = new Date();
  const combined = [name1, name2].sort().join('|'); // 排序保证AB=BA
  const rng = createSeededRng(combined, today);

  const score = Math.floor(rng() * 60) + 40; // 40-99分
  const desc = score >= 90 ? '天作之合' :
               score >= 75 ? '很般配' :
               score >= 60 ? '还不错' : '今天可能需要磨合';

  return { score, desc };
}
```

## 五、数据存储

```javascript
{
  "nickname": "小明",
  "history": [
    { "date": "2026-05-29", "title": "摸鱼大王", "category": "work" },
    { "date": "2026-05-28", "title": "锦鲤附体", "category": "fortune" }
  ]
}
```

## 六、关键设计决策

| 决策 | 原因 |
|------|------|
| 使用seeded PRNG | 同昵称+同日期结果必须一致（可验证性） |
| 昵称排序后再hash | CP适配度AB=BA |
| 无网络依赖 | 全本地计算，离线可用 |
| Canvas生成卡片 | 分享图需要精确控制布局 |
