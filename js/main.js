// js/main.js
// Application wiring: UI -> audio module -> visualizer

import { initAudio, ensureAudioContextResumed, togglePlayback, teardown, getSignals, isPlaying } from './audio.js';
import { startVisualizer, stopVisualizer } from './visualizer.js';
import { resizeCanvasToDisplaySize } from './utils.js';

const canvas = document.getElementById('viz');
const playBtn = document.getElementById('playBtn');
const statusEl = document.getElementById('status');

let visualizerStarted = false;

playBtn.addEventListener('click', async () => {
  try {
    // initialize audio element from piano.mp3 if not already done
    if (!visualizerStarted) {
      await initAudio();
      startVisualizer(canvas, getSignals);
      visualizerStarted = true;
    }
    await ensureAudioContextResumed();
    const playing = await togglePlayback();
    updatePlayButton(playing);
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Playback error: ' + (err && err.message ? err.message : String(err));
  }
});

canvas.addEventListener('click', async () => {
  // clicking the canvas functions the same as clicking play
  playBtn.click();
});

// handle window resize for canvas
window.addEventListener('resize', () => {
  resizeCanvasToDisplaySize(canvas);
});

// update UI
function updatePlayButton(playing) {
  playBtn.textContent = playing ? 'Pause' : 'Play';
  statusEl.textContent = playing ? 'Playing — click Play to pause.' : 'Paused — click Play to resume.';
}

// clean up when page is unloaded
window.addEventListener('beforeunload', () => {
  try { teardown(); } catch (e) {}
});
