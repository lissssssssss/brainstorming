const { generateMaze } = require('../../utils/maze-generator');
const { bfsShortestPath } = require('../../utils/pathfinding');
const { MazeRenderer } = require('../../utils/renderer');

Page({
  data: {
    size: 5,
    timeLimit: 60,
    timeLeft: 60,
    moves: 0,
    started: false,
    canvasWidth: 300,
    canvasHeight: 300
  },

  maze: null,
  playerPos: { row: 0, col: 0 },
  endPos: { row: 0, col: 0 },
  trail: [],
  renderer: null,
  timer: null,
  touchStartX: 0,
  touchStartY: 0,
  shortestPath: 0,
  animFrame: null,

  onLoad(options) {
    const size = parseInt(options.size) || 5;
    const timeLimit = parseInt(options.timeLimit) || 60;

    const sysInfo = tt.getSystemInfoSync();
    const canvasWidth = Math.floor(sysInfo.windowWidth * 0.92);
    const canvasHeight = canvasWidth;

    this.setData({
      size,
      timeLimit,
      timeLeft: timeLimit,
      canvasWidth,
      canvasHeight
    });

    this.initGame();
  },

  onReady() {
    this.setupCanvas();
  },

  initGame() {
    const { size } = this.data;
    this.maze = generateMaze(size, size);
    this.playerPos = { row: 0, col: 0 };
    this.endPos = { row: size - 1, col: size - 1 };
    this.trail = [{ row: 0, col: 0 }];

    const path = bfsShortestPath(this.maze, this.playerPos, this.endPos);
    this.shortestPath = path ? path.length - 1 : size * 2;

    this.setData({ moves: 0, started: false, timeLeft: this.data.timeLimit });
  },

  setupCanvas() {
    const query = tt.createSelectorQuery();
    query.select('#mazeCanvas')
      .node()
      .exec((res) => {
        if (res[0] && res[0].node) {
          const canvas = res[0].node;
          const ctx = canvas.getContext('2d');
          const dpr = tt.getSystemInfoSync().pixelRatio;
          canvas.width = this.data.canvasWidth * dpr;
          canvas.height = this.data.canvasHeight * dpr;
          ctx.scale(dpr, dpr);

          this.renderer = new MazeRenderer(ctx, this.data.canvasWidth, this.data.canvasHeight);
          this.render();
        }
      });
  },

  render() {
    if (!this.renderer || !this.maze) return;
    this.renderer.render(
      this.maze,
      this.data.size,
      this.data.size,
      this.playerPos,
      this.endPos,
      this.trail
    );
  },

  startTimer() {
    if (this.timer) return;
    this.setData({ started: true });
    this.timer = setInterval(() => {
      const timeLeft = this.data.timeLeft - 1;
      if (timeLeft <= 0) {
        this.clearTimer();
        this.gameOver(false);
        return;
      }
      this.setData({ timeLeft });
    }, 1000);
  },

  clearTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  },

  onTouchStart(e) {
    const touch = e.touches[0];
    this.touchStartX = touch.clientX;
    this.touchStartY = touch.clientY;
  },

  onTouchEnd(e) {
    const touch = e.changedTouches[0];
    const dx = touch.clientX - this.touchStartX;
    const dy = touch.clientY - this.touchStartY;

    const minSwipe = 20;
    if (Math.abs(dx) < minSwipe && Math.abs(dy) < minSwipe) return;

    if (!this.data.started) {
      this.startTimer();
    }

    let dRow = 0, dCol = 0;
    if (Math.abs(dx) > Math.abs(dy)) {
      dCol = dx > 0 ? 1 : -1;
    } else {
      dRow = dy > 0 ? 1 : -1;
    }

    this.movePlayer(dRow, dCol);
  },

  movePlayer(dRow, dCol) {
    if (!this.maze) return;

    const { row, col } = this.playerPos;
    const newRow = row + dRow;
    const newCol = col + dCol;
    const { size } = this.data;

    if (newRow < 0 || newRow >= size || newCol < 0 || newCol >= size) return;

    const cell = this.maze[row][col];
    if (dRow === -1 && cell.walls.top) return;
    if (dRow === 1 && cell.walls.bottom) return;
    if (dCol === -1 && cell.walls.left) return;
    if (dCol === 1 && cell.walls.right) return;

    this.playerPos = { row: newRow, col: newCol };
    this.trail.push({ row: newRow, col: newCol });
    this.setData({ moves: this.data.moves + 1 });

    this.render();

    if (newRow === this.endPos.row && newCol === this.endPos.col) {
      this.clearTimer();
      this.gameOver(true);
    }
  },

  gameOver(won) {
    const timeUsed = this.data.timeLimit - this.data.timeLeft;
    tt.navigateTo({
      url: `/pages/result/result?won=${won}&moves=${this.data.moves}&shortest=${this.shortestPath}&time=${timeUsed}&size=${this.data.size}`
    });
  },

  onUnload() {
    this.clearTimer();
  }
});
