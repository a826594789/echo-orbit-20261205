// ECHO ORBIT — copperplate star-chart rendering (Canvas 2D, no assets).
// Deep blue ground, copper-gold engraving lines, cream lettering —
// a 19th-century celestial atlas, not a neon arcade.
import { SYSTEMS, EDGES, CANVAS_W, CANVAS_H, anomalyById, anomaliesIn, systemById } from './config.js';
import { pathHome, returnFuelCost } from './game.js';
import { mulberry32 } from './rng.js';

const COPPER = '#c8956c';
const COPPER_DIM = '#8a6a4d';
const CREAM = '#f2e8d5';
const CREAM_DIM = '#bfae8f';
const BLUE_DEEP = '#081426';
const BLUE_MID = '#0b1b33';
const GREEN = '#7fc98a';
const BLUE_SIG = '#6fb3e0';
const GOLD = '#e8b34b';

let stars = null;
function starfield(seed) {
  if (stars) return stars;
  const rng = mulberry32(seed * 7919 + 13);
  stars = [];
  for (let i = 0; i < 220; i += 1) {
    stars.push({
      x: rng() * CANVAS_W, y: rng() * CANVAS_H,
      r: 0.4 + rng() * 1.1,
      a: 0.15 + rng() * 0.5,
      copper: rng() < 0.35,
    });
  }
  return stars;
}

function engraveText(ctx, text, x, y, font, color, align) {
  ctx.font = font;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawChart(ctx, s) {
  const W = CANVAS_W, H = CANVAS_H;
  // Ground: deep blue with a faint radial lift around the home system.
  const g = ctx.createRadialGradient(380, 260, 40, 380, 260, 420);
  g.addColorStop(0, BLUE_MID);
  g.addColorStop(1, BLUE_DEEP);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Starfield (seeded: same every run).
  for (const st of starfield(s.seed)) {
    ctx.globalAlpha = st.a;
    ctx.fillStyle = st.copper ? COPPER : CREAM;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Engraved double-rule frame.
  ctx.strokeStyle = COPPER_DIM;
  ctx.lineWidth = 1;
  ctx.strokeRect(10.5, 10.5, W - 21, H - 21);
  ctx.strokeStyle = COPPER;
  ctx.strokeRect(14.5, 14.5, W - 29, H - 29);

  // Orbit rings (dashed copper) around SOL GATE.
  ctx.strokeStyle = COPPER_DIM;
  ctx.setLineDash([2, 6]);
  for (const r of [108, 188, 225]) {
    ctx.beginPath();
    ctx.arc(380, 260, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Jump routes.
  ctx.strokeStyle = 'rgba(200,149,108,0.35)';
  ctx.lineWidth = 1;
  for (const [a, b] of EDGES) {
    const A = systemById(a), B = systemById(b);
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.stroke();
  }

  // Way home: the shortest route back to SOL GATE, drawn in gold and
  // priced in fuel. The salvage-vs-fuel trade-off, on the map itself.
  if (s.screen === 'play' && s.system !== 'SOL') {
    const route = [s.system, ...pathHome(s)];
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    route.forEach((id, i) => {
      const p = systemById(id);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Compass rose, top right.
  const cx = 712, cy = 48;
  ctx.strokeStyle = COPPER;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy - 24); ctx.lineTo(cx + 4, cy); ctx.lineTo(cx, cy + 24); ctx.lineTo(cx - 4, cy);
  ctx.closePath(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy); ctx.lineTo(cx, cy - 4); ctx.lineTo(cx + 24, cy); ctx.lineTo(cx, cy + 4);
  ctx.closePath(); ctx.stroke();
  engraveText(ctx, 'N', cx, cy - 32, 'bold 11px Georgia, serif', COPPER);

  // Scale bar, bottom left.
  ctx.strokeStyle = COPPER;
  ctx.beginPath(); ctx.moveTo(28, 498); ctx.lineTo(128, 498); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, 493); ctx.lineTo(28, 503); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(128, 493); ctx.lineTo(128, 503); ctx.stroke();
  engraveText(ctx, '1 LEAGUE', 78, 484, '10px Georgia, serif', CREAM_DIM);

  // Anomaly markers (behind the system nodes).
  const bob = Math.sin(s.clock * 0.9) * 1.5;
  for (const sys of SYSTEMS) {
    for (const a of anomaliesIn(sys.id)) {
      const done = s.resolved[a.id] !== undefined;
      const known = !!s.revealed[a.id];
      const heard = !!s.heard[a.id];
      if (!done && !known && !heard) continue;
      // Small offset around the system so three diamonds do not stack.
      const idx = anomaliesIn(sys.id).indexOf(a);
      const ox = [-16, 0, 16][idx];
      const oy = 30;
      const x = sys.x + ox, y = sys.y + oy;
      ctx.save();
      ctx.translate(x, y + (done ? 0 : bob * 0.3));
      ctx.rotate(Math.PI / 4);
      if (done) {
        ctx.fillStyle = GOLD;
        ctx.fillRect(-4, -4, 8, 8);
        ctx.strokeStyle = COPPER;
        ctx.strokeRect(-7, -7, 14, 14);
      } else if (known) {
        ctx.fillStyle = GREEN;
        ctx.fillRect(-4, -4, 8, 8);
      } else {
        ctx.strokeStyle = BLUE_SIG;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-4, -4, 8, 8);
      }
      ctx.restore();
      if (known || done) {
        engraveText(ctx, a.id, x, y + 14, '9px Georgia, serif', done ? GOLD : CREAM_DIM);
      } else {
        engraveText(ctx, '?', x, y + 14, 'bold 10px Georgia, serif', BLUE_SIG);
      }
    }
  }

  // System nodes.
  for (const sys of SYSTEMS) {
    const isHere = s.system === sys.id;
    const isSel = s.selectedSystem === sys.id;
    const bobY = isHere ? bob : 0;
    const y = sys.y + bobY;
    if (isSel) {
      ctx.strokeStyle = COPPER;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(sys.x, y, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = COPPER_DIM;
      ctx.beginPath(); ctx.arc(sys.x, y, 24, 0, Math.PI * 2); ctx.stroke();
    }
    // Engraved node: copper ring + cross ticks.
    ctx.strokeStyle = isHere ? GOLD : COPPER;
    ctx.lineWidth = isHere ? 2 : 1.25;
    ctx.beginPath(); ctx.arc(sys.x, y, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = isHere ? GOLD : BLUE_DEEP;
    ctx.beginPath(); ctx.arc(sys.x, y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = COPPER_DIM;
    ctx.lineWidth = 1;
    for (const [dx, dy] of [[0, -13], [0, 13], [-13, 0], [13, 0]]) {
      ctx.beginPath(); ctx.moveTo(sys.x + dx * 0.7, y + dy * 0.7); ctx.lineTo(sys.x + dx, y + dy); ctx.stroke();
    }
    // Labels: name + Chinese gloss. Systems flagged `below` put the
    // label under the node (keeps same-row neighbours from colliding);
    // the rest put it above. The ship is a small gold triangle under
    // the current node — no text, so nothing collides with it.
    const ly = sys.below ? y + 56 : y - 20;
    engraveText(ctx, sys.name, sys.x, ly, 'bold 11px Georgia, serif', isHere ? GOLD : CREAM);
    engraveText(ctx, `${sys.cn} · TIER ${sys.tier}`, sys.x, ly + 13, '9px Georgia, serif', CREAM_DIM);
    if (isHere) {
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(sys.x, y + 10);
      ctx.lineTo(sys.x - 5, y + 18);
      ctx.lineTo(sys.x + 5, y + 18);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Chart title cartouche, top left.
  engraveText(ctx, 'THE ECHO CHART', 30, 34, 'bold 15px Georgia, serif', CREAM, 'left');
  engraveText(ctx, 'SURVEY OF TWELVE SYSTEMS · PLATE I', 30, 52, '10px Georgia, serif', CREAM_DIM, 'left');
  ctx.strokeStyle = COPPER_DIM;
  ctx.beginPath(); ctx.moveTo(30, 62); ctx.lineTo(210, 62); ctx.stroke();
  // Way-home price, under the cartouche: fuel as "how many jumps left"
  // and what the trip home costs. At SOL GATE there is nowhere to go.
  if (s.screen === 'play') {
    const hops = pathHome(s).length;
    const home = s.system === 'SOL'
      ? 'AT SOL GATE — DOCK HOME FREE'
      : `WAY HOME: ${hops} JUMP${hops > 1 ? 'S' : ''} · ${returnFuelCost(s)} FUEL`;
    engraveText(ctx, home, 30, 76, 'bold 10px Georgia, serif', GOLD, 'left');
  }
}
