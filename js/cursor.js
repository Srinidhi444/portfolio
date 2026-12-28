// ============================================================
//  CUSTOM CURSOR — zero-lag pointer and click ripples
// ============================================================

const INTERACTIVE = 'button, a, .desktop-icon, .taskbar-btn, .window-titlebar, .cdot, [data-hover]';

export function initCursor() {
  const pointer = document.getElementById('cursor-pointer');
  const canvas  = document.getElementById('ripple-canvas');

  // Touch devices keep their native behaviour
  if (!pointer || !canvas || !window.matchMedia('(any-pointer: fine)').matches) return;

  const root    = document.documentElement;
  const ctx     = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('custom-cursor');

  let seen = false, hovering = false;
  let raf = 0, last = 0;
  let lastRippleX = 0, lastRippleY = 0;
  let accent = '#fff';
  const ripples = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width  = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  // Read the accent only when the theme changes, not on every frame
  const readAccent = () => {
    accent = getComputedStyle(root).getPropertyValue('--color-accent').trim() || '#fff';
  };
  readAccent();
  new MutationObserver(readAccent).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  function wake() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function addRipple(x, y, maxR, alpha) {
    if (reduced.matches) return;
    ripples.push({ x, y, r: 1, maxR, alpha });
    wake();
  }

  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const mx = e.clientX, my = e.clientY;
    if (!seen) {
      seen = true;
      lastRippleX = mx;
      lastRippleY = my;
      root.classList.add('cursor-visible');
    }
    // The arrow is placed directly on the event, so it never trails the hand
    pointer.style.transform = `translate3d(${mx}px, ${my}px, 0)`;

    if (Math.hypot(mx - lastRippleX, my - lastRippleY) > 130) {
      lastRippleX = mx; lastRippleY = my;
      addRipple(mx, my, 16, 0.22);
    }
  }, { passive: true });

  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    addRipple(e.clientX, e.clientY, 60, 0.6);
    addRipple(e.clientX, e.clientY, 30, 0.4);
  });
  document.addEventListener('mouseover', e => {
    const next = !!e.target.closest?.(INTERACTIVE);
    if (next !== hovering) { hovering = next; root.classList.toggle('cursor-hover', next); }
  });

  root.addEventListener('mouseleave', () => root.classList.remove('cursor-visible'));
  root.addEventListener('mouseenter', () => { if (seen) root.classList.add('cursor-visible'); });

  function drawRipples(dt) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += rp.maxR * 2.1 * dt;
      rp.alpha *= Math.exp(-4.4 * dt);
      if (rp.alpha < 0.01 || rp.r > rp.maxR) { ripples.splice(i, 1); continue; }
      ctx.globalAlpha = rp.alpha;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05); // a frame can be stamped before the event that woke it
    last = now;

    drawRipples(dt);

    raf = ripples.length ? requestAnimationFrame(frame) : 0; // sleep when idle
  }
}
