const STRANDS = 3;
const TURNS = 5;
const STRAND_SPAN = (Math.PI * 2) / STRANDS;
const RIBBON_HALF = STRAND_SPAN * 0.3;

function buildTree() {
  const rand = rng(2026);
  const coneR = (u) => R * u * (0.84 + 0.16 * ((u * 6) % 1));

  const add = (p) => {
    const a = rand() * Math.PI * 2;
    const rr = 1.8 + rand() * 2.4;
    const len = Math.hypot(p.x, p.y + 0.3, p.z) || 1;
    p.ox = Math.cos(a) * rr;
    p.oy = rand() * 4.4 - 2.2;
    p.oz = Math.sin(a) * rr;
    p.ex = p.x / len + (rand() - 0.5) * 0.8;
    p.ey = (p.y + 0.3) / len + (rand() - 0.2) * 0.8;
    p.ez = p.z / len + (rand() - 0.5) * 0.8;
    p.ph = rand() * 6.28;
    pts.push(p);
  };

  pts = [];
  const nTree = buildFoliage(rand, coneR, add);
  buildTrunk(rand, add);
  buildLights(nTree, coneR, add, rand);
  buildOrnaments(rand, coneR, add);
  buildStar(add);
  buildGifts(add);
  buildText();
}

function buildFoliage(rand, coneR, add) {
  const n = Math.round(clamp(NC * 0.6, 4000, 16000));

  for (let i = 0; i < n; i++) {
    const u = Math.sqrt(rand());
    const strand = i % STRANDS;
    const off = rand() * 2 - 1;
    const e = Math.abs(off);
    const a = u * TURNS * Math.PI * 2 + strand * STRAND_SPAN + off * RIBBON_HALF;
    const depth = 0.8 + 0.2 * Math.sqrt(rand());
    const r = coneR(u) * depth;
    const snowy = rand() < 0.04 && depth > 0.95;

    add({
      kind: KIND.FOLIAGE,
      x: Math.cos(a) * r, y: TOP - u * TH, z: Math.sin(a) * r,
      h: snowy ? 200 : 104 + (1 - e) * 26 + rand() * 8,
      s: snowy ? 15 : 60 + rand() * 20,
      l: snowy ? 92 : 30 + rand() * 18 + e * 10,
      b: 0.7 + rand() * 0.3,
      d: (1 - u) * 1.4 + rand() * 0.5,
    });
  }

  const nCore = Math.round(n * 0.08);
  for (let i = 0; i < nCore; i++) {
    const u = Math.sqrt(rand());
    const a = rand() * Math.PI * 2;
    const r = coneR(u) * 0.45 * Math.sqrt(rand());

    add({
      kind: KIND.FOLIAGE,
      x: Math.cos(a) * r, y: TOP - u * TH, z: Math.sin(a) * r,
      h: 118, s: 55, l: 20,
      b: 0.35,
      d: (1 - u) * 1.4 + rand() * 0.5,
    });
  }

  return n;
}

function buildTrunk(rand, add) {
  const n = Math.round(clamp(NC * 0.05, 700, 1800));
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const y = GROUND + rand() * (BASE - GROUND + 0.3);
    const below = clamp((BASE - y) / (BASE - GROUND));
    const r = 0.12 + 0.05 * below * below;
    const groove = Math.sin(y * 70 + a * 3) > 0.6;
    add({
      kind: KIND.FOLIAGE,
      x: Math.cos(a) * r, y, z: Math.sin(a) * r,
      h: 22 + rand() * 8, s: 50 + rand() * 15, l: groove ? 22 : 30 + rand() * 14,
      b: 0.8 + rand() * 0.2,
      d: rand() * 0.4,
    });
  }
}

function buildLights(nTree, coneR, add, rand) {
  const nGarland = Math.round(nTree * 0.07);
  const styles = [
    { h: 46, s2: 95, l: 62, rainbow: false },
    { h: 0, s2: 95, l: 62, rainbow: true },
    { h: 190, s2: 80, l: 75, rainbow: false }
  ];

  styles.forEach((style, k) => {
    for (let i = 0; i < nGarland; i++) {
      const s = i / nGarland;
      const u = 0.06 + s * 0.94;
      const a = u * TURNS * Math.PI * 2 + k * STRAND_SPAN + STRAND_SPAN * 0.5 + (rand() - 0.5) * 0.08;
      const r = coneR(u) * 1.04;
      add({
        kind: KIND.GARLAND, s, rainbow: style.rainbow,
        x: Math.cos(a) * r, y: TOP - u * TH, z: Math.sin(a) * r,
        h: style.h, s2: style.s2, l: style.l, b: 1, d: (1 - u) * 1.4
      });
    }
  });

  const hues = [0, 45, 210, 130, 300, 25];
  const nBulbs = 140;
  for (let i = 0; i < nBulbs; i++) {
    const s = i / nBulbs;
    const u = 0.1 + s * 0.9;
    const strand = i % STRANDS;
    const a = u * TURNS * Math.PI * 2 + strand * STRAND_SPAN + (rand() - 0.5) * RIBBON_HALF * 0.6;
    const r = coneR(u) * 1.05;
    add({
      kind: KIND.BULB, s,
      x: Math.cos(a) * r, y: TOP - u * TH, z: Math.sin(a) * r,
      h: hues[i % hues.length], l: 62, b: 1, d: (1 - u) * 1.4
    });
  }
}

function buildOrnaments(rand, coneR, add) {
  const colors = [[355, 90, 58], [355, 90, 58], [46, 95, 60], [210, 90, 65], [0, 0, 92]];
  for (let k = 0; k < 30; k++) {
    const u = 0.22 + rand() * 0.75, a = rand() * Math.PI * 2, r = coneR(u) * 1.02;
    const rad = 0.03 + rand() * 0.022;
    const [h, s, l] = colors[k % colors.length];
    const d = 5.6 + rand() * 1.6;
    const n = 26;
    for (let i = 0; i < n; i++) {
      const yy = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - yy * yy), th = i * 2.39996;
      add({
        kind: KIND.ORNAMENT,
        x: Math.cos(a) * r, y: TOP - u * TH, z: Math.sin(a) * r,
        qx: Math.cos(th) * rr * rad, qy: yy * rad, qz: Math.sin(th) * rr * rad,
        h, s2: s, l: i < 3 ? 96 : l, b: 0.7 + 0.3 * yy, d, pd: (1 - u) * 1.4,
      });
    }
  }
}

function buildStar(add) {
  const poly = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? 0.08 : 0.19, a = -Math.PI / 2 + (i * Math.PI) / 5;
    poly.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  const inside = (x, y) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };

  const depth = 0.03;
  for (let x = -0.2; x <= 0.2; x += 0.007)
    for (let y = -0.2; y <= 0.2; y += 0.007) {
      if (!inside(x, y)) continue;
      for (const face of [-1, 1])
        add({ kind: KIND.STAR, x: 0, y: STAR_Y, z: 0, qx: x, qy: -y, qz: face * depth, face, core: 1 - Math.hypot(x, y) / 0.19, h: 46, s2: 100, l: 60, b: 1 });
    }

  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length];
    for (let k = 0; k <= 1; k += 0.04)
      for (let z = -depth; z <= depth; z += 0.013)
        add({ kind: KIND.STAR, x: 0, y: STAR_Y, z: 0, qx: lerp(x0, x1, k), qy: -lerp(y0, y1, k), qz: z, face: 0, core: 0, h: 34, s2: 100, l: 45, b: 0.85 });
  }
}

function buildGifts(add) {
  const gifts = [
    { a: 0.45, w: 0.34, h: 0.26, d: 0.3, c: [355, 85, 48], rb: [46, 95, 60], pat: "none" },
    { a: 1.6, w: 0.26, h: 0.36, d: 0.26, c: [220, 80, 52], rb: [0, 0, 96], pat: "dots", pc: [0, 0, 96] },
    { a: 2.9, w: 0.38, h: 0.2, d: 0.3, c: [280, 65, 50], rb: [46, 95, 62], pat: "stripes", pc: [290, 75, 72] },
    { a: 4.15, w: 0.28, h: 0.25, d: 0.28, c: [0, 0, 94], rb: [355, 85, 52], pat: "stripes", pc: [355, 85, 52] },
    { a: 5.3, w: 0.32, h: 0.22, d: 0.3, c: [40, 90, 52], rb: [355, 85, 52], pat: "dots", pc: [355, 85, 55] },
    { a: 5.3, w: 0.18, h: 0.15, d: 0.18, c: [0, 0, 94], rb: [215, 85, 58], pat: "none", on: 4 },
  ];
  const ringR = 0.9;
  const step = 0.013;
  giftMeta = [];

  gifts.forEach((G, gi) => {
    const stacked = G.on !== undefined;
    const cx = Math.cos(G.a) * ringR, cz = Math.sin(G.a) * ringR;
    const y0 = GROUND + (stacked ? gifts[G.on].h : 0);
    const yaw = G.a * 1.7 + gi, ca = Math.cos(yaw), sa = Math.sin(yaw);
    const drop = 8.6 + gi * 0.22 + (stacked ? 0.5 : 0);
    const pop = 10.6 + gi * 0.32;
    const lidH = Math.min(0.06, G.h * 0.28);
    const rw = Math.min(G.w, G.d) * 0.085;
    const hw = G.w / 2, hd = G.d / 2, body = G.h - lidH;
    const lw = hw + 0.012, ld = hd + 0.012;
    giftMeta.push({ x: cx, y: y0 + G.h, z: cz, pop, seed: gi * 7.31 });

    const paper = (u, v) => {
      if (G.pat === "dots") {
        const row = Math.floor(v / 0.05);
        const fu = frac(u / 0.05 + (row % 2) * 0.5) - 0.5, fv = frac(v / 0.05) - 0.5;
        return fu * fu + fv * fv < 0.07 ? G.pc : G.c;
      }
      if (G.pat === "stripes") return Math.sin((u + v) * 52) > 0.35 ? G.pc : G.c;
      return G.c;
    };

    const P = (lx, ly, lz, nx, ny, nz, [h, s, l], part, edge) =>
      add({
        kind: KIND.GIFT, part, pop, edge,
        x: cx + lx * ca - lz * sa, y: y0 + ly, z: cz + lx * sa + lz * ca,
        nx: nx * ca - nz * sa, ny, nz: nx * sa + nz * ca,
        h, s2: s, l, b: 0.92, d: drop,
      });

    for (let y = 0; y <= body; y += step) {
      for (let x = -hw; x <= hw; x += step) {
        const c = Math.abs(x) < rw ? G.rb : paper(x, y);
        const e = Math.abs(Math.abs(x) - hw) < step * 0.6;
        P(x, y, -hd, 0, 0, -1, c, "body", e);
        P(x, y, hd, 0, 0, 1, c, "body", e);
      }
      for (let z = -hd; z <= hd; z += step) {
        const c = Math.abs(z) < rw ? G.rb : paper(z, y);
        P(-hw, y, z, -1, 0, 0, c, "body", false);
        P(hw, y, z, 1, 0, 0, c, "body", false);
      }
    }

    for (let y = body; y <= G.h; y += step) {
      const e = y + step > G.h || y - step < body;
      for (let x = -lw; x <= lw; x += step) {
        const c = Math.abs(x) < rw ? G.rb : G.c;
        P(x, y, -ld, 0, 0, -1, c, "lid", e);
        P(x, y, ld, 0, 0, 1, c, "lid", e);
      }
      for (let z = -ld; z <= ld; z += step) {
        const c = Math.abs(z) < rw ? G.rb : G.c;
        P(-lw, y, z, -1, 0, 0, c, "lid", e);
        P(lw, y, z, 1, 0, 0, c, "lid", e);
      }
    }

    for (let x = -lw; x <= lw; x += step)
      for (let z = -ld; z <= ld; z += step) {
        const c = Math.abs(x) < rw || Math.abs(z) < rw ? G.rb : paper(x, z);
        const e = Math.abs(Math.abs(x) - lw) < step * 0.6 || Math.abs(Math.abs(z) - ld) < step * 0.6;
        P(x, G.h, z, 0, 1, 0, c, "lid", e);
      }

    const bs = clamp(Math.min(G.w, G.d) / 0.3, 0.6, 1.1);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * Math.PI * 2;
        for (let j = 0; j < 6; j++) {
          const b = (j / 6) * Math.PI * 2;
          const ox = side * (0.045 + Math.cos(a) * 0.04) * bs;
          const oy = (0.04 + Math.sin(a) * 0.03) * bs + Math.cos(b) * 0.008;
          const oz = Math.sin(b) * 0.012 * bs + side * 0.01;
          P(ox, G.h + oy, oz, side * Math.cos(a), Math.sin(a), Math.sin(b), G.rb, "lid", false);
        }
      }
      for (let k = 0; k <= 1; k += 0.08)
        for (let wv = -0.012; wv <= 0.012; wv += 0.008)
          P(side * k * 0.07 * bs + wv, G.h + 0.006, side * k * 0.08 * bs, 0, 1, 0, G.rb, "lid", false);
    }

    for (let i = 0; i < 24; i++) {
      const yy = 1 - (i / 23) * 2, rr = Math.sqrt(1 - yy * yy), th = i * 2.39996;
      P(
        Math.cos(th) * rr * 0.02 * bs, G.h + (0.025 + yy * 0.02) * bs, Math.sin(th) * rr * 0.02 * bs,
        Math.cos(th) * rr, yy, Math.sin(th) * rr, G.rb, "lid", true
      );
    }
  });
}