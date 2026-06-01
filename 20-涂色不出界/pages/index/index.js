var shapes = require('../../utils/shapes');

Page({
  data: {
    shapeList: []
  },

  onLoad: function() {
    this.setData({ shapeList: shapes.getShapeList() });
  },

  onSelectShape: function(e) {
    var shapeId = e.currentTarget.dataset.id;
    getApp().globalData.selectedShape = shapeId;
    tt.navigateTo({
      url: '/pages/game/game?shape=' + shapeId
    });
  }
});
