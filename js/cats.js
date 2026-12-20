const CAT_GW = 30;
const CAT_GR = 31;
const CAT_FEET = 30;
const CAT_REF_ROWS = 21;
const CAT_AMP = 2;
const CAT_FRAMES = 6;
const CAT_SCALE = 0.42;
const TAU = Math.PI * 2;
const CAT_FEATURES = "IEewNMm";

const CAT_TONES = {
  black: ["#030304", "#0a0b0f", "#1f2430"],
  ink: ["#030304", "#101116", "#2a2e37"],
  white: ["#aaa396", "#f1eee5", "#ffffff"],
  orange: ["#8c4a14", "#d9771f", "#f5a54f"]
};

const CAT_SPECS = {
  black: {
    fur: "black", white: "black", paw: "black", hind: "black", P: "black", Q: "black",
    outline: "#2a303c", line: "#14161c", whisker: "#8a93a6",
    fluff: true, blaze: false,
    eye: "#79e04a", pupil: "#000000", lid: "#15161b",
    earIn: "#3a1b22", nose: "#6a3a44", mouth: "#2a1519",
    tailSide: -1,
    tail: () => "black",
    patches: { head: [], walk: [], sit: [] }
  },
  tux: {
    fur: "ink", white: "white", paw: "white", hind: "ink", P: "ink", Q: "ink",
    outline: "#2a303c", line: "#14161c", whisker: "#c9c5ba",
    fluff: false, blaze: true,
    eye: "#e8a02a", pupil: "#050505", lid: "#15161b",
    earIn: "#f4a9b8", nose: "#f08ca0", mouth: "#8a5a64",
    tailSide: 1,
    tail: (u) => (u > 0.8 ? "white" : "ink"),
    patches: { head: [], walk: [], sit: [] }
  },
  calico: {
    fur: "white", white: "white", paw: "white", hind: "orange", P: "orange", Q: "ink",
    outline: "#6e665b", line: "#bdb5a7", whisker: "#c9c5ba",
    fluff: false, blaze: false,
    eye: "#d8c040", pupil: "#050505", lid: "#6e665b",
    earIn: "#f4a9b8", nose: "#f08ca0", mouth: "#8a5a64",
    tailSide: 1,
    tail: (u) => ((u > 0.35 && u < 0.5) || (u > 0.65 && u < 0.78) ? "ink" : "orange"),
    patches: {
      head: [["P", 9, 6, 4], ["Q", 21, 6, 3.3]],
      walk: [["P", 8, 13, 3.6], ["P", 14, 12, 2.4], ["Q", 11, 15, 2.2], ["Q", 4, 14, 1.8]],
      sit: [["P", 8, 21, 4], ["P", 21, 18, 3], ["Q", 20, 24, 3], ["Q", 7, 26, 2.6]]
    }
  }
};

const FRONT_HEAD = [[4, 8], [5, 9], [6, 10], [7, 10], [8, 10], [9, 10], [10, 10], [11, 9], [12, 8], [13, 7], [14, 6]];
const FRONT_BODY = [[15, 5], [16, 6], [17, 7], [18, 8], [19, 8], [20, 9], [21, 9], [22, 10], [23, 10], [24, 10], [25, 10], [26, 10]];
const FRONT_BIB = [[15, 11, 18], [16, 11, 18], [17, 11, 18], [18, 12, 17], [19, 12, 17], [20, 13, 16], [21, 13, 16], [22, 14, 15], [23, 14, 15]];
const FRONT_TUFTS = [[4, 9], [4, 10], [25, 9], [25, 10], [7, 15], [22, 15], [4, 22], [25, 22], [4, 24], [25, 24]];

let cats = [];
let catLastT = 0;
let poseDy = 0;

function newGrid() {
  return Array.from({ length: CAT_GR }, () => Array(CAT_GW).fill("."));
}

function setPx(g, c, r, ch) {
  r += poseDy;
  if (c >= 1 && c <= CAT_GW - 2 && r >= 1 && r <= CAT_GR - 2) g[r][c] = ch;
}

function rowFill(g, r, c0, c1, ch = "B") {
  for (let c = c0; c <= c1; c++) setPx(g, c, r, ch);
}

function applyPatches(g, list, ox = 0, oy = 0) {
  for (const [ch, bc, br, rad] of list) {
    for (let r = 1; r < CAT_GR - 1; r++) {
      for (let c = 1; c < CAT_GW - 1; c++) {
        if (g[r][c] === "B" && Math.hypot(c - (bc + ox), r - (br + oy)) <= rad) g[r][c] = ch;
      }
    }
  }
}

function putTail(g, tailU, c, r, u) {
  setPx(g, c, r, "T");
  tailU.set(`${c},${r + poseDy}`, clamp(u));
}

function drawHead(g, spec, ox, oy, closed) {
  const P = (c, r, ch) => setPx(g, c + ox, r + oy, ch);
  const row = (r, c0, c1, ch = "B") => {
    for (let c = c0; c <= c1; c++) P(c, r, ch);
  };

  P(14, 1, "B"); P(22, 1, "B");
  P(14, 2, "B"); P(15, 2, "I"); P(21, 2, "I"); P(22, 2, "B");
  P(14, 3, "B"); P(15, 3, "I"); P(16, 3, "B");
  P(20, 3, "B"); P(21, 3, "I"); P(22, 3, "B");

  [[4, 4], [5, 5], [6, 6], [7, 6], [8, 6], [9, 6], [10, 5], [11, 4], [12, 3]].forEach(([r, hw]) => row(r, 18 - hw, 18 + hw));

  if (spec.blaze) {
    [[18, 4], [18, 5], [18, 6], [17, 7], [18, 7], [19, 7], [17, 8], [18, 8], [19, 8]].forEach(([c, r]) => P(c, r, "W"));
  }

  for (const r of [9, 10, 11]) row(r, 16, 20, "W");
  row(9, 17, 19, "N");
  P(18, 10, "N");
  P(17, 11, "M");
  P(19, 11, "M");

  if (closed) {
    [14, 15, 21, 22].forEach((c) => P(c, 8, "m"));
  } else {
    P(14, 7, "w"); P(15, 7, "E"); P(14, 8, "E"); P(15, 8, "e"); P(14, 9, "E"); P(15, 9, "e");
    P(22, 7, "w"); P(21, 7, "E"); P(22, 8, "E"); P(21, 8, "e"); P(22, 9, "E"); P(21, 9, "e");
  }
}

function legCells(c, pose) {
  switch (pose) {
    case 0: return [[c, 16], [c + 1, 16], [c + 1, 17], [c + 2, 17], [c + 2, 18], [c + 3, 18], [c + 2, 19, 1], [c + 3, 19, 1], [c + 4, 19, 1]];
    case 1: return [[c, 16], [c + 1, 16], [c, 17], [c + 1, 17], [c, 18], [c + 1, 18], [c, 19, 1], [c + 1, 19, 1], [c + 2, 19, 1]];
    case 2: return [[c, 16], [c + 1, 16], [c - 1, 17], [c, 17], [c - 2, 18], [c - 1, 18], [c - 3, 19, 1], [c - 2, 19, 1], [c - 1, 19, 1]];
    case 3: return [[c, 16], [c + 1, 16], [c - 1, 17], [c, 17], [c - 2, 18, 1], [c - 1, 18, 1], [c, 18, 1]];
    case 4: return [[c, 16], [c + 1, 16], [c, 17], [c + 1, 17], [c, 18, 1], [c + 1, 18, 1], [c + 2, 18, 1]];
    case 5: return [[c, 16], [c + 1, 16], [c + 1, 17], [c + 2, 17], [c + 2, 18, 1], [c + 3, 18, 1], [c + 4, 18, 1]];
    case 6: return [[c, 16], [c + 1, 16], [c + 2, 16], [c + 3, 16], [c + 4, 15, 1], [c + 5, 15, 1]];
    default: return [[c, 16], [c + 1, 16], [c + 2, 17], [c + 3, 17], [c + 4, 17, 1], [c + 5, 17, 1]];
  }
}

function drawLeg(g, c, pose, limb, paw) {
  legCells(c, pose).forEach(([x, y, isPaw]) => setPx(g, x, y, isPaw ? paw : limb));
}

function poseWalk(spec, p) {
  poseDy = CAT_GR - 1 - 20;

  const g = newGrid();
  const tailU = new Map();
  const i = p.idx || 0;
  const a = p.planted ? 1 : i % 6;
  const b = p.planted ? 1 : (i + 3) % 6;
  const fn = p.swat ? 5 + p.swat : a;
  const ts = p.ts || 0;
  const hox = p.headOx || 0;
  const hoy = p.headOy || 0;

  drawLeg(g, 8, a, "F", "f");
  drawLeg(g, 12, b, "F", "f");

  const body = { 10: [5, 12], 11: [4, 13], 12: [3, 14], 13: [3, 17], 14: [3, 17], 15: [3, 17], 16: [4, 16] };
  for (const r in body) rowFill(g, Number(r), body[r][0], body[r][1]);

  drawHead(g, spec, hox, hoy, !!p.closed);

  applyPatches(g, spec.patches.walk, 0, poseDy);
  applyPatches(g, spec.patches.head, hox, hoy + poseDy);

  rowFill(g, 13, 15, 17, "W");
  rowFill(g, 14, 16, 17, "W");

  drawLeg(g, 5, b, "B", "G");
  drawLeg(g, 15, fn, "B", "G");

  putTail(g, tailU, 2, 13, 0);
  for (let r = 12; r >= 6; r--) {
    putTail(g, tailU, 1, r, (13 - r) / 10);
    putTail(g, tailU, 2, r, (13 - r) / 10);
  }
  putTail(g, tailU, 2 + ts, 5, 0.8);
  putTail(g, tailU, 3 + ts, 5, 0.8);
  putTail(g, tailU, 3 + ts, 4, 0.9);
  putTail(g, tailU, 4 + ts, 4, 0.9);
  putTail(g, tailU, 4 + ts, 3, 1);
  putTail(g, tailU, 5 + ts, 3, 1);

  poseDy = 0;
  return { g, tailU };
}

function drawFrontHead(g, spec, closed) {
  const row = (r, hw, ch = "B") => rowFill(g, r, 15 - hw, 14 + hw, ch);
  const both = (c, r, ch) => {
    setPx(g, c, r, ch);
    setPx(g, 29 - c, r, ch);
  };

  both(8, 1, "B");
  both(7, 2, "B"); both(8, 2, "I"); both(9, 2, "B");
  both(7, 3, "B"); both(8, 3, "I"); both(9, 3, "I"); both(10, 3, "B");

  FRONT_HEAD.forEach(([r, hw]) => row(r, hw));

  if (spec.fluff) FRONT_TUFTS.forEach(([c, r]) => setPx(g, c, r, "B"));
}

function drawFrontFace(g, spec, closed) {
  const both = (c, r, ch) => {
    setPx(g, c, r, ch);
    setPx(g, 29 - c, r, ch);
  };

  if (spec.blaze) {
    rowFill(g, 5, 14, 15, "W");
    rowFill(g, 6, 14, 15, "W");
    for (const r of [7, 8, 9]) rowFill(g, r, 13, 16, "W");
  }

  rowFill(g, 10, 12, 17, "W");
  rowFill(g, 11, 11, 18, "W");
  rowFill(g, 12, 11, 18, "W");
  rowFill(g, 13, 12, 17, "W");

  rowFill(g, 10, 14, 15, "N");
  rowFill(g, 11, 14, 15, "M");
  both(13, 12, "M");

  if (closed) {
    for (const c of [9, 10, 11]) both(c, 8, "m");
  } else {
    both(9, 7, "w"); both(10, 7, "E"); both(11, 7, "E");
    both(9, 8, "E"); both(10, 8, "e"); both(11, 8, "E");
    both(9, 9, "E"); both(10, 9, "e"); both(11, 9, "E");
  }

  [[3, 11], [4, 11], [5, 11], [5, 13], [6, 13], [7, 13]].forEach(([c, r]) => both(c, r, "k"));
}

function poseSit(spec, p) {
  poseDy = 0;

  const g = newGrid();
  const tailU = new Map();
  const ts = p.ts || 0;
  const lick = p.lick || 0;
  const wash = !!p.wash;
  const closed = !!(p.closed || p.blink);

  FRONT_BODY.forEach(([r, hw]) => rowFill(g, r, 15 - hw, 14 + hw));
  drawFrontHead(g, spec, closed);

  applyPatches(g, spec.patches.sit);
  applyPatches(g, spec.patches.head);

  FRONT_BIB.forEach(([r, c0, c1]) => rowFill(g, r, c0, c1, "W"));

  for (const r of [24, 25, 26]) {
    rowFill(g, r, 10, 13, "G");
    rowFill(g, r, 16, 19, "G");
  }
  for (const r of [27, 28]) {
    rowFill(g, r, 5, 8, "H");
    rowFill(g, r, 10, 13, "G");
    rowFill(g, r, 16, 19, "G");
    rowFill(g, r, 21, 24, "H");
  }
  rowFill(g, 29, 3, 7, "H");
  rowFill(g, 29, 9, 13, "G");
  rowFill(g, 29, 16, 20, "G");
  rowFill(g, 29, 22, 26, "H");

  [[9, 15, 1], [20, 15, 1]].forEach(([c, r]) => setPx(g, c, r, "s"));
  [[14, 24], [14, 25], [15, 24], [15, 25]].forEach(([c, r]) => setPx(g, c, r, "s"));

  drawFrontFace(g, spec, closed);

  if (wash) {
    for (const r of [24, 25, 26, 27, 28]) rowFill(g, r, 16, 19, ".");
    rowFill(g, 29, 16, 20, ".");
    [[19, 22], [20, 22], [20, 21], [21, 21], [21, 20], [22, 20], [22, 19], [23, 19]].forEach(([c, r]) => setPx(g, c, r, "B"));
    [[22, 17], [23, 17], [22, 16], [23, 16]].forEach(([c, r]) => setPx(g, c, r - lick, "G"));
  }

  const side = spec.tailSide;
  const tc = (c) => (side < 0 ? c : 29 - c);
  const tail = [
    [29, [3, 4]], [28, [2, 3]], [27, [2, 3]], [26, [2, 3]], [25, [2, 3]], [24, [2, 3]], [23, [2, 3]],
    [22, [3 + ts, 4 + ts]], [21, [4 + ts, 5 + ts]]
  ];
  tail.forEach(([r, cols]) => cols.forEach((c) => putTail(g, tailU, tc(c), r, (29 - r) / 8)));

  return { g, tailU };
}

function addOutline(g) {
  const out = g.map((row) => row.slice());
  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  const empty = (v) => v === "." || v === "k" || v === undefined;

  for (let r = 0; r < CAT_GR; r++) {
    for (let c = 0; c < CAT_GW; c++) {
      if (g[r][c] !== ".") continue;
      if (dirs.some(([dx, dy]) => !empty(g[r + dy]?.[c + dx]))) out[r][c] = "L";
    }
  }

  return out;
}

function cellColor(spec, g, c, r, tailU) {
  const ch = g[r][c];

  if (ch === "L") return [spec.outline, spec.outline];
  if (ch === "I") return [spec.earIn, spec.earIn];
  if (ch === "E") return [spec.eye, spec.eye];
  if (ch === "e") return [spec.pupil, spec.pupil];
  if (ch === "w") return ["#ffffff", "#ffffff"];
  if (ch === "N") return [spec.nose, spec.nose];
  if (ch === "M") return [spec.mouth, spec.mouth];
  if (ch === "m") return [spec.lid, spec.lid];
  if (ch === "s") return [spec.line, spec.line];
  if (ch === "k") return [spec.whisker, spec.whisker];

  let key = spec.fur;
  if (ch === "W") key = spec.white;
  else if (ch === "G" || ch === "f") key = spec.paw;
  else if (ch === "H") key = spec.hind;
  else if (ch === "P") key = spec.P;
  else if (ch === "Q") key = spec.Q;
  else if (ch === "T") key = spec.tail(tailU.get(`${c},${r}`) ?? 0);

  const tone = CAT_TONES[key];
  const solid = (x, y) => {
    const v = g[y]?.[x];
    return v && v !== "." && v !== "L" && v !== "k";
  };

  const level = ch === "F" || ch === "f" ? 0 : !solid(c, r - 1) ? 2 : !solid(c, r + 1) ? 0 : 1;

  if (spec.fluff && level === 1) {
    if ((c + r * 2) % 6 === 0) return [tone[2], tone[2]];
    if ((c * 2 + r) % 11 === 0) return [tone[0], tone[1]];
  }

  return [tone[level], tone[Math.min(2, level + 1)]];
}

function renderCat(cat, g, tailU) {
  const px = cat.px;
  const pad = Math.ceil(px);
  const w = CAT_GW * px + pad * 2;
  const h = CAT_GR * px + pad * 2;

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * DPR);
  canvas.height = Math.ceil(h * DPR);

  const g2 = canvas.getContext("2d");
  g2.setTransform(DPR, 0, 0, DPR, 0, 0);
  g2.font = `700 ${Math.max(6, px * 1.8)}px ${MONO}`;
  g2.textAlign = "center";
  g2.textBaseline = "middle";

  for (let r = 0; r < CAT_GR; r++) {
    for (let c = 0; c < CAT_GW; c++) {
      const ch = g[r][c];
      if (ch === ".") continue;

      const [fill, glyph] = cellColor(cat.spec, g, c, r, tailU);
      const size = ch === "k" ? px * 0.5 : px + 0.6;
      const off = ch === "k" ? px * 0.25 : 0;

      g2.fillStyle = fill;
      g2.fillRect(pad + c * px + off, pad + r * px + off, size, size);

      if (ch !== "k") {
        g2.fillStyle = glyph;
        g2.fillText(CAT_FEATURES.includes(ch) ? "@" : "#", pad + (c + 0.5) * px, pad + (r + 0.5) * px);
      }
    }
  }

  return { canvas, w, h, pad };
}

function getFrame(cat, key, params) {
  let frame = cat.cache.get(key);
  if (frame) return frame;

  const pose = params.pose === "sit" ? poseSit(cat.spec, params) : poseWalk(cat.spec, params);
  frame = renderCat(cat, addOutline(pose.g), pose.tailU);
  cat.cache.set(key, frame);
  return frame;
}

function catFrameFor(cat, t) {
  const s = cat.state;
  const tsA = [0, 1, 1, 0, 0, 1];

  if (s === "walk") {
    const i = Math.floor(frac(cat.phase / TAU) * CAT_FRAMES) % CAT_FRAMES;
    return getFrame(cat, `w${i}`, { pose: "walk", idx: i, ts: tsA[i] });
  }

  if (s === "stand") {
    const j = Math.floor(t * 0.8) % 2;
    return getFrame(cat, `st${j}`, { pose: "walk", planted: true, ts: j });
  }

  if (s === "sniff") {
    const j = Math.floor(t * 2) % 2;
    return getFrame(cat, `sn${j}`, { pose: "walk", planted: true, headOx: j, headOy: j, ts: j });
  }

  if (s === "swat") {
    const j = Math.floor(t * 4) % 2;
    return getFrame(cat, `sw${j}`, { pose: "walk", planted: true, swat: j + 1, headOx: 1, ts: j });
  }

  if (cat.sub === "wash") {
    const j = Math.floor(t * 3) % 2;
    return getFrame(cat, `wa${j}`, { pose: "sit", wash: true, closed: true, lick: j, ts: j });
  }

  const j = Math.floor(t * 1.1) % 2;
  const blink = frac(t / 4 + cat.id * 0.37) < 0.05;
  return getFrame(cat, `si${j}${blink ? "b" : ""}`, { pose: "sit", ts: j, blink });
}

function catW(cat) {
  return CAT_GW * cat.px * 0.6;
}

function isBusy(c) {
  return c.state === "sniff" || c.state === "swat" || !!c.partner || !!c.chaseOf || c.run > 1.2;
}

function setState(c, s, timer = 0) {
  c.state = s;
  c.stateT = 0;
  c.timer = timer;
}

function pickWaypoint(c) {
  c.target = { x: lerp(W * 0.1, W * 0.9, Math.random()), z: lerp(-1.3, -0.8, Math.random()) };
}

function goWalk(c) {
  c.run = 1;
  c.chaseOf = null;
  c.visit = null;
  pickWaypoint(c);
  setState(c, "walk");
}

function goSit(c, secs) {
  c.sub = "idle";
  c.subT = 2 + Math.random() * 2.5;
  setState(c, "sit", secs ?? 5 + Math.random() * 5);
}

function settle(c) {
  c.run = 1;
  if (Math.random() < 0.6) goSit(c);
  else setState(c, "stand", 2 + Math.random() * 2);
}

function endPair(a, b) {
  a.partner = null;
  b.partner = null;
  a.cooldown = 14;
  b.cooldown = 14;
}

function together(a, b) {
  const face = Math.random() < 0.5 ? 1 : -1;
  endPair(a, b);

  goSit(b, 8 + Math.random() * 4);
  b.dir = face;

  a.run = 1;
  a.target = { x: clamp(b.x - face * catW(a) * 0.9, W * 0.06, W * 0.94), z: b.z + 0.04 };
  setState(a, "walk");
  a.then = (c) => {
    goSit(c, Math.max(3, b.timer));
    c.dir = face;
  };
}

function chase(a, b) {
  endPair(a, b);
  const away = b.x < a.x ? -1 : 1;

  b.target = { x: clamp(b.x + away * W * 0.35, W * 0.08, W * 0.92), z: lerp(-1.3, -0.8, Math.random()) };
  b.run = 2.1;
  b.then = (c) => {
    c.run = 1;
    settle(c);
  };
  setState(b, "walk");

  a.chaseOf = b;
  a.chase = 4;
  a.run = 1.7;
  a.target = { x: b.x, z: b.z };
  setState(a, "walk");
}

function decide(a, b) {
  const r = Math.random();
  if (r < 0.34) {
    setState(a, "swat", 2.4);
    setState(b, "stand", 2.4);
  } else if (r < 0.68) {
    together(a, b);
  } else {
    chase(a, b);
  }
}

function startInteraction(a, b) {
  if (a === b || isBusy(b)) {
    settle(a);
    return;
  }

  a.partner = b;
  b.partner = a;
  a.starter = true;
  b.starter = false;
  b.then = null;
  b.visit = null;
  b.run = 1;

  a.dir = b.x >= a.x ? 1 : -1;
  b.dir = -a.dir;

  setState(a, "sniff", 2.6);
  setState(b, "sniff", 2.6);
}

function visit(c, f) {
  c.visit = f;
  c.visitT = 14;
  c.run = 1;
  setState(c, "walk");
}

function pickFriend(c) {
  const others = cats.filter((o) => o !== c);
  return others[Math.floor(Math.random() * others.length)];
}

function arrive(cat) {
  if (cat.then) {
    const fn = cat.then;
    cat.then = null;
    fn(cat);
    return;
  }

  if (cat.visit) {
    const f = cat.visit;
    cat.visit = null;
    startInteraction(cat, f);
    return;
  }

  cat.run = 1;
  const r = Math.random();
  const friend = pickFriend(cat);

  if (r < 0.45) goSit(cat);
  else if (r < 0.62) setState(cat, "stand", 2 + Math.random() * 2);
  else if (friend && cat.cooldown <= 0 && !isBusy(friend)) visit(cat, friend);
  else goSit(cat);
}

function updateWalk(cat, dt) {
  if (cat.chaseOf) {
    const f = cat.chaseOf;
    cat.chase -= dt;
    cat.target = { x: f.x - f.dir * catW(cat) * 0.9, z: f.z };
    if (cat.chase <= 0 || Math.abs(f.x - cat.x) < catW(cat)) {
      cat.chaseOf = null;
      settle(cat);
      return;
    }
  }

  if (cat.visit) {
    const f = cat.visit;
    cat.visitT -= dt;
    if (isBusy(f) || cat.visitT <= 0) {
      cat.visit = null;
      settle(cat);
      return;
    }
    const side = cat.x < f.x ? -1 : 1;
    cat.target = { x: clamp(f.x + side * catW(cat) * 1.05, W * 0.06, W * 0.94), z: f.z };
  }

  const dx = cat.target.x - cat.x;
  const speed = cat.px * 9 * cat.speedF * cat.run;

  if (Math.abs(dx) > 4) {
    cat.dir = dx > 0 ? 1 : -1;
    cat.x += cat.dir * Math.min(Math.abs(dx), speed * dt);
    cat.phase += ((Math.PI * speed) / (2 * CAT_AMP * cat.px)) * dt;
  }

  const dz = cat.target.z - cat.z;
  cat.z += clamp(dz, -0.25 * dt, 0.25 * dt);

  if (Math.abs(dx) <= 4 && Math.abs(dz) < 0.03) arrive(cat);
}

function updateSit(cat, dt) {
  cat.timer -= dt;
  cat.subT -= dt;

  if (cat.subT <= 0) {
    if (cat.sub === "idle" && Math.random() < 0.55) {
      cat.sub = "wash";
      cat.subT = 2.6;
    } else {
      cat.sub = "idle";
      cat.subT = 2 + Math.random() * 3;
    }
  }

  if (cat.timer <= 0) goWalk(cat);
}

function updateSniff(cat, dt) {
  const p = cat.partner;
  if (!p || p.partner !== cat) {
    settle(cat);
    return;
  }

  cat.timer -= dt;
  if (cat.starter && cat.timer <= 0) decide(cat, p);
}

function updateSwat(cat, dt) {
  cat.timer -= dt;
  if (cat.timer > 0) return;

  const b = cat.partner;
  if (b) chase(cat, b);
  else settle(cat);
}

function updateCats(dt) {
  for (const cat of cats) {
    cat.stateT += dt;
    cat.cooldown = Math.max(0, cat.cooldown - dt);

    if (cat.state === "walk") updateWalk(cat, dt);
    else if (cat.state === "stand") {
      cat.timer -= dt;
      if (cat.timer <= 0) goWalk(cat);
    } else if (cat.state === "sit") updateSit(cat, dt);
    else if (cat.state === "sniff") updateSniff(cat, dt);
    else if (cat.state === "swat") updateSwat(cat, dt);

    cat.z = clamp(cat.z, -1.35, -0.75);
  }
}

function buildCats() {
  const px = (SCALE * CAT_SCALE) / CAT_REF_ROWS;
  catLastT = 0;

  const starts = [
    ["black", 0.22, -1.0, 1],
    ["tux", 0.5, -1.2, -1],
    ["calico", 0.78, -0.9, -1]
  ];

  cats = starts.map(([type, fx, z, dir], i) => ({
    id: i,
    type,
    spec: CAT_SPECS[type],
    px,
    cache: new Map(),
    x: fx * W,
    z,
    dir,
    state: "walk",
    timer: 0,
    stateT: 0,
    phase: Math.random() * TAU,
    run: 1,
    target: null,
    partner: null,
    starter: false,
    then: null,
    visit: null,
    visitT: 0,
    chaseOf: null,
    chase: 0,
    cooldown: 8 + i * 4,
    sub: "idle",
    subT: 3,
    speedF: 0.9 + 0.15 * i
  }));

  cats.forEach(pickWaypoint);
}

function drawCats(t) {
  const appear = clamp((t - 6) / 1.2);
  const dt = clamp(t - catLastT, 0, 0.1);
  catLastT = t;
  if (!cats.length) return;

  updateCats(dt);
  if (appear <= 0) return;

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  const k0 = groundPoint(0, 0)[2];

  const order = cats
    .map((cat) => {
      const [, feet, k] = groundPoint(0, cat.z);
      return { cat, feet, sc: k / k0 };
    })
    .sort((a, b) => a.feet - b.feet);

  order.forEach(({ cat, feet, sc }) => {
    const sprite = catFrameFor(cat, t);
    const squash = 1 - 0.06 * clamp(1 - cat.stateT / 0.25);
    const front = cat.state === "sit";
    const flip = !front && cat.dir < 0;

    ctx.globalAlpha = 0.3 * appear;
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.ellipse(cat.x, feet + cat.px * 0.3 * sc, sprite.w * 0.3 * sc, cat.px * 1.4 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = appear;
    ctx.save();
    ctx.translate(cat.x, feet);
    ctx.scale(flip ? -sc : sc, sc * squash);
    ctx.drawImage(sprite.canvas, -sprite.w / 2, -(sprite.pad + CAT_FEET * cat.px), sprite.w, sprite.h);
    ctx.restore();
    ctx.globalAlpha = 1;
  });
}