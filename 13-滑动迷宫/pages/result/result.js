Page({
  data: {
    won: false,
    moves: 0,
    shortest: 0,
    time: 0,
    size: 5,
    rating: '',
    efficiency: 0
  },

  onLoad(options) {
    const won = options.won === 'true';
    const moves = parseInt(options.moves) || 0;
    const shortest = parseInt(options.shortest) || 1;
    const time = parseInt(options.time) || 0;
    const size = parseInt(options.size) || 5;

    const efficiency = shortest > 0 ? Math.round((shortest / moves) * 100) : 0;
    let rating = '';
    if (!won) {
      rating = '时间耗尽';
    } else if (efficiency >= 95) {
      rating = '完美通关';
    } else if (efficiency >= 80) {
      rating = '优秀';
    } else if (efficiency >= 60) {
      rating = '良好';
    } else {
      rating = '通过';
    }

    this.setData({ won, moves, shortest, time, size, rating, efficiency });
  },

  retry() {
    tt.redirectTo({ url: '/pages/game/game?size=' + this.data.size });
  },

  backHome() {
    tt.reLaunch({ url: '/pages/index/index' });
  }
});
