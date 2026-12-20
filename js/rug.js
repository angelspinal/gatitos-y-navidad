const RUG_RX = 1.8;
const RUG_RZ = 1.15;

function buildRug() {
  const [rc, rg] = makeLayer();

  for (let r = 0; r < ROWS; r++) {
    const py = r * CH + CH / 2;
    if (py < CY) continue;

    for (let c = 0; c < COLS; c++) {
      const px = c * CW + CW / 2;
      const [wx, wz] = unprojectGround(px, py);
      const d = Math.hypot(wx / RUG_RX, wz / RUG_RZ);
      if (d > 1) continue;

      const h1 = hash(c, r);
      let ch, col;
      if (d > 0.93) {
        ch = "=";
        col = `hsl(42,80%,${40 + h1 * 10}%)`;
      } else if (d > 0.8) {
        ch = "#";
        col = `hsl(130,45%,${24 + h1 * 8}%)`;
      } else if (d > 0.72) {
        ch = "=";
        col = `hsl(42,70%,${34 + h1 * 8}%)`;
      } else if ((c + r) % 4 === 0) {
        ch = "+";
        col = `hsl(42,80%,${40 + h1 * 8}%)`;
      } else {
        ch = "&%"[Math.floor(h1 * 2)];
        col = `hsl(355,62%,${26 + h1 * 8}%)`;
      }

      rg.fillStyle = col;
      rg.fillText(ch, c * CW, r * CH);
    }
  }

  return rc;
}