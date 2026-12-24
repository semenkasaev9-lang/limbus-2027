/**
 * Атмосферный Canvas: зимний снег + искры в цвете текущего Грешника
 */

window.initParticles = function initParticles(accentHex) {
  const canvas = document.getElementById('atmosphere-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const particles = [];
  const count = window.innerWidth < 640 ? 48 : 85;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createParticle(randomY) {
    const isEmber = Math.random() < 0.28;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : (isEmber ? height + 10 : -10),
      r: isEmber ? Math.random() * 2.2 + 0.9 : Math.random() * 2.4 + 0.8,
      vx: (Math.random() - 0.5) * (isEmber ? 0.45 : 0.6),
      vy: isEmber ? -(Math.random() * 0.55 + 0.25) : (Math.random() * 0.85 + 0.35),
      alpha: Math.random() * 0.55 + 0.2,
      phase: Math.random() * Math.PI * 2,
      isEmber
    };
  }

  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < count; i++) {
    particles.push(createParticle(true));
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += 0.015;
      p.x += p.vx + Math.sin(p.phase) * 0.28;
      p.y += p.vy;

      if (p.isEmber && p.y < -15) {
        particles[i] = createParticle(false);
        particles[i].isEmber = true;
        particles[i].y = height + 10;
      } else if (!p.isEmber && p.y > height + 15) {
        particles[i] = createParticle(false);
        particles[i].isEmber = false;
        particles[i].y = -10;
      }

      if (p.x < -20) p.x = width + 20;
      if (p.x > width + 20) p.x = -20;

      ctx.save();
      ctx.globalAlpha = p.alpha * (0.7 + 0.3 * Math.sin(p.phase * 2));
      ctx.fillStyle = p.isEmber ? (accentHex || '#d4a84b') : '#e9eef5';
      if (p.isEmber) {
        ctx.shadowColor = accentHex || '#d4a84b';
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
};
