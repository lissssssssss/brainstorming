var seedRandom = require('./seed-random');
var personaData = require('./persona-data');

// Render share card on canvas
function renderCard(ctx, cardData, canvasWidth, canvasHeight) {
  var w = canvasWidth;
  var h = canvasHeight;
  var colors = cardData.persona.colors;

  // Background gradient
  var gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(1, colors[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  // Overlay pattern - subtle circles
  ctx.globalAlpha = 0.1;
  for (var i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(
      Math.random() * w,
      Math.random() * h,
      50 + Math.random() * 80,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Card area
  var cardX = 30;
  var cardY = 60;
  var cardW = w - 60;
  var cardH = h - 120;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath();
  ctx.moveTo(cardX + 20, cardY);
  ctx.lineTo(cardX + cardW - 20, cardY);
  ctx.quadraticCurveTo(cardX + cardW, cardY, cardX + cardW, cardY + 20);
  ctx.lineTo(cardX + cardW, cardY + cardH - 20);
  ctx.quadraticCurveTo(cardX + cardW, cardY + cardH, cardX + cardW - 20, cardY + cardH);
  ctx.lineTo(cardX + 20, cardY + cardH);
  ctx.quadraticCurveTo(cardX, cardY + cardH, cardX, cardY + cardH - 20);
  ctx.lineTo(cardX, cardY + 20);
  ctx.quadraticCurveTo(cardX, cardY, cardX + 20, cardY);
  ctx.closePath();
  ctx.fill();

  // Emoji
  ctx.font = '80px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(cardData.persona.emoji, w / 2, cardY + 110);

  // Persona name
  ctx.font = 'bold 36px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(cardData.persona.name, w / 2, cardY + 170);

  // Category
  ctx.font = '18px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('【' + cardData.categoryName + '】', w / 2, cardY + 205);

  // Description
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#ffffff';
  var desc = cardData.persona.desc;
  var maxLineWidth = cardW - 40;
  var lines = wrapText(ctx, desc, maxLineWidth);
  var lineY = cardY + 245;
  for (var j = 0; j < lines.length; j++) {
    ctx.fillText(lines[j], w / 2, lineY);
    lineY += 26;
  }

  // Divider
  var divY = lineY + 20;
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX + 40, divY);
  ctx.lineTo(cardX + cardW - 40, divY);
  ctx.stroke();

  // Lucky info
  var infoY = divY + 40;
  ctx.font = '16px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.textAlign = 'center';
  ctx.fillText('幸运色: ' + cardData.luckyColor.name + '  |  幸运数字: ' + cardData.luckyNumber, w / 2, infoY);

  // Daily advice
  ctx.font = '14px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('💡 ' + cardData.advice, w / 2, infoY + 35);

  // Nickname
  ctx.font = '14px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText(cardData.nickname + ' 的今日人设', w / 2, cardY + cardH - 30);

  // Date
  ctx.font = '12px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillText(cardData.date, w / 2, cardY + cardH - 10);
}

function wrapText(ctx, text, maxWidth) {
  var lines = [];
  var currentLine = '';
  for (var i = 0; i < text.length; i++) {
    var testLine = currentLine + text[i];
    var metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine.length > 0) {
      lines.push(currentLine);
      currentLine = text[i];
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

module.exports = {
  renderCard: renderCard
};
