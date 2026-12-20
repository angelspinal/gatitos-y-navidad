const toggle = document.getElementById("lights-toggle");

let clock = 0;
let last = performance.now();
let paused = false;

const frozen = new URLSearchParams(location.search).get("t");
if (frozen !== null) {
  clock = parseFloat(frozen) || 0;
  paused = true;
}

function toggleLights() {
  lightsOn = !lightsOn;
  toggle.textContent = lightsOn ? "Apagar luces" : "Encender luces";
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!paused) clock += dt;
  render(clock, dt);
}

addEventListener("resize", resize);

addEventListener("click", (event) => {
  if (event.target === toggle) return;
  clicks.push({ x: event.clientX, y: event.clientY, t: clock });
});

addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    paused = !paused;
  }
  if (e.key === "r" || e.key === "R") clock = 0;
  if (e.key === "l" || e.key === "L") toggleLights();
});

toggle.addEventListener("click", toggleLights);

resize();
updateCountdown();
setInterval(updateCountdown, 1000);
requestAnimationFrame(frame);

if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);