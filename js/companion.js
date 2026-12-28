// ============================================================
//  COMPANION — Luffy chases the cursor, then sits down beside
//  it and looks around. Artwork: assets/luffy-*.webp
// ============================================================

import { initLaugh } from './laugh.js';

const START_DIST = 120;   // starts running when the cursor is this far away
const STOP_DIST  = 74;    // stops just short, so he never covers the target
const MAX_SPEED  = 620;   // px per second

export function initCompanion() {
  // Needs a mouse, and stays away for people who prefer less motion
  if (!window.matchMedia('(any-pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const el = document.createElement('div');
  el.id = 'companion';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="lf-flip"><div class="lf-run"></div><div class="lf-sit"></div></div>';
  document.body.appendChild(el);
  const flip = el.firstElementChild;
  const maybeLaugh = initLaugh(on => el.classList.toggle('is-laughing', on));

  let mx = 0, my = 0, x = 0, y = 0;
  let speed = 0, facing = 1, state = 'idle';
  let seen = false, raf = 0, last = 0;

  function setState(next) {
    if (next === state) return;
    state = next;
    el.dataset.state = next;
  }

  function frame(now) {
    const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05); // a frame can be stamped before the event that woke it
    last = now;
    const dx = mx - x, dy = my - y;
    const dist = Math.hypot(dx, dy);

    if (state === 'run' ? dist <= STOP_DIST + 1 : dist < START_DIST) {
      speed = 0;
      if (state === 'run') maybeLaugh();
      setState('idle');
      raf = 0;            // nothing to animate until the cursor moves away
      return;
    }

    setState('run');
    // Ease in when starting and out when arriving, so there are no jerks
    const wanted = Math.min((dist - STOP_DIST) * 5 + 20, MAX_SPEED);
    speed += (wanted - speed) * (1 - Math.exp(-9 * dt));
    const travel = Math.min(speed * dt, dist - STOP_DIST);
    x += (dx / dist) * travel;
    y += (dy / dist) * travel;

    if (Math.abs(dx) > 8) facing = Math.sign(dx);
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    flip.style.transform = `scaleX(${facing})`;
    raf = requestAnimationFrame(frame);
  }

  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX; my = e.clientY;
    if (!seen) {
      seen = true;
      x = mx < 160 ? mx + STOP_DIST : mx - STOP_DIST;
      y = my;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      el.classList.add('is-visible');
    }
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }, { passive: true });
}
