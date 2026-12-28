// ============================================================
//  LAUGH — Luffy laughs now and then when he catches the cursor
// ============================================================

const CHANCE   = 0.35;    // odds of a laugh each time he arrives
const COOLDOWN = 20000;   // ms of quiet after a laugh
const VOLUME   = 1.6;     // the recording is quiet; 1.6 is still gentle

// Separate laughs inside assets/luffy-laugh.mp3: [start, length] in seconds
const CLIPS = [[0.40, 1.68], [2.38, 2.22], [4.70, 1.82]];
const STORE = 'luffy-sound';

export function initLaugh(onLaugh) {
  const btn = document.getElementById('sound-toggle');
  let enabled = true;
  try { enabled = localStorage.getItem(STORE) !== 'off'; } catch { /* storage blocked */ }

  let ctx = null, buffer = null, playing = null;
  let quietUntil = 0, laughed = false, lastClip = -1;

  // Browsers only allow sound after a click or key press, so nothing
  // is created or downloaded before then.
  async function unlock() {
    if (!enabled) return;
    try {
      ctx ??= new AudioContext();
      if (ctx.state === 'suspended') await ctx.resume();
      if (!buffer) {
        const res = await fetch('./assets/luffy-laugh.mp3');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        buffer = await ctx.decodeAudioData(await res.arrayBuffer());
      }
    } catch (err) {
      console.warn('Luffy lost his voice:', err);
    }
  }
  const onGesture = async () => {
    await unlock();
    if (!buffer) return;
    document.removeEventListener('pointerdown', onGesture);
    document.removeEventListener('keydown', onGesture);
  };
  document.addEventListener('pointerdown', onGesture);
  document.addEventListener('keydown', onGesture);

  function play() {
    if (!enabled || !buffer || playing || document.hidden || ctx.state !== 'running') return;
    let i;
    do { i = Math.floor(Math.random() * CLIPS.length); } while (i === lastClip);
    lastClip = i;
    const [start, length] = CLIPS[i];
    const now = ctx.currentTime;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(VOLUME, now + 0.02);
    gain.gain.setValueAtTime(VOLUME, now + length - 0.08);
    gain.gain.linearRampToValueAtTime(0, now + length);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(gain).connect(ctx.destination);
    source.onended = () => { playing = null; onLaugh(false); };
    source.start(now, start, length);
    playing = source;
    laughed = true;
    quietUntil = performance.now() + COOLDOWN;
    onLaugh(true);
  }

  function showState() {
    btn.setAttribute('aria-pressed', String(enabled));
    btn.querySelector('.tooltip').textContent = enabled ? "Mute Luffy" : "Unmute Luffy";
  }
  if (btn) {
    btn.hidden = false;
    showState();
    btn.addEventListener('click', async () => {
      enabled = !enabled;
      try { localStorage.setItem(STORE, enabled ? 'on' : 'off'); } catch { /* storage blocked */ }
      showState();
      if (enabled) { await unlock(); play(); }
      else playing?.stop();
    });
  }

  // Called whenever he catches up: always laughs the first time, then only sometimes
  return function maybeLaugh() {
    if (performance.now() < quietUntil) return;
    if (!laughed || Math.random() < CHANCE) play();
  };
}
