
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const faDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  const faParts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    year: "numeric",
    month: "numeric",
    day: "numeric"
  });

  const weekdays = [
    "یکشنبه", "دوشنبه", "سه‌شنبه",
    "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"
  ];

  const prayers = [
    ["یا رب العالمین", "ای پروردگار جهانیان"],
    ["یا ذالجلال و الاکرام", "ای صاحب بزرگی و بزرگواری"],
    ["یا قاضی الحاجات", "ای برآورنده نیازها"],
    ["یا ارحم الراحمین", "ای مهربان‌ترین مهربانان"],
    ["یا حی یا قیوم", "ای زنده و پاینده"],
    ["اللهم صل علی محمد و آل محمد", "درود بر پیامبر و خاندان پاک ایشان"],
    ["یا رب العالمین", "ای پروردگار جهانیان"]
  ];

  function updateClock() {
    const now = new Date();

    if ($("live-clock")) {
      $("live-clock").textContent =
        new Intl.DateTimeFormat("fa-IR", {
          timeZone: "Asia/Tehran",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        }).format(now);
    }

    if ($("live-date")) {
      $("live-date").textContent =
        new Intl.DateTimeFormat("fa-IR", {
          timeZone: "Asia/Tehran",
          dateStyle: "full"
        }).format(now);
    }

    if ($("today-weekday")) {
      $("today-weekday").textContent =
        new Intl.DateTimeFormat("fa-IR", {
          timeZone: "Asia/Tehran",
          weekday: "long"
        }).format(now);
    }

    if ($("today-full-date")) {
      $("today-full-date").textContent =
        new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
          timeZone: "Asia/Tehran",
          dateStyle: "full"
        }).format(now);
    }
  }

  function getPersianParts(date) {
    const parts = faParts.formatToParts(date);
    const result = {};

    for (const part of parts) {
      if (part.type !== "literal") {
        result[part.type] = Number(part.value);
      }
    }

    return result;
  }

  let displayedDate = new Date();
  let selectedDate = new Date();

  function samePersianMonth(a, b) {
    const x = getPersianParts(a);
    const y = getPersianParts(b);

    return x.year === y.year && x.month === y.month;
  }

  function findFirstDay(date) {
    const first = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );

    while (getPersianParts(first).day !== 1) {
      first.setDate(first.getDate() - 1);
    }

    return first;
  }

  function renderCalendar() {
    const grid = $("calendar-days");
    const title = $("calendar-title");

    if (!grid || !title) return;

    const firstDay = findFirstDay(displayedDate);
    const monthParts = getPersianParts(displayedDate);

    title.textContent = faDate.format(displayedDate)
      .replace(/\d+/g, "")
      .trim() + " " + new Intl.NumberFormat("fa-IR")
        .format(monthParts.year);

    grid.innerHTML = "";

    const headers = [
      "ش", "ی", "د", "س", "چ", "پ", "ج"
    ];

    headers.forEach((name) => {
      const cell = document.createElement("div");
      cell.className = "calendar-cell weekday";
      cell.textContent = name;
      grid.appendChild(cell);
    });

    const offset = (firstDay.getDay() + 1) % 7;

    for (let i = 0; i < offset; i++) {
      const blank = document.createElement("div");
      blank.className = "calendar-cell";
      grid.appendChild(blank);
    }

    const today = new Date();

    for (let i = 0; i < 32; i++) {
      const date = new Date(firstDay);
      date.setDate(firstDay.getDate() + i);

      if (!samePersianMonth(date, displayedDate)) break;

      const parts = getPersianParts(date);
      const cell = document.createElement("button");

      cell.type = "button";
      cell.className = "calendar-cell day";
      cell.textContent = new Intl.NumberFormat("fa-IR").format(parts.day);

      if (
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate()
      ) {
        cell.classList.add("today");
      }

      if (
        date.getFullYear() === selectedDate.getFullYear() &&
        date.getMonth() === selectedDate.getMonth() &&
        date.getDate() === selectedDate.getDate()
      ) {
        cell.classList.add("selected");
      }

      cell.addEventListener("click", () => {
        selectedDate = new Date(date);
        renderCalendar();

        if ($("selected-date-info")) {
          $("selected-date-info").textContent =
            faDate.format(selectedDate);
        }
      });

      grid.appendChild(cell);
    }

    if ($("selected-date-info")) {
      $("selected-date-info").textContent =
        "تاریخ انتخاب‌شده: " + faDate.format(selectedDate);
    }
  }

  $("prev-month")?.addEventListener("click", () => {
    displayedDate.setDate(1);
    displayedDate.setMonth(displayedDate.getMonth() - 1);
    renderCalendar();
  });

  $("next-month")?.addEventListener("click", () => {
    displayedDate.setDate(1);
    displayedDate.setMonth(displayedDate.getMonth() + 1);
    renderCalendar();
  });

  function renderPrayer() {
    const day = new Date().getDay();
    const prayer = prayers[day];

    if ($("prayer-day")) {
      $("prayer-day").textContent =
        "ذکر روز " + weekdays[day];
    }

    if ($("prayer-arabic")) {
      $("prayer-arabic").textContent = prayer[0];
    }

    if ($("prayer-meaning")) {
      $("prayer-meaning").textContent = prayer[1];
    }
  }

  function renderTodayInfo() {
    if ($("national-today")) {
      $("national-today").textContent = "امروز در تقویم";
    }

    if ($("national-date")) {
      $("national-date").textContent = faDate.format(new Date());
    }

    if ($("national-status")) {
      $("national-status").textContent =
        "مناسبت‌های رسمی در این نسخه به‌صورت خودکار دریافت نمی‌شوند.";
    }

    if ($("national-description")) {
      $("national-description").textContent =
        "برای نمایش مناسبت‌های رسمی، لازم است تقویم مناسبت‌ها به سایت متصل شود.";
    }
  }

  updateClock();
  setInterval(updateClock, 1000);

  renderCalendar();
  renderPrayer();
  renderTodayInfo();
})();
