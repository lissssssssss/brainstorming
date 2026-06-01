/**
 * Canvas maze renderer
 * Draws walls, player ball, end marker, and trail
 */

class MazeRenderer {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
  }

  render(maze, rows, cols, playerPos, endPos, trail) {
    const ctx = this.ctx;
    const cellW = this.width / cols;
    const cellH = this.height / rows;
    const wallThickness = Math.max(1, cellW * 0.08);

    // Clear canvas
    ctx.fillStyle = '#0f0f23';
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw trail
    if (trail && trail.length > 1) {
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)';
      ctx.lineWidth = cellW * 0.3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(
        trail[0].col * cellW + cellW / 2,
        trail[0].row * cellH + cellH / 2
      );
      for (let i = 1; i < trail.length; i++) {
        ctx.lineTo(
          trail[i].col * cellW + cellW / 2,
          trail[i].row * cellH + cellH / 2
        );
      }
      ctx.stroke();
    }

    // Draw end marker
    ctx.fillStyle = '#00ff88';
    ctx.beginPath();
    ctx.arc(
      endPos.col * cellW + cellW / 2,
      endPos.row * cellH + cellH / 2,
      cellW * 0.3,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw end marker glow
    ctx.fillStyle = 'rgba(0, 255, 136, 0.2)';
    ctx.beginPath();
    ctx.arc(
      endPos.col * cellW + cellW / 2,
      endPos.row * cellH + cellH / 2,
      cellW * 0.4,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw walls
    ctx.strokeStyle = '#4a9eff';
    ctx.lineWidth = wallThickness;
    ctx.lineCap = 'round';

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = maze[r][c];
        const x = c * cellW;
        const y = r * cellH;

        if (cell.walls.top) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + cellW, y);
          ctx.stroke();
        }
        if (cell.walls.bottom) {
          ctx.beginPath();
          ctx.moveTo(x, y + cellH);
          ctx.lineTo(x + cellW, y + cellH);
          ctx.stroke();
        }
        if (cell.walls.left) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + cellH);
          ctx.stroke();
        }
        if (cell.walls.right) {
          ctx.beginPath();
          ctx.moveTo(x + cellW, y);
          ctx.lineTo(x + cellW, y + cellH);
          ctx.stroke();
        }
      }
    }

    // Draw player ball
    const px = playerPos.col * cellW + cellW / 2;
    const py = playerPos.row * cellH + cellH / 2;
    const ballRadius = cellW * 0.28;

    // Ball glow
    const gradient = ctx.createRadialGradient(px, py, 0, px, py, ballRadius * 1.5);
    gradient.addColorStop(0, 'rgba(255, 100, 100, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 100, 100, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(px, py, ballRadius * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Ball body
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.arc(px, py, ballRadius, 0, Math.PI * 2);
    ctx.fill();

    // Ball highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(px - ballRadius * 0.3, py - ballRadius * 0.3, ballRadius * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
}

module.exports = { MazeRenderer };
