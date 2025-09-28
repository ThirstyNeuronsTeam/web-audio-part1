# Web Audio API + Canvas — Bandpass Visualizer (GitHub Pages-ready)

This project is a modular Web Audio + Canvas visualizer that expects a `piano.mp3` file in the site root.

## How it works

- `js/audio.js` creates an `AudioContext`, loads `piano.mp3` (as an `<audio>` element), and sets up per-band `BiquadFilterNode` + `AnalyserNode` chains.
- `js/visualizer.js` reads analyser time-domain data each frame and draws per-band energy bars on the canvas.
- `js/main.js` wires the UI: a single center play button starts/resumes audio and visualization.

## Usage

1. Add your `piano.mp3` file to the project root (same directory as `index.html`).
2. Serve the folder (or publish to GitHub Pages).
3. Visit the site and click the Play button (or click the canvas) to start.

## Deploy to GitHub Pages

1. Create a new repo on GitHub and push these files.
2. Add `piano.mp3` to the repo root and push.
3. Enable Pages: Settings → Pages → Branch `main` (root).
4. After a minute the site will be live at `https://<your-username>.github.io/<repo-name>/`.

# web-audio-part1
