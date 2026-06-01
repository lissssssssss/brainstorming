const QuizManager = require('../../utils/quiz-manager.js');

Page({
  data: {
    score: 0,
    hintsLeft: 3,
    currentIndex: 0,
    currentEmoji: '',
    options: [],
    selectedIndex: -1,
    isCorrect: false,
    answered: false,
    hintText: '',
    showExplanation: false,
    correctAnswer: '',
    explanation: '',
    eliminatedOptions: {}
  },

  quizManager: null,
  currentQuestion: null,

  onLoad() {
    this.quizManager = new QuizManager();
    this.loadQuestion();
  },

  loadQuestion() {
    const question = this.quizManager.getNextQuestion();
    if (!question) {
      // All questions used, game over with success
      this.gameOver(true);
      return;
    }

    this.currentQuestion = question;
    this.setData({
      currentEmoji: question.emoji,
      options: question.options,
      selectedIndex: -1,
      isCorrect: false,
      answered: false,
      hintText: '',
      showExplanation: false,
      correctAnswer: question.answer,
      explanation: question.explanation,
      eliminatedOptions: {}
    });
  },

  selectOption(e) {
    if (this.data.answered) return;

    const index = e.currentTarget.dataset.index;

    // Check if eliminated
    if (this.data.eliminatedOptions[index]) return;

    const selectedAnswer = this.data.options[index];
    const isCorrect = selectedAnswer === this.currentQuestion.answer;

    this.setData({
      selectedIndex: index,
      isCorrect: isCorrect,
      answered: true,
      showExplanation: true
    });

    if (isCorrect) {
      this.quizManager.recordCorrect();
      const newScore = this.data.score + 1;
      this.setData({ score: newScore });

      // Auto-advance after 2 seconds
      setTimeout(() => {
        this.setData({
          currentIndex: this.data.currentIndex + 1
        });
        this.loadQuestion();
      }, 2000);
    } else {
      this.quizManager.recordWrong();
      // Game over after delay
      setTimeout(() => {
        this.gameOver(false);
      }, 2500);
    }
  },

  useHint(e) {
    if (this.data.hintsLeft <= 0) {
      tt.showToast({ title: '提示次数已用完', icon: 'none' });
      return;
    }
    if (this.data.answered) return;

    const type = e.currentTarget.dataset.type;
    let used = false;

    switch (type) {
      case 'eliminate':
        used = this.eliminateOption();
        break;
      case 'meaning':
        used = this.showMeaning();
        break;
      case 'firstchar':
        used = this.showFirstChar();
        break;
    }

    if (used) {
      this.setData({ hintsLeft: this.data.hintsLeft - 1 });
    }
  },

  eliminateOption() {
    const correctAnswer = this.currentQuestion.answer;
    const options = this.data.options;
    const eliminated = { ...this.data.eliminatedOptions };

    // Find a wrong option that hasn't been eliminated
    const wrongIndices = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i] !== correctAnswer && !eliminated[i]) {
        wrongIndices.push(i);
      }
    }

    if (wrongIndices.length === 0) {
      tt.showToast({ title: '没有可排除的选项', icon: 'none' });
      return false;
    }

    const randomIndex = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
    eliminated[randomIndex] = true;
    this.setData({ eliminatedOptions: eliminated });
    return true;
  },

  showMeaning() {
    if (this.data.hintText && this.data.hintText.includes('释义')) {
      tt.showToast({ title: '已使用过此提示', icon: 'none' });
      return false;
    }
    const explanation = this.currentQuestion.explanation;
    // Show partial explanation
    const shortExplanation = explanation.substring(0, Math.min(15, explanation.length)) + '...';
    this.setData({ hintText: '释义: ' + shortExplanation });
    return true;
  },

  showFirstChar() {
    if (this.data.hintText && this.data.hintText.includes('首字')) {
      tt.showToast({ title: '已使用过此提示', icon: 'none' });
      return false;
    }
    const firstChar = this.currentQuestion.answer.charAt(0);
    this.setData({ hintText: '首字: ' + firstChar });
    return true;
  },

  gameOver(allDone) {
    const score = this.data.score;
    const highScore = tt.getStorageSync('emojiHighScore') || 0;
    if (score > highScore) {
      tt.setStorageSync('emojiHighScore', score);
    }

    tt.redirectTo({
      url: `/pages/result/result?score=${score}&total=${this.data.currentIndex + (this.data.isCorrect ? 0 : 1)}&allDone=${allDone ? 1 : 0}`
    });
  }
});
