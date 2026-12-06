// ECHO ORBIT — data: systems, anomalies, hulls, upgrades, crew logs.
// All content is original: names, text and numbers written for this game.
// Canvas is 760x560. SOL GATE sits at the centre; three orbit rings hold
// the other 11 systems. Tiers: ring 1 = Tier 1, ring 2 = Tier 2,
// ring 3 = Tier 3 (7) + Tier 2 (2). 15 / 14 / 7 = 36 anomalies.

export const CANVAS_W = 760;
export const CANVAS_H = 520;

export const SYSTEMS = [
  { id: 'SOL', name: "SOL GATE", cn: '日门', ring: 0, x: 380, y: 260, tier: 1, below: true },
  { id: 'ALD', name: 'ALDEBARAN GATE', cn: '金牛门', ring: 1, x: 380, y: 152, tier: 1, below: false },
  { id: 'VEL', name: 'VELA WAKE', cn: '船帆尾迹', ring: 1, x: 488, y: 260, tier: 1, below: true },
  { id: 'KEP', name: "KEPLER'S LANTERN", cn: '开普勒灯', ring: 1, x: 380, y: 368, tier: 1, below: false },
  { id: 'LYR', name: 'LYRA THREAD', cn: '天琴弦', ring: 1, x: 272, y: 260, tier: 1, below: true },
  { id: 'ORI', name: "ORION'S ANVIL", cn: '猎户砧', ring: 2, x: 380, y: 72, tier: 2, below: false },
  { id: 'CYG', name: 'CYGNUS CROSS', cn: '天鹅十字', ring: 2, x: 568, y: 260, tier: 2, below: false },
  { id: 'PER', name: 'PERSEUS VEIL', cn: '英仙幕', ring: 2, x: 380, y: 448, tier: 2, below: false },
  { id: 'COR', name: 'CORVUS INK', cn: '乌鸦墨', ring: 2, x: 192, y: 260, tier: 2, below: false },
  { id: 'DRA', name: 'DRACO SPINE', cn: '天龙脊', ring: 3, x: 492, y: 65, tier: 3, below: false },
  { id: 'PHO', name: 'PHOENIX EMBER', cn: '凤凰烬', ring: 3, x: 492, y: 455, tier: 3, below: false },
  { id: 'FAR', name: 'THE FAR MAGNETAR', cn: '远磁星', ring: 3, x: 155, y: 260, tier: 3, below: true },
];

// Jump routes: [from, to]. Symmetric.
export const EDGES = [
  ['SOL', 'ALD'], ['SOL', 'VEL'], ['SOL', 'KEP'], ['SOL', 'LYR'],
  ['ALD', 'VEL'], ['VEL', 'KEP'], ['KEP', 'LYR'], ['LYR', 'ALD'],
  ['ALD', 'ORI'], ['VEL', 'CYG'], ['KEP', 'PER'], ['LYR', 'COR'],
  ['ORI', 'CYG'], ['CYG', 'PER'], ['PER', 'COR'], ['COR', 'ORI'],
  ['ORI', 'DRA'], ['CYG', 'PHO'], ['PER', 'PHO'], ['COR', 'FAR'],
  ['DRA', 'FAR'], ['PHO', 'FAR'],
];

export function neighbors(sysId) {
  const out = [];
  for (const [a, b] of EDGES) {
    if (a === sysId) out.push(b);
    else if (b === sysId) out.push(a);
  }
  return out;
}

export function systemById(id) {
  return SYSTEMS.find((s) => s.id === id);
}

// Choice: [label, dSignal, dFuel, dHull, dParts]. Numbers are printed on
// the buttons: every trade-off is open, nothing is hidden.
const T1_SETS = [
  [
    ['Strip the wreck', 0, 0, -1, 3],
    ['Listen first', 3, -1, 0, 0],
    ['Tow it home', 1, -2, 0, 2],
  ],
  [
    ['Crack it open', 0, 0, -2, 4],
    ['Ride the echo', 4, -2, 0, 0],
    ['Map it carefully', 2, 0, -1, 1],
  ],
];
const T2_SETS = [
  [
    ['Deep salvage', 0, 0, -2, 4],
    ['Tune the array', 4, -2, 0, 0],
    ['Trade with the dead', 2, -1, -2, 3],
  ],
  [
    ['Vent the core', 0, 0, -3, 5],
    ['Follow the beacon', 5, -3, 0, 0],
    ['Siphon the tanks', 0, 3, -1, 0],
  ],
  [
    ['Board her', 0, -1, -2, 4],
    ['Answer the signal', 4, -1, 0, 1],
    ['Take the long way', 1, -2, -1, 3],
  ],
];
const T3_SETS = [
  [
    ['Enter the anomaly', 6, 0, -3, 0],
    ['Harvest the heart', 0, 0, -3, 6],
    ['Sing back', 4, -2, -2, 3],
  ],
  [
    ['Take the relic', 2, 0, -3, 5],
    ['Drink the light', 6, -3, -1, 0],
    ['Leave an offering', 3, 0, -1, 2],
  ],
];

// [id, system, tier, kind, name, cn, description, choiceSet, log?]
// choiceSet indexes into the tier's sets above. log = crew-log line (20 total).
export const ANOMALIES = [
  ['A01', 'SOL', 1, 'DERELICT', 'Silent Freighter', '寂静货船', 'A freighter adrift, holds open, cargo still strapped down.', 0, 'Day 41 — her log ends mid-sentence. Something answered the distress call.'],
  ['A02', 'SOL', 1, 'BEACON', 'First Beacon', '第一信标', 'The oldest beacon in the chart. It still blinks on schedule.', 1, null],
  ['A03', 'SOL', 1, 'SIGNAL', 'Dust Choir', '尘埃合唱', 'The dust here hums in four-part harmony. Nobody wrote the song.', 0, 'Day 12 — the dust sings back when we ping it. I have stopped pinging it.'],
  ['A04', 'ALD', 1, 'RUIN', 'Rust Chapel', '锈蚀礼拜堂', 'A chapel welded from hull plates. Someone kept the candles lit.', 1, 'Day 63 — candles in a vacuum. Either a miracle or a very patient heretic.'],
  ['A05', 'ALD', 1, 'STORM', 'Copper Rain', '铜雨', 'Copper filings rain upward here. Collect them before they fall.', 0, null],
  ['A06', 'ALD', 1, 'DERELICT', 'The Long Table', '长桌', 'A banquet table, bolted to a wreck, set for twelve. Eleven plates are clean.', 1, null],
  ['A07', 'VEL', 1, 'DERELICT', "Sailor's Grave", '水手墓', 'A sailor buried standing up, facing the way home.', 0, 'Day 88 — he faced home. We buried the compass with him. It still points.'],
  ['A08', 'VEL', 1, 'NEBULA', 'Pale Current', '苍白洋流', 'A slow river of pale gas. Things drift in it that were never launched.', 1, null],
  ['A09', 'VEL', 1, 'BEACON', 'Whistle Buoy', '哨声浮标', 'A buoy that whistles the same three notes, forever, off-key.', 0, 'Day 90 — three notes, off-key, on purpose. It is a warning. I am sure of it now.'],
  ['A10', 'KEP', 1, 'RUIN', 'Lantern Keeper', '灯塔守望人', 'A keeper’s hut beside a dead lantern. The logbook is full of weather.', 1, 'Day 104 — the keeper logged the weather for forty years. The weather never changed.'],
  ['A11', 'KEP', 1, 'NEBULA', 'Moth Cloud', '飞蛾云', 'A cloud of pale moths, wings like paper charts, circling nothing.', 0, null],
  ['A12', 'KEP', 1, 'PLANET', 'Glass Field', '玻璃原野', 'A plain of black glass, smooth as a mirror, warm to the touch.', 1, null],
  ['A13', 'LYR', 1, 'SIGNAL', 'The Plucked String', '拨动的弦', 'A signal like a plucked string. It answers when you hum the right note.', 0, 'Day 130 — it answered in my own voice. I have not hummed since.'],
  ['A14', 'LYR', 1, 'DERELICT', 'Harp Wreck', '竖琴残骸', 'A ship built like a harp. Her strings are still tuned.', 1, null],
  ['A15', 'LYR', 1, 'PLANET', 'Quiet Garden', '寂静花园', 'A garden growing in the dark, tended by no one, in perfect rows.', 0, 'Day 141 — the rows are perfect. Something tends them. It lets us watch.'],
  ['A16', 'ORI', 2, 'RUIN', 'Hammer Fall', '锤落', 'A forge the size of a city, cold now, its hammer raised mid-swing.', 0, 'Day 152 — the hammer has been raised for two hundred years. It has not fallen yet.'],
  ['A17', 'ORI', 2, 'PLANET', 'Slag Sea', '熔渣海', 'A sea of cooling slag. Islands of iron rise and sink like breath.', 1, null],
  ['A18', 'ORI', 2, 'SIGNAL', 'Anvil Choir', '砧上合唱', 'Hammering, in rhythm, from inside the anvil. It keeps time with our engine.', 2, null],
  ['A19', 'CYG', 2, 'DERELICT', 'Crossroads Inn', '十字路客栈', 'An inn for ships that never arrive. The kettle is still warm.', 0, 'Day 167 — the kettle is warm. The register’s last guest signed in yesterday.'],
  ['A20', 'CYG', 2, 'NEBULA', "Swan's Eye", '天鹅之眼', 'A nebula shaped like an eye. It follows the ship. We checked twice.', 1, 'Day 171 — it follows us. I have stopped looking at it. It has not stopped.'],
  ['A21', 'CYG', 2, 'STORM', 'Feather Storm', '羽毛风暴', 'A storm of white feathers, each one sharp as a filed nail.', 2, null],
  ['A22', 'PER', 2, 'RUIN', "Medusa's Mirror", '美杜莎之镜', 'A mirror the size of a moon. It shows the ship as it was, not as it is.', 0, 'Day 189 — the mirror shows us younger. I do not trust a mirror that flatters.'],
  ['A23', 'PER', 2, 'PLANET', 'Stone Garden', '石化花园', 'Statues of sailors, mid-stride, in a garden that was never planted.', 1, null],
  ['A24', 'PER', 2, 'NEBULA', 'The Veil Itself', '面纱本身', 'The nebula is a veil. Something behind it is breathing.', 2, 'Day 196 — breathing, behind the veil. Slow. Patient. Older than the chart.'],
  ['A25', 'COR', 2, 'SIGNAL', 'Inkwell', '墨水瓶', 'A signal in black ink on black paper. You read it by not looking.', 0, 'Day 203 — the ink moves when unwatched. I have started watching it always.'],
  ['A26', 'COR', 2, 'CREATURE', 'Crow Parliament', '乌鸦议会', 'A parliament of void-crows, debating. They have voted. We were not told.', 1, null],
  ['A27', 'COR', 2, 'BEACON', 'Black Letter', '黑信', 'A letter, sealed in black wax, addressed to a captain who died in 2141.', 2, 'Day 210 — the letter is addressed to me. I have not opened it. I will not.'],
  ['A28', 'DRA', 3, 'RUIN', 'The Spine Itself', '龙脊本身', 'The spine of something that was never a ship and never an animal.', 0, 'Day 221 — the spine is warm. The chart calls this a ruin. The chart is lying.'],
  ['A29', 'DRA', 3, 'DERELICT', 'Vertebra Station', '脊椎站', 'A station built inside a vertebra. The corridors curve like ribs.', 1, null],
  ['A30', 'DRA', 2, 'PLANET', "Dragon's Hoard", '龙之囤积', 'A planet of hoarded things: coins, keys, and one unopened door.', 2, null],
  ['A31', 'PHO', 3, 'SIGNAL', 'First Ash', '第一灰烬', 'The first ash of the phoenix. It still remembers being fire.', 0, 'Day 233 — the ash remembers fire. When I hold it, I remember things I never did.'],
  ['A32', 'PHO', 3, 'CREATURE', 'Ember Nest', '余烬巢', 'A nest of embers, tended by a bird that is mostly light.', 1, null],
  ['A33', 'PHO', 2, 'BEACON', 'Rebirth Gate', '重生之门', 'A gate that opens only for ships that have already been lost once.', 2, 'Day 240 — the gate opened for us. We have never been lost. I am keeping count.'],
  ['A34', 'FAR', 3, 'SIGNAL', 'The Hum That Bends Light', '弯折光线的嗡鸣', 'A hum so low it bends the light around it. The chart bends too.', 0, 'Day 251 — the hum bends light. My pencil bends when I write near it.'],
  ['A35', 'FAR', 3, 'RUIN', 'Iron Prayer', '铁祷', 'A prayer beaten into iron, one letter per century. It is nearly done.', 1, 'Day 255 — the prayer is nearly done. I do not know what happens when it finishes.'],
  ['A36', 'FAR', 3, 'NEBULA', 'The Last Frequency', '最后的频率', 'The last frequency. Everything that was ever broadcast ends up here.', 0, null],
].map(([id, sys, tier, kind, name, cn, desc, set, log]) => ({
  id, sys, tier, kind, name, cn, desc, log,
  choices: (tier === 1 ? T1_SETS : tier === 2 ? T2_SETS : T3_SETS)[set % (tier === 1 ? T1_SETS.length : tier === 2 ? T2_SETS.length : T3_SETS.length)],
  hazard: tier === 1 ? 0 : tier === 2 ? 1 : 2,
}));

export function anomalyById(id) {
  return ANOMALIES.find((a) => a.id === id);
}

export function anomaliesIn(sysId) {
  return ANOMALIES.filter((a) => a.sys === sysId);
}

// Five named crew. Every recovered log is signed by one of them —
// the cost of a lost ship is five named people, not a number.
// Log authors cycle through the roster in chart order (20 logs / 5 crew).
export const CREW = [
  { name: 'IRA VOSS', cn: '沃斯', role: 'CAPTAIN · 船长' },
  { name: 'MINA OKAFOR', cn: '奥卡福', role: 'NAVIGATOR · 领航员' },
  { name: 'TOMASZ KOWALSKI', cn: '科瓦尔斯基', role: 'ENGINEER · 轮机长' },
  { name: 'LENA REYES', cn: '雷耶斯', role: 'SCIENCE · 科学家' },
  { name: 'JUN TAN', cn: '谭俊', role: 'MEDIC · 医官' },
];

// The 20 log-bearing anomalies, in chart order; log #i is signed by
// CREW[i % 5], so each crew member keeps four logs.
export function logAuthor(anomalyId) {
  const withLogs = ANOMALIES.filter((a) => a.log);
  const i = withLogs.findIndex((a) => a.id === anomalyId);
  return CREW[i < 0 ? 0 : i % CREW.length];
}

// Five hulls: one idea each, numbers printed on the card.
export const HULLS = [
  { id: 0, name: 'MOTH SKIFF', cn: '蛾艇', fuel: 30, hull: 20, scan: 0, parts: 2, note: 'Balanced. No surprises.' },
  { id: 1, name: 'LANTERN CUTTER', cn: '灯塔快船', fuel: 34, hull: 16, scan: 1, parts: 2, note: 'Scans deeper. Thin skin.' },
  { id: 2, name: 'ANVIL BRIG', cn: '砧座双桅', fuel: 26, hull: 28, scan: 0, parts: 2, note: 'A flying wall. Thirsty.' },
  { id: 3, name: 'THREAD SLOOP', cn: '弦丝单桅', fuel: 38, hull: 14, scan: 0, parts: 2, note: 'Goes far. Breaks easy.' },
  { id: 4, name: 'EMBER GALLEY', cn: '烬火大船', fuel: 30, hull: 24, scan: 0, parts: 4, note: 'Slow, heavy, well stocked.' },
];

// Eight upgrades, bought once with parts.
export const UPGRADES = [
  { id: 'tuner', name: 'Deep Tuner', cn: '深频调谐', cost: 4, desc: 'SCAN +2 SIGNAL.' },
  { id: 'plating', name: 'Reinforced Plating', cn: '加固装甲', cost: 4, desc: 'Max HULL +6, and repair +6 now.' },
  { id: 'scoop', name: 'Fuel Scoop', cn: '燃料勺', cost: 5, desc: 'JUMP costs 1 less FUEL.' },
  { id: 'amp', name: 'Echo Amplifier', cn: '回声放大', cost: 5, desc: 'LAND choices give +1 SIGNAL.' },
  { id: 'claw', name: 'Salvage Claw', cn: '打捞爪', cost: 5, desc: 'LAND choices give +1 PARTS.' },
  { id: 'quiet', name: 'Quiet Running', cn: '静默航行', cost: 4, desc: 'Hazards hurt 1 less HULL.' },
  { id: 'tanks', name: 'Spare Tanks', cn: '备用舱', cost: 4, desc: 'Max FUEL +8, and refuel +8 now.' },
  { id: 'eye', name: "Cartographer's Eye", cn: '制图之眼', cost: 6, desc: 'New systems reveal on arrival.' },
];

// Action costs.
export const COST = { scanFuel: 2, jumpFuel: 2, repairParts: 3, repairHull: 4, distressSignal: 2, distressFuel: 6, distressHull: 3 };
export const T3_SIGNAL_GATE = 10; // landing a Tier 3 anomaly needs SIGNAL >= 10
export const LOW_FUEL = 8; // at or below this, the chart warns RETURN

export function rankFor(score) {
  if (score >= 3000) return 'ECHO MASTER · 回声大师';
  if (score >= 2000) return 'CARTOGRAPHER · 制图师';
  if (score >= 1000) return 'SALVAGER · 打捞者';
  if (score >= 500) return 'SURVEYOR · 勘测员';
  return 'DRIFTER · 漂流者';
}
