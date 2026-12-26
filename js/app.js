/* Copyright (c) 2026 YukiNoir Studio. All Rights Reserved. */
(() => {
  // Interactive Ambient Sonar & Starfield Background
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  const dots = [];
  const ripples = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 42; i++) {
    dots.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: 1 + Math.random() * 1.8,
      color: i % 4 === 0 ? '#eab308' : '#22d3ee',
    });
  }

  let lastRippleAt = 0;
  window.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - lastRippleAt > 240) {
      lastRippleAt = now;
      ripples.push({ x: e.clientX, y: e.clientY, r: 8, maxR: 120, life: 0.45 });
    }
  });

  function draw() {
    ctx.clearRect(0, 0, w, h);

    // Soft radial ambient glows
    const g1 = ctx.createRadialGradient(w * 0.2, h * 0.15, 20, w * 0.2, h * 0.15, w * 0.45);
    g1.addColorStop(0, 'rgba(34, 211, 238, 0.09)');
    g1.addColorStop(1, 'rgba(5, 7, 14, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.82, h * 0.78, 20, w * 0.82, h * 0.78, w * 0.42);
    g2.addColorStop(0, 'rgba(234, 179, 8, 0.07)');
    g2.addColorStop(1, 'rgba(5, 7, 14, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // Floating particles
    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0) d.x = w;
      if (d.x > w) d.x = 0;
      if (d.y < 0) d.y = h;
      if (d.y > h) d.y = 0;
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle pointer sonar ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += (rp.maxR - rp.r) * 0.06;
      rp.life -= 0.008;
      if (rp.life <= 0) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = rp.life;
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  // Copy link buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const url = btn.dataset.url;
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(url);
        btn.textContent = '✅ Đã copy!';
        setTimeout(() => { btn.textContent = orig; }, 1700);
      } catch {
        prompt('Copy link game:', url);
      }
    });
  });
})();
