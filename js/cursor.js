// ============================================================
//  CUSTOM CURSOR — zero-lag pointer, gliding ring, click ripples
// ============================================================

const INTERACTIVE = 'button, a, .desktop-icon, .taskbar-btn, .window-titlebar, .cdot, [data-hover]';

export function initCursor() {
  const pointer = document.getElementById('cursor-pointer');
  const ring    = document.getElementById('cursor-ring');
  const canvas  = document.getElementById('ripple-canvas');

  // Touch devices keep their native behaviour
  if (!pointer || !ring || !canvas || !window.matchMedia('(any-pointer: fine)').matches) return;

  const root    = document.documentElement;
  const ctx     = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('custom-cursor');

  let mx = 0, my = 0;               // real pointer position
  let rx = 0, ry = 0;               // ring position
  let scale = 1, targetScale = 1;
  let seen = false, hovering = false, pressed = false;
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

  function updateScale() {
    targetScale = pressed ? 0.7 : hovering ? 1.55 : 1;
    wake();
  }

  function addRipple(x, y, maxR, alpha) {
    if (reduced.matches) return;
    ripples.push({ x, y, r: 1, maxR, alpha });
  }

  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX; my = e.clientY;
    if (!seen) {
      seen = true;
      rx = lastRippleX = mx;
      ry = lastRippleY = my;
      root.classList.add('cursor-visible');
    }
    // The arrow is placed directly on the event, so it never trails the hand
    pointer.style.transform = `translate3d(${mx}px, ${my}px, 0)`;

    if (Math.hypot(mx - lastRippleX, my - lastRippleY) > 130) {
      lastRippleX = mx; lastRippleY = my;
      addRipple(mx, my, 16, 0.22);
    }
    wake();
  }, { passive: true });

  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    pressed = true;
    addRipple(e.clientX, e.clientY, 60, 0.6);
    addRipple(e.clientX, e.clientY, 30, 0.4);
    updateScale();
  });
  const release = () => { pressed = false; updateScale(); };
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);

  document.addEventListener('mouseover', e => {
    const next = !!e.target.closest?.(INTERACTIVE);
    if (next !== hovering) { hovering = next; updateScale(); }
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
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    // Time-based easing: feels the same at 60, 120 or 144 Hz
    const follow = reduced.matches ? 1 : 1 - Math.exp(-16 * dt);
    const dx = mx - rx, dy = my - ry;
    rx += dx * follow;
    ry += dy * follow;
    scale += (targetScale - scale) * (reduced.matches ? 1 : 1 - Math.exp(-18 * dt));

    // Stretch the ring along its direction of travel
    const stretch = reduced.matches ? 0 : Math.min(Math.hypot(dx, dy) / 220, 0.4);
    const angle = Math.atan2(dy, dx);
    ring.style.transform =
      `translate3d(${rx}px, ${ry}px, 0) rotate(${angle}rad) ` +
      `scale(${scale * (1 + stretch)}, ${scale * (1 - stretch * 0.6)})`;

    drawRipples(dt);

    // Sleep once everything has settled
    const moving = Math.hypot(mx - rx, my - ry) > 0.1 || Math.abs(targetScale - scale) > 0.002;
    raf = moving || ripples.length ? requestAnimationFrame(frame) : 0;
  }
}
