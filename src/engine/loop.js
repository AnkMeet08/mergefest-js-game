// Fixed-timestep loop. The game updates 60 times a second whatever the
// screen's refresh rate, and draws once per animation frame.
export function startLoop({ step, draw, hz = 60 }) {
  const dt = 1 / hz;
  let last = 0;
  let acc = 0;
  let raf = 0;
  let running = true;

  function frame(now) {
    if (!running) return;
    // After a hidden tab or a long frame, catch up at most 0.1 s.
    const elapsed = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    acc += elapsed;
    while (acc >= dt) {
      step(dt);
      acc -= dt;
    }
    draw();
    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  return {
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
  };
}
