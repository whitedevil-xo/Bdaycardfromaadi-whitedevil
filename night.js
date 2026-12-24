// Paint the landscape once per resize. Only the lights move each frame.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const sky = document.querySelector("#sky"),
  lights = document.querySelector("#lights");
function size(c, w, h) {
  const d = Math.min(devicePixelRatio, 2);
  c.width = w * d;
  c.height = h * d;
  const a = c.getContext("2d");
  a.scale(d, d);
  return a;
}
function landscape(c, w, h, variant = 0) {
  const a = size(c, w, h);
  let seed = 121 + variant;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const horizon = h * 0.77;
  const gradient = a.createLinearGradient(0, 0, 0, h);
  [
    "#41346f",
    "#644989",
    "#985780",
    "#ef8a98",
    "#ffca91",
    "#693e72",
    "#221939",
    "#100f26",
  ].forEach((s, i) =>
    gradient.addColorStop([0, 0.25, 0.52, 0.69, 0.77, 0.79, 0.94, 1][i], s),
  );
  a.fillStyle = gradient;
  a.fillRect(0, 0, w, h);
  function dot(x, y, r, color) {
    a.fillStyle = color;
    a.beginPath();
    a.arc(x, y, r, 0, Math.PI * 2);
    a.fill();
  }
  for (let i = 0; i < (w * h) / 1650; i++) {
    a.globalAlpha = rand() * 0.8 + 0.18;
    dot(rand() * w, rand() * h * 0.68, rand() ** 4 * 1.4 + 0.4, "#fff2d7");
  }
  a.globalAlpha = 1;
  const mx =
      w * (variant ? [0, 0.25, 0.68, 0.5, 0.8, 0.28, 0.53][variant] : 0.83),
    my = h * (variant ? 0.3 : 0.205),
    r = Math.min(w * 0.058, h * 0.048);
  const halo = a.createRadialGradient(mx, my, r, mx, my, r * 5);
  halo.addColorStop(0, "#ffc09260");
  halo.addColorStop(1, "#ffc09200");
  dot(mx, my, 5 * r, halo);
  a.fillStyle = "#fff2cc";
  a.shadowColor = "#ffce92";
  a.shadowBlur = 22;
  a.beginPath();
  a.arc(mx, my, r, -0.35, 4.35);
  a.bezierCurveTo(
    mx - r * 0.7,
    my + 0.26 * r,
    mx + 0.58 * r,
    my + 0.76 * r,
    mx + r * Math.cos(0.35),
    my - r * Math.sin(0.35),
  );
  a.fill();
  a.shadowBlur = 0;
  for (let i = 0; i < 850; i++) {
    const t = rand(),
      x = mx + (rand() - 0.5) * w * (0.1 + t * 0.54);
    a.fillStyle = rand() < 0.5 ? "#ffbe9c55" : "#ffc1d525";
    a.fillRect(x, horizon + t * h * 0.22, rand() * w * 0.04, 0.4 + rand());
  }
  ["#b76385", "#874b80", "#5c366e", "#39265c", "#241a42"].forEach((col, k) => {
    a.fillStyle = col;
    a.beginPath();
    a.moveTo(0, h);
    let noise = 0;
    const trees = [];
    for (let x = 0; x <= w + 3; x += 2) {
      const edge = Math.abs((x / w) * 2 - 1);
      noise = noise * 0.95 + (rand() - 0.5) * h * 0.009;
      const y =
        horizon +
        h *
          (k * 0.046 -
            0.1 -
            edge ** 2 * 0.23 +
            Math.sin((x / w) * 12 + variant + k * 4) * 0.033) +
        noise;
      a.lineTo(x, y);
      if (k >= 3 && edge > 0.46 && rand() < 0.34)
        trees.push([x, y, (0.02 + rand() ** 3 * 0.22) * edge ** 3 * h]);
    }
    a.lineTo(w, h);
    a.fill();
    for (const [x, y, l] of trees) {
      for (let j = 1; j <= 8; j++) {
        const b = (l * j) / 54,
          t = y - l + (l * j) / 8;
        a.beginPath();
        a.moveTo(x, t - l * 0.35);
        a.lineTo(x - b, t + 4);
        a.lineTo(x + b, t + 4);
        a.fill();
      }
    }
  });
  if (variant) {
    a.font = "italic " + h * 0.21 + "px Georgia";
    a.textAlign = "center";
    a.fillStyle = "#fff3d7";
    a.shadowBlur = 15;
    a.fillText(["", "♡", "✧", "∞", "♫", "♥", "☄"][variant], w / 2, h * 0.61);
  }
}
function illustration(i) {
  const c = document.createElement("canvas");
  landscape(c, 840, 620, (i % 6) + 1);
  c.style.filter = "hue-rotate(" + [0, 32, -32, 13, 56, -16][i % 6] + "deg)";
  return c;
}
let w,
  h,
  ctx,
  px = 0,
  py = 0,
  x = 0,
  y = 0,
  raf;
const stars = Array.from({ length: 92 }, () => [
  Math.random(),
  Math.random(),
  Math.random(),
  Math.random() * 6,
]);
const trail = [];
function draw(ms) {
  ctx.clearRect(0, 0, w, h);
  x += (px - x) * 0.055;
  y += (py - y) * 0.055;
  sky.style.transform = "translate(" + x * 14 + "px," + y * 11 + "px)";
  const t = ms / 1000;
  function spark(u, v, s, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#ffe5af";
    ctx.beginPath();
    ctx.moveTo(u - s, v);
    ctx.quadraticCurveTo(u, v, u, v - s * 1.5);
    ctx.quadraticCurveTo(u, v, u + s, v);
    ctx.quadraticCurveTo(u, v, u, v + s * 1.5);
    ctx.quadraticCurveTo(u, v, u - s, v);
    ctx.fill();
  }
  for (const [a, b, z, d] of stars) {
    const u = a * w + x * 45 * z + Math.sin(t * 0.5 + d) * 13,
      v = ((((b * h - t * (3 + z * 9)) % h) + h) % h) + y * 32 * z;
    const alpha = 0.56 + 0.4 * Math.sin(t * 1.7 + d);
    if (z > 0.76) spark(u, v, 5 * z, alpha);
    else {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#ffda96";
      ctx.beginPath();
      ctx.arc(u, v, 2 * z + 0.45, 0, 7);
      ctx.fill();
    }
  }
  const f = t % 6;
  if (f < 1.3 && !reduced.matches) {
    const u = w * (0.85 - f * 0.54),
      v = h * (0.05 + f * 0.27),
      g = ctx.createLinearGradient(u, v, u + 130, v - (65 * h) / w);
    g.addColorStop(0, "#fff6da");
    g.addColorStop(1, "#ffd5dc00");
    ctx.globalAlpha = Math.sin((Math.PI * f) / 1.3);
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(u, v);
    ctx.lineTo(u + 130, v - (65 * h) / w);
    ctx.stroke();
  }
  while (trail.length && ms - trail[0].time > 640) trail.shift();
  for (const p of trail) {
    const age = Math.max(0, (ms - p.time) / 640);
    spark(p.x, p.y + age * 25, 7 * (1 - age), 1 - age);
  }
  ctx.globalAlpha = 1;
  if (!reduced.matches) raf = requestAnimationFrame(draw);
}
function resize() {
  w = innerWidth;
  h = innerHeight;
  landscape(sky, w + 40, h + 40);
  ctx = size(lights, w, h);
  cancelAnimationFrame(raf);
  draw(performance.now());
}
addEventListener("resize", resize);
reduced.addEventListener("change", resize);
resize();
addEventListener("pointermove", (e) => {
  if (reduced.matches) return;
  px = 1 - (2 * e.clientX) / w;
  py = 1 - (2 * e.clientY) / h;
  const time = performance.now();
  if (!trail.length || time - trail.at(-1).time > 25)
    trail.push({ time, x: e.clientX, y: e.clientY });
});
