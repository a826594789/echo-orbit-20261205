// ECHO ORBIT — boot, render loop, HUD binding. The chart is canvas;
// the HUD, cards, log and overlays are DOM so the numbers stay crisp in
// screenshots. In ?shot= mode the scene is staged synchronously at boot
// and the clock is frozen, so the frame is identical every run.
import {
  SYSTEMS, HULLS, UPGRADES, COST, LOW_FUEL, CREW,
  systemById, anomaliesIn, anomalyById, neighbors,
} from './config.js';
import {
  SCREEN_TITLE, SCREEN_PLAY, SCREEN_SUMMARY,
  newRun, startExpedition, doScan, doJump, openCard, applyChoice,
  doRepair, doDistress, doReturn, buyUpgrade, resolvedCount, logsCount,
  phaseLabel, computeScore, rankFor, jumpCost, landGate,
  pathHome, returnFuelCost, jumpsLeft, leftBehind,
} from './game.js';
import { drawChart } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = parseInt(params.get('seed') || '1', 10) || 1;

let state;
let shotMode = !!shotName;
if (shotMode) {
  state = stageShot(shotName, seed);
} else {
  state = newRun(0, seed);
}

const canvas = $('chart');
const ctx = canvas.getContext('2d');
let selectedHull = 0;
let lastVals = { signal: state.signal, fuel: state.fuel, hull: state.hullHp, parts: state.parts };
let toastTimer = null;

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function flashDelta(key, next, prev) {
  const d = next - prev;
  if (d === 0) return;
  const el = $('delta-' + key);
  el.textContent = (d > 0 ? '+' : '−') + Math.abs(d);
  el.className = 'delta ' + (d > 0 ? 'up' : 'down') + ' show';
  setTimeout(() => el.classList.remove('show'), 1200);
}

function renderHUD() {
  const s = state;
  const pairs = [
    ['signal', s.signal, 'SIGNAL'],
    ['fuel', s.fuel, 'FUEL'],
    ['hull', s.hullHp, 'HULL'],
    ['parts', s.parts, 'PARTS'],
  ];
  for (const [key, val, label] of pairs) {
    $('res-' + key).textContent = val;
    if (lastVals[key] !== val) {
      flashDelta(key, val, lastVals[key]);
      lastVals[key] = val;
    }
    const box = $('box-' + key);
    box.classList.toggle('low', (key === 'fuel' && val <= LOW_FUEL) || (key === 'hull' && val <= 5));
  }
  $('res-fuel-max').textContent = '/' + s.maxFuel;
  $('res-hull-max').textContent = '/' + s.maxHull;
  // Fuel as a countdown, not a static number: how many jumps the tank
  // still buys, and what the trip home costs from here.
  if (s.screen === SCREEN_PLAY) {
    const hops = pathHome(s).length;
    const home = s.system === 'SOL'
      ? 'AT SOL GATE — DOCK HOME FREE'
      : `WAY HOME ${hops} JUMP${hops > 1 ? 'S' : ''} · ${returnFuelCost(s)} FUEL`;
    $('fuel-line').innerHTML = `FUEL BUYS <b>≈${jumpsLeft(s)} JUMPS</b> · ${home} · <span class="dim">EVERY JUMP OUT MUST BE PAID BACK</span>`;
  } else {
    $('fuel-line').textContent = '—';
  }
  $('phase-label').textContent = s.screen === SCREEN_PLAY ? phaseLabel(s) : '—';
  $('score-label').textContent = s.screen === SCREEN_TITLE ? 'SCORE 0' : 'SCORE ' + (s.screen === SCREEN_SUMMARY ? s.score : computeScore(s));
  $('count-label').textContent = `${resolvedCount(s)}/36 ANOMALIES · ${logsCount(s)}/20 LOGS`;

  // Current system panel.
  const sys = systemById(s.system);
  $('sys-name').textContent = `${sys.name} · ${sys.cn}`;
  $('sys-info').textContent = `RING ${sys.ring} · TIER ${sys.tier} · ${neighbors(sys.id).length} ROUTES`;
  const sel = systemById(s.selectedSystem);
  $('sel-name').textContent = s.selectedSystem === s.system
    ? 'HERE'
    : `SELECTED: ${sel.name} (${neighbors(s.system).includes(sel.id) ? 'LINKED' : 'NO ROUTE'})`;

  // Anomaly list for the current system.
  const list = $('anomaly-list');
  list.innerHTML = '';
  for (const a of anomaliesIn(s.system)) {
    const done = s.resolved[a.id] !== undefined;
    const known = !!s.revealed[a.id];
    const heard = !!s.heard[a.id];
    const div = document.createElement('div');
    div.className = 'anom' + (done ? ' done' : known ? ' known' : heard ? ' heard' : ' hidden-anom');
    div.dataset.id = a.id;
    div.innerHTML = `<span class="anom-id">${a.id}</span> <span class="anom-kind">T${a.tier} ${a.kind}</span> ` +
      `<span class="anom-name">${done || known ? a.name : 'UNKNOWN SIGNAL'}</span>` +
      `<span class="anom-mark">${done ? '◆ RESOLVED' : known ? '◇ CHARTED' : heard ? '? HEARD' : ''}</span>`;
    div.addEventListener('click', () => {
      state.selectedAnomaly = a.id;
      state.selectedSystem = s.system;
      sfx.click();
      renderHUD();
    });
    if (s.selectedAnomaly === a.id) div.classList.add('sel');
    list.appendChild(div);
  }

  // Buttons.
  const canScan = s.screen === SCREEN_PLAY && s.fuel >= COST.scanFuel;
  const jump = neighbors(s.system).includes(s.selectedSystem) && s.selectedSystem !== s.system;
  const canJump = s.screen === SCREEN_PLAY && jump && s.fuel >= jumpCost(s);
  const gate = s.selectedAnomaly ? landGate(s, s.selectedAnomaly) : { ok: false, why: 'select an anomaly first' };
  $('btn-scan').disabled = !canScan;
  $('btn-scan').textContent = `SCAN 〔S〕 −${COST.scanFuel} FUEL`;
  $('btn-jump').disabled = !canJump;
  $('btn-jump').textContent = jump
    ? `JUMP TO ${systemById(s.selectedSystem).name} 〔J〕 −${jumpCost(s)} FUEL`
    : 'JUMP 〔J〕 — SELECT A LINKED SYSTEM';
  $('btn-land').disabled = !gate.ok;
  $('btn-land').textContent = gate.ok ? `LAND / SALVAGE 〔L〕 — ${anomalyById(s.selectedAnomaly).name}` : `LAND 〔L〕 — ${gate.why}`;
  $('btn-repair').disabled = !(s.screen === SCREEN_PLAY && s.parts >= COST.repairParts && s.hullHp < s.maxHull);
  $('btn-repair').textContent = `REPAIR 〔R〕 −${COST.repairParts} PARTS +${COST.repairHull} HULL`;
  $('btn-return').disabled = s.screen !== SCREEN_PLAY;
  $('btn-distress').disabled = !(s.screen === SCREEN_PLAY && s.fuel <= LOW_FUEL && s.signal >= COST.distressSignal);
  $('btn-distress').textContent = `DISTRESS CALL −${COST.distressSignal} SIGNAL (50/50: +${COST.distressFuel} FUEL OR PIRATES)`;

  // Upgrades.
  const up = $('upgrades-list');
  up.innerHTML = '';
  for (const u of UPGRADES) {
    const owned = !!s.upgrades[u.id];
    const div = document.createElement('div');
    div.className = 'upg' + (owned ? ' owned' : '');
    div.innerHTML = `<span class="upg-name">${u.name} <i>${u.cn}</i></span><span class="upg-desc">${u.desc}</span>` +
      (owned ? '<span class="upg-btn">INSTALLED</span>'
        : `<button class="upg-btn" ${s.parts < u.cost || s.screen !== SCREEN_PLAY ? 'disabled' : ''} data-upg="${u.id}">${u.cost} PARTS</button>`);
    up.appendChild(div);
  }
  up.querySelectorAll('button[data-upg]').forEach((b) => {
    b.addEventListener('click', () => {
      const r = buyUpgrade(state, b.dataset.upg);
      if (r.ok) { sfx.repair(); renderHUD(); } else toast(r.why);
    });
  });

  // Discovery log (newest last, auto-scroll).
  const logEl = $('log-list');
  const atBottom = logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight < 40;
  logEl.innerHTML = s.log.map((e) =>
    `<div class="log-line"><span class="log-n">#${String(e.n).padStart(2, '0')}</span>` +
    `<span class="log-mark mark-${e.mark === '?' ? 'q' : e.mark}">${e.mark === '?' ? '?' : e.mark === 'green' ? '●' : '▲'}</span>` +
    `<span class="log-text">${e.text}</span></div>`).join('');
  if (atBottom) logEl.scrollTop = logEl.scrollHeight;

  // Card panel.
  const card = $('card-panel');
  if (s.cardOpen) {
    const a = anomalyById(s.cardOpen);
    card.classList.remove('hidden');
    $('card-title').textContent = `${a.id} · ${a.name} · ${a.cn}`;
    $('card-desc').textContent = `${a.kind} · TIER ${a.tier} — ${a.desc}`;
    $('card-hazard').textContent = a.hazard > 0
      ? `HAZARD: landing costs an extra −${a.hazard} HULL${s.upgrades.quiet ? ' (Quiet Running: −1)' : ''}.`
      : 'HAZARD: none. A quiet one.';
    const ch = $('card-choices');
    ch.innerHTML = '';
    a.choices.forEach((c, i) => {
      const [label, dS, dF, dH, dP] = c;
      const hazard = Math.max(0, a.hazard - (s.upgrades.quiet ? 1 : 0));
      const effH = dH - hazard;
      const bits = [];
      if (dS) bits.push(`${dS > 0 ? '+' : ''}${dS} SIGNAL`);
      if (dF) bits.push(`${dF > 0 ? '+' : ''}${dF} FUEL`);
      if (effH) bits.push(`${effH > 0 ? '+' : ''}${effH} HULL`);
      if (dP) bits.push(`${dP > 0 ? '+' : ''}${dP} PARTS`);
      const b = document.createElement('button');
      b.className = 'choice';
      b.innerHTML = `<span class="choice-key">${i + 1}</span> <span class="choice-label">${label}</span> <span class="choice-nums">${bits.join(' · ')}</span>`;
      b.addEventListener('click', () => {
        const r = applyChoice(state, a.id, i);
        if (r.ok) { sfx.salvage(); renderHUD(); renderOverlays(); }
        else toast(r.why);
      });
      ch.appendChild(b);
    });
  } else {
    card.classList.add('hidden');
  }

  // Hull line on the title screen.
  $('hull-line').textContent = `HULL: ${s.hull.name} · FUEL ${s.maxFuel} · HULL ${s.maxHull} · SCAN +${s.hull.scan}`;
}

function renderOverlays() {
  const s = state;
  $('title-overlay').classList.toggle('hidden', s.screen !== SCREEN_TITLE);
  const sum = $('summary-overlay');
  sum.classList.toggle('hidden', s.screen !== SCREEN_SUMMARY);
  if (s.screen === SCREEN_SUMMARY) {
    const reason = s.endReason === 'return' ? 'DOCKED AT SOL GATE — EXPEDITION COMPLETE'
      : s.endReason === 'fuel' ? 'OUT OF FUEL — ADRIFT'
      : 'HULL LOST — THE SHIP IS GONE';
    const crewNames = CREW.map((c) => c.name).join(' · ');
    const crewLine = s.endReason === 'return'
      ? `CREW: ALL FIVE HOME — ${crewNames}`
      : `CREW: LOST WITH THE SHIP — ${crewNames}`;
    const left = leftBehind(s);
    const leftLine = (left.anomalies + left.logs) > 0
      ? `LEFT BEHIND: ${left.anomalies} anomalies ×100 + ${left.logs} logs ×50 = ${left.score} score still out there, in the dark.`
      : 'NOTHING LEFT BEHIND — the whole chart is charted.';
    $('summary-body').innerHTML =
      `<div class="sum-reason">${reason}</div>` +
      `<div class="sum-score">${s.score}</div>` +
      `<div class="sum-rank">${rankFor(s.score)}</div>` +
      `<div class="sum-grid">` +
      `<div><span>${resolvedCount(s)}</span>/36 ANOMALIES</div>` +
      `<div><span>${logsCount(s)}</span>/20 CREW LOGS</div>` +
      `<div><span>${s.jumps}</span> JUMPS</div>` +
      `<div><span>${s.scans}</span> SCANS</div>` +
      `<div><span>${s.lands}</span> LANDINGS</div>` +
      `<div><span>${s.parts}</span> PARTS BANKED</div>` +
      `<div><span>${s.signal}</span> SIGNAL HELD</div>` +
      `<div><span>${s.distressCalls}</span> DISTRESS CALLS</div></div>` +
      `<div class="sum-note">${crewLine}</div>` +
      `<div class="sum-note">${leftLine}</div>` +
      `<div class="sum-note">Score = anomalies ×100 + logs ×50 + parts ×10 + signal${s.endReason === 'return' ? ' + 500 safe return' : ' (safe-return bonus +500 forfeited — dock at SOL GATE alive to bank it)'}.</div>`;
  }
}

function act(kind) {
  const s = state;
  if (s.screen !== SCREEN_PLAY && kind !== 'mute' && kind !== 'enter') return;
  let r = null;
  if (kind === 'scan') { r = doScan(s); if (r.ok) sfx.ping(); }
  else if (kind === 'jump') { r = doJump(s, s.selectedSystem); if (r.ok) sfx.jump(); }
  else if (kind === 'land') {
    if (!s.selectedAnomaly) { toast('Select an anomaly in this system first.'); return; }
    r = openCard(s, s.selectedAnomaly);
    if (r.ok) sfx.click();
  } else if (kind === 'repair') { r = doRepair(s); if (r.ok) sfx.repair(); }
  else if (kind === 'return') { r = doReturn(s); if (r.ok) sfx.alarm(); }
  else if (kind === 'mute') { toggleMute(); $('btn-mute').textContent = isMuted() ? 'SOUND OFF 〔M〕' : 'SOUND ON 〔M〕'; return; }
  else if (kind === 'escape') { s.cardOpen = null; renderHUD(); return; }
  else if (kind.startsWith('choice')) {
    if (!s.cardOpen) return;
    const i = parseInt(kind.slice(6), 10) - 1;
    r = applyChoice(s, s.cardOpen, i);
    if (r.ok) { sfx.salvage(); renderHUD(); renderOverlays(); return; }
  }
  if (r && !r.ok) toast(r.why);
  if (s.fuel <= LOW_FUEL && s.screen === SCREEN_PLAY && (kind === 'scan' || kind === 'jump')) sfx.alarm();
  renderHUD();
  renderOverlays();
}

// Wire buttons.
$('btn-scan').addEventListener('click', () => act('scan'));
$('btn-jump').addEventListener('click', () => act('jump'));
$('btn-land').addEventListener('click', () => act('land'));
$('btn-repair').addEventListener('click', () => act('repair'));
$('btn-return').addEventListener('click', () => act('return'));
$('btn-distress').addEventListener('click', () => {
  const r = doDistress(state);
  if (r.ok) { sfx.ping(); renderHUD(); renderOverlays(); } else toast(r.why);
});
$('btn-mute').addEventListener('click', () => act('mute'));
$('btn-start').addEventListener('click', () => {
  state = Object.assign(newRun(selectedHull, seed), { screen: SCREEN_TITLE });
  startExpedition(state);
  lastVals = { signal: 0, fuel: state.fuel, hull: state.hullHp, parts: state.parts };
  sfx.jump();
  renderHUD();
  renderOverlays();
});
$('btn-again').addEventListener('click', () => {
  state = newRun(state.hullIdx, seed);
  startExpedition(state);
  lastVals = { signal: 0, fuel: state.fuel, hull: state.hullHp, parts: state.parts };
  renderHUD();
  renderOverlays();
});
$('card-close').addEventListener('click', () => { state.cardOpen = null; renderHUD(); });

// Crew roster on the title screen: five named people, not a headcount.
const crewRow = $('crew-row');
CREW.forEach((c) => {
  const div = document.createElement('div');
  div.className = 'crew-chip';
  div.innerHTML = `<div class="crew-name">${c.name} · ${c.cn}</div><div class="crew-role">${c.role}</div>`;
  crewRow.appendChild(div);
});

// Hull cards on the title screen.
const hullRow = $('hull-row');
HULLS.forEach((h, i) => {
  const div = document.createElement('div');
  div.className = 'hull-card' + (i === 0 ? ' sel' : '');
  div.innerHTML = `<div class="hull-name">${h.name}</div><div class="hull-cn">${h.cn}</div>` +
    `<div class="hull-stats">FUEL ${h.fuel} · HULL ${h.hull} · SCAN +${h.scan} · PARTS ${h.parts}</div>` +
    `<div class="hull-note">${h.note}</div>`;
  div.addEventListener('click', () => {
    selectedHull = i;
    hullRow.querySelectorAll('.hull-card').forEach((el) => el.classList.remove('sel'));
    div.classList.add('sel');
    sfx.click();
  });
  hullRow.appendChild(div);
});

bindInput(canvas, {
  onSystemClick(id) {
    if (state.screen !== SCREEN_PLAY) return;
    state.selectedSystem = id;
    sfx.click();
    renderHUD();
  },
  onKey(kind) {
    if (kind === 'enter' && state.screen === SCREEN_TITLE) { $('btn-start').click(); return; }
    if (kind === 'enter' && state.screen === SCREEN_SUMMARY) { $('btn-again').click(); return; }
    act(kind);
  },
});

// Main loop: frozen clock in shot mode, live clock otherwise.
let lastT = 0;
function frame(t) {
  if (!shotMode) state.clock = t / 1000;
  drawChart(ctx, state);
  if (!shotMode) requestAnimationFrame(frame);
}
if (shotMode) {
  renderHUD();
  renderOverlays();
  drawChart(ctx, state);
  document.title = 'SHOT_READY';
} else {
  renderHUD();
  renderOverlays();
  requestAnimationFrame(frame);
}

// Exposed for the screenshot driver and for play-testing.
window.__game = {
  get state() { return state; },
  get shotReady() { return shotMode; },
};
