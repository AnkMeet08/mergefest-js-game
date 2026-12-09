// Keeps the canvas's pixel size in step with its size on screen, so the
// board stays sharp on high-density phone screens.
export function fitCanvas(canvas, onResize) {
  const observer = new ResizeObserver(() => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    onResize({ width, height, dpr });
  });
  observer.observe(canvas);
  return () => observer.disconnect();
}
