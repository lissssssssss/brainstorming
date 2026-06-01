/**
 * Prize items layout generator
 * Places emoji prizes at the ground level where the ring settles
 */

function getItemsLayout(canvasWidth, canvasHeight) {
  const groundY = canvasHeight * 0.6;

  const itemDefs = [
    { emoji: '🧸', size: 28, points: 50, id: 'bear' },
    { emoji: '🎁', size: 24, points: 40, id: 'gift' },
    { emoji: '🏆', size: 22, points: 80, id: 'trophy' },
    { emoji: '💎', size: 18, points: 100, id: 'diamond' },
    { emoji: '🎈', size: 26, points: 30, id: 'balloon' },
    { emoji: '🍭', size: 20, points: 60, id: 'candy' },
    { emoji: '⭐', size: 16, points: 120, id: 'star' },
    { emoji: '🎪', size: 30, points: 20, id: 'circus' }
  ];

  const items = [];
  const cols = 4;
  const rows = 2;
  const cellW = canvasWidth / cols;
  // Items are arranged in rows near the ground level
  const rowSpacing = 50;
  const startY = groundY - rowSpacing * (rows - 1) / 2;

  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (idx >= itemDefs.length) break;
      const def = itemDefs[idx];

      // Small random offset within cell, but keep near ground level
      const offsetX = (Math.random() - 0.5) * cellW * 0.3;
      const offsetY = (Math.random() - 0.5) * 16;

      items.push({
        id: def.id,
        emoji: def.emoji,
        size: def.size,
        points: def.points,
        x: cellW * (c + 0.5) + offsetX,
        y: startY + r * rowSpacing + offsetY,
        itemRadius: def.size / 2
      });

      idx++;
    }
  }

  return items;
}

module.exports = { getItemsLayout };
