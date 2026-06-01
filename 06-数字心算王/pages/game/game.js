const QuestionGenerator = require('../../utils/question-generator.js');
const OptionGenerator = require('../../utils/option-generator.js');

Page({
  data: {
    timeLeft: 60,
    score: 0,
    combo: 0,
    streak: 0,
    questionIndex: 1,
    questionText: '',
    options: [],
    selectedOption: -1,
    isCorrectSelection: false,
    showPenalty: false,
    streakPercent: 0,
    streakHint: '连对5题难度提升'
  },

  difficulty: 2,
  correctAnswer: 0,
  timer: null,
  isProcessing: false,
  totalCorrect: 0,
  totalWrong: 0,
  dynamicDifficulty: 0,

  onLoad(options) {
    this.difficulty = parseInt(options.difficulty) || 2;
    this.dynamicDifficulty = this.difficulty;
    this.generateQuestion();
    this.startTimer();
  },

  onUnload() {
    this.stopTimer();
  },

  startTimer() {
    this.timer = setInterval(() => {
      let timeLeft = this.data.timeLeft - 1;
      if (timeLeft <= 0) {
        timeLeft = 0;
        this.stopTimer();
        this.gameOver();
      }
      this.setData({ timeLeft });
    }, 1000);
  },

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  },

  generateQuestion() {
    const question = QuestionGenerator.generate(this.dynamicDifficulty);
    const options = OptionGenerator.generate(question.answer, this.dynamicDifficulty);

    this.correctAnswer = question.answer;
    this.setData({
      questionText: question.text,
      options: options,
      selectedOption: -1,
      isCorrectSelection: false
    });
  },

  selectOption(e) {
    if (this.isProcessing) return;
    if (this.data.timeLeft <= 0) return;

    this.isProcessing = true;
    const index = e.currentTarget.dataset.index;
    const value = e.currentTarget.dataset.value;
    const isCorrect = Number(value) === this.correctAnswer;

    this.setData({
      selectedOption: index,
      isCorrectSelection: isCorrect
    });

    if (isCorrect) {
      this.handleCorrect();
    } else {
      this.handleWrong();
    }

    setTimeout(() => {
      this.isProcessing = false;
      if (this.data.timeLeft > 0) {
        this.setData({ questionIndex: this.data.questionIndex + 1 });
        this.generateQuestion();
      }
    }, 400);
  },

  handleCorrect() {
    this.totalCorrect++;
    const newStreak = this.data.streak + 1;
    const newCombo = this.data.combo + 1;

    // Combo multiplier: 1x for 1-2, 2x for 3-5, 3x for 6-9, 4x for 10+
    let multiplier = 1;
    if (newCombo >= 10) multiplier = 4;
    else if (newCombo >= 6) multiplier = 3;
    else if (newCombo >= 3) multiplier = 2;

    const points = 10 * multiplier;
    const newScore = this.data.score + points;

    // Dynamic difficulty increase
    if (newStreak > 0 && newStreak % 5 === 0) {
      this.dynamicDifficulty = Math.min(4, this.dynamicDifficulty + 1);
    }

    const streakPercent = Math.min(100, (newStreak % 5) * 20);
    const streakHint = newStreak >= 5 ? '难度已提升!' : `再对${5 - (newStreak % 5)}题难度提升`;

    this.setData({
      score: newScore,
      streak: newStreak,
      combo: newCombo,
      streakPercent,
      streakHint
    });
  },

  handleWrong() {
    this.totalWrong++;
    const newTimeLeft = Math.max(0, this.data.timeLeft - 3);

    this.dynamicDifficulty = Math.max(this.difficulty, this.dynamicDifficulty - 1);

    this.setData({
      timeLeft: newTimeLeft,
      combo: 0,
      streak: 0,
      showPenalty: true,
      streakPercent: 0,
      streakHint: '连对5题难度提升'
    });

    setTimeout(() => {
      this.setData({ showPenalty: false });
    }, 1000);

    if (newTimeLeft <= 0) {
      this.stopTimer();
      this.gameOver();
    }
  },

  gameOver() {
    const highScore = tt.getStorageSync('mathHighScore') || 0;
    if (this.data.score > highScore) {
      tt.setStorageSync('mathHighScore', this.data.score);
    }

    tt.redirectTo({
      url: `/pages/result/result?score=${this.data.score}&correct=${this.totalCorrect}&wrong=${this.totalWrong}&difficulty=${this.difficulty}`
    });
  }
});
