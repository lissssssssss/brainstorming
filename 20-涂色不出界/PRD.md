# 涂色不出界 - 产品需求文档

## 一、产品概述

**产品名称：** 涂色不出界

**一句话描述：** 在指定区域内涂满颜色，手指不能超出边界——涂色面积越接近100%分数越高，出界即失败。

**核心玩法：** 给定一个形状轮廓，玩家手指在区域内涂色，需要尽量涂满但不能超出边界。

## 二、目标用户

- 喜欢解压/治愈类游戏的用户
- 追求完美的强迫症用户
- 全年龄段

## 三、核心功能

### 3.1 游戏流程

```
首页 → 选形状 → 开始涂色 → 手指滑动涂色 → 出界判定/涂满判定 → 结果(覆盖率百分比)
```

### 3.2 模式设计

| 模式 | 规则 |
|------|------|
| 经典模式 | 出界立即结束，统计已涂百分比 |
| 限时模式 | 30秒内尽量涂满，出界扣分不结束 |
| 完美模式 | 必须涂满95%以上才算通关，出界3次结束 |
| 挑战模式 | 形状越来越小/复杂 |

### 3.3 形状难度

| 难度 | 形状类型 | 面积 |
|------|----------|------|
| ★ | 大圆形、大方形 | 大 |
| ★★ | 星形、心形 | 中 |
| ★★★ | 字母、数字 | 中 |
| ★★★★ | 动物轮廓 | 中小 |
| ★★★★★ | 复杂图案、细长区域 | 小 |

### 3.4 形状数据

```javascript
// 使用Path2D定义形状（或Canvas路径）
const shapes = {
  circle: (ctx, cx, cy, r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
  },
  heart: (ctx, cx, cy, size) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * 0.3);
    ctx.bezierCurveTo(cx, cy, cx - size, cy, cx - size, cy + size * 0.3);
    ctx.bezierCurveTo(cx - size, cy + size * 0.6, cx, cy + size * 0.8, cx, cy + size);
    ctx.bezierCurveTo(cx, cy + size * 0.8, cx + size, cy + size * 0.6, cx + size, cy + size * 0.3);
    ctx.bezierCurveTo(cx + size, cy, cx, cy, cx, cy + size * 0.3);
    ctx.closePath();
  },
  star: (ctx, cx, cy, outerR, innerR, points) => {
    // 多角星绘制
  }
};
```

### 3.5 核心算法

```javascript
class ColoringGame {
  constructor(shape, canvasWidth, canvasHeight) {
    // 创建形状mask（哪些像素在区域内）
    this.shapeMask = this.createShapeMask(shape);
    // 涂色画布
    this.colorCanvas = createOffscreenCanvas(canvasWidth, canvasHeight);
    this.totalPixels = this.countPixelsInShape();
    this.coloredPixels = 0;
  }
  
  onTouchMove(x, y) {
    const brushRadius = 15;
    
    // 检查笔触是否出界
    if (!this.isBrushInBounds(x, y, brushRadius)) {
      this.onOutOfBounds();
      return;
    }
    
    // 涂色
    this.paint(x, y, brushRadius);
    this.updateCoverage();
  }
  
  isBrushInBounds(x, y, radius) {
    // 检查笔触圆形范围内的所有像素是否都在shape内
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dy = -radius; dy <= radius; dy++) {
        if (dx*dx + dy*dy <= radius*radius) {
          if (!this.shapeMask[y+dy]?.[x+dx]) {
            return false;
          }
        }
      }
    }
    return true;
  }
  
  updateCoverage() {
    // 计算已涂色面积占比
    this.coloredPixels = this.countColoredPixels();
    this.coverage = this.coloredPixels / this.totalPixels;
  }
}
```

### 3.6 裂变设计

- **完美主义：** "我涂了99.7%没出界！你能更高吗？"
- **百分比PK：** 同一形状比覆盖率
- **形状挑战：** "这个五角星你能涂满吗？"分享形状轮廓
- **强迫症友好：** "满足强迫症的涂色游戏"

## 四、技术方案

### 4.1 Canvas双层结构

- 底层Canvas：形状轮廓（不可修改）
- 上层Canvas：涂色层（手指绘制）
- 实时计算涂色层与形状的重叠

### 4.2 出界检测优化

```javascript
// 使用像素级mask而非实时路径计算
// 预计算shape的像素mask（boolean二维数组）
function createShapeMask(shapePath, width, height) {
  const offscreen = new OffscreenCanvas(width, height);
  const ctx = offscreen.getContext('2d');
  ctx.fillStyle = 'black';
  ctx.fill(shapePath);
  
  const imageData = ctx.getImageData(0, 0, width, height);
  const mask = [];
  for (let y = 0; y < height; y++) {
    mask[y] = [];
    for (let x = 0; x < width; x++) {
      mask[y][x] = imageData.data[(y * width + x) * 4 + 3] > 0;
    }
  }
  return mask;
}
```

### 4.3 性能优化

- 笔触采用增量渲染（只画新的部分）
- 覆盖率计算节流（每100ms计算一次）
- 出界检测只检查笔触边缘像素

## 五、页面设计

### 5.1 游戏页

- 全屏白色背景
- 中心：形状轮廓（黑色边框）
- 内部：已涂色区域（彩色）
- 顶部浮层：覆盖率百分比（实时更新）
- 底部：画笔大小选择（可选）

### 5.2 视觉效果

- 涂色：手指轨迹有笔触纹理
- 接近边界：边缘变红色警告
- 出界瞬间：震动 + 红色闪烁 + 出界点标记
- 涂满100%：金色全屏动画

### 5.3 结果页

- 覆盖率百分比（大字）
- 形状缩略图（展示涂色效果）
- 评级（S: 99%+, A: 95%+, B: 85%+, C: 70%+）
- "距离完美只差X%"
- 再来/下一个形状/分享

## 六、上瘾机制分析

| 机制 | 说明 |
|------|------|
| 完美追求 | 100%的诱惑让人反复尝试 |
| 解压属性 | 涂色本身就是放松活动 |
| 精度挑战 | 边缘部分考验手部精度 |
| 强迫症满足 | 涂满的那一刻极度治愈 |
| 形状收集 | 想解锁所有形状的收集欲 |

## 七、开发周期

预计 2 天完成开发 + 测试
