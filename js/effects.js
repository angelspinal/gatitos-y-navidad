function drawClicks(t) {
  clicks = clicks.filter((click) => t - click.t < 1.3);

  for (const click of clicks) {
    const k = (t - click.t) / 1.3;
    const rad = easeOutCubic(k) * Math.max(W, H) * 0.22;
    const thick = CH * 1.1;
    const fade = 1 - k;

    const c0 = Math.max(0, ((click.x - rad - thick) / CW) | 0);
    const c1 = Math.min(COLS - 1, ((click.x + rad + thick) / CW) | 0);
    const r0 = Math.max(0, ((click.y - rad - thick) / CH) | 0);
    const r1 = Math.min(ROWS - 1, ((click.y + rad + thick) / CH) | 0);

    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const d = Math.abs(Math.hypot(c * CW - click.x, r * CH - click.y) - rad);
        if (d >= thick) continue;
        const a = 0.7 * fade * (1 - d / thick);
        overlay(c, r, d < thick * 0.35 ? "*" : d < thick * 0.7 ? "+" : "·", "#9be7ff", a);
      }
    }

    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + click.t * 4;
      const d = rad * (0.55 + 0.45 * Math.sin(i * 2.1 + click.t * 8));
      const x = click.x + Math.cos(a) * d;
      const y = click.y + Math.sin(a) * d;
      overlay((x / CW) | 0, (y / CH) | 0, i % 3 === 0 ? "*" : "+", "#ffffff", 0.75 * fade);
    }
  }
}

function drawShockwave(t, sx, sy) {
  const wave = (t - 7.5) / 1.1;
  if (wave <= 0 || wave >= 1) return;
  const rad = easeOutCubic(wave) * Math.max(W, H) * 0.7;
  const thick = CH * 0.9;
  const c0 = Math.max(0, ((sx - rad - thick) / CW) | 0), c1 = Math.min(COLS - 1, ((sx + rad + thick) / CW) | 0);
  const r0 = Math.max(0, ((sy - rad - thick) / CH) | 0), r1 = Math.min(ROWS - 1, ((sy + rad + thick) / CH) | 0);
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++) {
      const d = Math.abs(Math.hypot(c * CW - sx, r * CH - sy) - rad);
      if (d < thick) overlay(c, r, d < thick * 0.4 ? "*" : "·", "#ffd86b", 0.55 * (1 - wave) * (1 - d / thick));
    }
}

function drawStarRays(t, sx, sy) {
  if (t <= 7.7) return;
  const ra = clamp((t - 7.7) / 0.6);
  const unit = SCALE * zoom;

  for (let i = 0; i < 12; i++) {
    const ang = t * 0.25 + (i * Math.PI) / 6;
    const size = [0.55, 0.33, 0.26][i % 3];
    const len = unit * size * (0.8 + 0.2 * Math.sin(t * 3 + i * 1.3));
    const dx = Math.cos(ang), dy = Math.sin(ang);
    for (let d = unit * 0.2; d < len; d += CW * 0.8) {
      const c = ((sx + dx * d) / CW) | 0, r = ((sy + dy * d) / CH) | 0;
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS || L[r * COLS + c] > 0.12) continue;
      const fall = 1 - d / len;
      overlay(c, r, fall > 0.65 ? "+" : fall > 0.3 ? "·" : ".", "#ffe08a", ra * fall);
    }
  }

  for (let i = 0; i < 14; i++) {
    const a = t * 1.5 + (i * Math.PI * 2) / 14;
    const [px, py] = project(Math.cos(a) * 0.3, STAR_Y + Math.sin(a * 2 + i) * 0.04, Math.sin(a) * 0.3, false);
    const tw = 0.5 + 0.5 * Math.sin(t * 8 + i * 1.7);
    if (tw > 0.35) overlay((px / CW) | 0, (py / CH) | 0, tw > 0.8 ? "*" : "+", "#fff2b8", ra * tw);
  }
}

function drawGiftBursts(t) {
  const unit = SCALE * zoom;
  for (const g of giftMeta) {
    const k = t - g.pop;
    if (k < 0 || k > 1.4) continue;
    const [px, py] = project(g.x, g.y + 0.05, g.z, true);
    for (let i = 0; i < 26; i++) {
      const f1 = frac(Math.sin(i * 12.9898 + g.seed * 78.233) * 43758.5453);
      const f2 = frac(Math.sin(i * 39.346 + g.seed * 11.135) * 24634.6345);
      const ang = -Math.PI / 2 + (f1 - 0.5) * 2;
      const sp = (0.5 + f2 * 0.9) * unit * 0.9;
      const x = px + Math.cos(ang) * sp * k;
      const y = py + Math.sin(ang) * sp * k + unit * 0.9 * k * k;
      overlay((x / CW) | 0, (y / CH) | 0, "*+·"[i % 3], i % 4 === 0 ? "#ffffff" : "#ffd86b", 1 - k / 1.4);
    }
  }
}

function drawText(t) {
  for (const tc of textCells) {
    if (t < tc.t0) continue;
    const locked = t >= tc.t1;
    const ch = locked ? tc.ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    overlay(tc.c, tc.r, ch, locked ? tc.color : "#7dffa0", locked ? 1 : 0.6);
  }
}