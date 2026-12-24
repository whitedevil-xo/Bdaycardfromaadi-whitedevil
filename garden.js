// A layered border of blossom branches, lit from the edges.
function blossoms() {
  const border = document.querySelector("#garden");
  const a = size(border, innerWidth, innerHeight);
  let seed = 783;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function flower(x, y, s, angle) {
    a.save();
    a.translate(x, y);
    a.rotate(angle);
    a.scale(s, s);
    for (let j = 0; j < 5; j++) {
      const g = a.createLinearGradient(0, 0, 0, -19);
      g.addColorStop(0, "#9e355d");
      g.addColorStop(0.6, "#ff99a8");
      g.addColorStop(1, "#ffe4d9");
      a.fillStyle = g;
      a.beginPath();
      a.moveTo(0, 0);
      a.bezierCurveTo(-14, -9, -7, -23, 0, -17);
      a.bezierCurveTo(8, -23, 11, -9, 0, 0);
      a.fill();
      a.rotate(1.257);
    }
    for (let i = 0; i < 7; i++) {
      a.rotate(0.898);
      a.fillStyle = "#ffdc98";
      a.beginPath();
      a.arc(0, 4, 1.1, 0, 7);
      a.fill();
    }
    a.restore();
  }
  function branch(x, y, angle, len, depth) {
    const X = x + Math.cos(angle) * len,
      Y = y + Math.sin(angle) * len;
    a.lineCap = "round";
    a.lineWidth = depth ** 2 * 0.52 + 0.6;
    a.strokeStyle = "#321931";
    a.beginPath();
    a.moveTo(x, y);
    a.quadraticCurveTo((x + X) / 2 + 6, (y + Y) / 2 - 8, X, Y);
    a.stroke();
    if (depth > 0) {
      branch(X, Y, angle + (random() - 0.54) * 0.84, len * 0.78, depth - 1);
      branch(
        X,
        Y,
        angle + (random() < 0.5 ? 1 : -1) * (0.45 + random() * 0.66),
        len * 0.62,
        depth - 1,
      );
    }
    if (depth < 3)
      for (let i = 0; i < 3; i++) {
        a.globalAlpha = 0.5 + random() * 0.5;
        flower(
          X + (random() - 0.5) * 45,
          Y + (random() - 0.5) * 39,
          0.24 + random() * 0.55,
          random() * 5,
        );
      }
    a.globalAlpha = 1;
  }
  for (let i = 0; i < 2; i++) {
    a.save();
    a.translate(i ? innerWidth : 0, innerHeight);
    const scale = Math.min(innerWidth / 1270, innerHeight / 820, 1.4);
    a.scale(i ? -scale : scale, scale);
    branch(-42, -24, -1.04, 126, 5);
    branch(-30, -84, -0.18, 91, 4);
    branch(-40, -230, -0.63, 95, 4);
    a.restore();
  }
}
blossoms();
addEventListener("resize", blossoms);
const floaters = document.querySelector("#floaters");
for (let i = 0; i < 26; i++) {
  const item = document.createElement("i");
  item.className = i < 10 ? "lantern" : "petal";
  const pos =
    i < 10 ? (i % 2 ? 89 : 11) + Math.sin(i * 73) * 8 : (i * 37) % 100;
  item.style.cssText =
    "left:" +
    pos +
    "%;--s:" +
    (0.28 + ((i * 19) % 12) / 15) +
    ";animation-duration:" +
    (i < 10 ? 28 + i : 12 + (i % 8)) +
    "s;animation-delay:-" +
    ((i * 7.35) % 29) +
    "s";
  floaters.append(item);
}
