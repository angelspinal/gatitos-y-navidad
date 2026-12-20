const countdownElement = document.getElementById("countdown");
const daysElement = document.getElementById("days");
const hoursElement = document.getElementById("hours");
const minutesElement = document.getElementById("minutes");
const secondsElement = document.getElementById("seconds");

function getChristmasTarget() {
  const now = new Date();
  const year = now.getFullYear();
  const target = new Date(year, 11, 24, 0, 0, 0, 0);

  if (now > target) {
    return new Date(year + 1, 11, 24, 0, 0, 0, 0);
  }

  return target;
}

function updateCountdown() {
  const now = new Date();
  const target = getChristmasTarget();
  const diff = target - now;

  if (diff <= 0) {
    countdownElement.classList.add("christmas");
    daysElement.textContent = "00";
    hoursElement.textContent = "00";
    minutesElement.textContent = "00";
    secondsElement.textContent = "00";
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  daysElement.textContent = String(days).padStart(2, "0");
  hoursElement.textContent = String(hours).padStart(2, "0");
  minutesElement.textContent = String(minutes).padStart(2, "0");
  secondsElement.textContent = String(seconds).padStart(2, "0");
}