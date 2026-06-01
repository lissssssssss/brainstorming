# 涂色不出界 - 技术文档

## 一、目录结构

```
20-涂色不出界/
├── pages/
│   ├── index/          # 形状选择
│   ├── game/           # 涂色游戏页
│   └── result/         # 结果页
├── utils/
│   ├── shapes.js           # 形状路径定义
│   ├── mask-generator.js   # 像素Mask生成
│   ├── paint-engine.js     # 涂色引擎
│   ├── coverage-calc.js    # 覆盖率计算
│   └── share.js
└── components/
    └── color-canvas/       # 涂色画布组件
```

## 二、核心模块

### 2.1 形状路径定义 (utils/shapes.js)

```javascript
// 所有形状用路径函数定义，传入Canvas context
const SHAPES = {
  circle: {
    name: '圆形',
    difficulty: 1,
    draw: (ctx, cx, cy, size) => {
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.4, 0, Math.PI * 2);
      ctx.closePath();
    }
  },

  square: {
    name: '方形',
    difficulty: 1,
    draw: (ctx, cx, cy, size) => {
      const half = size * 0.35;
      ctx.beginPath();
      ctx.rect(cx - half, cy - half, half * 2, half * 2);
      ctx.closePath();
    }
  },

  heart: {
    name: '心形',
    difficulty: 2,
    draw: (ctx, cx, cy, size) => {
      const s = size * 0.3;
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.4);
      ctx.bezierCurveTo(cx, cy, cx - s, cy, cx - s, cy + s * 0.3);
      ctx.bezierCurveTo(cx - s, cy + s * 0.7, cx, cy + s * 0.9, cx, cy + s);
      ctx.bezierCurveTo(cx, cy + s * 0.9, cx + s, cy + s * 0.7, cx + s, cy + s * 0.3);
      ctx.bezierCurveTo(cx + s, cy, cx, cy, cx, cy + s * 0.4);
      ctx.closePath();
    }
  },

  star: {
    name: '五角星',
    difficulty: 3,
    draw: (ctx, cx, cy, size) => {
      const outerR = size * 0.35;
      const innerR = outerR * 0.4;
      const points = 5;
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const angle = (i * Math.PI / points) - Math.PI / 2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
  },

  letterA: {
    name: '字母A',
    difficulty: 3,
    draw: (ctx, cx, cy, size) => {
      const s = size * 0.3;
      ctx.beginPath();
      // 外轮廓
      ctx.moveTo(cx, cy - s);
      ctx.lineTo(cx + s * 0.7, cy + s);
      ctx.lineTo(cx + s * 0.4, cy + s);
      ctx.lineTo(cx + s * 0.25, cy + s * 0.3);
      ctx.lineTo(cx - s * 0.25, cy + s * 0.3);
      ctx.lineTo(cx - s * 0.4, cy + s);
      ctx.lineTo(cx - s * 0.7, cy + s);
      ctx.closePath();
    }
  },

  cat: {
    name: '猫咪',
    difficulty: 4,
    draw: (ctx, cx, cy, size) => {
      const s = size * 0.25;
      ctx.beginPath();
      // 简化猫轮廓（头+耳朵）
      ctx.arc(cx, cy, s, 0, Math.PI * 2); // 头
      // 左耳
      ctx.moveTo(cx - s * 0.7, cy - s * 0.5);
      ctx.lineTo(cx - s * 0.9, cy - s * 1.3);
      ctx.lineTo(cx - s * 0.2, cy - s * 0.8);
      // 右耳
      ctx.moveTo(cx + s * 0.7, cy - s * 0.5);
      ctx.lineTo(cx + s * 0.9, cy - s * 1.3);
      ctx.lineTo(cx + s * 0.2, cy - s * 0.8);
      ctx.closePath();
    }
  }
};

module.exports = SHAPES;
```

### 2.2 像素Mask生成 (utils/mask-generator.js)

```javascript
// 将路径转换为像素级布尔mask
// 用于精确判定出界

function generateMask(shape, canvasWidth, canvasHeight) {
  // 在离屏canvas上绘制形状
  const offCtx = tt.createOffscreenCanvas({
    width: canvasWidth,
    height: canvasHeight
  }).getContext('2d');

  // 绘制形状填充
  offCtx.fillStyle = '#000';
  shape.draw(offCtx, canvasWidth / 2, canvasHeight / 2, Math.min(canvasWidth, canvasHeight));
  offCtx.fill();

  // 读取像素数据
  const imageData = offCtx.getImageData(0, 0, canvasWidth, canvasHeight);
  const pixels = imageData.data;

  // 构建布尔mask
  const mask = new Uint8Array(canvasWidth * canvasHeight);
  let totalInShape = 0;

  for (let i = 0; i < mask.length; i++) {
    // alpha通道 > 0 表示在形状内
    mask[i] = pixels[i * 4 + 3] > 0 ? 1 : 0;
    if (mask[i]) totalInShape++;
  }

  return { mask, width: canvasWidth, height: canvasHeight, totalInShape };
}

// 检查笔触是否出界
function isBrushInBounds(mask, x, y, brushRadius) {
  const { width, height } = mask;

  // 检查笔触边缘的采样点（不需要检查每个像素）
  const samples = 12; // 圆周上12个采样点
  for (let i = 0; i < samples; i++) {
    const angle = (i / samples) * Math.PI * 2;
    const sx = Math.round(x + brushRadius * Math.cos(angle));
    const sy = Math.round(y + brushRadius * Math.sin(angle));

    if (sx < 0 || sx >= width || sy < 0 || sy >= height) return false;
    if (!mask.mask[sy * width + sx]) return false;
  }

  return true;
}

module.exports = { generateMask, isBrushInBounds };
```

### 2.3 涂色引擎 (utils/paint-engine.js)

```javascript
class PaintEngine {
  constructor(maskData, ctx) {
    this.maskData = maskData;
    this.ctx = ctx;
    this.paintedPixels = new Uint8Array(maskData.width * maskData.height);
    this.totalPainted = 0;
    this.brushRadius = 15;
    this.isOutOfBounds = false;
    this.lastPoint = null;
  }

  onTouchStart(x, y) {
    if (!this.checkBounds(x, y)) {
      this.isOutOfBounds = true;
      return false;
    }
    this.lastPoint = { x, y };
    this.paint(x, y);
    return true;
  }

  onTouchMove(x, y) {
    if (this.isOutOfBounds) return false;

    if (!this.checkBounds(x, y)) {
      this.isOutOfBounds = true;
      return false;
    }

    // 插值：在上一点和当前点之间填充
    if (this.lastPoint) {
      const dx = x - this.lastPoint.x;
      const dy = y - this.lastPoint.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const steps = Math.max(1, Math.floor(dist / (this.brushRadius * 0.5)));

      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = this.lastPoint.x + dx * t;
        const py = this.lastPoint.y + dy * t;
        this.paint(px, py);
      }
    }

    this.lastPoint = { x, y };
    return true;
  }

  onTouchEnd() {
    this.lastPoint = null;
  }

  paint(x, y) {
    const r = this.brushRadius;
    const { width, height } = this.maskData;

    // 在canvas上绘制
    this.ctx.beginPath();
    this.ctx.arc(x, y, r, 0, Math.PI * 2);
    this.ctx.setFillStyle('rgba(52, 152, 219, 0.8)');
    this.ctx.fill();

    // 更新已涂像素记录
    const minX = Math.max(0, Math.floor(x - r));
    const maxX = Math.min(width - 1, Math.ceil(x + r));
    const minY = Math.max(0, Math.floor(y - r));
    const maxY = Math.min(height - 1, Math.ceil(y + r));

    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const dx = px - x;
        const dy = py - y;
        if (dx * dx + dy * dy <= r * r) {
          const idx = py * width + px;
          if (this.maskData.mask[idx] && !this.paintedPixels[idx]) {
            this.paintedPixels[idx] = 1;
            this.totalPainted++;
          }
        }
      }
    }
  }

  checkBounds(x, y) {
    return isBrushInBounds(this.maskData, Math.round(x), Math.round(y), this.brushRadius);
  }

  getCoverage() {
    return this.totalPainted / this.maskData.totalInShape;
  }

  getCoveragePercent() {
    return (this.getCoverage() * 100).toFixed(1);
  }
}

module.exports = PaintEngine;
```

### 2.4 游戏页

```javascript
const SHAPES = require('../../utils/shapes');
const { generateMask } = require('../../utils/mask-generator');
const PaintEngine = require('../../utils/paint-engine');

Page({
  data: {
    coverage: '0.0',
    isGameOver: false,
    shapeName: '',
    outOfBoundsCount: 0,
    maxOutOfBounds: 3
  },

  onReady() {
    const sys = tt.getSystemInfoSync();
    this.canvasW = sys.windowWidth;
    this.canvasH = sys.windowWidth; // 正方形画布

    this.setupCanvas();
  },

  async setupCanvas() {
    const shapeKey = this.options.shape || 'heart';
    const shape = SHAPES[shapeKey];
    this.setData({ shapeName: shape.name });

    // 生成mask
    this.maskData = generateMask(shape, this.canvasW, this.canvasH);

    // 绘制形状轮廓
    this.outlineCtx = tt.createCanvasContext('outlineCanvas');
    shape.draw(this.outlineCtx, this.canvasW/2, this.canvasH/2, this.canvasW);
    this.outlineCtx.setStrokeStyle('#333');
    this.outlineCtx.setLineWidth(3);
    this.outlineCtx.stroke();
    this.outlineCtx.draw();

    // 涂色层canvas
    this.paintCtx = tt.createCanvasContext('paintCanvas');
    this.engine = new PaintEngine(this.maskData, this.paintCtx);
  },

  onCanvasTouchStart(e) {
    if (this.data.isGameOver) return;
    const { x, y } = this.getCanvasCoords(e);
    const ok = this.engine.onTouchStart(x, y);
    if (!ok) this.onOutOfBounds();
  },

  onCanvasTouchMove(e) {
    if (this.data.isGameOver) return;
    const { x, y } = this.getCanvasCoords(e);
    const ok = this.engine.onTouchMove(x, y);
    if (!ok) this.onOutOfBounds();
    else this.updateCoverage();
  },

  onCanvasTouchEnd() {
    this.engine.onTouchEnd();
    this.engine.isOutOfBounds = false;
    this.paintCtx.draw(true); // 保留已绘制内容
  },

  onOutOfBounds() {
    const count = this.data.outOfBoundsCount + 1;
    tt.vibrateLong();
    this.setData({ outOfBoundsCount: count });

    if (count >= this.data.maxOutOfBounds) {
      this.endGame('outofbounds');
    }
  },

  updateCoverage() {
    const coverage = this.engine.getCoveragePercent();
    this.setData({ coverage });

    if (parseFloat(coverage) >= 100) {
      this.endGame('perfect');
    }
  },

  endGame(reason) {
    this.setData({ isGameOver: true });
    this.paintCtx.draw(true);

    tt.navigateTo({
      url: `/pages/result/result?coverage=${this.data.coverage}&reason=${reason}&shape=${this.options.shape}`
    });
  },

  getCanvasCoords(e) {
    const touch = e.touches[0];
    // 需要减去canvas在页面中的偏移
    return { x: touch.x, y: touch.y };
  }
});
```

## 三、Canvas分层结构

```html
<view class="canvas-container">
  <!-- 底层：形状轮廓 -->
  <canvas canvas-id="outlineCanvas" class="layer outline-layer"></canvas>

  <!-- 中层：涂色层（手指绘制） -->
  <canvas canvas-id="paintCanvas" class="layer paint-layer"
    bindtouchstart="onCanvasTouchStart"
    bindtouchmove="onCanvasTouchMove"
    bindtouchend="onCanvasTouchEnd">
  </canvas>

  <!-- 顶层：UI叠加 -->
  <view class="ui-overlay">
    <text class="coverage-text">{{coverage}}%</text>
  </view>
</view>
```

```css
.canvas-container {
  position: relative;
  width: 100vw;
  height: 100vw;
}

.layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.paint-layer {
  z-index: 2;
}

.outline-layer {
  z-index: 1;
}
```

## 四、性能优化

| 项目 | 方案 |
|------|------|
| Mask计算 | 一次生成，后续只读 |
| 出界检测 | 仅检查圆周12个采样点，非逐像素 |
| 涂色渲染 | 直接Canvas API，不走setData |
| 覆盖率 | 节流计算（touchMove时每100ms算一次） |
| 内存 | Uint8Array比Boolean数组节省内存 |
| 插值 | 快速移动时填充中间点防出现断点 |

## 五、覆盖率计算节流

```javascript
// touchMove高频触发，覆盖率计算要节流
let lastCalcTime = 0;
function throttledUpdateCoverage() {
  const now = Date.now();
  if (now - lastCalcTime < 100) return; // 100ms一次
  lastCalcTime = now;
  this.setData({ coverage: this.engine.getCoveragePercent() });
}
```

## 六、数据存储

```javascript
{
  "records": {
    "circle": { bestCoverage: 99.7, attempts: 5 },
    "heart": { bestCoverage: 95.2, attempts: 3 },
    "star": null
  },
  "unlockedShapes": ["circle", "square", "heart", "star"]
}
```
