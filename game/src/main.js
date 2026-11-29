// The frame loop: fixed 60 Hz simulation, resizable canvas, scene hand-off.

import { VIEW } from './config.js';
import { createMatch, startMatch, updateMatch } from './combat.js';
import { createSoundEvents, unlockAudio } from './audio.js';
import { consumeConfirm, endInputFrame, installInput, readPlayerInput } from './input.js';
import { render } from './render.js';
import { readShotName, shotInput, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const shotName = readShotName();
const match = createMatch(createSoundEvents());

installInput(canvas);

function resizeCanvas() {
  const ratio = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.round(VIEW.width * ratio)}px`;
  canvas.style.height = `${Math.round(VIEW.height * ratio)}px`;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

if (shotName && stageShot(match, shotName)) {
  match.shotMode = shotName;
  document.body.dataset.shotReady = 'true';
} else {
  startMatch(match);
  match.phase = 'title';
}

const STEP = 1000 / 60;
let previous = performance.now();
let accumulator = 0;
let frames = 0;

function tick(now) {
  accumulator += Math.min(100, now - previous);
  previous = now;

  while (accumulator >= STEP) {
    accumulator -= STEP;
    frames += 1;
    unlockAudioQuietly();

    if (match.shotMode) {
      updateMatch(match, [shotInput(), shotInput()]);
      match.hitstop = 0;
      match.timer = shotName === 'end' ? 27 : 62;
    } else {
      if (consumeConfirm()) {
        if (match.phase === 'title') startMatch(match);
        else if (match.phase === 'matchEnd') startMatch(match);
      }
      updateMatch(match, [readPlayerInput(0), readPlayerInput(1)]);
    }
    endInputFrame();
  }

  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
  render(ctx, match, frames);
  if (match.phase === 'title' && !match.shotMode) {
    ctx.fillStyle = 'rgba(255,208,107,0.85)';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(frames * 0.06);
    ctx.fillText('PRESS ENTER TO FIGHT', 640, 572);
    ctx.globalAlpha = 1;
  }
  requestAnimationFrame(tick);
}

function unlockAudioQuietly() {
  if (frames === 3) unlockAudio();
}

canvas.addEventListener('mousedown', unlockAudio);
window.addEventListener('keydown', unlockAudio);

requestAnimationFrame(tick);
