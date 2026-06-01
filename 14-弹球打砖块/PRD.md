# 弹球打砖块 - 产品需求文档

## 一、产品概述

**产品名称：** 弹球打砖块

**一句话描述：** 经典打砖块重制——瞄准角度发射弹球，消除所有砖块过关，物理弹射+策略角度的完美结合。

**核心玩法：** 从底部发射弹球，弹球碰到砖块消除，碰壁反弹，消除所有砖块过关。每关砖块布局不同。

## 二、目标用户

- 怀旧游戏玩家
- 喜欢物理类休闲游戏的人
- 碎片时间娱乐

## 三、核心功能

### 3.1 游戏流程

```
首页 → 选关/无尽模式 → 拖拽瞄准角度 → 发射弹球 → 物理反弹消砖 → 清空过关 → 下一关
```

### 3.2 游戏模式

| 模式 | 规则 |
|------|------|
| 闯关模式 | 预设关卡，逐关递增难度 |
| 无尽模式 | 每轮新增一行砖块，砖块到底则失败 |
| 限球模式 | 只有N个球，消除尽可能多的砖块 |

### 3.3 砖块类型

| 类型 | 血量 | 颜色 | 特殊 |
|------|------|------|------|
| 普通 | 1 | 绿色 | 无 |
| 坚固 | 2 | 蓝色 | 需击中2次 |
| 钢铁 | 3 | 灰色 | 需击中3次 |
| 爆炸 | 1 | 橙色 | 消除时连带周围 |
| 加球 | 1 | 金色 | 消除后获得+1球 |

### 3.4 物理引擎

```javascript
class Ball {
  constructor(x, y, vx, vy) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.radius = 8;
    this.speed = 600; // px/s
  }
  
  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    
    // 墙壁反弹
    if (this.x <= this.radius || this.x >= screenWidth - this.radius) {
      this.vx = -this.vx;
    }
    if (this.y <= this.radius) {
      this.vy = -this.vy;
    }
    // 到底部则球消失
    if (this.y >= screenHeight) {
      this.active = false;
    }
  }
  
  checkBrickCollision(brick) {
    // AABB碰撞检测 + 反弹方向计算
    const collision = detectCollision(this, brick);
    if (collision) {
      this.bounce(collision.normal);
      brick.hp--;
    }
  }
}
```

### 3.5 瞄准系统

- 手指按住底部，拖拽显示瞄准线
- 虚线显示前两次反弹预测轨迹
- 松手发射

### 3.6 裂变设计

- **关卡分享：** "我卡在第XX关了，你能过吗？"
- **分数PK：** "无尽模式我撑了XX轮"
- **神操作：** 一球连消多块的精彩回放截图
- **怀旧情怀：** "小时候的打砖块你还记得吗？"

## 四、技术方案

### 4.1 游戏循环

```javascript
function gameLoop() {
  const now = performance.now();
  const dt = (now - lastFrame) / 1000;
  lastFrame = now;
  
  // 更新所有球
  balls.forEach(ball => {
    ball.update(dt);
    bricks.forEach(brick => ball.checkBrickCollision(brick));
  });
  
  // 移除死亡球和砖块
  balls = balls.filter(b => b.active);
  bricks = bricks.filter(b => b.hp > 0);
  
  render();
  requestAnimationFrame(gameLoop);
}
```

### 4.2 Canvas渲染

- 使用Canvas 2D上下文
- 60fps渲染循环
- 砖块用填充矩形 + 描边
- 球用arc圆形 + 运动拖尾

### 4.3 关卡数据

```javascript
const levels = [
  { // Level 1
    bricks: [
      [1,1,1,1,1],
      [0,1,1,1,0],
      [0,0,1,0,0],
    ],
    balls: 3
  },
  // ...更多关卡
];
```

## 五、页面设计

### 5.1 游戏页

- 全屏Canvas
- 顶部：砖块区域
- 底部：发射区（瞄准线+角度）
- 左上：关卡数/剩余球数
- 右上：分数

### 5.2 视觉效果

- 砖块消除：碎片爆散动画
- 连消：combo数字飘出
- 球轨迹：淡色拖尾
- 墙壁反弹：闪光特效

### 5.3 结果页

- 关卡完成/失败
- 消除砖块数
- 获得星级
- 下一关/重试/分享

## 六、上瘾机制分析

| 机制 | 说明 |
|------|------|
| 物理满足感 | 看球反弹消砖的解压感 |
| 策略深度 | 角度选择影响结果 |
| 关卡收集 | 想通关所有关卡 |
| 神操作 | 偶尔的连锁消除极其爽快 |
| 怀旧情怀 | 经典游戏的亲切感 |

## 七、开发周期

预计 2-3 天完成开发 + 测试
