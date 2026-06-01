const { Ring } = require('../../utils/ring-physics');
const { getItemsLayout } = require('../../utils/items-layout');
const { checkRingEnclosing } = require('../../utils/collision');

Page({
  data: {
    canvasWidth: 375,
    canvasHeight: 600,
    ringsLeft: 10,
    score: 0,
    totalRings: 10,
    gameState: 'ready', // ready, throwing, settling, ended
    message: ''
  },

  ctx: null,
  canvas: null,
  items: [],
  rings: [],
  currentRing: null,
  touchStartX: 0,
  touchStartY: 0,
  touchStartTime: 0,
  animFrame: null,
  caughtItems: [],

  onLoad() {
    const sysInfo = tt.getSystemInfoSync();
    const canvasWidth = sysInfo.windowWidth;
    const canvasHeight = Math.floor(sysInfo.windowHeight * 0.78);
    this.setData({ canvasWidth, canvasHeight });
  },

  onReady() {
    this.setupCanvas();
  },

  setupCanvas() {
    const query = tt.createSelectorQuery();
    query.select('#gameCanvas')
      .node()
      .exec((res) => {
        if (res[0] && res[0].node) {
          const canvas = res[0].node;
          const ctx = canvas.getContext('2d');
          const dpr = tt.getSystemInfoSync().pixelRatio;
          canvas.width = this.data.canvasWidth * dpr;
          canvas.height = this.data.canvasHeight * dpr;
          ctx.scale(dpr, dpr);
          this.ctx = ctx;
          this.canvas = canvas;
          this.initGame();
        }
      });
  },

  initGame() {
    const { canvasWidth, canvasHeight } = this.data;
    this.items = getItemsLayout(canvasWidth, canvasHeight);
    this.rings = [];
    this.caughtItems = [];
    this.prepareRing();
    this.render();
  },

  prepareRing() {
    const { canvasWidth, canvasHeight } = this.data;
    this.currentRing = new Ring(
      canvasWidth / 2,
      canvasHeight - 60,
      22
    );
    this.setData({ gameState: 'ready' });
  },

  onTouchStart(e) {
    if (this.data.gameState !== 'ready') return;
    const touch = e.touches[0];
    this.touchStartX = touch.clientX;
    this.touchStartY = touch.clientY;
    this.touchStartTime = Date.now();
  },

  onTouchEnd(e) {
    if (this.data.gameState !== 'ready') return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - this.touchStartX;
    const dy = touch.clientY - this.touchStartY;

    // Must swipe upward
    if (dy >= -20) return;

    const distance = Math.sqrt(dx * dx + dy * dy);
    const power = Math.min(distance / 3, 18);
    const angle = Math.atan2(dy, dx);

    // Launch ring
    this.currentRing.vx = Math.cos(angle) * power * 0.4;
    this.currentRing.vy = Math.sin(angle) * power;
    this.currentRing.thrown = true;

    this.setData({
      gameState: 'throwing',
      ringsLeft: this.data.ringsLeft - 1
    });

    this.startAnimation();
  },

  startAnimation() {
    const animate = () => {
      if (this.data.gameState !== 'throwing' && this.data.gameState !== 'settling') return;

      this.updateRing();
      this.render();

      if (this.currentRing && !this.currentRing.settled) {
        this.animFrame = this.canvas.requestAnimationFrame(animate);
      } else {
        this.onRingSettled();
      }
    };
    this.animFrame = this.canvas.requestAnimationFrame(animate);
  },

  updateRing() {
    const ring = this.currentRing;
    if (!ring || ring.settled) return;

    const { canvasWidth, canvasHeight } = this.data;

    // Apply gravity
    ring.vy += ring.gravity;

    // Apply velocity
    ring.x += ring.vx;
    ring.y += ring.vy;

    // Apply friction
    ring.vx *= ring.friction;

    // Ground collision (the play area)
    const groundY = canvasHeight * 0.6;
    if (ring.y >= groundY && ring.vy > 0) {
      ring.y = groundY;
      ring.vy = -ring.vy * ring.bounce;
      ring.vx *= 0.8;
      ring.bounceCount++;
    }

    // Wall collision
    if (ring.x - ring.radius < 0) {
      ring.x = ring.radius;
      ring.vx = Math.abs(ring.vx) * ring.bounce;
    }
    if (ring.x + ring.radius > canvasWidth) {
      ring.x = canvasWidth - ring.radius;
      ring.vx = -Math.abs(ring.vx) * ring.bounce;
    }

    // Check if settled
    const speed = Math.sqrt(ring.vx * ring.vx + ring.vy * ring.vy);
    if (speed < 0.5 && ring.bounceCount > 0 && ring.y >= groundY - 5) {
      ring.settled = true;
      ring.y = groundY;
    }

    // Force settle after too many bounces
    if (ring.bounceCount > 6) {
      ring.settled = true;
    }

    this.setData({ gameState: 'settling' });
  },

  onRingSettled() {
    const ring = this.currentRing;
    if (!ring) return;

    // Check if ring caught any item
    let caught = false;
    for (const item of this.items) {
      if (this.caughtItems.includes(item.id)) continue;
      if (checkRingEnclosing(ring, item)) {
        caught = true;
        this.caughtItems.push(item.id);
        const newScore = this.data.score + item.points;
        this.setData({
          score: newScore,
          message: `+${item.points} ${item.emoji}`
        });
        setTimeout(() => this.setData({ message: '' }), 1000);
        break;
      }
    }

    // Save ring in thrown rings list
    this.rings.push({
      x: ring.x,
      y: ring.y,
      radius: ring.radius,
      caught
    });

    // Check if game over
    if (this.data.ringsLeft <= 0) {
      this.endGame();
    } else {
      this.prepareRing();
      this.render();
    }
  },

  endGame() {
    this.setData({ gameState: 'ended' });
    const score = this.data.score;
    const highScore = tt.getStorageSync('ringToss_highScore') || 0;
    if (score > highScore) {
      tt.setStorageSync('ringToss_highScore', score);
    }

    setTimeout(() => {
      tt.navigateTo({
        url: `/pages/result/result?score=${score}&caught=${this.caughtItems.length}&total=${this.items.length}`
      });
    }, 800);
  },

  render() {
    const ctx = this.ctx;
    if (!ctx) return;

    const { canvasWidth, canvasHeight } = this.data;

    // Clear
    ctx.fillStyle = '#1a3d0a';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw ground area
    const groundY = canvasHeight * 0.6;
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(0, groundY - 10, canvasWidth, canvasHeight - groundY + 10);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvasWidth; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, groundY - 10);
      ctx.lineTo(x, canvasHeight);
      ctx.stroke();
    }

    // Draw items
    for (const item of this.items) {
      const caught = this.caughtItems.includes(item.id);
      ctx.font = `${item.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (caught) {
        ctx.globalAlpha = 0.4;
      }
      ctx.fillText(item.emoji, item.x, item.y);
      ctx.globalAlpha = 1.0;

      // Point value label
      ctx.font = '10px sans-serif';
      ctx.fillStyle = caught ? '#666' : '#ffd700';
      ctx.fillText(`${item.points}`, item.x, item.y + item.size / 2 + 10);
    }

    // Draw settled rings
    for (const ring of this.rings) {
      ctx.strokeStyle = ring.caught ? '#ffd700' : 'rgba(255,100,100,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw current ring
    if (this.currentRing) {
      const ring = this.currentRing;
      ctx.strokeStyle = '#ff6b6b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Inner circle
      ctx.strokeStyle = 'rgba(255, 107, 107, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius - 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw throw zone indicator
    if (this.data.gameState === 'ready') {
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(0, canvasHeight - 100, canvasWidth, 100);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('从此处向上滑动投掷', canvasWidth / 2, canvasHeight - 20);
    }
  },

  onUnload() {
    if (this.animFrame && this.canvas) {
      this.canvas.cancelAnimationFrame(this.animFrame);
    }
  }
});
