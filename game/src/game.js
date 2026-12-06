// ECHO ORBIT — rules. One loop, four resources, every action a trade:
// SCAN spends FUEL and raises SIGNAL; JUMP spends FUEL; LAND spends HULL
// and pays PARTS or SIGNAL; REPAIR spends PARTS and restores HULL.
// A run ends when the ship returns to SOL GATE, runs out of fuel, or
// loses its hull. Score = resolved x100 + logs x50 + parts banked x10
// + signal at return.
import {
  ANOMALIES, HULLS, UPGRADES, COST, T3_SIGNAL_GATE, LOW_FUEL,
  anomalyById, anomaliesIn, neighbors, systemById, rankFor, logAuthor,
} from './config.js';
import { mulberry32 } from './rng.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SUMMARY = 'summary';

export function newRun(hullIdx, seed) {
  const hull = HULLS[hullIdx] || HULLS[0];
  return {
    seed: seed || 1,
    rng: mulberry32(seed || 1),
    screen: SCREEN_TITLE,
    hullIdx,
    hull,
    maxFuel: hull.fuel,
    maxHull: hull.hull,
    signal: 0,
    fuel: hull.fuel,
    hullHp: hull.hull,
    parts: hull.parts,
    system: 'SOL',
    selectedSystem: 'SOL',
    selectedAnomaly: null,
    cardOpen: null,
    revealed: {},   // anomalyId -> true (scanned: name known, green)
    heard: {},      // anomalyId -> true (heard only: blue "?", name hidden)
    resolved: {},   // anomalyId -> choice index
    logsFound: [],
    upgrades: {},
    log: [],
    logCount: 0,
    scans: 0,
    jumps: 0,
    lands: 0,
    repairs: 0,
    distressCalls: 0,
    score: 0,
    endReason: null,
    clock: 0,
  };
}

export function resolvedCount(s) { return Object.keys(s.resolved).length; }
export function logsCount(s) { return s.logsFound.length; }

// Shortest route home (BFS over the chart's jump routes), as system ids
// after the current one. The way home is drawn on the chart in gold and
// priced in fuel — the run's core trade-off, visible, not just a number.
export function pathHome(s) {
  if (s.system === 'SOL') return [];
  const prev = { [s.system]: null };
  const q = [s.system];
  while (q.length) {
    const cur = q.shift();
    for (const n of neighbors(cur)) {
      if (!(n in prev)) {
        prev[n] = cur;
        if (n === 'SOL') {
          const p = ['SOL'];
          let c = 'SOL';
          while (prev[c] !== null) { c = prev[c]; p.unshift(c); }
          return p.slice(1);
        }
        q.push(n);
      }
    }
  }
  return [];
}

export function returnFuelCost(s) { return pathHome(s).length * jumpCost(s); }
export function jumpsLeft(s) { return Math.floor(s.fuel / jumpCost(s)); }

// Score still out there: unresolved anomalies x100 + unfound logs x50.
export function leftBehind(s) {
  const unres = ANOMALIES.filter((a) => s.resolved[a.id] === undefined).length;
  const unlogged = ANOMALIES.filter((a) => a.log && !s.logsFound.includes(a.id)).length;
  return { anomalies: unres, logs: unlogged, score: unres * 100 + unlogged * 50 };
}

export function phaseOf(s) {
  if (s.fuel <= LOW_FUEL) return 'return';
  if (s.system && systemById(s.system).ring >= 2) return 'salvage';
  if (resolvedCount(s) > 0 && ANOMALIES.some((a) => s.resolved[a.id] !== undefined && a.tier >= 2)) return 'salvage';
  return 'survey';
}

export function phaseLabel(s) {
  const p = phaseOf(s);
  return p === 'return' ? 'III · RETURN 归航' : p === 'salvage' ? 'II · SALVAGE 打捞' : 'I · SURVEY 勘测';
}

export function computeScore(s) {
  return resolvedCount(s) * 100 + logsCount(s) * 50 + s.parts * 10 + s.signal;
}

function addLog(s, kind, mark, text) {
  s.logCount += 1;
  s.log.push({ n: s.logCount, kind, mark, text });
  if (s.log.length > 60) s.log.shift();
}

export function startExpedition(s) {
  s.screen = SCREEN_PLAY;
  addLog(s, 'info', 'green', 'Expedition launched from SOL GATE. The chart is blank; the echo is not.');
  hearSystem(s, s.system);
  return true;
}

// Arriving in a system lets you HEAR its anomalies ("?" entries) — names
// hidden until a scan identifies them.
export function hearSystem(s, sysId) {
  for (const a of anomaliesIn(sysId)) {
    if (!s.heard[a.id] && s.resolved[a.id] === undefined) {
      s.heard[a.id] = true;
      addLog(s, 'heard', '?', `Unknown signal heard in ${systemById(sysId).name} — ${a.kind}.`);
    }
  }
}

export function scanGain(s) {
  return 3 + s.hull.scan + (s.upgrades.tuner ? 2 : 0);
}

export function doScan(s) {
  if (s.screen !== SCREEN_PLAY) return { ok: false, why: 'not playing' };
  if (s.fuel < COST.scanFuel) return { ok: false, why: 'not enough FUEL to scan' };
  s.fuel -= COST.scanFuel;
  const gain = scanGain(s);
  s.signal += gain;
  s.scans += 1;
  const newly = [];
  for (const a of anomaliesIn(s.system)) {
    if (!s.revealed[a.id] && s.resolved[a.id] === undefined) {
      s.revealed[a.id] = true;
      newly.push(a);
    }
  }
  if (newly.length > 0) {
    for (const a of newly) {
      addLog(s, 'discovery', 'green', `Signal resolved: ${a.name} (${a.kind}, Tier ${a.tier}) — ${a.cn}.`);
    }
  } else {
    addLog(s, 'info', 'amber', `Scan complete in ${systemById(s.system).name}: nothing new. The echo is quiet here.`);
  }
  if (s.fuel <= LOW_FUEL) addLog(s, 'warning', 'amber', 'LOW FUEL — consider returning to SOL GATE while you still can.');
  return { ok: true, gain, newly: newly.map((a) => a.id) };
}

export function jumpCost(s) {
  return Math.max(1, COST.jumpFuel - (s.upgrades.scoop ? 1 : 0));
}

export function canJump(s, targetId) {
  if (s.screen !== SCREEN_PLAY) return { ok: false, why: 'not playing' };
  if (targetId === s.system) return { ok: false, why: 'already here' };
  if (!neighbors(s.system).includes(targetId)) return { ok: false, why: 'no route — systems must be linked on the chart' };
  if (s.fuel < jumpCost(s)) return { ok: false, why: 'not enough FUEL to jump' };
  return { ok: true };
}

export function doJump(s, targetId) {
  const check = canJump(s, targetId);
  if (!check.ok) return check;
  // Leaving a system with charted-but-unresolved anomalies is a priced
  // loss: say so in the log, with the score it costs.
  const left = anomaliesIn(s.system).filter(
    (a) => s.resolved[a.id] === undefined && (s.revealed[a.id] || s.heard[a.id]),
  ).length;
  if (left > 0) {
    addLog(s, 'warning', 'amber', `Left ${left} unresolved ${left > 1 ? 'anomalies' : 'anomaly'} behind in ${systemById(s.system).name} — ${left * 100} score stays in the dark.`);
  }
  s.fuel -= jumpCost(s);
  s.system = targetId;
  s.selectedSystem = targetId;
  s.selectedAnomaly = null;
  s.cardOpen = null;
  s.jumps += 1;
  addLog(s, 'info', 'green', `Jumped to ${systemById(targetId).name} (${systemById(targetId).cn}).`);
  hearSystem(s, targetId);
  if (s.upgrades.eye) {
    for (const a of anomaliesIn(targetId)) {
      if (!s.revealed[a.id] && s.resolved[a.id] === undefined) {
        s.revealed[a.id] = true;
        addLog(s, 'discovery', 'green', `Cartographer's Eye: ${a.name} (${a.kind}, Tier ${a.tier}) charted on arrival.`);
      }
    }
  }
  if (s.fuel <= LOW_FUEL) addLog(s, 'warning', 'amber', 'LOW FUEL — consider returning to SOL GATE while you still can.');
  return { ok: true };
}

export function landGate(s, anomalyId) {
  const a = anomalyById(anomalyId);
  if (!a) return { ok: false, why: 'no such anomaly' };
  if (s.screen !== SCREEN_PLAY) return { ok: false, why: 'not playing' };
  if (a.sys !== s.system) return { ok: false, why: 'that anomaly is in another system' };
  if (s.resolved[anomalyId] !== undefined) return { ok: false, why: 'already resolved' };
  if (!s.revealed[anomalyId]) return { ok: false, why: 'scan this system first — the signal is still unknown' };
  if (a.tier === 3 && s.signal < T3_SIGNAL_GATE) {
    return { ok: false, why: `Tier 3 needs a strong echo lock: SIGNAL ${T3_SIGNAL_GATE} (now ${s.signal})` };
  }
  return { ok: true };
}

// Landing opens the card; the choice is applied by applyChoice.
export function openCard(s, anomalyId) {
  const gate = landGate(s, anomalyId);
  if (!gate.ok) return gate;
  s.cardOpen = anomalyId;
  s.selectedAnomaly = anomalyId;
  return { ok: true };
}

export function applyChoice(s, anomalyId, choiceIdx) {
  const a = anomalyById(anomalyId);
  if (!a || s.cardOpen !== anomalyId) return { ok: false, why: 'no open card for that anomaly' };
  const choice = a.choices[choiceIdx];
  if (!choice) return { ok: false, why: 'no such choice' };
  const [label, dS, dF, dH, dP] = choice;
  const hazard = Math.max(0, a.hazard - (s.upgrades.quiet ? 1 : 0));
  // A choice that would spend more than you hold is refused, not clamped.
  if (s.fuel + dF < 0) return { ok: false, why: 'that choice needs more FUEL than you hold' };
  if (s.hullHp + dH - hazard < 0) return { ok: false, why: 'that choice would break the hull — repair first' };
  s.signal = Math.max(0, s.signal + dS + (s.upgrades.amp ? 1 : 0));
  s.fuel = Math.min(s.maxFuel, Math.max(0, s.fuel + dF));
  s.hullHp = Math.min(s.maxHull, Math.max(0, s.hullHp + dH - hazard));
  s.parts = Math.max(0, s.parts + dP + (s.upgrades.claw ? 1 : 0));
  s.resolved[anomalyId] = choiceIdx;
  s.lands += 1;
  s.cardOpen = null;
  const bits = [];
  if (dS) bits.push(`${dS > 0 ? '+' : ''}${dS} SIGNAL`);
  if (dF) bits.push(`${dF > 0 ? '+' : ''}${dF} FUEL`);
  if (dH - hazard) bits.push(`${dH - hazard > 0 ? '+' : ''}${dH - hazard} HULL`);
  if (dP) bits.push(`${dP > 0 ? '+' : ''}${dP} PARTS`);
  if (hazard) bits.push(`hazard −${hazard} HULL`);
  addLog(s, 'discovery', 'green', `${a.name}: ${label} — ${bits.join(', ') || 'nothing changed'}.`);
  if (a.log && !s.logsFound.includes(a.id)) {
    s.logsFound.push(a.id);
    const author = logAuthor(a.id);
    addLog(s, 'log', 'green', `Crew log recovered — ${author.name} (${author.role}): ${a.log}`);
  }
  if (s.hullHp <= 0) return endRun(s, 'hull');
  if (s.fuel <= 0) return endRun(s, 'fuel');
  return { ok: true, label, bits };
}

export function doRepair(s) {
  if (s.screen !== SCREEN_PLAY) return { ok: false, why: 'not playing' };
  if (s.parts < COST.repairParts) return { ok: false, why: `repair needs ${COST.repairParts} PARTS` };
  if (s.hullHp >= s.maxHull) return { ok: false, why: 'hull is already whole' };
  s.parts -= COST.repairParts;
  const gain = Math.min(COST.repairHull + (s.upgrades.plating ? 2 : 0), s.maxHull - s.hullHp);
  s.hullHp += gain;
  s.repairs += 1;
  addLog(s, 'info', 'amber', `Hull patched: +${gain} HULL for ${COST.repairParts} PARTS.`);
  return { ok: true, gain };
}

// Distress gamble, FTL-style: when fuel is low, spend SIGNAL to call for
// help. Seeded coin flip: rescue (+fuel) or pirates (−hull).
export function doDistress(s) {
  if (s.screen !== SCREEN_PLAY) return { ok: false, why: 'not playing' };
  if (s.fuel > LOW_FUEL) return { ok: false, why: 'distress is only for low fuel — you are not desperate yet' };
  if (s.signal < COST.distressSignal) return { ok: false, why: `distress needs ${COST.distressSignal} SIGNAL` };
  s.signal -= COST.distressSignal;
  s.distressCalls += 1;
  if (s.rng() < 0.5) {
    s.fuel = Math.min(s.maxFuel, s.fuel + COST.distressFuel);
    addLog(s, 'discovery', 'green', `Distress answered: a passing tender shares +${COST.distressFuel} FUEL.`);
    return { ok: true, kind: 'rescue' };
  }
  s.hullHp = Math.max(0, s.hullHp - COST.distressHull);
  addLog(s, 'warning', 'amber', `Distress answered by pirates: −${COST.distressHull} HULL. They took the signal and left.`);
  if (s.hullHp <= 0) return endRun(s, 'hull');
  return { ok: true, kind: 'pirates' };
}

export function buyUpgrade(s, id) {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u) return { ok: false, why: 'no such upgrade' };
  if (s.screen !== SCREEN_PLAY) return { ok: false, why: 'not playing' };
  if (s.upgrades[id]) return { ok: false, why: 'already installed' };
  if (s.parts < u.cost) return { ok: false, why: `needs ${u.cost} PARTS` };
  s.parts -= u.cost;
  s.upgrades[id] = true;
  if (id === 'plating') s.maxHull += 6;
  if (id === 'tanks') { s.maxFuel += 8; s.fuel = Math.min(s.maxFuel, s.fuel + 8); }
  addLog(s, 'info', 'green', `Upgrade installed: ${u.name} — ${u.desc}`);
  return { ok: true };
}

export function endRun(s, reason) {
  s.endReason = reason;
  // v2: docking home alive banks a safe-return bonus. Dying adrift (fuel)
  // or losing the hull forfeits it — that is what makes RETURN a decision
  // instead of a free teleport. Sim: v1 full clears ended in fuel death
  // 15/25 runs at full score; the bonus is the 归航 arc's teeth.
  s.returnBonus = reason === 'return' ? 500 : 0;
  s.score = computeScore(s) + s.returnBonus;
  s.screen = SCREEN_SUMMARY;
  if (reason === 'return') addLog(s, 'info', 'green', 'Docked at SOL GATE. Expedition complete.');
  if (reason === 'fuel') addLog(s, 'warning', 'amber', 'Out of fuel, adrift. The expedition ends here.');
  if (reason === 'hull') addLog(s, 'warning', 'amber', 'Hull lost. The expedition ends here.');
  return { ok: true, ended: true, reason };
}

export function doReturn(s) {
  if (s.screen !== SCREEN_PLAY) return { ok: false, why: 'not playing' };
  return endRun(s, 'return');
}

export { rankFor };
