// Synthesized UI sound effects via the Web Audio API — no audio files needed.

let audioCtx = null;
let noiseBuffer = null;

function getContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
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
export function initAudio() {
  try {
    getContext();
  } catch {
    // Web Audio unsupported — no-op
  }
}

// A short, percussive poker-chip "clack": filtered noise burst (the hard
// plastic contact) layered with a brief low thud (the weight/body of the
// chip). No melodic tones — this is deliberately physical, not musical.
export function playQueueConfirm() {
  try {
    const ctx = getContext();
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