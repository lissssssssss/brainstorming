# 像素眼测试 - 技术文档

## 一、目录结构

```
10-像素眼测试/
├── pages/
│   ├── index/
│   ├── game/
│   └── result/
├── utils/
│   ├── puzzle-generator.js  # 图形差异生成器
│   ├── shape-renderer.js    # 图形渲染引擎
│   ├── hit-detection.js     # 点击命中检测
│   ├── difficulty.js        # 难度控制
│   └── share.js
└── components/
    └── comparison-view/     # 对比视图组件
```

## 二、核心模块

### 2.1 图形生成器 (utils/puzzle-generator.js)

```javascript
const DIFF_TYPES = {
  COLOR: 'color',         // 颜色微调
  POSITION: 'position',   // 位移
  SIZE: 'size',           // 大小
  ROTATION: 'rotation',   // 旋转
  RADIUS: 'radius',       // 圆角
  OPACITY: 'opacity',     // 透明度
  SPACING: 'spacing'      // 间距
};

class PuzzleGenerator {
  constructor(canvasWidth, canvasHeight) {
    this.width = canvasWidth;
    this.height = canvasHeight;
  }

  generate(level) {
    // 生成随机元素布局
    const elementCount = Math.min(15, 5 + Math.floor(level / 3));
    const elements = this.generateElements(elementCount);

    // 选择差异类型和大小
    const diffType = this.getDiffType(level);
    const diffAmount = this.getDiffAmount(level, diffType);

    // 选择被修改的元素
    const targetIndex = Math.floor(Math.random() * elements.length);

    // 克隆并修改
    const modifiedElements = JSON.parse(JSON.stringify(elements));
    modifiedElements[targetIndex] = this.applyDiff(
      modifiedElements[targetIndex], diffType, diffAmount
    );

    return {
      original: elements,
      modified: modifiedElements,
      targetIndex,
      targetBounds: this.getBounds(elements[targetIndex]),
      diffType,
      diffAmount,
      level
    };
  }

  generateElements(count) {
    const elements = [];
    for (let i = 0; i < count; i++) {
      const type = this.randomChoice(['circle', 'rect', 'triangle', 'text']);
      elements.push(this.createElement(type, i));
    }
    return elements;
  }

  createElement(type, index) {
    const margin = 40;
    const x = margin + Math.random() * (this.width - margin * 2);
    const y = margin + Math.random() * (this.height - margin * 2);
    const size = 20 + Math.random() * 40;
    const color = this.randomColor();

    return { type, x, y, size, color, rotation: 0, opacity: 1, radius: type === 'rect' ? 4 : 0 };
  }

  applyDiff(element, diffType, amount) {
    const el = { ...element };
    switch (diffType) {
      case DIFF_TYPES.COLOR:
        el.color = this.shiftColor(el.color, amount);
        break;
      case DIFF_TYPES.POSITION:
        el.x += amount;
        el.y += amount * 0.5;
        break;
      case DIFF_TYPES.SIZE:
        el.size += amount;
        break;
      case DIFF_TYPES.ROTATION:
        el.rotation = amount;
        break;
      case DIFF_TYPES.OPACITY:
        el.opacity = Math.max(0.3, el.opacity - amount);
        break;
      case DIFF_TYPES.RADIUS:
        el.radius += amount;
        break;
    }
    return el;
  }

  getDiffType(level) {
    if (level <= 5) return this.randomChoice([DIFF_TYPES.COLOR, DIFF_TYPES.SIZE]);
    if (level <= 10) return this.randomChoice([DIFF_TYPES.COLOR, DIFF_TYPES.POSITION, DIFF_TYPES.SIZE]);
    return this.randomChoice(Object.values(DIFF_TYPES));
  }

  getDiffAmount(level, type) {
    // 差异量随关卡递减
    const base = {
      [DIFF_TYPES.COLOR]: 40,
      [DIFF_TYPES.POSITION]: 20,
      [DIFF_TYPES.SIZE]: 15,
      [DIFF_TYPES.ROTATION]: 30,
      [DIFF_TYPES.OPACITY]: 0.4,
      [DIFF_TYPES.RADIUS]: 10,
      [DIFF_TYPES.SPACING]: 10
    };

    const minValues = {
      [DIFF_TYPES.COLOR]: 5,
      [DIFF_TYPES.POSITION]: 2,
      [DIFF_TYPES.SIZE]: 2,
      [DIFF_TYPES.ROTATION]: 3,
      [DIFF_TYPES.OPACITY]: 0.05,
      [DIFF_TYPES.RADIUS]: 2,
      [DIFF_TYPES.SPACING]: 2
    };

    const decay = 0.85; // 每关衰减系数
    const value = base[type] * Math.pow(decay, level - 1);
    return Math.max(minValues[type], value);
  }

  shiftColor(hexColor, amount) {
    // HSL空间偏移色相
    const hsl = this.hexToHsl(hexColor);
    hsl.h = (hsl.h + amount) % 360;
    return this.hslToHex(hsl);
  }

  getBounds(element) {
    return {
      x: element.x - element.size / 2,
      y: element.y - element.size / 2,
      width: element.size,
      height: element.size
    };
  }

  randomColor() {
    const h = Math.floor(Math.random() * 360);
    const s = 50 + Math.floor(Math.random() * 30);
    const l = 40 + Math.floor(Math.random() * 30);
    return this.hslToHex({ h, s, l });
  }

  hexToHsl(hex) { /* 转换实现 */ }
  hslToHex(hsl) { /* 转换实现 */ }
  randomChoice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
}

module.exports = PuzzleGenerator;
```

### 2.2 Canvas渲染 (utils/shape-renderer.js)

```javascript
class ShapeRenderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  render(elements) {
    elements.forEach(el => {
      this.ctx.save();
      this.ctx.globalAlpha = el.opacity;
      this.ctx.translate(el.x, el.y);
      this.ctx.rotate(el.rotation * Math.PI / 180);

      switch (el.type) {
        case 'circle':
          this.drawCircle(el);
          break;
        case 'rect':
          this.drawRect(el);
          break;
        case 'triangle':
          this.drawTriangle(el);
          break;
      }

      this.ctx.restore();
    });
  }

  drawCircle(el) {
    this.ctx.beginPath();
    this.ctx.arc(0, 0, el.size / 2, 0, Math.PI * 2);
    this.ctx.setFillStyle(el.color);
    this.ctx.fill();
  }

  drawRect(el) {
    const half = el.size / 2;
    if (el.radius > 0) {
      this.roundRect(-half, -half, el.size, el.size, el.radius);
    } else {
      this.ctx.fillRect(-half, -half, el.size, el.size);
    }
    this.ctx.setFillStyle(el.color);
    this.ctx.fill();
  }

  drawTriangle(el) {
    const half = el.size / 2;
    this.ctx.beginPath();
    this.ctx.moveTo(0, -half);
    this.ctx.lineTo(half, half);
    this.ctx.lineTo(-half, half);
    this.ctx.closePath();
    this.ctx.setFillStyle(el.color);
    this.ctx.fill();
  }

  roundRect(x, y, w, h, r) {
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.arcTo(x + w, y, x + w, y + h, r);
    this.ctx.arcTo(x + w, y + h, x, y + h, r);
    this.ctx.arcTo(x, y + h, x, y, r);
    this.ctx.arcTo(x, y, x + w, y, r);
    this.ctx.closePath();
  }
}

module.exports = ShapeRenderer;
```

### 2.3 命中检测 (utils/hit-detection.js)

```javascript
function checkHit(tapX, tapY, targetBounds, tolerance = 20) {
  const expanded = {
    x: targetBounds.x - tolerance,
    y: targetBounds.y - tolerance,
    width: targetBounds.width + tolerance * 2,
    height: targetBounds.height + tolerance * 2
  };

  return (
    tapX >= expanded.x &&
    tapX <= expanded.x + expanded.width &&
    tapY >= expanded.y &&
    tapY <= expanded.y + expanded.height
  );
}

module.exports = { checkHit };
```

## 三、页面布局

```html
<!-- 上下对比布局 -->
<view class="game-page">
  <view class="top-info">
    <text>第{{level}}关</text>
    <view class="timer-bar" style="width:{{timePercent}}%"></view>
    <view class="lives">❤️×{{lives}}</view>
  </view>

  <!-- 原图（上方） -->
  <view class="canvas-wrapper">
    <text class="label">图A</text>
    <canvas canvas-id="original" class="game-canvas"></canvas>
  </view>

  <!-- 改图（下方，可点击） -->
  <view class="canvas-wrapper">
    <text class="label">图B（找不同点击这里）</text>
    <canvas canvas-id="modified" class="game-canvas" bindtap="onCanvasTap"></canvas>
  </view>
</view>
```

## 四、坐标转换

```javascript
// Canvas坐标转换（处理DPR和偏移）
onCanvasTap(e) {
  const query = tt.createSelectorQuery();
  query.select('#modified').boundingClientRect(rect => {
    const dpr = tt.getSystemInfoSync().pixelRatio;
    const tapX = (e.detail.x - rect.left) * dpr;
    const tapY = (e.detail.y - rect.top) * dpr;

    const hit = checkHit(tapX, tapY, this.puzzle.targetBounds);
    if (hit) this.onCorrect();
    else this.onWrong(tapX, tapY);
  }).exec();
}
```

## 五、性能考量

| 项目 | 方案 |
|------|------|
| Canvas尺寸 | 根据屏幕DPR设置，确保清晰 |
| 双Canvas | 两个独立Canvas避免重绘干扰 |
| 元素上限 | 最多15个元素，渲染性能有保障 |
| 关卡切换 | 仅clearRect+重绘，不销毁Canvas |
| 触摸响应 | 包含20px容错区域 |
