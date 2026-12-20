const cv = document.getElementById("scene");
const ctx = cv.getContext("2d");
const off = document.createElement("canvas");
const o = off.getContext("2d");

const RAMP = ".:-=+*o%#&@";
const GLYPHS = "!<>-_\\/[]{}=+*^?#%&@$ABCDEFXYZ0123456789";
const KIND = { FOLIAGE: 0, GARLAND: 1, BULB: 2, ORNAMENT: 3, STAR: 4, GIFT: 5 };
const MONO = '"JetBrains Mono", ui-monospace, monospace';

const TOP = 1.3;
const BASE = -0.88;
const TH = TOP - BASE;
const R = 0.95;
const GROUND = -1.24;
const STAR_Y = TOP + 0.15;
const CAM = 8;
const TILT = 0.27;

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
const frac = (v) => v - Math.floor(v);
const hash = (a, b) => frac(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
const easeOutCubic = (k) => 1 - Math.pow(1 - k, 3);
const easeInOutCubic = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOutBack = (k) => 1 + 2.9 * Math.pow(k - 1, 3) + 1.9 * Math.pow(k - 1, 2);
const easeOutBounce = (k) => {
  const n = 7.5625, d = 2.75;
  if (k < 1 / d) return n * k * k;
  if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75;
  if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375;
  return n * (k -= 2.625 / d) * k + 0.984375;
};

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let W, H, DPR, FS, CW, CH, COLS, ROWS, NC, SCALE, CX, CY;
let zb, L, Hh, Ss, Ll, SOL, ovCh, ovCol, ovA;
let pts = [], textCells = [], giftMeta = [], clicks = [], bulbList = [];
let lightsOn = true;
let lightLevel = 1;
let bgLayer, rugLayer;
let cosY, sinY, cosX, sinX, zoom;

function makeLayer() {
  const c = document.createElement("canvas");
  c.width = Math.round(W * DPR);
  c.height = Math.round(H * DPR);
  const g = c.getContext("2d");
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.font = `700 ${FS}px ${MONO}`;
  g.textBaseline = "top";
  return [c, g];
}

function resize() {
  DPR = Math.min(devicePixelRatio || 1, 2);
  W = document.documentElement.clientWidth;
  H = document.documentElement.clientHeight;
  FS = Math.max(8, Math.round(Math.min(H, W * 1.7) / 92));
  CW = FS * 0.6;
  CH = FS * 1.05;
  COLS = Math.ceil(W / CW);
  ROWS = Math.ceil(H / CH);
  NC = COLS * ROWS;

  for (const c of [cv, off]) {
    c.width = Math.round(W * DPR);
    c.height = Math.round(H * DPR);
  }

  zb = new Float32Array(NC);
  L = new Float32Array(NC);
  Hh = new Float32Array(NC);
  Ss = new Float32Array(NC);
  Ll = new Float32Array(NC);
  SOL = new Uint8Array(NC);
  ovCh = new Array(NC);
  ovCol = new Array(NC);
  ovA = new Float32Array(NC);

  SCALE = Math.min((H * 0.7) / 2.7, (W * 0.96) / 2.45);
  CX = W / 2;
  CY = H * 0.46;

  buildTree();
  buildScene();
  buildCats();
  initLighting();
}

function project(x, y, z, spin) {
  let X = x, Z = z;
  if (spin) {
    X = x * cosY - z * sinY;
    Z = x * sinY + z * cosY;
  }
  const Y = y * cosX + Z * sinX;
  const Z2 = Z * cosX - y * sinX;
  const k = (CAM / (Z2 + CAM)) * SCALE * zoom;
  return [CX + X * k, CY - Y * k, Z2];
}

function groundPoint(x, z) {
  const c = Math.cos(TILT), s = Math.sin(TILT);
  const Y = GROUND * c + z * s;
  const Z2 = z * c - GROUND * s;
  const k = (CAM * SCALE) / (Z2 + CAM);
  return [CX + x * k, CY - Y * k, k];
}

function unprojectGround(px, py) {
  const c = Math.cos(TILT), s = Math.sin(TILT);
  const dy = CY - py;
  const den = dy * c - CAM * SCALE * s;
  if (Math.abs(den) < 1e-6) return [0, 1e9, 1];
  const z = (GROUND * c * CAM * SCALE - dy * (CAM - GROUND * s)) / den;
  const Z2 = z * c - GROUND * s;
  const k = (CAM * SCALE) / (Z2 + CAM);
  return [(px - CX) / k, z, k];
}

function splat(px, py, z, lum, h, s, l, solid = 0) {
  const c = (px / CW) | 0, r = (py / CH) | 0;
  if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return;
  const i = r * COLS + c;
  if (z < zb[i]) {
    zb[i] = z; L[i] = lum; Hh[i] = h; Ss[i] = s; Ll[i] = l; SOL[i] = solid;
  }
}

function overlay(c, r, ch, color, a) {
  if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return;
  const i = r * COLS + c;
  ovCh[i] = ch; ovCol[i] = color; ovA[i] = a;
}

const depthShade = (z) => clamp(0.3 + 0.7 * (1 - (z + 1.1) / 2.2));