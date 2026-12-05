// Mouse + keyboard input. Click a system to select it; click a neighbour
// to jump; click an anomaly in the side list to select it. Keys: S scan,
// J jump-to-selected, L open the salvage card, R repair, B return,
// 1/2/3 pick a card choice, Esc close the card, M mute.
import { SYSTEMS, systemById } from './config.js';
import { neighbors } from './config.js';

export function bindInput(canvas, handlers) {
  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (ev.clientX - rect.left) * scaleX;
    const y = (ev.clientY - rect.top) * scaleY;
    let best = null;
    let bestD = 26;
    for (const sys of SYSTEMS) {
      const d = Math.hypot(sys.x - x, sys.y - y);
      if (d < bestD) { best = sys; bestD = d; }
    }
    if (best) handlers.onSystemClick(best.id);
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const k = ev.key.toLowerCase();
    if (k === 's') handlers.onKey('scan');
    else if (k === 'j') handlers.onKey('jump');
    else if (k === 'l') handlers.onKey('land');
    else if (k === 'r') handlers.onKey('repair');
    else if (k === 'b') handlers.onKey('return');
    else if (k === 'm') handlers.onKey('mute');
    else if (k === 'escape') handlers.onKey('escape');
    else if (k === '1' || k === '2' || k === '3') handlers.onKey('choice' + k);
    else if (k === 'enter') handlers.onKey('enter');
  });
}

export { neighbors, systemById };
