// ============================================================
//  3D PROJECT STAGE
//  Curved shader cards on a mirrored floor, each with a small
//  animated model of what the project actually does.
//  Input: drag / swipe, wheel, arrow keys, side-card click, dots.
// ============================================================
import { createEmblem } from './emblems.js';

const CARD_W = 7.4;
const CARD_H = 4.0;
const FLOOR_Y = -2.4;

const CARD_VERT = /* glsl */`
  uniform float uTime, uVel, uBend, uMirror;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float nx = p.x / ${(CARD_W / 2).toFixed(2)};
    p.z += nx * nx * uBend;                                  // concave screen
    p.z += sin(uv.y * 5.0 + uTime * 3.0) * uVel * 0.22;      // cloth ripple while moving
    p.x += (uv.y - 0.5) * uVel * 0.55;                       // lean into the motion
    if (uMirror > 0.5) p.y = -p.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const CARD_FRAG = /* glsl */`
  uniform sampler2D uMap;
  uniform float uHasMap, uTime, uVel, uActive, uOpacity, uMirror, uSweep;
  uniform vec2 uMouse;
  uniform vec3 uAccent;
  varying vec2 vUv;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 size = vec2(${CARD_W.toFixed(2)}, ${CARD_H.toFixed(2)});
    float d = roundedBox((vUv - 0.5) * size, size * 0.5, 0.28);
    float aa = fwidth(d) + 0.0001;
    float mask = 1.0 - smoothstep(-aa, aa, d);
    if (mask < 0.01) discard;

    // Colour channels separate slightly while the card is moving
    vec2 uv = (vUv - 0.5) * (1.0 - 0.035 * uActive) + 0.5;
    float split = clamp(uVel, -1.0, 1.0) * 0.014;
    vec3 col = vec3(
      texture2D(uMap, uv + vec2(split, 0.0)).r,
      texture2D(uMap, uv).g,
      texture2D(uMap, uv - vec2(split, 0.0)).b
    );
    col = mix(uAccent * 0.16, col, uHasMap);

    // Cards in the wings fall back to dim monochrome
    float grey = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(grey) * 0.42, col, uActive);

    // Pointer glare, plus a light sweep when a card arrives
    float glare = 1.0 - smoothstep(0.0, 0.75, distance(vUv, uMouse));
    col += glare * 0.025 * uActive;
    float band = abs((vUv.x + vUv.y * 0.35) - (uSweep * 1.9 - 0.3));
    col += uAccent * (1.0 - smoothstep(0.0, 0.16, band)) * 0.5 * uActive;

    // Lit rim
    float rim = 1.0 - smoothstep(0.0, 0.05, abs(d + 0.03));
    float halo = 1.0 - smoothstep(0.0, 0.3, abs(d));
    col += uAccent * (rim * 1.1 + halo * 0.10) * (0.18 + 0.82 * uActive);

    float alpha = mask * uOpacity;
    if (uMirror > 0.5) alpha *= 0.30 * pow(1.0 - vUv.y, 2.2);
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

const PLANE_VERT = /* glsl */`
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLOOR_FRAG = /* glsl */`
  uniform float uTime;
  uniform vec3 uAccent;
  varying vec2 vPos;
  float grid(vec2 p, float w) {
    vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p);
    return 1.0 - min(min(g.x, g.y) / w, 1.0);
  }
  void main() {
    float r = length(vPos);
    float fade = 1.0 - smoothstep(3.0, 19.0, r);
    float line = grid(vPos * 0.8, 1.2);
    float wave = smoothstep(0.86, 1.0, sin(r * 0.75 - uTime * 1.5));   // signal spreading outward
    float glow = 1.0 - smoothstep(0.0, 7.5, r);
    vec3 col = mix(vec3(0.55), uAccent, 0.35 + 0.65 * wave);
    float a = line * (0.16 + 0.55 * wave) * fade + glow * 0.10;
    gl_FragColor = vec4(mix(col, uAccent, glow * 0.6), a);
    #include <colorspace_fragment>
  }
`;

const GLOW_FRAG = /* glsl */`
  uniform vec3 uAccent;
  varying vec2 vPos;
  void main() {
    float g = 1.0 - smoothstep(0.0, 1.0, length(vPos / vec2(12.0, 7.0)));
    gl_FragColor = vec4(uAccent, g * g * 0.26);
    #include <colorspace_fragment>
  }
`;

const $ = id => document.getElementById(id);
const damp = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));

export async function initCarousel(canvasId, projects) {
  const canvas = $(canvasId);
  if (!canvas || !projects.length) return;
  const container = canvas.parentElement;
  const win = container.closest('.window');
  const hud = $('carousel-hud');
  const count = projects.length;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let target = 0;     // unbounded, so the ring can turn forever in either direction
  let active = -1;
  let onChange = () => {};

  // ── HUD ───────────────────────────────────────────────────
  const dotsEl = $('carousel-dots');
  dotsEl.innerHTML = projects.map(p =>
    `<button class="cdot" type="button" aria-label="Show ${p.title}"></button>`).join('');
  const dots = [...dotsEl.children];
  dots.forEach((d, i) => d.addEventListener('click', () => goToIndex(i)));

  function fillHUD(i) {
    const p = projects[i];
    $('carousel-date').textContent = `${String(i + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
    $('carousel-title').textContent = p.title;
    $('carousel-subtitle').textContent = p.subtitle;
    $('carousel-desc').textContent = p.desc;
    $('carousel-github').href = p.github;
    $('carousel-tags').innerHTML = p.tags.map(t => `<span class="ctag">${t}</span>`).join('');

    const demo = $('carousel-demo');
    demo.style.display = p.demo?.enabled ? 'inline-flex' : 'none';
    if (p.demo?.enabled) {
      demo.href = p.demo.url;
      demo.textContent = p.demo.label || 'Live Demo ↗';
    }

    const credit = $('carousel-credit');
    credit.hidden = !p.credit;
    if (p.credit) {
      credit.href = p.credit.url;
      credit.textContent = `Photo: ${p.credit.text}`;
    }
  }

  let hudTimer = 0;
  function setTarget(next) {
    target = next;
    const i = ((Math.round(target) % count) + count) % count;
    if (i === active) return;
    const first = active === -1;
    active = i;
    dots.forEach((d, k) => d.classList.toggle('active', k === i));
    container.style.setProperty('--project-accent', projects[i].accent);
    clearTimeout(hudTimer);
    if (first) {
      fillHUD(i);
    } else {
      hud.classList.add('is-swapping');
      hudTimer = setTimeout(() => { fillHUD(i); hud.classList.remove('is-swapping'); }, 170);
    }
    onChange(i);
  }

  const step = dir => setTarget(Math.round(target) + dir);

  function goToIndex(i) {
    // Shortest way round the ring
    let delta = (i - Math.round(target)) % count;
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    setTarget(Math.round(target) + delta);
  }

  const navEl = $('carousel-nav');
  navEl.innerHTML = `
    <button class="carousel-arrow" type="button" aria-label="Previous project">‹</button>
    <button class="carousel-arrow" type="button" aria-label="Next project">›</button>`;
  navEl.firstElementChild.addEventListener('click', () => step(-1));
  navEl.lastElementChild.addEventListener('click', () => step(1));

  document.addEventListener('keydown', e => {
    if (!win?.classList.contains('focused') || !isVisible()) return;
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });

  let wheelLock = 0;
  container.addEventListener('wheel', e => {
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const now = performance.now();
    if (now < wheelLock || Math.abs(delta) < 8) return;
    wheelLock = now + 480;
    step(delta > 0 ? 1 : -1);
  }, { passive: false });

  function isVisible() {
    return !document.hidden && (!win || (win.classList.contains('open') && !win.classList.contains('minimized')));
  }

  setTarget(0);

  // ── WebGL, with a flat image fallback ─────────────────────
  let THREE, renderer;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    console.warn('3D view unavailable, showing images instead:', err);
    container.classList.add('no-webgl');
    onChange = i => { container.style.backgroundImage = `url("${projects[i].image}")`; };
    onChange(active);
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 80);
  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 6, 8);
  scene.add(key);

  const accents = projects.map(p => new THREE.Color(p.accent));
  const accent = accents[active].clone();
  const uTime = { value: 0 };
  const uAccent = { value: accent };

  const shaderPlane = (w, h, fragmentShader) => new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.ShaderMaterial({
      uniforms: { uTime, uAccent }, vertexShader: PLANE_VERT, fragmentShader,
      transparent: true, depthWrite: false
    })
  );
  const floor = shaderPlane(44, 44, FLOOR_FRAG);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, FLOOR_Y, -2);
  floor.renderOrder = 1;
  const glow = shaderPlane(24, 14, GLOW_FRAG);
  glow.position.set(0, 0.8, -8);
  scene.add(floor, glow);

  // Drifting dust, for depth
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(360 * 3);
  for (let i = 0; i < dustPos.length; i += 3) {
    dustPos[i]     = (Math.random() - 0.5) * 30;
    dustPos[i + 1] = FLOOR_Y + Math.random() * 10;
    dustPos[i + 2] = 4 - Math.random() * 18;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xffffff, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false
  }));
  scene.add(dust);

  // ── Cards ─────────────────────────────────────────────────
  const blank = new THREE.DataTexture(new Uint8Array([20, 20, 20, 255]), 1, 1);
  blank.needsUpdate = true;
  const geo = new THREE.PlaneGeometry(CARD_W, CARD_H, 48, 24);
  const loader = new THREE.TextureLoader();

  const cards = projects.map((p, i) => {
    const uniforms = {
      uMap: { value: blank }, uHasMap: { value: 0 }, uTime,
      uVel: { value: 0 }, uBend: { value: 0.55 }, uActive: { value: 0 },
      uOpacity: { value: 0 }, uSweep: { value: 1.2 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uAccent: { value: accents[i] }
    };
    const material = mirror => new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uMirror: { value: mirror } },
      vertexShader: CARD_VERT, fragmentShader: CARD_FRAG,
      transparent: true, side: THREE.DoubleSide, depthWrite: !mirror
    });

    const group = new THREE.Group();
    const face = new THREE.Mesh(geo, material(0));
    face.userData.index = i;
    face.renderOrder = 3;
    const mirror = new THREE.Mesh(geo, material(1));
    mirror.renderOrder = 2;
    const emblem = createEmblem(THREE, p.emblem, accents[i]);
    group.add(face, mirror, emblem.group);
    scene.add(group);

    loader.load(p.image, tex => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      // Crop to the card shape instead of stretching
      const ratio = (tex.image.width / tex.image.height) / (CARD_W / CARD_H);
      const src = document.createElement('canvas');
      src.width = 1280; src.height = Math.round(1280 * CARD_H / CARD_W);
      const sw = ratio > 1 ? tex.image.width / ratio : tex.image.width;
      const sh = ratio > 1 ? tex.image.height : tex.image.height * ratio;
      src.getContext('2d').drawImage(tex.image,
        (tex.image.width - sw) / 2, (tex.image.height - sh) / 2, sw, sh, 0, 0, src.width, src.height);
      tex.image = src;
      tex.needsUpdate = true;
      uniforms.uMap.value = tex;
      uniforms.uHasMap.value = 1;
    });

    return { group, face, mirror, emblem, uniforms };
  });

  onChange = i => { cards[i].uniforms.uSweep.value = 0; };
  onChange(active);

  // ── Layout ────────────────────────────────────────────────
  let compact = false;
  let baseZ = 11;
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    compact = w < 640;
    camera.aspect = w / h;
    // Pull back until the active card fits the window's width
    const halfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    baseZ = Math.max(11, (CARD_W * (compact ? 0.56 : 0.8)) / (halfFov * camera.aspect));
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  new ResizeObserver(resize).observe(container);
  resize();

  // ── Pointer: drag to spin, move to tilt ───────────────────
  const pointer = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  let drag = null;

  function readPointer(e) {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }

  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    readPointer(e);
    drag = { x: e.clientX, from: Math.round(target), offset: 0, moved: false, vx: 0, lastX: e.clientX, lastT: e.timeStamp };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch') readPointer(e);
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) drag.moved = true;
    drag.offset = THREE.MathUtils.clamp(-dx / (container.clientWidth * 0.55), -1.2, 1.2);
    const dt = Math.max(e.timeStamp - drag.lastT, 1);
    drag.vx = drag.vx * 0.6 + ((e.clientX - drag.lastX) / dt) * 0.4;
    drag.lastX = e.clientX; drag.lastT = e.timeStamp;
  });
  canvas.addEventListener('pointerup', () => {
    if (!drag) return;
    const { moved, offset, vx } = drag;
    drag = null;
    if (moved) {
      // A quick flick counts even if the drag was short
      const flick = Math.abs(vx) > 0.35 ? -Math.sign(vx) : 0;
      const dir = Math.abs(offset) > 0.28 ? Math.sign(offset) : flick;
      if (dir) step(dir);
      return;
    }
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(cards.filter(c => c.group.visible).map(c => c.face))[0];
    if (hit) goToIndex(hit.object.userData.index);
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('pointerleave', () => { if (!drag) pointer.set(0, 0); });

  // ── Loop ──────────────────────────────────────────────────
  let position = target, velocity = 0, last = performance.now();
  const tilt = new THREE.Vector2();
  const mouseUv = new THREE.Vector2(0.5, 0.5);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!isVisible() || dt <= 0) return;

    const still = reduced.matches;
    if (!still) uTime.value += dt;
    const t = uTime.value;

    const goal = drag ? drag.from + drag.offset : target;
    const before = position;
    position = still ? goal : damp(position, goal, drag ? 18 : 5.2, dt);
    velocity = still ? 0 : damp(velocity, THREE.MathUtils.clamp((position - before) / dt / 3, -1, 1), 12, dt);
    accent.lerp(accents[active], 1 - Math.exp(-4 * dt));

    tilt.x = damp(tilt.x, still ? 0 : pointer.x, 5, dt);
    tilt.y = damp(tilt.y, still ? 0 : pointer.y, 5, dt);
    mouseUv.set(tilt.x * 0.75 + 0.5, tilt.y * 0.75 + 0.5);

    const lift = compact ? 0.9 : 0;
    camera.position.set(tilt.x * 1.1, 0.55 + tilt.y * 0.45, baseZ);
    camera.lookAt(tilt.x * 0.2, -0.75 - lift, 0);
    dust.rotation.y = Math.sin(t * 0.05) * 0.25 + position * 0.05;

    cards.forEach((c, i) => {
      // Signed distance from the front, wrapped around the ring
      let rel = (((i - position) % count) + count) % count;
      if (rel > count / 2) rel -= count;
      const dist = Math.abs(rel);
      const focus = 1 - Math.min(dist, 1);
      const ease = focus * focus * (3 - 2 * focus);
      const u = c.uniforms;

      c.group.visible = dist < 1.75;
      if (!c.group.visible) return;

      c.group.position.set(
        Math.sign(rel) * Math.pow(dist, 0.85) * 6.3,
        Math.sin(t * 0.9 + i * 1.7) * 0.05 * ease,
        -3.9 * Math.pow(dist, 0.9)
      );
      c.group.rotation.y = -rel * 0.62 + tilt.x * 0.13 * ease;
      c.group.rotation.x = -tilt.y * 0.07 * ease;

      u.uActive.value = ease;
      u.uVel.value = velocity;
      u.uOpacity.value = 1 - THREE.MathUtils.smoothstep(dist, 1.1, 1.7);
      u.uMouse.value.copy(mouseUv);
      u.uSweep.value = Math.min(u.uSweep.value + dt * 0.85, 1.2);
      c.mirror.position.y = 2 * FLOOR_Y + 0.12;

      const e = c.emblem.group;
      e.visible = ease > 0.02;
      if (e.visible) {
        e.position.set(
          compact ? 0 : CARD_W / 2 + 0.55,
          (compact ? CARD_H / 2 + 0.95 : 0.4) + Math.sin(t * 1.3) * 0.09,
          1.5
        );
        e.scale.setScalar(ease * (compact ? 0.6 : 1));
        e.rotation.y = -0.35 + Math.sin(t * 0.45) * 0.4 + tilt.x * 0.35;
        e.rotation.x = 0.22 - tilt.y * 0.15;
        c.emblem.update(t);
      }
    });

    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
