Page({
  data: {
    nickname: '',
    placeholder: '输入你的昵称',
    canSubmit: false
  },

  onLoad: function() {
    // Check if there's a saved nickname
    var saved = tt.getStorageSync('lastNickname');
    if (saved) {
      this.setData({ nickname: saved, canSubmit: true });
    }
  },

  onInputChange: function(e) {
    var val = e.detail.value.trim();
    this.setData({
      nickname: val,
      canSubmit: val.length > 0
    });
  },

  onSubmit: function() {
    var nickname = this.data.nickname.trim();
    if (!nickname) {
      tt.showToast({ title: '请输入昵称', icon: 'none' });
      return;
    }
    // Save nickname
    tt.setStorageSync('lastNickname', nickname);
    getApp().globalData.nickname = nickname;

    // Navigate to reveal page
    tt.navigateTo({
      url: '/pages/reveal/reveal?nickname=' + encodeURIComponent(nickname)
    });
  },

  onRandomNickname: function() {
    var nicknames = ['小明', '大聪明', '打工人', '干饭王', '睡神', '摸鱼侠', '卷王', '佛系青年', '快乐水', '奶茶控'];
    var random = nicknames[Math.floor(Math.random() * nicknames.length)];
    this.setData({ nickname: random, canSubmit: true });
  }
});
