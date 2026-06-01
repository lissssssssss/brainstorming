const { Ball } = require('../../utils/physics');
const { checkBallBrickCollision, checkBallPaddleCollision } = require('../../utils/collision');
const { getLevelConfig } = require('../../utils/levels');

Page({
  data: {
    level: 1,
    score: 0,
    lives: 3,
    canvasWidth: 375,
    canvasHeight: 600,
    gameState: 'aiming', // aiming, playing, paused, won, lost
    bricksLeft: 0
  },

  ball: null,
  bricks: [],
  paddle: { x: 0, y: 0, width: 80, height: 12 },
  ctx: null,
  animFrame: null,
  aimAngle: -Math.PI / 2,
  touchX: 0,
  lastTime: 0,

  onLoad(options) {
    const level = parseInt(options.level) || 1;
    const sysInfo = tt.getSystemInfoSync();
    const canvasWidth = sysInfo.windowWidth;
    const canvasHeight = Math.floor(sysInfo.windowHeight * 0.78);

    this.setData({ level, canvasWidth, canvasHeight });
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
          this.initLevel();
        }
      });
  },

  initLevel() {
    const { canvasWidth, canvasHeight, level } = this.data;
    const config = getLevelConfig(level, canvasWidth, canvasHeight);

    this.bricks = config.bricks;
    this.paddle = {
      x: canvasWidth / 2 - 40,
      y: canvasHeight - 40,
      width: 80,
      height: 12
    };

    this.ball = new Ball(
      canvasWidth / 2,
      this.paddle.y - 10,
      6,
      config.ballSpeed
    );

    this.setData({
      gameState: 'aiming',
      bricksLeft: this.bricks.length,
      lives: 3,
      score: 0
    });

    this.render();
  },

  onTouchStart(e) {
    const touch = e.touches[0];
    this.touchX = touch.clientX;
  },

  onTouchMove(e) {
    const touch = e.touches[0];
    const { canvasWidth, canvasHeight, gameState } = this.data;

    if (gameState === 'aiming') {
      const ballX = this.ball.x;
      const ballY = this.ball.y;
      const dx = touch.clientX - ballX;
      const dy = touch.clientY - ballY;
      this.aimAngle = Math.atan2(dy, dx);
      // Constrain to upper half
      if (this.aimAngle > -0.1) this.aimAngle = -0.1;
      if (this.aimAngle < -Math.PI + 0.1) this.aimAngle = -Math.PI + 0.1;
      this.render();
    } else if (gameState === 'playing') {
      // Move paddle
      this.paddle.x = touch.clientX - this.paddle.width / 2;
      if (this.paddle.x < 0) this.paddle.x = 0;
      if (this.paddle.x + this.paddle.width > canvasWidth) {
        this.paddle.x = canvasWidth - this.paddle.width;
      }
    }
  },

  onTouchEnd(e) {
    if (this.data.gameState === 'aiming') {
      this.launchBall();
    }
  },

  launchBall() {
    const speed = this.ball.speed;
    this.ball.vx = Math.cos(this.aimAngle) * speed;
    this.ball.vy = Math.sin(this.aimAngle) * speed;
    this.setData({ gameState: 'playing' });
    this.lastTime = Date.now();
    this.gameLoop();
  },

  gameLoop() {
    if (this.data.gameState !== 'playing') return;

    const now = Date.now();
    const dt = Math.min((now - this.lastTime) / 16.67, 2); // normalize to 60fps
    this.lastTime = now;

    this.update(dt);
    this.render();

    this.animFrame = this.canvas.requestAnimationFrame(() => this.gameLoop());
  },

  update(dt) {
    const { canvasWidth, canvasHeight } = this.data;
    const ball = this.ball;

    // Move ball
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // Normalize speed to prevent drift
    const currentSpeed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    if (Math.abs(currentSpeed - ball.speed) > 0.1) {
      const ratio = ball.speed / currentSpeed;
      ball.vx *= ratio;
      ball.vy *= ratio;
    }

    // Wall collision
    if (ball.x - ball.radius <= 0) {
      ball.x = ball.radius;
      ball.vx = Math.abs(ball.vx);
    }
    if (ball.x + ball.radius >= canvasWidth) {
      ball.x = canvasWidth - ball.radius;
      ball.vx = -Math.abs(ball.vx);
    }
    if (ball.y - ball.radius <= 0) {
      ball.y = ball.radius;
      ball.vy = Math.abs(ball.vy);
    }

    // Ball fell below
    if (ball.y + ball.radius >= canvasHeight) {
      this.loseLife();
      return;
    }

    // Paddle collision
    if (checkBallPaddleCollision(ball, this.paddle)) {
      const hitPos = (ball.x - this.paddle.x) / this.paddle.width;
      const angle = -Math.PI * (0.15 + hitPos * 0.7);
      ball.vx = Math.cos(angle) * ball.speed;
      ball.vy = Math.sin(angle) * ball.speed;
      ball.y = this.paddle.y - ball.radius;
    }

    // Brick collision
    for (let i = this.bricks.length - 1; i >= 0; i--) {
      const brick = this.bricks[i];
      if (brick.destroyed) continue;

      const collision = checkBallBrickCollision(ball, brick);
      if (collision) {
        brick.hp--;
        if (brick.hp <= 0) {
          brick.destroyed = true;
          this.setData({
            score: this.data.score + brick.points,
            bricksLeft: this.data.bricksLeft - 1
          });
        }

        // Bounce based on collision side
        if (collision === 'top' || collision === 'bottom') {
          ball.vy = -ball.vy;
        } else {
          ball.vx = -ball.vx;
        }
        break; // Only one collision per frame
      }
    }

    // Check win
    if (this.data.bricksLeft <= 0) {
      this.winLevel();
    }
  },

  loseLife() {
    const lives = this.data.lives - 1;
    if (lives <= 0) {
      this.setData({ lives: 0, gameState: 'lost' });
      this.endGame(false);
    } else {
      this.setData({ lives, gameState: 'aiming' });
      this.ball.x = this.data.canvasWidth / 2;
      this.ball.y = this.paddle.y - 10;
      this.ball.vx = 0;
      this.ball.vy = 0;
      this.render();
    }
  },

  winLevel() {
    this.setData({ gameState: 'won' });
    this.endGame(true);
  },

  endGame(won) {
    if (this.animFrame) {
      this.canvas.cancelAnimationFrame(this.animFrame);
    }
    const score = this.data.score;
    const highScore = tt.getStorageSync('brickBreaker_highScore') || 0;
    if (score > highScore) {
      tt.setStorageSync('brickBreaker_highScore', score);
    }

    setTimeout(() => {
      tt.navigateTo({
        url: `/pages/result/result?won=${won}&score=${score}&level=${this.data.level}`
      });
    }, 500);
  },

  render() {
    const ctx = this.ctx;
    if (!ctx) return;

    const { canvasWidth, canvasHeight, gameState } = this.data;

    // Clear
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw bricks
    for (const brick of this.bricks) {
      if (brick.destroyed) continue;
      const colors = ['#ff6b6b', '#ffa502', '#7bed9f'];
      ctx.fillStyle = colors[brick.hp - 1] || '#ff6b6b';
      ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);

      // HP indicator for hp > 1
      if (brick.hp > 1) {
        ctx.fillStyle = '#fff';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(brick.hp.toString(), brick.x + brick.width / 2, brick.y + brick.height / 2 + 4);
      }
    }

    // Draw paddle
    ctx.fillStyle = '#b388ff';
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height, 6);
    } else {
      ctx.rect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);
    }
    ctx.fill();

    // Draw ball
    const ball = this.ball;
    if (ball) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();

      // Ball glow
      ctx.shadowColor = '#b388ff';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Aim line
    if (gameState === 'aiming' && ball) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(ball.x, ball.y);
      ctx.lineTo(
        ball.x + Math.cos(this.aimAngle) * 100,
        ball.y + Math.sin(this.aimAngle) * 100
      );
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Lives display
    ctx.fillStyle = '#ff6b9d';
    for (let i = 0; i < this.data.lives; i++) {
      ctx.beginPath();
      ctx.arc(20 + i * 20, canvasHeight - 15, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  onHide() {
    if (this.data.gameState === 'playing') {
      this.setData({ gameState: 'paused' });
    }
    if (this.animFrame && this.canvas) {
      this.canvas.cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }
  },

  onUnload() {
    if (this.animFrame && this.canvas) {
      this.canvas.cancelAnimationFrame(this.animFrame);
    }
  }
});
