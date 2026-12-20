const scene = { floorY: 0, win: null, door: null, fire: null, open: null, stars: [], flakes: [], bulbs: [] };

function put(g, c, r, ch, col, back) {
  const x = c * CW, y = r * CH;
  if (back) {
    g.fillStyle = back;
    g.fillRect(x, y, CW + 0.5, CH + 0.5);
  }
  g.fillStyle = col;
  g.fillText(ch, x, y);
}

function eachCell(x0, y0, x1, y1, fn) {
  const c0 = Math.max(0, Math.floor(x0 / CW)), c1 = Math.min(COLS - 1, Math.floor(x1 / CW));
  const r0 = Math.max(0, Math.floor(y0 / CH)), r1 = Math.min(ROWS - 1, Math.floor(y1 / CH));
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++) fn(c, r, c * CW + CW / 2, r * CH + CH / 2);
}

function stamp(g, art, palette, c0, r0) {
  art.forEach((line, i) => {
    [...line].forEach((ch, j) => {
      const entry = palette[ch];
      if (entry) put(g, c0 + j, r0 + i, entry[0], entry[1], "#0a0604");
    });
  });
}

function buildScene() {
  const [bgc, g] = makeLayer();
  bgLayer = bgc;

  scene.floorY = Math.round((H * 0.62) / CH) * CH;
  scene.win = { x0: W * 0.09, x1: W * 0.2, y0: H * 0.2, y1: H * 0.52 };
  scene.door = { x0: W * 0.9, x1: W * 0.975, y0: H * 0.27, y1: scene.floorY };
  scene.fire = { x0: W * 0.69, x1: W * 0.83, y0: H * 0.4, y1: scene.floorY };

  g.fillStyle = "#070403";
  g.fillRect(0, 0, W, H);

  paintWall(g);
  paintFloor(g);
  paintGarland(g);
  paintFrames(g);
  paintFireplace(g);
  paintClock(g);
  paintWindow(g);
  paintDoor(g);
  paintPlant(g);
  buildDynamic();
  rugLayer = buildRug();
}

function paintWall(g) {
  const rows = Math.round(scene.floorY / CH);
  const wainRow = Math.round((H * 0.57) / CH);
  const beamEvery = Math.max(20, Math.round(COLS / 4));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < COLS; c++) {
      const h1 = hash(c, r), h2 = hash(r, c + 91);
      let ch, col;

      if (r * CH < H * 0.075) {
        const beam = c % beamEvery < 3;
        ch = beam ? "H" : "#";
        col = beam ? "hsl(20,35%,5%)" : `hsl(22,40%,${7 + h1 * 4}%)`;
      } else if (r === wainRow) {
        ch = "=";
        col = "hsl(28,55%,30%)";
      } else if (r > wainRow) {
        if (c % 10 === 0) {
          ch = "|";
          col = "hsl(22,40%,7%)";
        } else {
          ch = ":";
          col = `hsl(24,42%,${12 + h2 * 6}%)`;
        }
      } else if (r % 4 === 0) {
        ch = "=";
        col = "hsl(25,40%,7%)";
      } else {
        const plank = Math.floor(r / 4);
        ch = ".:-=~x+"[Math.floor(h1 * 7)];
        col = `hsl(${28 + hash(plank, 1) * 6},42%,${11 + hash(plank, 5) * 8 + h2 * 3}%)`;
      }

      put(g, c, r, ch, col);
    }
  }
}

function paintFloor(g) {
  const floorY = scene.floorY;
  const vy = floorY - H * 0.5;

  for (let r = Math.round(floorY / CH); r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const mx = c * CW + CW / 2, my = r * CH + CH / 2;
      const h1 = hash(c, r);
      let ch, col;

      if (my < floorY + CH * 1.6) {
        ch = "#";
        col = `hsl(24,40%,${8 + h1 * 4}%)`;
      } else {
        const dy = my - vy;
        const u = ((mx - CX) / dy) * 16;
        const pi = Math.floor(u);
        const fu = frac(u);
        const seamW = Math.max(0.04, ((CW * 16) / dy) * 0.9);
        const depth = (my - floorY) / (H - floorY);
        if (fu < seamW) {
          ch = "|";
          col = `hsl(22,40%,${6 + depth * 3}%)`;
        } else {
          ch = "=-~="[Math.floor(h1 * 4)];
          col = `hsl(${26 + hash(pi, 3) * 8},48%,${13 + hash(pi, 0) * 9 + depth * 8}%)`;
        }
      }

      put(g, c, r, ch, col);
    }
  }
}

function paintGarland(g) {
  scene.bulbs = [];
  const y0 = H * 0.095, sag = H * 0.035, swags = 3;
  const hues = [0, 45, 130, 210, 300];

  for (let s = 0; s < swags; s++) {
    const xa = (W / swags) * s, xb = (W / swags) * (s + 1);

    for (let x = xa; x < xb; x += CW) {
      const u = (x - xa) / (xb - xa);
      const y = y0 + sag * Math.sin(Math.PI * u);
      const c = Math.floor(x / CW), r = Math.floor(y / CH);
      put(g, c, r, hash(c, r) < 0.5 ? "%" : "&", `hsl(130,50%,${20 + hash(r, c) * 14}%)`);
    }

    for (let k = 1; k < 9; k++) {
      const u = k / 9;
      scene.bulbs.push({
        x: xa + (xb - xa) * u,
        y: y0 + sag * Math.sin(Math.PI * u) + CH,
        hue: hues[(s * 9 + k) % hues.length],
        ph: (s * 9 + k) * 1.7
      });
    }
  }
}

function paintFrames(g) {
  const fr = { x0: W * 0.25, x1: W * 0.33, y0: H * 0.17, y1: H * 0.37 };

  eachCell(fr.x0 - CW * 1.5, fr.y0 - CH, fr.x1 + CW * 1.5, fr.y1 + CH, (c, r, x, y) => {
    const inner = x >= fr.x0 && x <= fr.x1 && y >= fr.y0 && y <= fr.y1;
    if (!inner) {
      put(g, c, r, "#", `hsl(40,55%,${30 + hash(c, r) * 12}%)`, "#0a0604");
      return;
    }
    const u = (x - fr.x0) / (fr.x1 - fr.x0);
    const v = (y - fr.y0) / (fr.y1 - fr.y0);
    const peak = 0.55 - 0.3 * Math.abs(Math.sin(u * Math.PI * 1.5 + 0.4));
    if (v > 0.88) put(g, c, r, "~", "#dfe8f5", "#0b1228");
    else if (v > peak) put(g, c, r, "^", `hsl(215,25%,${30 + v * 20}%)`, "#0b1228");
    else put(g, c, r, hash(c, r) < 0.1 ? "." : " ", "#9db4e8", "#0b1228");
  });

  const sm = { x0: W * 0.265, x1: W * 0.315, y0: H * 0.42, y1: H * 0.5 };
  eachCell(sm.x0 - CW, sm.y0 - CH, sm.x1 + CW, sm.y1 + CH, (c, r, x, y) => {
    const inner = x >= sm.x0 && x <= sm.x1 && y >= sm.y0 && y <= sm.y1;
    if (!inner) put(g, c, r, "#", `hsl(40,55%,${30 + hash(c, r) * 12}%)`, "#0a0604");
    else put(g, c, r, " ", "#000", "#1a0f12");
  });

  const face = "=^.^=";
  const midC = Math.floor((sm.x0 + sm.x1) / 2 / CW) - 2;
  const midR = Math.floor((sm.y0 + sm.y1) / 2 / CH);
  [...face].forEach((ch, i) => put(g, midC + i, midR, ch, "#f3efe6", "#1a0f12"));
}

function paintFireplace(g) {
  const f = scene.fire;
  const w = f.x1 - f.x0, h = f.y1 - f.y0;
  const open = { x0: f.x0 + w * 0.2, x1: f.x1 - w * 0.2, y0: f.y0 + h * 0.4, y1: f.y1 };
  const mantY1 = f.y0 + CH * 2;
  scene.open = open;

  eachCell(f.x0, mantY1, f.x1, f.y1, (c, r) => {
    const k = (c + (r % 2) * 2) % 4;
    put(g, c, r, k === 0 ? "[" : k === 3 ? "]" : "_", `hsl(14,${10 + hash(c, r) * 10}%,${22 + hash(r, c) * 14}%)`, "#0d0907");
  });

  eachCell(open.x0, open.y0, open.x1, open.y1, (c, r) => put(g, c, r, " ", "#000", "#030101"));

  eachCell(open.x0 + CW * 2, open.y1 - CH * 2, open.x1 - CW * 2, open.y1, (c, r) =>
    put(g, c, r, r % 2 ? "=" : "O", `hsl(24,50%,${18 + hash(c, r) * 10}%)`, "#030101"));

  eachCell(f.x0 - CW * 4, f.y0, f.x1 + CW * 4, mantY1, (c, r) =>
    put(g, c, r, r % 2 ? "=" : "#", `hsl(25,50%,${28 + hash(c, r) * 10}%)`, "#0a0604"));

  eachCell(f.x0 - CW * 3, f.y1, f.x1 + CW * 3, f.y1 + CH, (c, r) =>
    put(g, c, r, "#", `hsl(20,10%,${16 + hash(c, r) * 8}%)`, "#0a0604"));

  const mantRow = Math.floor(mantY1 / CH) + 1;
  const cols = [
    Math.floor(open.x0 / CW),
    Math.floor((open.x0 + open.x1) / 2 / CW) - 2,
    Math.floor(open.x1 / CW) - 4
  ];
  const sockColors = ["#c8323c", "#2f9d57", "#3a6fd8"];
  const stocking = ["WWW.", "RRR.", "RRR.", "RRRR", "RRRR"];

  cols.forEach((c0, i) => {
    stamp(g, stocking, { W: ["#", "#f0ece0"], R: ["#", sockColors[i]] }, c0, mantRow);
  });

  const candle = ["*", "|", "|"];
  const candlePal = { "*": ["*", "#ffd86b"], "|": ["|", "#f3e9c8"] };
  const candleRow = Math.floor(f.y0 / CH) - 3;
  stamp(g, candle, candlePal, Math.floor((f.x0 - CW * 2) / CW), candleRow);
  stamp(g, candle, candlePal, Math.floor((f.x1 + CW * 2) / CW), candleRow);
}

function paintClock(g) {
  const f = scene.fire;
  const cx = (f.x0 + f.x1) / 2;
  const cy = f.y0 - CH * 6;
  const rr = CH * 4;

  eachCell(cx - rr, cy - rr, cx + rr, cy + rr, (c, r, x, y) => {
    const dd = Math.hypot(x - cx, y - cy);
    if (dd > rr) return;

    if (dd > rr * 0.78) put(g, c, r, "o", "#c8a24a", "#0a0604");
    else if (dd < CW * 0.7) put(g, c, r, "@", "#ffd86b", "#14100a");
    else if (Math.abs(x - cx) < CW * 0.6 && y < cy && y > cy - rr * 0.65) put(g, c, r, "|", "#f3e9c8", "#14100a");
    else if (Math.abs(y - cy) < CH * 0.6 && x > cx && x < cx + rr * 0.45) put(g, c, r, "-", "#f3e9c8", "#14100a");
    else put(g, c, r, " ", "#000", "#14100a");
  });
}

function paintWindow(g) {
  const w = scene.win;
  const fw = CW * 2;
  const cx = (w.x0 + w.x1) / 2;
  const cy = (w.y0 + w.y1) / 2;
  const moon = { x: w.x0 + (w.x1 - w.x0) * 0.75, y: w.y0 + (w.y1 - w.y0) * 0.25 };

  eachCell(w.x0 - fw, w.y0 - CH * 2, w.x1 + fw, w.y1 + CH * 2, (c, r, x, y) => {
    const inPane = x >= w.x0 && x <= w.x1 && y >= w.y0 && y <= w.y1;
    const cross = Math.abs(x - cx) < CW * 0.8 || Math.abs(y - cy) < CH * 0.8;

    if (inPane && !cross) {
      const d = Math.hypot((x - moon.x) / CW, (y - moon.y) / CH);
      if (d < 2.2) put(g, c, r, "@", "#f3efd0", "#050a1e");
      else if (y > w.y1 - CH * 3) put(g, c, r, hash(c, r) < 0.6 ? "%" : "#", `hsl(215,25%,${70 + hash(r, c) * 15}%)`, "#0b1430");
      else put(g, c, r, hash(c, r) < 0.12 ? "." : " ", "hsl(222,55%,22%)", "#050a1e");
    } else {
      put(g, c, r, hash(c, r) < 0.5 ? "#" : "H", `hsl(30,50%,${28 + hash(r, c) * 12}%)`, "#0a0604");
    }
  });

  for (const side of [-1, 1]) {
    const xs = side < 0 ? w.x0 - fw - CW * 5 : w.x1 + fw;
    eachCell(xs, w.y0 - CH * 3, xs + CW * 5, w.y1 + CH, (c, r) =>
      put(g, c, r, c % 2 ? "|" : "}", `hsl(355,55%,${22 + hash(c, 0) * 10}%)`, "#12060a"));
  }

  eachCell(w.x0 - fw - CW * 6, w.y0 - CH * 3.5, w.x1 + fw + CW * 6, w.y0 - CH * 2.5, (c, r) =>
    put(g, c, r, "=", "#c8a24a", "#0a0604"));
}

function paintDoor(g) {
  const d = scene.door;
  const mid = (d.y0 + d.y1) / 2;
  const cx = (d.x0 + d.x1) / 2;

  eachCell(d.x0 - CW * 1.5, d.y0 - CH * 1.5, d.x1 + CW * 1.5, d.y1, (c, r, x, y) => {
    const inner = x >= d.x0 && x <= d.x1 && y >= d.y0;
    if (!inner) {
      put(g, c, r, hash(c, r) < 0.5 ? "#" : "H", `hsl(28,45%,${22 + hash(r, c) * 10}%)`, "#0a0604");
      return;
    }
    const knob = Math.abs(x - (d.x0 + CW * 2.5)) < CW && Math.abs(y - mid) < CH * 0.6;
    if (knob) put(g, c, r, "@", "hsl(44,90%,55%)", "#0f0805");
    else if (c % 4 === 0) put(g, c, r, "|", "hsl(22,40%,8%)", "#0f0805");
    else put(g, c, r, ":;"[Math.floor(hash(c, r) * 2)], `hsl(24,45%,${14 + hash(r, c) * 8}%)`, "#0f0805");
  });

  const wy = d.y0 + (d.y1 - d.y0) * 0.28;
  const rc = Math.min(CW * 5, (d.x1 - d.x0) * 0.4);

  eachCell(cx - rc - CW, wy - rc - CH, cx + rc + CW, wy + rc + CH, (c, r, x, y) => {
    const dd = Math.hypot(x - cx, y - wy);
    if (dd > rc * 0.6 && dd < rc) {
      const berry = hash(c, r) < 0.18;
      put(g, c, r, berry ? "o" : "%&"[Math.floor(hash(r, c) * 2)], berry ? "#d8323c" : `hsl(130,50%,${25 + hash(c, r) * 13}%)`, "#0f0805");
    }
  });

  const bowC = Math.floor(cx / CW);
  const bowR = Math.floor((wy + rc) / CH);
  put(g, bowC - 1, bowR, "<", "#d8323c", "#0f0805");
  put(g, bowC, bowR, "@", "#ff5a66", "#0f0805");
  put(g, bowC + 1, bowR, ">", "#d8323c", "#0f0805");
}

function paintPlant(g) {
  const art = [
    "  R  R  ",
    " RRRRRR ",
    "RRRYYRRR",
    " RRGGRR ",
    "  GGGG  ",
    "  PBBP  ",
    "  PBBP  ",
    "   PP   "
  ];
  const palette = {
    R: ["#", "#d83a48"],
    Y: ["@", "#ffd84a"],
    G: ["%", "#2f9d57"],
    B: ["#", "#8b5a2b"],
    P: ["#", "#a0522d"]
  };
  const c0 = Math.floor((W * 0.11) / CW);
  const r0 = Math.floor(scene.floorY / CH) + 3 - art.length;
  stamp(g, art, palette, c0, r0);
}

function buildDynamic() {
  const w = scene.win;
  const r = rng(77);

  scene.stars = Array.from({ length: 22 }, () => ({
    x: lerp(w.x0 + CW, w.x1 - CW, r()),
    y: lerp(w.y0 + CH, w.y1 - CH * 4, r()),
    ph: r() * 6.28,
    speed: 0.8 + r() * 2.2,
    big: r() < 0.3
  }));

  scene.flakes = Array.from({ length: 18 }, () => ({
    x: lerp(w.x0 + CW * 2, w.x1 - CW * 2, r()),
    y0: r() * (w.y1 - w.y0),
    v: 6 + r() * 10,
    ph: r() * 6.28
  }));
}

function drawSceneDynamic(t) {
  const o2 = scene.open;

  if (o2) {
    const flick = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    radial((o2.x0 + o2.x1) / 2, o2.y1 - H * 0.05, H * 0.55, `rgba(255,140,50,${0.16 * flick})`, "rgba(0,0,0,0)");
  }

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.font = `700 ${FS}px ${MONO}`;
  ctx.textBaseline = "top";
  ctx.textAlign = "start";

  const w = scene.win;

  for (const s of scene.stars) {
    const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.speed + s.ph));
    ctx.globalAlpha = tw;
    ctx.fillStyle = s.big ? "#fff6c8" : "#cfe6ff";
    ctx.fillText(s.big ? "*" : ".", s.x, s.y);
  }

  const fall = w.y1 - CH * 3 - w.y0;
  ctx.fillStyle = "#e8f0ff";
  for (const fl of scene.flakes) {
    const y = w.y0 + ((fl.y0 + t * fl.v) % fall);
    const x = fl.x + Math.sin(t + fl.ph) * CW;
    ctx.globalAlpha = 0.85;
    ctx.fillText("*", x, y);
  }

  for (const b of scene.bulbs) {
    const tw = lightsOn ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3 + b.ph)) : 0.12;
    ctx.globalAlpha = tw;
    ctx.fillStyle = `hsl(${b.hue},90%,60%)`;
    ctx.shadowColor = `hsl(${b.hue},90%,60%)`;
    ctx.shadowBlur = 6 * DPR;
    ctx.fillText("o", b.x, b.y);
  }
  ctx.shadowBlur = 0;
  ctx.shadowColor = "transparent";

  if (o2) {
    const cx = (o2.x0 + o2.x1) / 2;
    const half = (o2.x1 - o2.x0) / 2;
    const base = o2.y1 - CH * 2;
    const openH = o2.y1 - o2.y0 - CH * 2;

    for (let x = o2.x0 + CW * 1.5; x < o2.x1 - CW * 1.5; x += CW) {
      const col = Math.floor(x / CW);
      const prof = 1 - Math.abs((x - cx) / half);
      const hh = openH * (0.25 + 0.55 * prof) * (0.7 + 0.3 * Math.sin(t * 7 + col * 1.9) + 0.15 * Math.sin(t * 13 + col));

      for (let y = base; y > base - hh; y -= CH) {
        const k = (base - y) / hh;
        ctx.globalAlpha = 1 - k * 0.5;
        ctx.fillStyle = k < 0.3 ? "#ffd84a" : k < 0.6 ? "#ff9a2e" : "#e5481f";
        ctx.fillText(k < 0.3 ? "@" : k < 0.6 ? "%" : k < 0.85 ? "*" : "'", col * CW, y);
      }
    }
  }

  ctx.globalAlpha = 1;
}