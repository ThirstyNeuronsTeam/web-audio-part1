// js/visualizer.js
// Canvas rendering logic. Separates visuals from audio module.

import { rootMeanSquared, resizeCanvasToDisplaySize } from './utils.js';

let rafId = null;
let ctx = null;
let canvasEl = null;
let getSignalsFn = null;

export function startVisualizer(canvas, getSignals) {
  stopVisualizer(); // safety
  canvasEl = canvas;
  ctx = canvas.getContext('2d', { alpha: false });
  getSignalsFn = getSignals;
  resizeCanvasToDisplaySize(canvasEl);
  window.addEventListener('resize', onResize);
  rafId = requestAnimationFrame(drawFrame);
}

export function stopVisualizer() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  window.removeEventListener('resize', onResize);
  ctx = null;
  canvasEl = null;
  getSignalsFn = null;
}

function onResize() {
  if (!canvasEl) return;
  resizeCanvasToDisplaySize(canvasEl);
}

function drawFrame() {
  if (!ctx || !canvasEl) return;
  const signals = (typeof getSignalsFn === 'function') ? getSignalsFn() : null;
  const cssW = canvasEl.clientWidth;
  const cssH = canvasEl.clientHeight;

  // clear
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);

  // simple header
  ctx.save();
  ctx.fillStyle = '#fff';
  ctx.font = '14px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Bandpass energy visualization — Click Play to toggle', 16, 16);
  ctx.restore();

  if (!signals) {
    // draw placeholder
    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.font = '16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('No audio initialized — ensure piano.mp3 is present and click Play', cssW/2, cssH/2 - 20);
    drawTriangle(ctx, cssW/2, cssH/2 + 18, Math.min(cssW, cssH) * 0.06);
    ctx.restore();
    rafId = requestAnimationFrame(drawFrame);
    return;
  }

  // layout bars
  const margin = Math.round(Math.min(cssW, cssH) * 0.12);
  const columns = signals.length;
  const usableWidth = Math.max(1, cssW - margin * 2);
  const step = columns > 1 ? usableWidth / (columns - 1) : usableWidth;
  const cxOffset = margin;

  signals.forEach((s, i) => {
    s.analyser.getFloatTimeDomainData(s.data);
    const energy = rootMeanSquared(s.data);
    const scaleFactor = 12;
    let barHeight = Math.min(cssH * 0.9, Math.max(2, energy * Math.min(cssW, cssH) * scaleFactor));
    const x = cxOffset + (columns <= 1 ? usableWidth / 2 : i * step);
    const w = Math.max(12, (usableWidth / Math.max(1, columns - 1)) * 0.7);

    ctx.fillStyle = s.color;
    ctx.fillRect(x - w / 2, cssH / 2 - barHeight / 2, w, barHeight);

    ctx.fillStyle = '#ddd';
    ctx.font = '12px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(Math.round(s.frequency) + ' Hz', x, cssH / 2 + barHeight / 2 + 6);
  });

  rafId = requestAnimationFrame(drawFrame);
}

function drawTriangle(ctx, cx, cy, radius) {
  ctx.beginPath();
  const angle = -Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const a = angle + (Math.PI * 2) * (i / 3);
    const sx = cx + Math.cos(a) * radius;
    const sy = cy + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fillStyle = '#fff';
  ctx.fill();
}
