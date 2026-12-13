
document.addEventListener("DOMContentLoaded", function () {
  const tehran = "Asia/Tehran";

  const clock = document.getElementById("live-clock");
  const liveDate = document.getElementById("live-date");
  const weekday = document.getElementById("today-weekday");
  const fullDate = document.getElementById("today-full-date");

  function updateClock() {
    const now = new Date();

    if (clock) {
      clock.textContent = new Intl.DateTimeFormat("fa-IR", {
        timeZone: tehran,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(now);
    }

    if (liveDate) {
      liveDate.textContent = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        timeZone: tehran,
        year: "numeric",
        month: "long",
        day: "numeric"
      }).format(now);
    }

    if (weekday) {
      weekday.textContent = new Intl.DateTimeFormat("fa-IR", {
        timeZone: tehran,
        weekday: "long"
      }).format(now);
    }

    if (fullDate) {
      fullDate.textContent = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        timeZone: tehran,
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "long"
      }).format(now);
    }
  }

  updateClock();
  setInterval(updateClock, 1000);
});
