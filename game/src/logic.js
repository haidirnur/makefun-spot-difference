// Pure game rules for Twinlight Atelier: no DOM, no canvas, no clock of its
// own. main.js feeds it clicks and elapsed time; the headless tests feed it
// the same calls and check the numbers. A scene is plain data (scenes.js):
// props to paint and differences, each difference naming the prop it changes
// on the twin panel plus where a click counts as finding it.

export const PANEL_W = 600;
export const PANEL_H = 450;

export const DIFFICULTIES = {
  relaxed: { label: 'Relaxed', secondsPerDiff: 34, hints: 5, hearts: 8, radiusScale: 1.25, scoreMult: 1, wrongPenalty: 25 },
  classic: { label: 'Classic', secondsPerDiff: 24, hints: 3, hearts: 5, radiusScale: 1.0, scoreMult: 1.5, wrongPenalty: 50 },
  expert: { label: 'Expert', secondsPerDiff: 16, hints: 2, hearts: 3, radiusScale: 0.78, scoreMult: 2.2, wrongPenalty: 90 },
};

export function createRun(difficultyKey, sceneCount) {
  const diff = DIFFICULTIES[difficultyKey] || DIFFICULTIES.classic;
  return {
    difficultyKey: DIFFICULTIES[difficultyKey] ? difficultyKey : 'classic',
    diff,
    sceneCount,
    levelIndex: 0,
    score: 0,
    totalFound: 0,
    totalWrong: 0,
    totalHints: 0,
    bestStreak: 0,
    phase: 'menu', // menu | playing | paused | levelComplete | gameOver | victory
    level: null,
  };
}

// Fresh per-level state: which differences are found, hearts, hints, timer.
export function startLevel(run, scene, levelIndex) {
  run.levelIndex = levelIndex;
  run.phase = 'playing';
  run.level = {
    sceneId: scene.id,
    found: new Set(),
    hearts: run.diff.hearts,
    hintsLeft: run.diff.hints,
    streak: 0,
    wrong: 0,
    hintsUsed: 0,
    timeLeft: Math.round(scene.differences.length * run.diff.secondsPerDiff),
    timeTotal: Math.round(scene.differences.length * run.diff.secondsPerDiff),
    hintTarget: null, // difference id the hint ring is circling, if any
    hintUntil: 0, // run-clock seconds when the hint ring fades
    clock: 0,
    lastEvent: null,
  };
  return run.level;
}

export function remaining(run, scene) {
  return scene.differences.length - run.level.found.size;
}

// Where a difference sits, taken from the prop it changes (either panel:
// a moved prop counts at both its old and new home).
export function differenceSpots(scene, difference) {
  const prop = scene.props.find((p) => p.id === difference.prop);
  const spots = [{ x: difference.x ?? prop.x, y: difference.y ?? prop.y }];
  const alt = difference.alt || {};
  if ((alt.x !== undefined || alt.y !== undefined) && difference.x === undefined) {
    spots.push({ x: alt.x ?? prop.x, y: alt.y ?? prop.y });
  }
  return spots;
}

export function differenceRadius(run, difference) {
  return (difference.r || 34) * run.diff.radiusScale;
}

// One click (or keyboard mark) at panel coordinates. Returns an event the
// caller turns into sound, markers and messages; mutates the run.
export function clickAt(run, scene, x, y) {
  if (run.phase !== 'playing') return { type: 'ignored' };
  const level = run.level;
  // Nearest unfound difference whose ring contains the click wins, so two
  // nearby differences never steal each other's clicks.
  let best = null;
  let bestDist = Infinity;
  for (const d of scene.differences) {
    if (level.found.has(d.id)) continue;
    for (const spot of differenceSpots(scene, d)) {
      const dist = Math.hypot(x - spot.x, y - spot.y);
      if (dist <= differenceRadius(run, d) && dist < bestDist) {
        best = d;
        bestDist = dist;
      }
    }
  }
  if (best) {
    level.found.add(best.id);
    level.streak += 1;
    run.bestStreak = Math.max(run.bestStreak, level.streak);
    run.totalFound += 1;
    const gained = Math.round((100 + (level.streak - 1) * 25) * run.diff.scoreMult);
    run.score += gained;
    if (level.hintTarget === best.id) level.hintTarget = null;
    const done = remaining(run, scene) === 0;
    let bonus = 0;
    if (done) {
      bonus = Math.round(level.timeLeft * 2 * run.diff.scoreMult)
        + level.hearts * 40 + level.hintsLeft * 30;
      run.score += bonus;
      run.phase = run.levelIndex + 1 >= run.sceneCount ? 'victory' : 'levelComplete';
    }
    level.lastEvent = { type: 'found', id: best.id, label: best.label, gained, bonus, done };
    return level.lastEvent;
  }
  // Clicking an already-found difference is a gentle no-op, not a mistake.
  for (const d of scene.differences) {
    if (!level.found.has(d.id)) continue;
    for (const spot of differenceSpots(scene, d)) {
      if (Math.hypot(x - spot.x, y - spot.y) <= differenceRadius(run, d)) {
        level.lastEvent = { type: 'already', id: d.id, label: d.label };
        return level.lastEvent;
      }
    }
  }
  level.wrong += 1;
  run.totalWrong += 1;
  level.streak = 0;
  level.hearts -= 1;
  run.score = Math.max(0, run.score - run.diff.wrongPenalty);
  if (level.hearts <= 0) run.phase = 'gameOver';
  level.lastEvent = {
    type: 'wrong', x, y, hearts: level.hearts,
    penalty: run.diff.wrongPenalty, done: run.phase === 'gameOver',
  };
  return level.lastEvent;
}

// Spend a hint: circle one unfound difference (the one longest unfound in
// list order is as fair as any) for a few seconds, at a score cost.
export function useHint(run, scene) {
  if (run.phase !== 'playing') return { type: 'ignored' };
  const level = run.level;
  if (level.hintsLeft <= 0) return { type: 'noHints' };
  const target = scene.differences.find((d) => !level.found.has(d.id));
  if (!target) return { type: 'ignored' };
  level.hintsLeft -= 1;
  level.hintsUsed += 1;
  run.totalHints += 1;
  level.hintTarget = target.id;
  level.hintUntil = level.clock + 3.2;
  run.score = Math.max(0, run.score - 75);
  level.lastEvent = { type: 'hint', id: target.id, hintsLeft: level.hintsLeft };
  return level.lastEvent;
}

// Advance the level clock; returns 'timeout' the moment the light fades.
export function tick(run, dtSeconds) {
  if (run.phase !== 'playing' || !run.level) return null;
  const level = run.level;
  level.clock += dtSeconds;
  if (level.hintTarget && level.clock > level.hintUntil) level.hintTarget = null;
  level.timeLeft -= dtSeconds;
  if (level.timeLeft <= 0) {
    level.timeLeft = 0;
    run.phase = 'gameOver';
    return 'timeout';
  }
  return null;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
