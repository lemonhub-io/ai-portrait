const { sin, cos, PI, min, max } = Math;
const tau = PI * 2;

export function portrait(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0,
    height = 0,
    scale = 0,
    cx = 0,
    cy = 0;
  let px = 0,
    py = 0,
    x = 0,
    y = 0,
    phase = 0,
    target = 0;
  let last = 0,
    frame = 0;
  const dust = Array.from({ length: 1800 }, () => {
    const angle = Math.random() * tau,
      r = 0.35 + Math.random() * 1.15;
    return {
      x: r * cos(angle),
      y: r * sin(angle),
      size: Math.random() ** 4,
      speed: Math.random(),
    };
  });
  const steps = 320;
  const angles = Array.from({ length: steps + 1 }, (_, i) => {
    const a = (tau * i) / steps;
    return {
      c: cos(a),
      s: sin(a),
      c2: cos(2 * a),
      s2: sin(2 * a),
      c3: cos(3 * a),
      s3: sin(3 * a),
    };
  });
  // Each strand follows a closed curve on a twisted, breathing tube.
  function draw(time: number) {
    const t = time * 0.00025;
    x += (px - x) * 0.06;
    y += (py - y) * 0.06;
    phase += (target - phase) * 0.075;
    ctx.fillStyle = "#060608";
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(cx + x * 12, cy + y * 8);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, scale * 1.3);
    glow.addColorStop(0, "#08080b");
    glow.addColorStop(0.53, "#19191f");
    glow.addColorStop(1, "#060608");
    ctx.fillStyle = glow;
    ctx.fillRect(-scale * 1.3, -scale * 1.3, scale * 2.6, scale * 2.6);
    ctx.rotate(-0.54 + 0.08 * sin(t) + phase * 0.8 + x * 0.12);
    ctx.globalCompositeOperation = "lighter";
    for (const p of dust) {
      const r = 0.3 + p.size * 1.5;
      ctx.fillStyle = p.speed > 0.88 ? "#ff602b" : "#e6e6ef";
      ctx.globalAlpha =
        (0.2 + 0.55 * p.size) * (0.65 + 0.35 * cos(t * 4 + p.x * 20));
      ctx.fillRect(
        (p.x + 0.035 * sin(t * p.speed + p.y)) * scale,
        p.y * scale,
        r,
        r,
      );
    }
    const tilt = 0.84 + 0.12 * sin(t * 0.8) + 0.18 * y - 0.2 * sin(phase * 2);
    const ct = cos(tilt),
      st = sin(tilt);
    const u = 0.55 * sin(t * 0.7) + phase * 2.4,
      cu = cos(u),
      su = sin(u);
    const count = 224;
    for (let i = 0; i < count; i++) {
      const f = (i * tau) / count;
      const v = f + 0.19 * sin(3 * f + t) + t * 0.42;
      const cv = cos(v),
        sv = sin(v),
        w = 0.55 * sin(v * 3 + t) + 0.7;
      const cw = cos(w),
        sw = sin(w);
      const accent = i % 57 === 0 || i === 58;
      ctx.strokeStyle = accent ? "#ff5921" : "#dde3ef";
      ctx.globalAlpha = accent
        ? 0.78
        : 0.125 + 0.105 * cos(f * 5 + t) + 0.045 * (i % 4);
      ctx.lineWidth = max(0.48, scale * 0.00155) * (accent ? 1.55 : 1);
      ctx.beginPath();
      for (const a of angles) {
        const fold = a.c3 * cu - a.s3 * su;
        const twist = a.s2 * cw + a.c2 * sw;
        const r =
          0.705 +
          0.115 * fold +
          0.25 * cv +
          0.092 * twist * sv +
          0.052 * (a.c3 * sv - a.s3 * cv);
        const z = 0.29 * sv + 0.27 * twist + 0.1 * (a.s3 * cu + a.c3 * su) * cv;
        ctx.lineTo(scale * r * a.c, scale * (r * a.s * ct + z * st));
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function tick(now: number) {
    if (now - last >= 1000 / 32) {
      draw(now);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const mobile = width <= 760,
      dpr = min(devicePixelRatio, 1.6);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = mobile
      ? min(width * 0.58, height * 0.295)
      : min(width * 0.335, height * 0.55);
    cx = width * (mobile ? 0.54 : 0.757);
    cy = height * (mobile ? 0.365 : 0.51);
    cancelAnimationFrame(frame);
    draw(reduced.matches ? 0 : performance.now());
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }
  resize();
  new ResizeObserver(() => {
    if (canvas.clientWidth !== width || canvas.clientHeight !== height)
      resize();
  }).observe(canvas);
  reduced.addEventListener("change", resize);
  window.addEventListener("pointermove", (e) => {
    px = e.clientX / width - 0.5;
    py = e.clientY / height - 0.5;
  });
  return (page: number) => {
    target = page;
    if (reduced.matches) {
      phase = target;
      draw(0);
    }
  };
}
