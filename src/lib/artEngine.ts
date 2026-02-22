const PALETTES = {
  urban:  [['#1a1a2e','#16213e','#0f3460','#C084FC'],['#2c003e','#1a1a2e','#e94560','#533483']],
  nature: [['#1a472a','#2d6a4f','#40916c','#74c69d'],['#05668d','#028090','#00b4d8','#90e0ef']],
  food:   [['#7b2d00','#c44b00','#ff6b35','#ffd700'],['#3d0000','#8b1a1a','#dc143c','#ff6b6b']],
  night:  [['#000033','#000080','#4b0082','#9400d3'],['#0d0d0d','#1a0a2e','#4a0080','#C084FC']],
  people: [['#2d0016','#7c1e47','#c9507a','#ffb7c5'],['#1a001a','#4d0033','#9e004d','#ff80ab']],
  arch:   [['#1a1000','#3d2800','#8b6914','#ffd700'],['#2a1500','#5c2d00','#cd853f','#ffa500']],
  travel: [['#000428','#004e92','#0077b6','#90e0ef'],['#03045e','#023e8a','#0077b6','#00b4d8']],
  cafe:   [['#001219','#005f73','#0a9396','#94d2bd'],['#002d3b','#006475','#0a9396','#76c893']],
};

export type PaletteKey = keyof typeof PALETTES;

function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return (s >>> 0) / 4294967295;
  };
}

export function paintArt(canvas: HTMLCanvasElement, seed: number, palette: PaletteKey) {
  const r = rng(seed);
  const W = canvas.width, H = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const pal = PALETTES[palette];
  const cols = pal[Math.floor(r() * pal.length)];
  const style = ['landscape', 'abstract', 'texture'][seed % 3];

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, cols[0]);
  bg.addColorStop(0.6, cols[1]);
  bg.addColorStop(1, cols[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (style === 'landscape') {
    for (let layer = 3; layer >= 0; layer--) {
      const alpha = Math.round((0.25 + layer * 0.17) * 255).toString(16).padStart(2, '0');
      ctx.fillStyle = cols[layer] + alpha;
      ctx.beginPath();
      ctx.moveTo(0, H);
      const steps = 10 + Math.floor(r() * 8);
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * W;
        const y = H * (0.35 + layer * 0.12 + Math.sin(i * 0.8 + r() * 6) * (0.07 + r() * 0.13));
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }
  } else if (style === 'abstract') {
    for (let ai = 0; ai < 5 + Math.floor(r() * 5); ai++) {
      ctx.fillStyle =
        cols[Math.floor(r() * cols.length)] +
        Math.round((0.12 + r() * 0.28) * 255).toString(16).padStart(2, '0');
      ctx.save();
      ctx.translate(r() * W, r() * H);
      ctx.rotate(r() * Math.PI);
      ctx.beginPath();
      ctx.ellipse(0, 0, 25 + r() * W * 0.38, 25 + r() * H * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // texture
    const imgd = ctx.getImageData(0, 0, W, H);
    const d = imgd.data;
    const c1 = cols[1], c2 = cols[2];
    const r1 = [parseInt(c1.slice(1, 3), 16), parseInt(c1.slice(3, 5), 16), parseInt(c1.slice(5, 7), 16)];
    const r2 = [parseInt(c2.slice(1, 3), 16), parseInt(c2.slice(3, 5), 16), parseInt(c2.slice(5, 7), 16)];
    for (let px = 0; px < d.length; px += 4) {
      const t = r();
      d[px] = Math.floor(r1[0] + (r2[0] - r1[0]) * t + (r() - 0.5) * 30);
      d[px + 1] = Math.floor(r1[1] + (r2[1] - r1[1]) * t + (r() - 0.5) * 30);
      d[px + 2] = Math.floor(r1[2] + (r2[2] - r1[2]) * t + (r() - 0.5) * 30);
    }
    ctx.putImageData(imgd, 0, 0);
  }

  // Grain overlay
  const gd = ctx.getImageData(0, 0, W, H);
  const gp = gd.data;
  for (let i = 0; i < gp.length; i += 4) {
    const n = (r() - 0.5) * 18;
    gp[i] += n;
    gp[i + 1] += n;
    gp[i + 2] += n;
  }
  ctx.putImageData(gd, 0, 0);
}
