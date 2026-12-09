import { clockText } from '../game/game.js';

const CSS = `
:host{--accent:#6435c9;--ink:rgba(0,0,0,.87);--mute:rgba(0,0,0,.6);--line:rgba(34,36,38,.15);--soft:#f9fafb;--red:#db2828;--radius:.28571429rem;display:block;color:var(--ink);font:15px/1.4285em Lato,"Helvetica Neue",Arial,Helvetica,sans-serif}
*{box-sizing:border-box;min-width:0}
.hud{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:4px 18px;align-items:end;margin-bottom:10px;padding:10px 14px;background:#fff;border:1px solid var(--line);border-radius:var(--radius);box-shadow:0 1px 2px 0 var(--line)}
.hud span{display:block;color:var(--mute);font-size:13px;line-height:1.3}
.hud b{display:block;font-size:18px;line-height:1.3;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hud .score{color:var(--accent)}
.route{grid-column:1/-1;height:6px;margin-top:6px;border-radius:3px;background:#e8e8e8;overflow:hidden}
.route i{display:block;height:100%;width:0;background:var(--accent);transition:width .3s}
.late{color:var(--red)}
.lives{display:flex;gap:5px;padding-block:5px}
.lives i{width:14px;height:14px;border-radius:50%;border:2px solid var(--line)}
.lives i.on{background:var(--accent);border-color:var(--accent)}
.board{position:relative;height:var(--board-height,clamp(360px,calc(100svh - 260px),900px));border-radius:var(--radius);overflow:hidden;background:#233d3c;box-shadow:0 0 0 1px var(--line),0 2px 4px 0 rgba(34,36,38,.12),0 2px 10px 0 rgba(34,36,38,.15)}
.board:focus-within{box-shadow:0 0 0 2px var(--accent),0 2px 10px 0 rgba(34,36,38,.15)}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none}
.toast{position:absolute;left:50%;top:12px;width:max-content;max-width:calc(100% - 24px);margin:0;padding:.7em 1em;border-radius:var(--radius);background:#fff;color:var(--ink);box-shadow:0 0 0 1px var(--line),0 2px 10px rgba(0,0,0,.25);font-size:14px;text-align:center;pointer-events:none;opacity:0;transform:translate(-50%,-6px);transition:opacity .2s,transform .2s}
.toast.on{opacity:1;transform:translate(-50%,0)}
.overlay{position:absolute;inset:0;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.55)}
.overlay[hidden]{display:none}
.card{max-width:320px;padding:1.25rem 1.5rem;border-radius:var(--radius);background:#fff;box-shadow:0 1px 3px 0 #d4d4d5,0 0 0 1px #d4d4d5;text-align:center}
.card h2{margin:0;font-size:1.43rem;line-height:1.2;font-weight:700}
.card p{color:var(--mute);margin:.6em 0 1.2em}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 1.5em;border-radius:var(--radius);border:0;background:var(--accent);color:#fff;font:700 15px Lato,"Helvetica Neue",Arial,sans-serif;cursor:pointer}
.btn:hover{filter:brightness(.92)}
.btn[hidden]{display:none}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin-top:12px}
.bar p{margin:0;color:var(--mute);font-size:14px}
.pad{display:none}
.touch{display:none}
.pad button{min-height:56px;border-radius:var(--radius);border:0;background:#e0e1e2;color:var(--ink);font:700 22px system-ui,sans-serif;touch-action:manipulation;cursor:pointer}
.pad button:active{background:var(--accent);color:#fff}
@media (pointer:coarse){.keys{display:none}.touch{display:block}.pad{display:grid;grid-template-columns:repeat(3,minmax(0,72px));grid-template-rows:repeat(2,56px);gap:8px;justify-content:center;margin-top:14px}.pad .u{grid-column:2;grid-row:1}.pad .l{grid-column:1;grid-row:2}.pad .d{grid-column:2;grid-row:2}.pad .r{grid-column:3;grid-row:2}}
@media (max-width:440px){.hud{gap:4px 12px;padding:8px 10px}.hud b{font-size:16px}}
@media (prefers-reduced-motion:reduce){.toast,.route i{transition:none}}
`;

const HTML = `
<div class="hud">
  <div><span data-el="day">Day 1</span><b data-el="mess"></b></div>
  <div><span>Clock</span><b data-el="clock">9:10 pm</b></div>
  <div><span>Lives</span><div class="lives" data-el="lives" role="img"></div></div>
  <div><span data-el="best">Best 0</span><b class="score" data-el="score">0</b></div>
  <div class="route" role="progressbar" aria-label="Way to the mess" aria-valuemin="0" aria-valuemax="100" data-el="route"><i data-el="route-bar"></i></div>
</div>
<div class="board">
  <canvas data-el="canvas" tabindex="0" role="img" aria-label="Campus at night: the start at the bottom, the mess at the top, and in between roads, dirt tracks, footpaths and LBS ground, with cycles, e-rickshaws, dogs, joggers and monkeys, and campus buildings in the way."></canvas>
  <p class="toast" data-el="toast" role="status" aria-live="polite"></p>
  <div class="overlay" data-el="overlay" hidden>
    <div class="card"><h2 data-el="overlay-title"></h2><p data-el="overlay-text"></p><button class="btn" type="button" data-el="overlay-btn"></button></div>
  </div>
</div>
<div class="bar">
  <p class="keys">Arrow keys or WASD to move, P to pause.</p><p class="touch">Swipe, tap the board, or use the buttons below.</p>
</div>
<div class="pad" aria-label="Movement buttons">
  <button class="u" type="button" data-move="0,-1" aria-label="Up">&uarr;</button>
  <button class="l" type="button" data-move="-1,0" aria-label="Left">&larr;</button>
  <button class="d" type="button" data-move="0,1" aria-label="Down">&darr;</button>
  <button class="r" type="button" data-move="1,0" aria-label="Right">&rarr;</button>
</div>
`;

// The DOM around the canvas: scores, messages, pause and game-over cards, d-pad.
export function createView(root) {
  root.innerHTML = `<style>${CSS}</style>${HTML}`;
  const $ = (name) => root.querySelector(`[data-el="${name}"]`);
  const el = {
    canvas: $('canvas'),
    overlayButton: $('overlay-btn'),
    pad: [...root.querySelectorAll('[data-move]')],
  };
  let lastHud = '';
  let toastTimer = 0;

  return {
    ...el,

    hud(state) {
      const { level } = state;
      const clock = clockText(state.clock, level.seconds);
      const lane = level.lanes[state.player.row];
      const done = Math.round((100 * (level.lanes.length - 1 - state.furthest)) / (level.lanes.length - 1));
      const key = [state.day, level.bhawan, clock, state.lives, state.score, state.best, lane.area, done].join('|');
      if (key === lastHud) return;
      lastHud = key;
      $('day').textContent = `Day ${state.day}, near ${lane.area}`;
      $('route-bar').style.width = `${done}%`;
      $('route').setAttribute('aria-valuenow', String(done));
      $('mess').textContent = `${level.bhawan} mess`;
      $('clock').textContent = clock;
      $('clock').classList.toggle('late', state.clock > level.seconds * 0.75);
      const lives = $('lives');
      lives.innerHTML = '<i></i><i></i><i></i>';
      [...lives.children].forEach((dot, i) => dot.classList.toggle('on', i < state.lives));
      lives.setAttribute('aria-label', `${state.lives} lives left`);
      $('score').textContent = String(state.score);
      $('best').textContent = `Best ${Math.max(state.best, state.score)}`;
    },

    // A message that stays up until the next toast, like "press a key to start".
    prompt(text) {
      const t = $('toast');
      clearTimeout(toastTimer);
      t.textContent = text;
      t.classList.add('on');
    },

    toast(text) {
      const t = $('toast');
      t.textContent = text;
      t.classList.add('on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
    },

    showOverlay(title, text, button) {
      $('overlay-title').textContent = title;
      $('overlay-text').textContent = text;
      el.overlayButton.textContent = button;
      $('overlay').hidden = false;
      el.overlayButton.focus();
    },

    hideToast() {
      clearTimeout(toastTimer);
      $('toast').classList.remove('on');
    },

    hideOverlay() {
      $('overlay').hidden = true;
    },

    destroy() {
      clearTimeout(toastTimer);
    },
  };
}
