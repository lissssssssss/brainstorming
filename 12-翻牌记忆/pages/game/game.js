const gameLogic = require('../../utils/game-logic');
const scoring = require('../../utils/scoring');

const app = getApp();

Page({
  data: {
    cards: [],
    rows: 4,
    cols: 4,
    steps: 0,
    timeDisplay: '00:00',
    matchedPairs: 0,
    totalPairs: 0,
    showPreview: false,
    previewCountdown: 3,
    showMatchFeedback: false,
    matchFeedbackText: '',
    matchFeedbackType: '',
    cardWidth: '23%'
  },

  diffId: '4x4',
  flippedCards: [],
  isProcessing: false,
  timerInterval: null,
  startTime: 0,
  elapsedSeconds: 0,

  onLoad(options) {
    const rows = parseInt(options.rows) || 4;
    const cols = parseInt(options.cols) || 4;
    this.diffId = options.id || '4x4';

    const cards = gameLogic.generateCards(rows, cols);
    const totalPairs = (rows * cols) / 2;

    // Calculate card width as percentage minus margin
    const cardWidthPercent = Math.floor(100 / cols) - 2;
    const cardWidth = cardWidthPercent + '%';

    this.setData({
      cards,
      rows,
      cols,
      totalPairs,
      cardWidth
    });

    this.startPreview(rows, cols);
  },

  onUnload() {
    this.stopTimer();
  },

  startPreview(rows, cols) {
    const previewDuration = gameLogic.getPreviewDuration(this.diffId);

    if (previewDuration === 0) {
      // No preview for hardest difficulty
      this.startGameTimer();
      return;
    }

    // Show all cards briefly
    const previewCards = this.data.cards.map(card => ({
      ...card,
      flipped: true
    }));
    this.setData({
      cards: previewCards,
      showPreview: true,
      previewCountdown: Math.ceil(previewDuration / 1000)
    });

    // Countdown
    let countdown = Math.ceil(previewDuration / 1000);
    const countInterval = setInterval(() => {
      countdown--;
      if (countdown <= 0) {
        clearInterval(countInterval);
        // Hide all cards
        const hiddenCards = this.data.cards.map(card => ({
          ...card,
          flipped: false
        }));
        this.setData({
          cards: hiddenCards,
          showPreview: false
        });
        this.startGameTimer();
      } else {
        this.setData({ previewCountdown: countdown });
      }
    }, 1000);
  },

  startGameTimer() {
    this.startTime = Date.now();
    this.timerInterval = setInterval(() => {
      this.elapsedSeconds = Math.floor((Date.now() - this.startTime) / 1000);
      this.setData({
        timeDisplay: scoring.formatTime(this.elapsedSeconds)
      });
    }, 1000);
  },

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  },

  onCardTap(e) {
    if (this.isProcessing) return;

    const index = e.currentTarget.dataset.index;
    const card = this.data.cards[index];

    // Cannot tap already flipped or matched cards
    if (card.flipped || card.matched) return;

    // Flip the card
    const cards = [...this.data.cards];
    cards[index] = { ...cards[index], flipped: true };
    this.setData({ cards });

    this.flippedCards.push(cards[index]);

    // Check if two cards are flipped
    if (this.flippedCards.length === 2) {
      this.isProcessing = true;
      const steps = this.data.steps + 1;
      this.setData({ steps });

      const [card1, card2] = this.flippedCards;

      if (gameLogic.checkMatch(card1, card2)) {
        // Match found
        setTimeout(() => {
          const updatedCards = [...this.data.cards];
          updatedCards[card1.index] = { ...updatedCards[card1.index], matched: true };
          updatedCards[card2.index] = { ...updatedCards[card2.index], matched: true };

          const matchedPairs = this.data.matchedPairs + 1;
          this.setData({
            cards: updatedCards,
            matchedPairs
          });

          this.showFeedback('匹配!', 'success');
          this.flippedCards = [];
          this.isProcessing = false;

          // Check game complete
          if (gameLogic.isGameComplete(updatedCards)) {
            this.onGameComplete();
          }
        }, 300);
      } else {
        // No match - flip back
        this.showFeedback('不匹配', 'fail');
        setTimeout(() => {
          const updatedCards = [...this.data.cards];
          updatedCards[card1.index] = { ...updatedCards[card1.index], flipped: false };
          updatedCards[card2.index] = { ...updatedCards[card2.index], flipped: false };
          this.setData({ cards: updatedCards });
          this.flippedCards = [];
          this.isProcessing = false;
        }, 800);
      }
    }
  },

  showFeedback(text, type) {
    this.setData({
      showMatchFeedback: true,
      matchFeedbackText: text,
      matchFeedbackType: type
    });
    setTimeout(() => {
      this.setData({ showMatchFeedback: false });
    }, 500);
  },

  onGameComplete() {
    this.stopTimer();

    const { steps, totalPairs } = this.data;
    const timeSeconds = this.elapsedSeconds;
    const score = scoring.calculateScore(steps, timeSeconds, totalPairs, this.diffId);
    const starResult = scoring.calculateStars(steps, totalPairs);

    // Update records
    const records = app.globalData.records || {};
    const currentRecord = records[this.diffId];
    if (!currentRecord || steps < currentRecord.bestSteps) {
      records[this.diffId] = { bestSteps: steps, bestTime: timeSeconds };
      app.globalData.records = records;
    }

    setTimeout(() => {
      tt.redirectTo({
        url: `/pages/result/result?steps=${steps}&time=${timeSeconds}&pairs=${totalPairs}&score=${score}&stars=${starResult.stars}&diff=${this.diffId}&efficiency=${starResult.efficiency}`
      });
    }, 800);
  }
});
