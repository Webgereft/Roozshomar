
"use strict";

// نام ماه‌های شمسی
const persianMonths = [
  "فروردین", "اردیبهشت", "خرداد",
  "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر",
  "دی", "بهمن", "اسفند"
];

const persianWeekdays = [
  "یکشنبه", "دوشنبه", "سه‌شنبه",
  "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"
];

// تاریخ شمسی تهران
function getTehranDate() {
  const now = new Date();

  const parts = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }
  ).formatToParts(now);

  const getPart = name =>
    Number(parts.find(p => p.type === name).value);

  return {
    year: getPart("year"),
    month: getPart("month"),
    day: getPart("day")
  };
}

// ساعت تهران
function updateClock() {
  const clock = document.getElementById("live-clock");

  if (!clock) return;

  clock.textContent = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(new Date());
}

// نمایش تاریخ امروز
function updateDate() {
  const dateElement = document.getElementById("live-date");
  const weekdayElement = document.getElementById("today-weekday");
  const fullDateElement = document.getElementById("today-full-date");

  const now = new Date();

  const dateText = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(now);

  const weekday = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    weekday: "long"
  }).format(now);

  if (dateElement) dateElement.textContent = dateText;
  if (weekdayElement) weekdayElement.textContent = weekday;
  if (fullDateElement) fullDateElement.textContent = dateText;
}

// تقویم شمسی
let calendarYear;
let calendarMonth;
let selectedDay = null;

function getPersianMonthInfo(year, month) {
  const date = new Date();

  const formatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }
  );

  // پیدا کردن روز اول ماه شمسی
  for (let i = 0; i < 32; i++) {
    const candidate = new Date(
      Date.UTC(2020, 0, 1 + i)
    );
  }

  return formatter;
}

function getMonthDays(year, month) {
  const firstDay = new Date(
    Date.UTC(2020, 2, 20)
  );

  // استفاده از تقویم ایرانی برای محاسبه تعداد روزها
  const persianFormatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
      timeZone: "UTC",
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }
  );

  let count = 0;

  // جست‌وجوی روزهای ماه موردنظر
  const start = new Date(Date.UTC(2020, 2, 20));
  const end = new Date(Date.UTC(2035, 2, 20));

  for (
    let date = new Date(start);
    date <= end;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    const parts = persianFormatter.formatToParts(date);

    const y = Number(parts.find(p => p.type === "year").value);
    const m = Number(parts.find(p => p.type === "month").value);

    if (y === year && m === month) {
      count++;
    }
  }

  return count;
}

function getFirstWeekday(year, month) {
  const formatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
      timeZone: "UTC",
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }
  );

  const start = new Date(Date.UTC(2020, 2, 20));
  const end = new Date(Date.UTC(2035, 2, 20));

  for (
    let date = new Date(start);
    date <= end;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    const parts = formatter.formatToParts(date);

    const y = Number(parts.find(p => p.type === "year").value);
    const m = Number(parts.find(p => p.type === "month").value);
    const d = Number(parts.find(p => p.type === "day").value);

    if (y === year && m === month && d === 1) {
      return (date.getUTCDay() + 1) % 7;
    }
  }

  return 0;
}

function renderCalendar() {
  const title = document.getElementById("calendar-title");
  const daysContainer = document.getElementById("calendar-days");

  if (!title || !daysContainer) return;

  title.textContent =
    persianMonths[calendarMonth - 1] + " " + calendarYear;

  daysContainer.innerHTML = "";

  const weekdayNames = [
    "ش", "ی", "د", "س", "چ", "پ", "ج"
  ];

  weekdayNames.forEach(name => {
    const item = document.createElement("div");
    item.textContent = name;
    item.style.fontWeight = "bold";
    item.style.color = "#176653";
    daysContainer.appendChild(item);
  });

  const firstWeekday = getFirstWeekday(
    calendarYear,
    calendarMonth
  );

  const totalDays = getMonthDays(
    calendarYear,
    calendarMonth
  );

  for (let i = 0; i < firstWeekday; i++) {
    daysContainer.appendChild(document.createElement("div"));
  }

  const today = getTehranDate();

  for (let day = 1; day <= totalDays; day++) {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = day.toLocaleString("fa-IR");

    if (
      today.year === calendarYear &&
      today.month === calendarMonth &&
      today.day === day
    ) {
      button.style.background = "#d5b45b";
      button.style.color = "#123b35";
      button.style.fontWeight = "bold";
    }

    button.addEventListener("click", () => {
      selectedDay = day;

      const info = document.getElementById(
        "selected-date-info"
      );

      if (info) {
        info.textContent =
          day.toLocaleString("fa-IR") + " " +
          persianMonths[calendarMonth - 1] +
          " " + calendarYear.toLocaleString("fa-IR");
      }
    });

    daysContainer.appendChild(button);
  }
}

// تغییر ماه
function changeMonth(amount) {
  calendarMonth += amount;

  if (calendarMonth > 12) {
    calendarMonth = 1;
    calendarYear++;
  }

  if (calendarMonth < 1) {
    calendarMonth = 12;
    calendarYear--;
  }

  renderCalendar();
}

// شروع تقویم
function initCalendar() {
  const today = getTehranDate();

  calendarYear = today.year;
  calendarMonth = today.month;

  const previous = document.getElementById("prev-month");
  const next = document.getElementById("next-month");

  if (previous) {
    previous.addEventListener("click", () => changeMonth(-1));
  }

  if (next) {
    next.addEventListener("click", () => changeMonth(1));
  }

  renderCalendar();
}

// راه‌اندازی سایت
function initializeSchoolSite() {
  updateClock();
  updateDate();
  initCalendar();

  setInterval(updateClock, 1000);
  setInterval(updateDate, 60000);
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeSchoolSite
  );
} else {
  initializeSchoolSite();
}
