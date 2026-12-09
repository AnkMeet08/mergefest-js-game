import { clockText } from '../game/game.js';

const CSS = `
:host{--ink:#f4efe4;--mute:#b4bead;--panel:#17291f;--line:rgba(244,239,228,.16);--lamp:#ffd166;display:block;max-width:540px;margin-inline:auto;color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
*{box-sizing:border-box;min-width:0}
.hud{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:4px 18px;align-items:end;margin-bottom:10px}
.hud span{display:block;color:var(--mute);font-size:13px;line-height:1.3}
.hud b{display:block;font-size:18px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.late{color:var(--lamp)}
.lives{display:flex;gap:5px;padding-block:5px}
.lives i{width:14px;height:14px;border-radius:50%;border:2px solid var(--mute)}
.lives i.on{background:var(--lamp);border-color:var(--lamp)}
.board{position:relative;aspect-ratio:3/4;border-radius:16px;overflow:hidden;background:#22432d;box-shadow:0 0 0 1px var(--line),0 18px 40px rgba(0,0,0,.35)}
.board:focus-within{box-shadow:0 0 0 2px var(--lamp),0 18px 40px rgba(0,0,0,.35)}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none}
.toast{position:absolute;left:50%;top:calc(100% / 12 + 8px);width:max-content;max-width:calc(100% - 24px);margin:0;padding:8px 14px;border-radius:12px;background:rgba(12,24,18,.92);border:1px solid var(--line);font-size:15px;text-align:center;pointer-events:none;opacity:0;transform:translate(-50%,-6px);transition:opacity .2s,transform .2s}
.toast.on{opacity:1;transform:translate(-50%,0)}
.overlay{position:absolute;inset:0;display:grid;place-items:center;padding:16px;background:rgba(8,16,12,.62)}
.overlay[hidden]{display:none}
.card{max-width:320px;padding:22px;border-radius:16px;background:var(--panel);border:1px solid var(--line);text-align:center}
.card h2{margin:0;font-size:26px;line-height:1.1}
.card p{color:var(--mute);margin:10px 0 18px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 20px;border-radius:12px;border:1px solid var(--ink);background:var(--ink);color:#0f1f18;font:700 16px system-ui,sans-serif;cursor:pointer}
.btn:hover{background:var(--lamp);border-color:var(--lamp)}
.btn[hidden]{display:none}
:focus-visible{outline:2px solid var(--lamp);outline-offset:3px}
.bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin-top:12px}
.bar p{margin:0;color:var(--mute);font-size:14px}
.pad{display:none}
.touch{display:none}
.pad button{min-height:56px;border-radius:14px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:700 22px system-ui,sans-serif;touch-action:manipulation;cursor:pointer}
.pad button:active{background:#22432d}
@media (pointer:coarse){.keys{display:none}.touch{display:block}.pad{display:grid;grid-template-columns:repeat(3,minmax(0,72px));grid-template-rows:repeat(2,56px);gap:8px;justify-content:center;margin-top:14px}.pad .u{grid-column:2;grid-row:1}.pad .l{grid-column:1;grid-row:2}.pad .d{grid-column:2;grid-row:2}.pad .r{grid-column:3;grid-row:2}}
@media (max-width:440px){.hud{gap:4px 12px}.hud b{font-size:16px}}
@media (prefers-reduced-motion:reduce){.toast{transition:none}}
`;

const HTML = `
<div class="hud">
  <div><span data-el="day">Day 1</span><b data-el="mess"></b></div>
  <div><span>Clock</span><b data-el="clock">9:10 pm</b></div>
  <div><span>Lives</span><div class="lives" data-el="lives" role="img"></div></div>
  <div><span data-el="best">Best 0</span><b data-el="score">0</b></div>
</div>
<div class="board">
  <canvas data-el="canvas" tabindex="0" role="img" aria-label="Top-down campus at night: LHC at the bottom, the mess at the top, with roads, dirt tracks and footpaths of cycles, e-rickshaws, dogs and monkeys in between."></canvas>
  <p class="toast" data-el="toast" role="status" aria-live="polite"></p>
  <div class="overlay" data-el="overlay" hidden>
    <div class="card"><h2 data-el="overlay-title"></h2><p data-el="overlay-text"></p><button class="btn" type="button" data-el="overlay-btn"></button></div>
  </div>
</div>
<div class="bar">
  <button class="btn" type="button" data-el="start">Start running</button>
  <p class="keys">Arrow keys or WASD to move, P to pause.</p><p class="touch">Swipe, tap the board, or use the buttons below.</p>
</div>
<div class="pad" aria-label="Movement buttons">
  <button class="u" type="button" data-move="0,-1" aria-label="Up">&uarr;</button>
  <button class="l" type="button" data-move="-1,0" aria-label="Left">&larr;</button>
  <button class="d" type="button" data-move="0,1" aria-label="Down">&darr;</button>
  <button class="r" type="button" data-move="1,0" aria-label="Right">&rarr;</button>
</div>
`;

// The DOM around the canvas: scores, messages, the start button and d-pad.
export function createView(root) {
  root.innerHTML = `<style>${CSS}</style>${HTML}`;
  const $ = (name) => root.querySelector(`[data-el="${name}"]`);
  const el = {
    canvas: $('canvas'),
    start: $('start'),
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
      const key = [state.day, level.bhawan, clock, state.lives, state.score, state.best].join('|');
      if (key === lastHud) return;
      lastHud = key;
      $('day').textContent = `Day ${state.day}`;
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

    hideOverlay() {
      $('overlay').hidden = true;
    },

    destroy() {
      clearTimeout(toastTimer);
    },
  };
}
