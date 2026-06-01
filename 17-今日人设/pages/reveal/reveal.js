var seedRandom = require('../../utils/seed-random');
var personaData = require('../../utils/persona-data');

Page({
  data: {
    nickname: '',
    revealStep: 0,
    categoryName: '',
    persona: null,
    showResult: false,
    animationClass: ''
  },

  onLoad: function(options) {
    var nickname = decodeURIComponent(options.nickname || '');
    this.setData({ nickname: nickname });
    this.startReveal(nickname);
  },

  startReveal: function(nickname) {
    var that = this;
    var rng = seedRandom.createSeededRandom(nickname);

    // Determine persona
    var categories = Object.keys(personaData.personas);
    var categoryIndex = Math.floor(rng() * categories.length);
    var category = categories[categoryIndex];
    var categoryNames = { work: '职场', social: '社交', fortune: '运势', ability: '能力' };
    var personas = personaData.personas[category];
    var personaIndex = Math.floor(rng() * personas.length);
    var persona = personas[personaIndex];

    // Lucky color
    var luckyColor = personaData.luckyColors[Math.floor(rng() * personaData.luckyColors.length)];
    // Lucky number
    var luckyNumber = Math.floor(rng() * 99) + 1;
    // Daily advice
    var advice = personaData.dailyAdvices[Math.floor(rng() * personaData.dailyAdvices.length)];

    // Store result data
    this.resultData = {
      persona: persona,
      categoryName: categoryNames[category],
      luckyColor: luckyColor,
      luckyNumber: luckyNumber,
      advice: advice,
      nickname: nickname,
      date: seedRandom.getDateString()
    };

    // Animate reveal steps
    var steps = ['正在扫描你的气场...', '分析你的今日能量...', '匹配最佳人设...', '即将揭晓！'];
    var step = 0;

    that.setData({ animationClass: 'fade-in', revealStep: 1 });

    var timer = setInterval(function() {
      step++;
      if (step < steps.length) {
        that.setData({ revealStep: step + 1 });
      } else {
        clearInterval(timer);
        // Store result data in storage to avoid URL length limits
        tt.setStorageSync('resultData', that.resultData);
        tt.redirectTo({
          url: '/pages/result/result'
        });
      }
    }, 800);

    this.revealTimer = timer;
  },

  onUnload: function() {
    if (this.revealTimer) {
      clearInterval(this.revealTimer);
      this.revealTimer = null;
    }
  }
});
