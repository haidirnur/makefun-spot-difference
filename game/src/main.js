// Twinlight Atelier shell: wires the pure rules (logic.js), the scene data
// (scenes.js) and the painter (paint.js) to the page — mouse and keyboard
// marking on either panel, HUD, overlays, timer loop and screenshot staging
// (?shot=cover|garden|hint|victory plays real moves through clickAt).

import {
  PANEL_W, PANEL_H, createRun, startLevel, remaining, clickAt, useHint,
  tick, formatTime, differenceSpots, differenceRadius,
} from './logic.js';
import { SCENES } from './scenes.js';
import {
  paintScene, paintFoundMarker, paintHintRing, paintCursor, paintWrongMark,
} from './paint.js';
import {
  setMuted, isMuted, playFound, playWrong, playHint, playClick,
  playFanfare, playGameOver,
} from './audio.js';

const $ = (id) => document.getElementById(id);
const canvases = { left: $('left'), right: $('right') };
const contexts = { left: canvases.left.getContext('2d'), right: canvases.right.getContext('2d') };

let run = createRun('classic', SCENES.length);
let difficulty = 'classic';
let scene = SCENES[0];
let cursor = { side: 'left', x: PANEL_W / 2, y: PANEL_H / 2, shown: false };
let wrongFlash = null; // {side, x, y, until}
let popAt = new Map(); // difference id -> performance.now() when found
let shotMode = false;
let lastFrame = performance.now();

const BEST_KEY = 'twinlight-atelier-best';
function bestScore() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}
function saveBest() {
  try {
    if (run.score > bestScore()) localStorage.setItem(BEST_KEY, String(run.score));
  } catch { /* private mode: best score simply does not persist */ }
}

function announce(text) { $('srstatus').textContent = text; }

function setMessage(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = kind;
  if (text) announce(text);
}

function refreshHud() {
  const level = run.level;
  $('levelname').textContent = level
    ? `Scene ${run.levelIndex + 1} of ${SCENES.length} · ${scene.name} · ${run.diff.label}`
    : 'Spot the difference · five hand-painted scenes';
  const left = level ? remaining(run, scene) : scene.differences.length;
  $('remain').textContent = left === 1 ? '1 difference remains' : `${left} differences remain`;
  $('score').textContent = `Score ${run.score}`;
  $('streak').textContent = `Streak ×${level ? level.streak : 0}`;
  $('hearts').textContent = level
    ? '♥'.repeat(Math.max(0, level.hearts)) + '♡'.repeat(Math.max(0, run.diff.hearts - level.hearts))
    : '♥♥♥♥♥';
  $('time').textContent = level ? formatTime(level.timeLeft) : '3:00';
  $('time').classList.toggle('low', !!level && level.timeLeft <= 20 && run.phase === 'playing');
  $('timerfill').style.width = level
    ? `${Math.max(0, (level.timeLeft / level.timeTotal) * 100)}%` : '100%';
  const hintBtn = $('hint');
  hintBtn.textContent = `Hint (H) · ${level ? level.hintsLeft : run.diff.hints} left`;
  hintBtn.disabled = !level || level.hintsLeft <= 0 || run.phase !== 'playing';
  const dots = $('dots');
  dots.innerHTML = '';
  scene.differences.forEach((d) => {
    const dot = document.createElement('div');
    dot.className = 'dot' + (level && level.found.has(d.id) ? ' found' : '');
    dots.appendChild(dot);
  });
}

function drawPanel(side) {
  const ctx = contexts[side];
  paintScene(ctx, scene, side);
  const level = run.level;
  if (!level) return;
  const now = performance.now();
  for (const d of scene.differences) {
    if (!level.found.has(d.id)) continue;
    const age = (now - (popAt.get(d.id) || 0)) / 1000;
    const pop = shotMode ? 1 : 1 + 0.45 * Math.exp(-age * 5) * Math.cos(age * 10);
    for (const spot of differenceSpots(scene, d)) {
      paintFoundMarker(ctx, spot.x, spot.y, Math.min(40, differenceRadius(run, d)), pop);
    }
  }
  if (level.hintTarget) {
    const target = scene.differences.find((d) => d.id === level.hintTarget);
    const spot = differenceSpots(scene, target)[0];
    paintHintRing(ctx, spot.x, spot.y, 47, shotMode ? 0.4 : now / 1000);
  }
  if (wrongFlash && wrongFlash.side === side && now < wrongFlash.until) {
    paintWrongMark(ctx, wrongFlash.x, wrongFlash.y, (wrongFlash.until - now) / 650);
  }
  if (cursor.shown && cursor.side === side && run.phase === 'playing') {
    paintCursor(ctx, cursor.x, cursor.y);
  }
}

function draw() { drawPanel('left'); drawPanel('right'); }

function showSheet(html) {
  $('sheetcard').innerHTML = html;
  $('sheet').hidden = false;
}
function hideSheet() { $('sheet').hidden = true; }

function statsHtml() {
  return `<div class="stats">
    <div><b>${run.score}</b><small>score</small></div>
    <div><b>${run.totalFound}</b><small>found</small></div>
    <div><b>×${run.bestStreak}</b><small>best streak</small></div>
    <div><b>${run.totalWrong}</b><small>mistakes</small></div>
  </div>`;
}

function onLevelEnd(event) {
  saveBest();
  if (run.phase === 'victory') {
    playFanfare();
    showSheet(`<h2>The atelier is yours!</h2>
      <p>Every twin painting matches again — all ${run.totalFound} differences
      across five scenes, found by your eye alone.</p>
      ${statsHtml()}
      <p>Best score so far: <b>${bestScore()}</b></p>
      <button class="primary big" id="again">Play again</button>`);
    $('again').onclick = () => { hideSheet(); showMenu(); };
  } else if (run.phase === 'levelComplete') {
    playFanfare();
    const next = SCENES[run.levelIndex + 1];
    showSheet(`<h2>${scene.name} — solved!</h2>
      <p>Time and care bonus: <b>+${event.bonus}</b>. Next painting:
      <b>${next.name}</b> with ${next.differences.length} differences hiding in it.</p>
      ${statsHtml()}
      <button class="primary big" id="next">Next scene</button>`);
    $('next').onclick = () => { hideSheet(); beginLevel(run.levelIndex + 1); };
  } else if (run.phase === 'gameOver') {
    playGameOver();
    const why = run.level.hearts <= 0
      ? 'Too many wrong guesses — the atelier light gutters out.'
      : 'The light faded before the last difference showed itself.';
    showSheet(`<h2>Out of light</h2>
      <p>${why} ${remaining(run, scene)} difference${remaining(run, scene) === 1 ? '' : 's'}
      stayed hidden in ${scene.name}.</p>
      ${statsHtml()}
      <button class="primary big" id="retry">Try this scene again</button>
      <button class="big" id="tomenu">Back to menu</button>`);
    $('retry').onclick = () => { hideSheet(); beginLevel(run.levelIndex); };
    $('tomenu').onclick = () => { hideSheet(); showMenu(); };
  }
  refreshHud(); draw();
}

function mark(side, x, y) {
  if (run.phase !== 'playing') return;
  const event = clickAt(run, scene, x, y);
  if (event.type === 'found') {
    popAt.set(event.id, performance.now());
    playFound(run.level.streak);
    setMessage(`${event.label}  +${event.gained}`, 'good');
    if (event.done) { refreshHud(); draw(); onLevelEnd(event); return; }
  } else if (event.type === 'already') {
    playClick();
    setMessage('Already found — keep hunting.');
  } else if (event.type === 'wrong') {
    playWrong();
    wrongFlash = { side, x, y, until: performance.now() + 650 };
    setMessage(`Nothing differs there. −${event.penalty} and a heart.`, 'bad');
    if (event.done) { refreshHud(); draw(); onLevelEnd(event); return; }
  }
  refreshHud(); draw();
}

function askHint() {
  const event = useHint(run, scene);
  if (event.type === 'hint') {
    playHint();
    setMessage('The amber ring circles a hiding place… (−75)');
  } else if (event.type === 'noHints') {
    setMessage('No hints left in this scene.', 'bad');
  }
  refreshHud(); draw();
}

function beginLevel(index) {
  scene = SCENES[index];
  startLevel(run, scene, index);
  popAt = new Map();
  wrongFlash = null;
  cursor = { side: 'left', x: PANEL_W / 2, y: PANEL_H / 2, shown: false };
  setMessage(`Find ${scene.differences.length} differences in ${scene.name}.`);
  refreshHud(); draw();
}

function startRun() {
  run = createRun(difficulty, SCENES.length);
  $('menu').hidden = true;
  hideSheet();
  beginLevel(0);
}

function showMenu() {
  run = createRun(difficulty, SCENES.length);
  scene = SCENES[0];
  $('menu').hidden = false;
  const best = bestScore();
  $('bestline').textContent = best ? `Your best score: ${best}` : '';
  setMessage('');
  refreshHud(); draw();
}

function togglePause(force) {
  if (run.phase === 'playing' || force === true) {
    if (run.phase !== 'playing') return;
    run.phase = 'paused';
    showSheet(`<h2>Paused</h2><p>The paintings wait. ${remaining(run, scene)}
      differences still hide in ${scene.name}.</p>
      <button class="primary big" id="resume">Keep hunting</button>
      <button class="big" id="quitmenu">Back to menu</button>`);
    $('resume').onclick = () => togglePause(false);
    $('quitmenu').onclick = () => { hideSheet(); showMenu(); };
  } else if (run.phase === 'paused') {
    run.phase = 'playing';
    hideSheet();
  }
  refreshHud(); draw();
}

function showHelp() {
  const wasPlaying = run.phase === 'playing';
  if (wasPlaying) run.phase = 'paused';
  showSheet(`<h2>How to play</h2>
    <p>The twin picture has been quietly repainted. Click a difference on
    <b>either</b> picture to ring it on both. The counter tells you how many
    remain; wrong clicks cost points and a heart, and the timer is always
    burning down.</p>
    <div class="keys">
      <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> or <kbd>WASD</kbd> move the ring<br>
      <kbd>Enter</kbd> mark the ringed spot · <kbd>Tab</kbd> switch picture<br>
      <kbd>H</kbd> hint (amber ring, −75) · <kbd>P</kbd> pause · <kbd>M</kbd> mute
    </div>
    <p>Finds in a row build a streak bonus. Finishing a scene banks your
    leftover time, hearts and hints. Clear all five scenes to win.</p>
    <button class="primary big" id="closehelp">Back to the paintings</button>`);
  $('closehelp').onclick = () => {
    hideSheet();
    if (wasPlaying) run.phase = 'playing';
    refreshHud(); draw();
  };
}

// ---- input wiring ----
for (const side of ['left', 'right']) {
  canvases[side].addEventListener('pointerdown', (ev) => {
    const rect = canvases[side].getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * PANEL_W;
    const y = ((ev.clientY - rect.top) / rect.height) * PANEL_H;
    cursor = { side, x, y, shown: false };
    mark(side, x, y);
  });
}

document.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'tab') {
    ev.preventDefault();
    cursor.side = cursor.side === 'left' ? 'right' : 'left';
    cursor.shown = true; draw(); return;
  }
  const step = ev.shiftKey ? 6 : 18;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0], arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step], arrowdown: [0, step], s: [0, step],
  };
  if (moves[key] && run.phase === 'playing') {
    ev.preventDefault();
    cursor.shown = true;
    cursor.x = Math.min(PANEL_W - 8, Math.max(8, cursor.x + moves[key][0]));
    cursor.y = Math.min(PANEL_H - 8, Math.max(8, cursor.y + moves[key][1]));
    draw(); return;
  }
  if ((key === 'enter' || key === ' ') && run.phase === 'playing' && cursor.shown) {
    ev.preventDefault(); mark(cursor.side, cursor.x, cursor.y); return;
  }
  if (key === 'h') askHint();
  else if (key === 'p' || key === 'escape') togglePause();
  else if (key === 'm') toggleMute();
});

function toggleMute() {
  setMuted(!isMuted());
  $('mute').textContent = isMuted() ? 'Sound: off' : 'Sound: on';
}

$('hint').onclick = askHint;
$('pause').onclick = () => togglePause();
$('help').onclick = showHelp;
$('mute').onclick = toggleMute;
$('restart').onclick = () => { if (run.level) { hideSheet(); beginLevel(run.levelIndex); } };
$('start').onclick = () => { playClick(); startRun(); };
$('diffrow').addEventListener('click', (ev) => {
  const btn = ev.target.closest('button[data-diff]');
  if (!btn) return;
  difficulty = btn.dataset.diff;
  for (const b of $('diffrow').querySelectorAll('button')) b.classList.toggle('sel', b === btn);
  playClick();
});

// ---- frame loop: timer, hint fade, marker pop, wrong flash ----
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!shotMode && run.phase === 'playing') {
    const event = tick(run, dt);
    if (event === 'timeout') { onLevelEnd({ bonus: 0 }); }
    else { refreshHud(); draw(); }
  } else if (wrongFlash && now < wrongFlash.until) {
    draw();
  }
  requestAnimationFrame(frame);
}

// ---- screenshot staging: real moves through the real rules ----
function stageShot(kind) {
  shotMode = true;
  difficulty = 'classic';
  run = createRun('classic', SCENES.length);
  $('menu').hidden = true;
  const findFirst = (n) => {
    for (const d of scene.differences.slice(0, n)) {
      const spot = differenceSpots(scene, d)[0];
      clickAt(run, scene, spot.x, spot.y);
      popAt.set(d.id, performance.now());
    }
  };
  if (kind === 'cover') {
    beginLevel(0); findFirst(3);
    run.level.timeLeft = 108;
    setMessage('The harbour cat wandered off  +188', 'good');
  } else if (kind === 'cabin') {
    run.levelIndex = 1; beginLevel(1); findFirst(3);
    run.score = 820; run.level.timeLeft = 132;
    setMessage('The chimney smoke vanished  +188', 'good');
  } else if (kind === 'garden') {
    run.levelIndex = 2; beginLevel(2); findFirst(3);
    run.score = 1450; run.level.timeLeft = 124;
    setMessage('A festival balloon changed colour  +225', 'good');
  } else if (kind === 'hint') {
    run.levelIndex = 3; beginLevel(3); findFirst(4);
    run.score = 2380; run.level.timeLeft = 96;
    useHint(run, scene);
    setMessage('The amber ring circles a hiding place… (−75)');
  } else if (kind === 'victory') {
    // Play every scene honestly to the end, then show the victory sheet.
    for (let i = 0; i < SCENES.length; i++) {
      beginLevel(i);
      findFirst(scene.differences.length);
    }
    run.level.timeLeft = 64;
    onLevelEnd({ bonus: 0 });
    setMessage('Every twin painting matches again.', 'good');
  }
  refreshHud(); draw();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else showMenu();
requestAnimationFrame(frame);
