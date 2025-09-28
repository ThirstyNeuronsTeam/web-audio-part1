// js/audio.js
// Responsible for creating the AudioContext, source node, filters, analysers and controlling playback.
// This variant expects a local piano.mp3 at the site root (./piano.mp3).

const frequencyBands = [
  { frequency: 55,   color: "#D5B3E5" },
  { frequency: 110,  color: "#7F3CAC" },
  { frequency: 220,  color: "#22A722" },
  { frequency: 440,  color: "#F1892A" },
  { frequency: 570,  color: "#E84420" },
  { frequency: 960,  color: "#F4CD00" },
  { frequency: 2000, color: "#3E58E2" },
  { frequency: 4000, color: "#F391C7" },
];

let audioContext = null;
let audioElement = null;
let sourceNode = null;
let signals = null; // [{ analyser, data, filter, color, frequency }]
let playing = false;

/**
 * Initialize Audio using the piano.mp3 asset in the root.
 * Does not require a File object. Caller should ensure piano.mp3 is available.
 */
export async function initAudio() {
  teardown(); // clean any previous state

  audioElement = document.createElement('audio');
  audioElement.src = 'piano.mp3';
  audioElement.loop = true;
  audioElement.crossOrigin = 'anonymous';
  audioElement.preload = 'auto';
}

/**
 * Lazily create audio context and audio graph (must be called after a user gesture)
 */
export function ensureAudioContextCreated() {
  if (audioContext) return;

  audioContext = new (window.AudioContext || window.webkitAudioContext)();

  if (!audioElement) throw new Error('audioElement not created - call initAudio() first');

  sourceNode = audioContext.createMediaElementSource(audioElement);
  sourceNode.connect(audioContext.destination); // audible path

  signals = frequencyBands.map(({ frequency, color }) => {
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.8;

    const data = new Float32Array(analyser.fftSize);

    const filter = audioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = 1.2;

    // tap the audio after the filter into the analyser (non-destructive)
    sourceNode.connect(filter);
    filter.connect(analyser);

    return { analyser, data, filter, color, frequency };
  });
}

/**
 * Ensure AudioContext is resumed (user gesture required in some browsers).
 */
export async function ensureAudioContextResumed() {
  ensureAudioContextCreated();
  if (audioContext.state === 'suspended') {
    await audioContext.resume();
  }
}

/**
 * Toggle playback of the underlying <audio> element.
 * Creates audio graph if needed and respects AudioContext state.
 */
export async function togglePlayback() {
  if (!audioElement) throw new Error('No audio element. Call initAudio() first.');
  ensureAudioContextCreated();

  if (audioContext.state === 'suspended') {
    await audioContext.resume();
  }

  if (audioElement.paused) {
    await audioElement.play();
    playing = true;
  } else {
    audioElement.pause();
    playing = false;
  }
  return playing;
}

/** Return boolean playing state */
export function isPlaying() {
  return !!playing;
}

/** Teardown audio resources */
export function teardown() {
  if (audioElement) {
    try { audioElement.pause(); } catch(e) {}
    try { audioElement.src = ''; } catch(e) {}
    audioElement = null;
  }
  if (audioContext) {
    try { audioContext.close(); } catch(e) {}
    audioContext = null;
  }
  sourceNode = null;
  signals = null;
  playing = false;
}

/** Access signals array for visualizer */
export function getSignals() {
  return signals;
}

/** For debugging/testing */
export function _internalState() {
  return { audioContext, audioElement, sourceNode, signals, playing };
}
