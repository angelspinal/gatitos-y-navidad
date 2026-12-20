function buildText() {
  const lines = [["A Ú N   F A L T A", "#ff4d5e"]];
  const baseRow = Math.min(ROWS - 2, Math.round((H * 0.935) / CH));
  textCells = [];
  let idx = 0;
  lines.forEach(([str, color], li) => {
    const c0 = Math.floor(COLS / 2 - str.length / 2);
    [...str].forEach((ch, i) => {
      if (ch === " ") return;
      textCells.push({ c: c0 + i, r: baseRow + li * 2, ch, color, t0: 9.4 + idx * 0.025, t1: 9.9 + idx * 0.07 + li * 0.4 });
      idx++;
    });
  });
}

function drawPoints(t) {
  const fuse = clamp((t - 4) / 2.2);
  const bulbs = clamp((t - 4.6) / 2.0);
  const lvl = 0.08 + 0.92 * lightLevel;

  for (const p of pts) {
    let x = p.x, y = p.y, z = p.z, lum = p.b, h = p.h, s = p.s2 ?? p.s, l = p.l, spin = true;
    let bounceV = 0, lumRaw = 0;

    if (p.kind <= KIND.ORNAMENT) {
      const a = easeInOutCubic(clamp((t - 0.2 - (p.pd ?? p.d)) / 1.6));
      if (a < 1) {
        const sw = (1 - a) * 4.5, cs = Math.cos(sw), sn = Math.sin(sw);
        const lx = lerp(p.ox, x, a), lz = lerp(p.oz, z, a);
        x = lx * cs - lz * sn;
        z = lx * sn + lz * cs;
        y = lerp(p.oy, y, a);
        s = lerp(10, s, a);
        l = lerp(88, l, a);
        lum = lerp(0.35, lum, a);
      }

      if (p.kind === KIND.FOLIAGE) {
        lum *= 0.85 + 0.15 * Math.sin(t * 2.2 + p.ph);
      } else if (p.kind === KIND.GARLAND) {
        if (a < 1 || 1 - p.s > fuse) continue;
        if (fuse < 1 && Math.abs(1 - p.s - fuse) < 0.02) {
          h = 40; s = 100; l = 95; lum = 1;
        } else {
          lum = 0.55 + 0.45 * Math.sin(p.s * 110 - t * 9);
          if (p.rainbow) {
            h = (((p.s * 540 - t * 90) % 360) + 360) % 360;
            s = 95;
            l = 62;
          }
        }
        lum *= lvl;
      } else if (p.kind === KIND.BULB) {
        if (a < 1 || 1 - p.s > bulbs) continue;
        const u = (TOP - p.y) / TH;
        bounceV = Math.abs(Math.sin(t * 2.6 - u * 7));
        h = (p.h + t * 40) % 360;
        s = 95;
        lum = 0.35 + 0.65 * (0.55 * bounceV + 0.45 * (0.5 + 0.5 * Math.sin(t * 5 + p.ph * 3)));
        lumRaw = lum;
        lum *= lvl;
      } else {
        if (t < p.d) continue;
        const k = easeOutBack(clamp((t - p.d) / 0.5));
        x += p.qx * k; y += p.qy * k; z += p.qz * k;
        if (t - p.d < 0.12) { l = 95; s = 0; }
      }
    } else if (p.kind === KIND.STAR) {
      if (t < 7.5) continue;
      const spinIn = easeOutCubic(clamp((t - 7.5) / 0.8));
      const k = 1 + 3 * (1 - easeOutCubic(clamp((t - 7.5) / 0.55)));
      const sa = Math.sin(t * 1.1) * 0.3 + (1 - spinIn) * Math.PI * 4;
      const c = Math.cos(sa), sn = Math.sin(sa);
      x = (p.qx * c - p.qz * sn) * k;
      z = (p.qx * sn + p.qz * c) * k;
      y = STAR_Y + p.qy * k;
      spin = false;
      s = 100;
      if (p.face) {
        const facing = Math.max(0, -p.face * c);
        const core = Math.pow(p.core, 1.4);
        lum = 0.72 + 0.2 * facing + 0.08 * core + 0.05 * Math.sin(t * 4);
        h = 36 + 14 * core;
        l = 52 + 36 * core;
      } else {
        lum = 0.7;
      }
    } else if (p.kind === KIND.GIFT) {
      if (t < p.d) continue;
      y += (1 - easeOutBounce(clamp((t - p.d) / 0.95))) * 3;
      if (p.part === "lid") {
        const k = (t - p.pop) / 0.8;
        if (k > 0 && k < 1)
          y += k < 0.75 ? Math.sin((Math.PI * k) / 0.75) * 0.22 : Math.sin((Math.PI * (k - 0.75)) / 0.25) * 0.025;
      }
      const nx1 = p.nx * cosY - p.nz * sinY, nz1 = p.nx * sinY + p.nz * cosY;
      const ny2 = p.ny * cosX + nz1 * sinX, nz2 = nz1 * cosX - p.ny * sinX;
      const light = Math.max(0, -0.35 * nx1 + 0.75 * ny2 - 0.55 * nz2);
      lum = p.b * (0.62 + 0.38 * light);
      if (p.edge) {
        lum = Math.min(1, lum + 0.3);
        l = Math.min(96, l + 18);
      }
    }

    const [px, py, pz] = project(x, y, z, spin);
    const solid = p.kind === KIND.GIFT || p.kind === KIND.STAR;
    const sh = p.kind === KIND.STAR ? 1 : p.kind === KIND.GIFT ? 0.8 + 0.2 * depthShade(pz) : depthShade(pz);
    splat(px, py, pz, lum * sh, h, s, l, solid ? 1 : 0);

    if (p.kind === KIND.BULB) {
      bulbList.push({ x: p.x, y: p.y, z: p.z, px, py, h, lum: lumRaw, bounce: bounceV, depth: depthShade(pz) });
    }
  }
}