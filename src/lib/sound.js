// Synthesized UI sound effects via the Web Audio API — no audio files needed.

let audioCtx = null;
let noiseBuffer = null;

// Properly async — waits for resume() to actually finish before handing
// the context back. Previously resume() was fire-and-forget, so a sound
// could start scheduling while the context was still suspended/resuming,
// causing it to play back quieter or truncated — that's what "volume is
// inconsistent" actually was: a race, not a fixed loudness bug.
async function getContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }
  return audioCtx;
}

// Pre-generate a short noise buffer once and reuse it — avoids doing
// this work at the moment of playback, which would add latency.
function getNoiseBuffer(ctx) {
  if (!noiseBuffer) {
    const length = ctx.sampleRate * 0.1; // 100ms, plenty
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return noiseBuffer;
}

// Call this as early as possible after a user gesture (e.g. when a modal
// opens) so the AudioContext is already running — not cold-started — by
// the time a sound actually needs to play. Eliminates click-to-sound lag.
export async function initAudio() {
  try {
    await getContext();
  } catch {
    // Web Audio unsupported — no-op
  }
}

// A short, percussive poker-chip "clack": filtered noise burst (the hard
// plastic contact) layered with a brief low thud (the weight/body of the
// chip). No melodic tones — this is deliberately physical, not musical.
export async function playQueueConfirm() {
  try {
    const ctx = await getContext();
    const now = ctx.currentTime; // schedule immediately, no offset

    // the "clack"
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 2800;
    bandpass.Q.value = 1.1;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.5, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.05);

    // the "thud" — low-end body underneath the clack
    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.value = 190;

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.28, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.055);
  } catch {
    // fail silently — never break the actual queue flow over a sound effect
  }
}

// A short, light "tap" for moving a checkers piece — same noise+thud
// technique as the chip clack, but shorter and higher-pitched so it
// reads as a quick slide-and-set rather than a heavy chip drop.
export async function playCheckerMove() {
  try {
    const ctx = await getContext();
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 3400;
    bandpass.Q.value = 1.3;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.035);

    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.value = 260;

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.18, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.04);
  } catch {
    // fail silently
  }
}

// A short, bright ascending chime for a win/celebration moment —
// deliberately melodic and triumphant, unlike the percussive physical
// sounds used elsewhere (chip clack, checker tap). Three quick notes
// rising in pitch.
export async function playWin() {
  try {
    const ctx = await getContext();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 — a bright major triad

    notes.forEach((freq, i) => {
      const start = now + i * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.5);
    });
  } catch {
    // fail silently
  }
}