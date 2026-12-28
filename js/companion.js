// ============================================================
//  COMPANION — a little Luffy who chases the cursor,
//  waits beside it, and dozes off when nothing happens.
// ============================================================

const START_DIST  = 78;    // starts running when the cursor is this far away
const STOP_DIST   = 50;    // stops just short, so he never covers the target
const MAX_SPEED   = 560;   // px per second
const SLEEP_AFTER = 7000;  // ms without movement

const LUFFY = `
<svg viewBox="0 0 64 76" aria-hidden="true">
  <g class="lf-body">
    <g class="lf-leg lf-leg-back">
      <path d="M28 58v10" stroke="#e9b48c" stroke-width="5" stroke-linecap="round"/>
      <path d="M26 71h7" stroke="#8a5a2b" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M28 55v6" stroke="#2f5fa8" stroke-width="8" stroke-linecap="round"/>
    </g>
    <g class="lf-arm lf-arm-back">
      <path d="M25 46l-7 9" stroke="#e9b48c" stroke-width="4.5" stroke-linecap="round"/>
    </g>
    <g class="lf-leg lf-leg-front">
      <path d="M37 58v10" stroke="#f6c9a0" stroke-width="5" stroke-linecap="round"/>
      <path d="M35 71h7" stroke="#a36b34" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M37 55v6" stroke="#3b74c9" stroke-width="8" stroke-linecap="round"/>
    </g>
    <path d="M23 42h18l1 15H22z" fill="#d8232f"/>
    <path d="M30 42h6l-1.5 11h-3z" fill="#f6c9a0"/>
    <path d="M22 53.500h20v4H22z" fill="#f2c230"/>
    <g class="lf-arm lf-arm-front">
      <path d="M40 46l7 9" stroke="#f6c9a0" stroke-width="4.5" stroke-linecap="round"/>
    </g>
    <g class="lf-head">
      <path d="M13 26c0 9 3 13 6 15l1-5 3 6 3-4h16l3 3 1-5 4 3c2-4 2-8 1-13z" fill="#17171b"/>
      <ellipse cx="33" cy="31" rx="15.5" ry="13" fill="#f6c9a0"/>
      <path d="M17 27c1-7 8-10 16-10s15 3 16 10l-5-3-2 5-5-5-4 5-4-5-4 5-3-5z" fill="#17171b"/>
      <g class="lf-eyes-open">
        <ellipse cx="29" cy="31" rx="3.2" ry="3.7" fill="#fff" stroke="#17171b" stroke-width=".9"/>
        <ellipse cx="40" cy="31" rx="3.2" ry="3.7" fill="#fff" stroke="#17171b" stroke-width=".9"/>
        <circle cx="30" cy="31.3" r="1.3" fill="#17171b"/>
        <circle cx="41" cy="31.3" r="1.3" fill="#17171b"/>
      </g>
      <path class="lf-eyes-shut" d="M26 32q3 2 6 0M37 32q3 2 6 0" fill="none" stroke="#17171b" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M26.5 36.300h4.500M28 35.300v2M29.8 35.300v2" stroke="#a65a3a" stroke-width=".8"/>
      <path class="lf-grin" d="M29 38.200q6 1.2 11-.4q-1 5-5.5 5t-5.5-4.600z" fill="#fff" stroke="#17171b" stroke-width="1"/>
      <path class="lf-snooze" d="M33 40q2 1.5 4 0" fill="none" stroke="#17171b" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M18 19C18 7 25 3 33 3s15 4 15 16z" fill="#f0c65a"/>
      <path d="M17.5 15.500h31l.5 5h-32z" fill="#d8232f"/>
      <ellipse cx="33" cy="21" rx="27" ry="4.8" fill="#f0c65a" stroke="#c9973a" stroke-width="1"/>
    </g>
  </g>
</svg>
<span class="lf-zzz">z</span>`;

export function initCompanion() {
  // Needs a mouse, and stays away for people who prefer less motion
  if (!window.matchMedia('(any-pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const el = document.createElement('div');
  el.id = 'companion';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = LUFFY;
  document.body.appendChild(el);
  const svg = el.querySelector('svg');

  let mx = 0, my = 0, x = 0, y = 0;
  let speed = 0, facing = 1, state = 'idle';
  let seen = false, raf = 0, last = 0, sleepTimer = 0;

  function setState(next) {
    if (next === state) return;
    state = next;
    el.dataset.state = next;
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const dx = mx - x, dy = my - y;
    const dist = Math.hypot(dx, dy);

    if (state === 'run' ? dist <= STOP_DIST + 1 : dist < START_DIST) {
      speed = 0;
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
    svg.style.transform = `scaleX(${facing})`;
    raf = requestAnimationFrame(frame);
  }

  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX; my = e.clientY;
    if (!seen) {
      seen = true;
      x = mx < 140 ? mx + 60 : mx - 60;
      y = my;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      el.classList.add('is-visible');
    }
    if (state === 'sleep') setState('idle');
    clearTimeout(sleepTimer);
    sleepTimer = setTimeout(() => { if (state === 'idle') setState('sleep'); }, SLEEP_AFTER);
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }, { passive: true });
}
