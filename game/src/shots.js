// Deterministic screenshot scenes behind ?shot=start|scan|salvage|report.
// Each one plays the REAL rules forward from a fresh run with fixed
// choices, so the frame is what a real game looks like and the same seed
// always gives the same frame. No Math.random anywhere in the path.
import { newRun, startExpedition, doScan, doJump, openCard, applyChoice, doReturn } from './game.js';

function play(s, steps) {
  for (const step of steps) step(s);
}

export function stageShot(name, seed) {
  const s = newRun(0, seed || 1);
  s.clock = 1.2; // frozen clock: the ship's bob is identical every shot

  if (name === 'start') {
    // Title screen over the chart: hull cards + counts visible.
    return s;
  }

  startExpedition(s);
  if (name === 'scan') {
    play(s, [
      (x) => doScan(x),
      (x) => doJump(x, 'VEL'),
      (x) => doScan(x),
    ]);
    s.selectedSystem = 'VEL';
    return s;
  }

  if (name === 'salvage') {
    play(s, [
      (x) => doScan(x),
      (x) => doJump(x, 'VEL'),
      (x) => doScan(x),
      (x) => doJump(x, 'CYG'),
      (x) => doScan(x),
    ]);
    // Open the Tier 2 salvage card for A20 Swan's Eye.
    openCard(s, 'A20');
    return s;
  }

  // report: a full short run, then return to SOL GATE and the summary.
  play(s, [
    (x) => doScan(x),
    (x) => { openCard(x, 'A01'); applyChoice(x, 'A01', 0); },
    (x) => doJump(x, 'VEL'),
    (x) => doScan(x),
    (x) => { openCard(x, 'A07'); applyChoice(x, 'A07', 1); },
    (x) => { openCard(x, 'A09'); applyChoice(x, 'A09', 0); },
    (x) => doJump(x, 'CYG'),
    (x) => doScan(x),
    (x) => { openCard(x, 'A20'); applyChoice(x, 'A20', 1); },
    (x) => doJump(x, 'ORI'),
    (x) => doScan(x),
    (x) => { openCard(x, 'A16'); applyChoice(x, 'A16', 0); },
    (x) => { openCard(x, 'A18'); applyChoice(x, 'A18', 2); },
  ]);
  doReturn(s);
  return s;
}
