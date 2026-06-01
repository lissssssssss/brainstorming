// Shape definitions using canvas path commands
// Each shape has: id, name, difficulty, drawPath function, and bounds

var shapes = [
  {
    id: 'circle',
    name: '圆形',
    difficulty: 'easy',
    icon: '⭕',
    draw: function(ctx, cx, cy, size) {
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.4, 0, Math.PI * 2);
      ctx.closePath();
    }
  },
  {
    id: 'square',
    name: '方形',
    difficulty: 'easy',
    icon: '⬜',
    draw: function(ctx, cx, cy, size) {
      var half = size * 0.35;
      ctx.beginPath();
      ctx.rect(cx - half, cy - half, half * 2, half * 2);
      ctx.closePath();
    }
  },
  {
    id: 'heart',
    name: '爱心',
    difficulty: 'medium',
    icon: '❤️',
    draw: function(ctx, cx, cy, size) {
      var s = size * 0.012;
      var topY = cy - size * 0.15;
      ctx.beginPath();
      ctx.moveTo(cx, topY + 30 * s);
      ctx.bezierCurveTo(cx, topY + 27 * s, cx - 5 * s, topY + 20 * s, cx - 25 * s, topY + 20 * s);
      ctx.bezierCurveTo(cx - 55 * s, topY + 20 * s, cx - 55 * s, topY + 47.5 * s, cx - 55 * s, topY + 47.5 * s);
      ctx.bezierCurveTo(cx - 55 * s, topY + 70 * s, cx - 35 * s, topY + 91 * s, cx, topY + 110 * s);
      ctx.bezierCurveTo(cx + 35 * s, topY + 91 * s, cx + 55 * s, topY + 70 * s, cx + 55 * s, topY + 47.5 * s);
      ctx.bezierCurveTo(cx + 55 * s, topY + 47.5 * s, cx + 55 * s, topY + 20 * s, cx + 25 * s, topY + 20 * s);
      ctx.bezierCurveTo(cx + 10 * s, topY + 20 * s, cx, topY + 27 * s, cx, topY + 30 * s);
      ctx.closePath();
    }
  },
  {
    id: 'star',
    name: '星星',
    difficulty: 'medium',
    icon: '⭐',
    draw: function(ctx, cx, cy, size) {
      var outerR = size * 0.38;
      var innerR = size * 0.15;
      var points = 5;
      ctx.beginPath();
      for (var i = 0; i < points * 2; i++) {
        var r = i % 2 === 0 ? outerR : innerR;
        var angle = (Math.PI / points) * i - Math.PI / 2;
        var x = cx + r * Math.cos(angle);
        var y = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
  },
  {
    id: 'letterA',
    name: '字母 A',
    difficulty: 'hard',
    icon: '🅰️',
    draw: function(ctx, cx, cy, size) {
      var w = size * 0.35;
      var h = size * 0.45;
      var top = cy - h;
      var bottom = cy + h;
      var thickness = size * 0.08;

      ctx.beginPath();
      // Outer A shape
      ctx.moveTo(cx, top);
      ctx.lineTo(cx + w, bottom);
      ctx.lineTo(cx + w - thickness, bottom);
      ctx.lineTo(cx + w * 0.6 - thickness / 2, cy + h * 0.2);
      ctx.lineTo(cx - w * 0.6 + thickness / 2, cy + h * 0.2);
      ctx.lineTo(cx - w + thickness, bottom);
      ctx.lineTo(cx - w, bottom);
      ctx.closePath();

      // Cut out the inner triangle (using even-odd rule)
      ctx.moveTo(cx, top + thickness * 3);
      ctx.lineTo(cx - w * 0.4 + thickness, cy - h * 0.1);
      ctx.lineTo(cx + w * 0.4 - thickness, cy - h * 0.1);
      ctx.closePath();
    }
  },
  {
    id: 'cat',
    name: '猫咪',
    difficulty: 'hard',
    icon: '🐱',
    draw: function(ctx, cx, cy, size) {
      var s = size * 0.35;
      ctx.beginPath();
      // Body - oval
      ctx.ellipse(cx, cy + s * 0.2, s * 0.7, s * 0.9, 0, 0, Math.PI * 2);
      ctx.closePath();
      // Head
      ctx.moveTo(cx + s * 0.45, cy - s * 0.5);
      ctx.arc(cx, cy - s * 0.7, s * 0.45, 0, Math.PI * 2);
      ctx.closePath();
      // Left ear
      ctx.moveTo(cx - s * 0.35, cy - s * 1.0);
      ctx.lineTo(cx - s * 0.55, cy - s * 1.4);
      ctx.lineTo(cx - s * 0.1, cy - s * 1.05);
      ctx.closePath();
      // Right ear
      ctx.moveTo(cx + s * 0.35, cy - s * 1.0);
      ctx.lineTo(cx + s * 0.55, cy - s * 1.4);
      ctx.lineTo(cx + s * 0.1, cy - s * 1.05);
      ctx.closePath();
    }
  }
];

function getShapeById(id) {
  for (var i = 0; i < shapes.length; i++) {
    if (shapes[i].id === id) return shapes[i];
  }
  return shapes[0];
}

function getShapeList() {
  return shapes.map(function(s) {
    return {
      id: s.id,
      name: s.name,
      difficulty: s.difficulty,
      icon: s.icon
    };
  });
}

module.exports = {
  shapes: shapes,
  getShapeById: getShapeById,
  getShapeList: getShapeList
};
