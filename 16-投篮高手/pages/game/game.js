const { Basketball } = require('../../utils/ball-physics');
const { Hoop, checkScore } = require('../../utils/hoop');
const { ComboSystem } = require('../../utils/combo-system');

Page({
  data: {
    canvasWidth: 375,
    canvasHeight: 600,
    score: 0,
    timeLeft: 60,
    combo: 0,
    multiplier: 1,
    message: '',
    gameState: 'ready' // ready, aiming, flying, ended
  },

  ctx: null,
  canvas: null,
  ball: null,
  hoop: null,
  comboSystem: null,
  timer: null,
  animFrame: null,
  touchStartX: 0,
  touchStartY: 0,
  aimX: 0,
  aimY: 0,
  isDragging: false,
  shotsTaken: 0,
  shotsScored: 0,
  swishCount: 0,

  onLoad() {
    const sysInfo = tt.getSystemInfoSync();
    const canvasWidth = sysInfo.windowWidth;
    const canvasHeight = Math.floor(sysInfo.windowHeight * 0.8);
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

    this.comboSystem = new ComboSystem();
    this.hoop = new Hoop(canvasWidth / 2, canvasHeight * 0.3, 60);
    this.resetBall();
    this.startTimer();
    this.render();
  },

  resetBall() {
    const { canvasWidth, canvasHeight } = this.data;
    this.ball = new Basketball(canvasWidth / 2, canvasHeight - 80, 15);
    this.ball.active = false;
    this.setData({ gameState: 'ready' });
  },

  startTimer() {
    this.timer = setInterval(() => {
      const timeLeft = this.data.timeLeft - 1;
      if (timeLeft <= 0) {
        this.endGame();
        return;
      }
      this.setData({ timeLeft });
    }, 1000);
  },

  onTouchStart(e) {
    if (this.data.gameState !== 'ready') return;
    const touch = e.touches[0];
    // Check if touch is near ball
    const dx = touch.x - this.ball.x;
    const dy = touch.y - this.ball.y;
    if (Math.sqrt(dx * dx + dy * dy) < 50) {
      this.isDragging = true;
      this.touchStartX = touch.x;
      this.touchStartY = touch.y;
      this.aimX = touch.x;
      this.aimY = touch.y;
      this.setData({ gameState: 'aiming' });
    }
  },

  onTouchMove(e) {
    if (!this.isDragging) return;
    const touch = e.touches[0];
    this.aimX = touch.x;
    this.aimY = touch.y;
    this.render();
  },

  onTouchEnd(e) {
    if (!this.isDragging) return;
    this.isDragging = false;

    const dx = this.ball.x - this.aimX;
    const dy = this.ball.y - this.aimY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 20) {
      this.setData({ gameState: 'ready' });
      this.render();
      return;
    }

    // Launch ball
    const power = Math.min(distance / 12, 16);
    const angle = Math.atan2(dy, dx);

    this.ball.vx = Math.cos(angle) * power;
    this.ball.vy = Math.sin(angle) * power;
    this.ball.active = true;
    this.ball.scored = false;
    this.shotsTaken++;

    this.setData({ gameState: 'flying' });
    this.startBallAnimation();
  },

  startBallAnimation() {
    const animate = () => {
      if (this.data.gameState !== 'flying') return;

      this.ball.update();
      this.checkScoring();
      this.render();

      const { canvasWidth, canvasHeight } = this.data;

      // Check if ball is out of bounds
      if (this.ball.y > canvasHeight + 50 || this.ball.x < -50 || this.ball.x > canvasWidth + 50) {
        if (!this.ball.scored) {
          this.comboSystem.miss();
          this.setData({
            combo: 0,
            multiplier: 1
          });
        }
        this.moveHoop();
        this.resetBall();
        this.render();
        return;
      }

      this.animFrame = this.canvas.requestAnimationFrame(animate);
    };
    this.animFrame = this.canvas.requestAnimationFrame(animate);
  },

  checkScoring() {
    if (this.ball.scored) return;

    const result = checkScore(this.ball, this.hoop);

    if (result.scored) {
      this.ball.scored = true;
      this.shotsScored++;

      const comboResult = this.comboSystem.hit(result.isSwish);
      const basePoints = result.isSwish ? 3 : 2;
      const points = basePoints * comboResult.multiplier;

      if (result.isSwish) {
        this.swishCount++;
        this.setData({ message: `Swish! +${points}` });
      } else {
        this.setData({ message: `+${points}` });
      }

      this.setData({
        score: this.data.score + points,
        combo: comboResult.combo,
        multiplier: comboResult.multiplier
      });

      setTimeout(() => this.setData({ message: '' }), 800);
    }
  },

  moveHoop() {
    const { canvasWidth, canvasHeight } = this.data;
    const combo = this.data.combo;

    // More offset with higher combo
    const maxOffset = Math.min(40 + combo * 8, canvasWidth * 0.35);
    const offset = (Math.random() - 0.5) * 2 * maxOffset;
    const newX = Math.max(50, Math.min(canvasWidth - 50, canvasWidth / 2 + offset));

    this.hoop.x = newX;
  },

  endGame() {
    clearInterval(this.timer);
    if (this.animFrame && this.canvas) {
      this.canvas.cancelAnimationFrame(this.animFrame);
    }
    this.setData({ gameState: 'ended', timeLeft: 0 });

    const score = this.data.score;
    const highScore = tt.getStorageSync('basketball_highScore') || 0;
    if (score > highScore) {
      tt.setStorageSync('basketball_highScore', score);
    }

    setTimeout(() => {
      tt.navigateTo({
        url: `/pages/result/result?score=${score}&shots=${this.shotsTaken}&scored=${this.shotsScored}&swish=${this.swishCount}&maxCombo=${this.comboSystem.maxCombo}`
      });
    }, 500);
  },

  render() {
    const ctx = this.ctx;
    if (!ctx) return;

    const { canvasWidth, canvasHeight, gameState } = this.data;

    // Clear with court background
    ctx.fillStyle = '#0d0d2b';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw court floor
    ctx.fillStyle = '#1a1a3e';
    ctx.fillRect(0, canvasHeight * 0.7, canvasWidth, canvasHeight * 0.3);
    ctx.strokeStyle = 'rgba(255, 140, 0, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, canvasHeight * 0.7);
    ctx.lineTo(canvasWidth, canvasHeight * 0.7);
    ctx.stroke();

    // Draw hoop
    if (this.hoop) {
      const hoop = this.hoop;

      // Backboard
      ctx.fillStyle = '#444';
      ctx.fillRect(hoop.x - 5, hoop.y - 40, 10, 50);

      // Rim
      ctx.strokeStyle = '#ff4500';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(hoop.x - hoop.width / 2, hoop.y);
      ctx.lineTo(hoop.x + hoop.width / 2, hoop.y);
      ctx.stroke();

      // Net (simple)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1;
      const netDepth = 25;
      for (let i = 0; i <= 4; i++) {
        const t = i / 4;
        const nx = hoop.x - hoop.width / 2 + t * hoop.width;
        ctx.beginPath();
        ctx.moveTo(nx, hoop.y);
        ctx.lineTo(hoop.x - hoop.width / 4 + t * hoop.width / 2, hoop.y + netDepth);
        ctx.stroke();
      }
    }

    // Draw aim line (trajectory preview)
    if (gameState === 'aiming' && this.isDragging) {
      const dx = this.ball.x - this.aimX;
      const dy = this.ball.y - this.aimY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const power = Math.min(distance / 12, 16);
      const angle = Math.atan2(dy, dx);

      const vx = Math.cos(angle) * power;
      const vy = Math.sin(angle) * power;

      ctx.strokeStyle = 'rgba(255, 140, 0, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(this.ball.x, this.ball.y);

      // Draw parabolic preview
      for (let t = 1; t <= 20; t++) {
        const px = this.ball.x + vx * t;
        const py = this.ball.y + vy * t + 0.5 * 0.5 * t * t;
        ctx.lineTo(px, py);
        if (py < 0 || py > canvasHeight) break;
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw power indicator
      ctx.fillStyle = `rgba(255, ${Math.max(0, 255 - power * 15)}, 0, 0.8)`;
      ctx.beginPath();
      ctx.arc(this.aimX, this.aimY, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw ball
    if (this.ball) {
      const ball = this.ball;

      // Ball shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(ball.x + 3, ball.y + 3, ball.radius, ball.radius * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ball body
      const gradient = ctx.createRadialGradient(
        ball.x - ball.radius * 0.3,
        ball.y - ball.radius * 0.3,
        0,
        ball.x,
        ball.y,
        ball.radius
      );
      gradient.addColorStop(0, '#ff8c00');
      gradient.addColorStop(1, '#cc5500');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();

      // Ball lines
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ball.x - ball.radius, ball.y);
      ctx.lineTo(ball.x + ball.radius, ball.y);
      ctx.stroke();
    }

    // Draw combo indicator
    if (this.data.combo > 0) {
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${this.data.combo} COMBO x${this.data.multiplier}`, canvasWidth - 10, 20);
    }
  },

  onUnload() {
    if (this.timer) clearInterval(this.timer);
    if (this.animFrame && this.canvas) {
      this.canvas.cancelAnimationFrame(this.animFrame);
    }
  }
});
