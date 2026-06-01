const noteEngine = require('../../utils/note-engine');
const judgeSystem = require('../../utils/judge-system');

const app = getApp();

const GAME_DURATION = 60000; // 60 seconds
const FALL_DURATION = 2000; // 2 seconds to fall

Page({
  data: {
    score: 0,
    combo: 0,
    maxCombo: 0,
    timeDisplay: '60',
    showCountdown: true,
    countdown: 3,
    showJudgment: false,
    judgmentName: '',
    judgmentColor: '',
    visibleNotes: [],
    progressPercent: 0,
    lanes: [0, 1, 2, 3],
    laneButtons: [
      { index: 0, arrow: '←', direction: 'left', active: false },
      { index: 1, arrow: '↓', direction: 'down', active: false },
      { index: 2, arrow: '↑', direction: 'up', active: false },
      { index: 3, arrow: '→', direction: 'right', active: false }
    ]
  },

  bpm: 120,
  notes: [],
  gameStartTime: 0,
  gameActive: false,
  animFrame: null,
  judgmentCounts: { perfect: 0, great: 0, good: 0, miss: 0 },

  onLoad(options) {
    this.bpm = parseInt(options.bpm) || 120;
    this.startCountdown();
  },

  onHide() {
    this.gameActive = false;
    if (this.animFrame) {
      clearInterval(this.animFrame);
      this.animFrame = null;
    }
  },

  onUnload() {
    this.gameActive = false;
    if (this.animFrame) {
      clearInterval(this.animFrame);
      this.animFrame = null;
    }
  },

  startCountdown() {
    let count = 3;
    this.setData({ showCountdown: true, countdown: count });

    const interval = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(interval);
        this.setData({ showCountdown: false });
        this.startGame();
      } else {
        this.setData({ countdown: count });
      }
    }, 1000);
  },

  startGame() {
    this.notes = noteEngine.generateNotes(this.bpm, GAME_DURATION);
    this.gameStartTime = Date.now();
    this.gameActive = true;
    this.judgmentCounts = { perfect: 0, great: 0, good: 0, miss: 0 };

    this.gameLoop();
  },

  gameLoop() {
    this.animFrame = setInterval(() => {
      if (!this.gameActive) {
        clearInterval(this.animFrame);
        return;
      }

      const currentTime = Date.now() - this.gameStartTime;

      // Check game end
      if (currentTime >= GAME_DURATION) {
        this.endGame();
        return;
      }

      // Update time display
      const remaining = Math.max(0, Math.ceil((GAME_DURATION - currentTime) / 1000));
      const progressPercent = (currentTime / GAME_DURATION) * 100;

      // Check missed notes
      const missed = noteEngine.checkMissedNotes(this.notes, currentTime);
      if (missed.length > 0) {
        this.judgmentCounts.miss += missed.length;
        this.setData({ combo: 0 });
        if (missed.length > 0) {
          this.showJudgmentFeedback('Miss', '#ff4757');
        }
      }

      // Get visible notes and calculate positions
      const visible = noteEngine.getVisibleNotes(this.notes, currentTime, FALL_DURATION);
      const visibleNotes = visible.map(note => {
        const y = noteEngine.calculateNotePosition(note, currentTime, 100, FALL_DURATION);
        return { ...note, y };
      });

      this.setData({
        visibleNotes,
        timeDisplay: String(remaining),
        progressPercent
      });
    }, 16); // ~60fps
  },

  onLaneTap(e) {
    if (!this.gameActive) return;

    const lane = parseInt(e.currentTarget.dataset.lane);
    const currentTime = Date.now() - this.gameStartTime;

    // Visual feedback for button
    const buttons = [...this.data.laneButtons];
    buttons[lane].active = true;
    this.setData({ laneButtons: buttons });
    setTimeout(() => {
      buttons[lane].active = false;
      this.setData({ laneButtons: buttons });
    }, 100);

    // Find closest note in this lane
    const note = noteEngine.findClosestNote(this.notes, lane, currentTime);

    if (!note) {
      // No note to hit
      return;
    }

    const timeDiff = currentTime - note.time;
    const judgment = judgeSystem.judge(timeDiff);

    if (judgment.name === 'Miss') {
      // Too far from any note
      return;
    }

    // Mark note as hit
    note.hit = true;

    // Update combo
    let combo = this.data.combo + 1;
    let maxCombo = Math.max(this.data.maxCombo, combo);

    // Calculate score
    const noteScore = judgeSystem.calculateScore(judgment, combo);
    const totalScore = this.data.score + noteScore;

    // Count judgment
    const key = judgment.name.toLowerCase();
    if (this.judgmentCounts[key] !== undefined) {
      this.judgmentCounts[key]++;
    }

    this.setData({
      score: totalScore,
      combo,
      maxCombo
    });

    this.showJudgmentFeedback(judgment.name, judgment.color);
  },

  showJudgmentFeedback(name, color) {
    this.setData({
      showJudgment: true,
      judgmentName: name,
      judgmentColor: color
    });

    setTimeout(() => {
      this.setData({ showJudgment: false });
    }, 300);
  },

  endGame() {
    this.gameActive = false;
    if (this.animFrame) {
      clearInterval(this.animFrame);
    }

    const { score, maxCombo } = this.data;
    const totalNotes = this.notes.length;
    const grade = judgeSystem.getGrade(score, totalNotes);
    const stats = judgeSystem.calculateStats(this.judgmentCounts, maxCombo, totalNotes);

    // Update global records
    if (score > app.globalData.highScore) {
      app.globalData.highScore = score;
    }
    if (maxCombo > app.globalData.bestCombo) {
      app.globalData.bestCombo = maxCombo;
    }

    const params = `score=${score}&maxCombo=${maxCombo}&grade=${grade.grade}&accuracy=${stats.accuracy}&perfect=${stats.perfectCount}&great=${stats.greatCount}&good=${stats.goodCount}&miss=${stats.missCount}&total=${totalNotes}&bpm=${this.bpm}`;

    tt.redirectTo({
      url: `/pages/result/result?${params}`
    });
  }
});
