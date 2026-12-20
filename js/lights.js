const GLOW_HUES = 36;
let glowSprites = [];

function initLighting() {
  glowSprites = [];
  const size = 64;

  for (let i = 0; i < GLOW_HUES; i++) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    const h = (i / GLOW_HUES) * 360;
    grad.addColorStop(0, `hsla(${h},100%,85%,1)`);
    grad.addColorStop(0.25, `hsla(${h},100%,60%,0.55)`);
    grad.addColorStop(1, `hsla(${h},100%,50%,0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    glowSprites.push(c);
  }
}

function glowFor(h) {
  const k = (((h % 360) + 360) % 360) / 360;
  return glowSprites[Math.floor(k * GLOW_HUES) % GLOW_HUES];
}

function blitGlow(sprite, x, y, r, alpha, flat) {
  ctx.globalAlpha = clamp(alpha);
  ctx.save();
  ctx.translate(x * DPR, y * DPR);
  ctx.scale(1, flat);
  ctx.drawImage(sprite, -r * DPR, -r * DPR, r * 2 * DPR, r * 2 * DPR);
  ctx.restore();
}

function drawFloorBounce() {
  if (lightLevel < 0.02 || !glowSprites.length) return;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "lighter";
  const pr = SCALE * 0.42;

  for (const b of bulbList) {
    const height = clamp((b.y - GROUND) / (TOP - GROUND));
    const a = 0.05 * b.lum * lightLevel * (1.1 - height) * (0.6 + 0.4 * b.bounce);
    const [fx, fy] = project(b.x, GROUND, b.z, true);
    blitGlow(glowFor(b.h), fx, fy, pr * (0.7 + 0.5 * b.bounce), a, 0.32);
  }

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

function drawBulbGlow() {
  if (lightLevel < 0.02 || !glowSprites.length) return;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "lighter";

  for (const b of bulbList) {
    const r = SCALE * 0.07 * (0.8 + 0.6 * b.bounce) * (0.5 + 0.5 * b.depth);
    const a = 0.55 * b.lum * lightLevel * b.depth;
    blitGlow(glowFor(b.h), b.px, b.py, r, a, 1);
  }

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

function drawAmbientWash(t) {
  if (lightLevel < 0.02) return;

  const pulse = 0.5 + 0.5 * Math.sin(t * 3);
  const h = (t * 35) % 360;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "lighter";
  radial(CX, CY + SCALE * 0.4, H * 0.7, `hsla(${h},90%,55%,${0.07 * lightLevel * (0.7 + 0.3 * pulse)})`, "rgba(0,0,0,0)");
  ctx.globalCompositeOperation = "source-over";
}