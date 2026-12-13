
document.addEventListener("DOMContentLoaded", () => {

  const TEHRAN = "Asia/Tehran";

  const $ = id => document.getElementById(id);

  const clock = $("live-clock");
  const liveDate = $("live-date");
  const weekday = $("today-weekday");
  const fullDate = $("today-full-date");

  const title = $("calendar-title");
  const daysBox = $("calendar-days");
  const selectedInfo = $("selected-date-info");

  const prev = $("prev-month");
  const next = $("next-month");

  const months = [
    "فروردین", "اردیبهشت", "خرداد",
    "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر",
    "دی", "بهمن", "اسفند"
  ];

  const weekdays = [
    "شنبه", "یکشنبه", "دوشنبه",
    "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"
  ];

  const fa = n => new Intl.NumberFormat("fa-IR").format(n);

  // تاریخ شمسی
  const persianFormat = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
      timeZone: TEHRAN,
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }
  );

  function getPersianDate(date) {
    const parts = persianFormat.formatToParts(date);
    const result = {};

    for (const part of parts) {
      if (part.type !== "literal") {
        result[part.type] = Number(part.value);
      }
    }

    return {
      year: result.year,
      month: result.month,
      day: result.day
    };
  }

  // تبدیل تاریخ شمسی به زمان UTC متناظر
  function persianToUTC(year, month, day) {

    // جست‌وجو در اطراف تاریخ تقریبی
    const approximate = Date.UTC(year + 621, 2, 20);

    for (let offset = -20; offset <= 20; offset++) {
      const date = new Date(
        approximate + offset * 86400000
      );

      const p = getPersianDate(date);

      if (
        p.year === year &&
        p.month === month &&
        p.day === day
      ) {
        return date;
      }
    }

    return null;
  }

  // ساعت تهران
  function updateClock() {
    const now = new Date();

    if (clock) {
      clock.textContent = new Intl.DateTimeFormat("fa-IR", {
        timeZone: TEHRAN,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(now);
    }

    if (liveDate) {
      liveDate.textContent = new Intl.DateTimeFormat("fa-IR", {
        timeZone: TEHRAN,
        year: "numeric",
        month: "long",
        day: "numeric"
      }).format(now);
    }

    if (weekday) {
      weekday.textContent = new Intl.DateTimeFormat("fa-IR", {
        timeZone: TEHRAN,
        weekday: "long"
      }).format(now);
    }

    if (fullDate) {
      fullDate.textContent = new Intl.DateTimeFormat("fa-IR", {
        timeZone: TEHRAN,
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "long"
      }).format(now);
    }
  }

  // محاسبه تعداد روزهای ماه
  function getMonthLength(year, month) {
    const first = persianToUTC(year, month, 1);

    if (!first) return month <= 6 ? 31 : 30;

    let count = 0;

    for (let i = 0; i < 32; i++) {
      const date = new Date(
        first.getTime() + i * 86400000
      );

      const p = getPersianDate(date);

      if (p.year !== year || p.month !== month) {
        break;
      }

      count++;
    }

    return count;
  }

  // روز شروع ماه
  function getMonthStart(year, month) {
    const first = persianToUTC(year, month, 1);

    if (!first) return 0;

    return (first.getUTCDay() + 1) % 7;
  }

  // تاریخ امروز
  const today = getPersianDate(new Date());

  let currentYear = today.year;
  let currentMonth = today.month;
  let selectedDay = null;

  // ساخت تقویم
  function renderCalendar() {

    if (!title || !daysBox) return;

    title.textContent =
      months[currentMonth - 1] + " " + fa(currentYear);

    daysBox.innerHTML = "";

    const start = getMonthStart(currentYear, currentMonth);
    const length = getMonthLength(currentYear, currentMonth);

    for (let i = 0; i < start; i++) {
      const empty = document.createElement("div");
      empty.className = "calendar-empty";
      daysBox.appendChild(empty);
    }

    for (let day = 1; day <= length; day++) {

      const button = document.createElement("button");

      button.type = "button";
      button.className = "calendar-day";
      button.textContent = fa(day);

      if (
        today.year === currentYear &&
        today.month === currentMonth &&
        today.day === day
      ) {
        button.classList.add("today");
      }

      if (selectedDay === day) {
        button.classList.add("selected");
      }

      button.addEventListener("click", () => {

        selectedDay = day;

        if (selectedInfo) {
          const index = (start + day - 1) % 7;

          selectedInfo.textContent =
            weekdays[index] + "، " +
            fa(day) + " " +
            months[currentMonth - 1] + " " +
            fa(currentYear);
        }

        renderCalendar();
      });

      daysBox.appendChild(button);
    }
  }

  // ماه قبل
  if (prev) {
    prev.addEventListener("click", () => {

      currentMonth--;

      if (currentMonth < 1) {
        currentMonth = 12;
        currentYear--;
      }

      selectedDay = null;
      renderCalendar();
    });
  }

  // ماه بعد
  if (next) {
    next.addEventListener("click", () => {

      currentMonth++;

      if (currentMonth > 12) {
        currentMonth = 1;
        currentYear++;
      }

      selectedDay = null;
      renderCalendar();
    });
  }

  // اجرا
  try {
    updateClock();
    renderCalendar();

    setInterval(updateClock, 1000);

  } catch (error) {
    console.error("خطا در ساعت یا تقویم:", error);

    if (daysBox) {
      daysBox.textContent = "خطا در بارگذاری تقویم";
    }

    if (clock) {
      clock.textContent = "خطا در نمایش ساعت";
    }
  }

});
