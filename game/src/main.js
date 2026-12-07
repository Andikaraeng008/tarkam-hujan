// Boot and fixed-step loop: the rain simulation ticks at 120 Hz whatever
// the display does, so a puddle slows the ball identically everywhere.
import { VIEW } from './config.js';
import { createRainAudio } from './audio.js';
import { createInput } from './input.js';
import { createMatch, updateMatch } from './match.js';
import { renderMatch } from './render.js';
import { seedFromQuery } from './random.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(window.location.search);
const match = createMatch(seedFromQuery(window.location.search));
const audio = createRainAudio();
const input = createInput(canvas, VIEW);
const shotName = params.get('shot');
const staged = shotName ? stageShot(match, shotName) : false;
if (params.get('difficulty')) match.difficulty = Math.min(2, Math.max(0, Number(params.get('difficulty')) || 0));
document.title = 'TARKAM HUJAN — Final Antar-Kampung 5v5';

let lastStatus = '';
function announce() {
  const text = `${match.screen} ${match.score[0]}-${match.score[1]}`;
  if (text !== lastStatus) { lastStatus = text; status.textContent = text; }
}
if (staged) {
  // One deterministic frame for the screenshot, rain and all.
  match.time = 12.5;
  renderMatch(ctx, match);
  announce();
  window.__tarkamReady = true;
} else {
  const STEP = 1 / 120;
  let accumulator = 0;
  let previous = performance.now();
  const frame = (now) => {
    accumulator += Math.min(0.12, (now - previous) / 1000);
    previous = now;
    input.tick(STEP);
    if (input.muteHit()) audio.toggleMute();
    let firstStep = true;
    while (accumulator >= STEP) {
      updateMatch(match, STEP, input, audio);
      if (firstStep) { input.endFrame(); firstStep = false; }
      accumulator -= STEP;
    }
    if (firstStep) input.endFrame();
    renderMatch(ctx, match);
    announce();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  window.__tarkamReady = true;
}
// Exposed for local play-testing only; the game never reads it back.
window.__tarkam = { match, audio };
