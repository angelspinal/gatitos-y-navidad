function paintCells() {
  o.setTransform(DPR, 0, 0, DPR, 0, 0);
  o.clearRect(0, 0, W, H);
  o.font = `700 ${FS}px ${MONO}`;
  o.textBaseline = "top";
  const RL = RAMP.length;

  for (let i = 0; i < NC; i++) {
    const x = (i % COLS) * CW, y = ((i / COLS) | 0) * CH;
    if (ovCh[i] !== undefined) {
      o.globalAlpha = ovA[i];
      o.fillStyle = ovCol[i];
      o.fillText(ovCh[i], x, y);
      continue;
    }
    const lum = L[i];
    if (lum < 0.03) continue;
    const li = SOL[i] ? RL - 4 + Math.min(3, (lum * 4) | 0) : Math.min(RL - 1, (lum * RL) | 0);
    o.globalAlpha = 1;
    o.fillStyle = `hsl(${Hh[i] | 0},${Ss[i] | 0}%,${(Ll[i] * (0.35 + 0.75 * lum)) | 0}%)`;
    o.fillText(RAMP[li], x, y);
  }
  o.globalAlpha = 1;
}

function radial(x, y, radius, inner, outer) {
  const g = ctx.createRadialGradient(x * DPR, y * DPR, 0, x * DPR, y * DPR, radius * DPR);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cv.width, cv.height);
}

function composite(t, sx, sy) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#070403";
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.drawImage(bgLayer, 0, 0);

  drawSceneDynamic(t);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  radial(CX, CY, H * 0.75, `rgba(255,170,80,${0.13 * clamp(t / 3)})`, "rgba(0,0,0,0)");
  radial(CX, CY, H * 0.6, `rgba(40,140,80,${0.14 * clamp(t / 4)})`, "rgba(0,0,0,0)");

  ctx.globalAlpha = clamp(t / 2);
  ctx.drawImage(rugLayer, 0, 0);
  ctx.globalAlpha = 1;

  drawFloorBounce();

  if (t > 7.5) {
    const glow = clamp((t - 7.5) / 0.4) * (0.85 + 0.15 * Math.sin(t * 3));
    radial(sx, sy, H * 0.35, `rgba(255,210,90,${0.22 * glow})`, "rgba(0,0,0,0)");
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "lighter";
  ctx.filter = `blur(${FS * 1.8 * DPR}px)`;
  ctx.globalAlpha = 0.75;
  ctx.drawImage(off, 0, 0);
  ctx.filter = `blur(${FS * 0.45 * DPR}px)`;
  ctx.globalAlpha = 0.85;
  ctx.drawImage(off, 0, 0);
  ctx.filter = "none";
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(off, 0, 0);

  drawBulbGlow();
  drawAmbientWash(t);

  const flash = t > 7.5 ? 1 - clamp((t - 7.5) / 0.6) : 0;
  if (flash > 0) radial(sx, sy, Math.max(W, H), `rgba(255,235,170,${0.32 * flash * flash})`, "rgba(255,220,150,0)");

  const g = ctx.createRadialGradient(cv.width / 2, cv.height * 0.45, cv.height * 0.2, cv.width / 2, cv.height / 2, cv.height * 0.85);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.6)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cv.width, cv.height);
}

function render(t, dt) {
  zb.fill(1e9);
  L.fill(0);
  ovCh.fill(undefined);
  bulbList.length = 0;

  lightLevel += ((lightsOn ? 1 : 0) - lightLevel) * Math.min(1, dt * 6);

  const rotY = t * 0.55 - (1 - easeOutCubic(clamp(t / 3.6))) * 5;
  cosY = Math.cos(rotY); sinY = Math.sin(rotY);
  cosX = Math.cos(TILT); sinX = Math.sin(TILT);

  const slam = t > 7.5 ? 1 - clamp((t - 7.5) / 0.35) : 0;
  zoom = (0.72 + 0.28 * easeOutCubic(clamp(t / 4.5))) * (1 + slam * 0.04);

  drawPoints(t);
  drawClicks(t);

  const [sx, sy] = project(0, STAR_Y, 0, false);
  drawShockwave(t, sx, sy);
  drawStarRays(t, sx, sy);
  drawGiftBursts(t);
  drawText(t);

  paintCells();
  composite(t, sx, sy);
  drawCats(t);
}