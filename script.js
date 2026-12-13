
document.addEventListener("DOMContentLoaded", function () {

  // تنظیمات
  const TEHRAN = "Asia/Tehran";

  const clock = document.getElementById("live-clock");
  const liveDate = document.getElementById("live-date");
  const weekday = document.getElementById("today-weekday");
  const fullDate = document.getElementById("today-full-date");

  const calendarTitle = document.getElementById("calendar-title");
  const calendarDays = document.getElementById("calendar-days");
  const selectedInfo = document.getElementById("selected-date-info");

  const prevButton = document.getElementById("prev-month");
  const nextButton = document.getElementById("next-month");

  const months = [
    "فروردین", "اردیبهشت", "خرداد",
    "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر",
    "دی", "بهمن", "اسفند"
  ];

  const weekNames = [
    "شنبه", "یکشنبه", "دوشنبه",
    "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"
  ];

  const numberFormat = new Intl.NumberFormat("fa-IR");

  // تبدیل عدد به فارسی
  function fa(number) {
    return numberFormat.format(number);
  }

  // تاریخ شمسی
  const persianFormatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
      timeZone: TEHRAN,
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }
  );

  function getPersianDate(date) {
    const parts = persianFormatter.formatToParts(date);
    const result = {};

    parts.forEach(part => {
      if (part.type !== "literal") {
        result[part.type] = Number(part.value);
      }
    });

    return {
      year: result.year,
      month: result.month,
      day: result.day
    };
  }

  // ساعت زنده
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

  // تاریخ میلادی متناظر با یک روز شمسی
  function findPersianDate(year, month, day) {
    // تخمین شروع ماه شمسی
    const start = Date.UTC(year + 621, 2, 15);
    const end = Date.UTC(year + 622, 2, 25);

    for (
      let timestamp = start;
      timestamp <= end;
      timestamp += 86400000
    ) {
      const date = new Date(timestamp);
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

  // محاسبه تعداد روزهای ماه
  function getMonthLength(year, month) {
    const first = findPersianDate(year, month, 1);

    if (!first) return month <= 6 ? 31 : 30;

    let count = 0;
    const date = new Date(first);

    while (count < 32) {
      const p = getPersianDate(date);

      if (p.year !== year || p.month !== month) {
        break;
      }

      count++;
      date.setUTCDate(date.getUTCDate() + 1);
    }

    return count;
  }

  // روز هفته
  function getStartWeekday(year, month) {
    const first = findPersianDate(year, month, 1);

    if (!first) return 0;

    return (first.getUTCDay() + 1) % 7;
  }

  // ماه فعلی
  const today = getPersianDate(new Date());

  let currentYear = today.year;
  let currentMonth = today.month;
  let selectedDay = null;

  // نمایش تقویم
  function renderCalendar() {
    if (!calendarDays || !calendarTitle) return;

    calendarTitle.textContent =
      months[currentMonth - 1] + " " + fa(currentYear);

    calendarDays.innerHTML = "";

    const startDay = getStartWeekday(currentYear, currentMonth);
    const totalDays = getMonthLength(currentYear, currentMonth);

    // خانه‌های خالی ابتدای ماه
    for (let i = 0; i < startDay; i++) {
      const empty = document.createElement("div");
      empty.className = "calendar-empty";
      calendarDays.appendChild(empty);
    }

    for (let day = 1; day <= totalDays; day++) {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "calendar-day";
      button.textContent = fa(day);

      // مشخص کردن امروز
      if (
        currentYear === today.year &&
        currentMonth === today.month &&
        day === today.day
      ) {
        button.classList.add("today");
      }

      // مشخص کردن روز انتخاب‌شده
      if (selectedDay === day) {
        button.classList.add("selected");
      }

      button.addEventListener("click", function () {
        selectedDay = day;

        const dayName = weekNames[
          (startDay + day - 1) % 7
        ];

        if (selectedInfo) {
          selectedInfo.textContent =
            dayName + "، " +
            fa(day) + " " +
            months[currentMonth - 1] + " " +
            fa(currentYear);
        }

        renderCalendar();
      });

      calendarDays.appendChild(button);
    }
  }

  // ماه قبل
  if (prevButton) {
    prevButton.addEventListener("click", function () {
      currentMonth--;

      if (currentMonth < 1) {
        currentMonth = 12;
        currentYear--;
      }

      selectedDay = null;

      if (selectedInfo) {
        selectedInfo.textContent =
          "برای دیدن اطلاعات روز، روی یکی از روزها بزنید.";
      }

      renderCalendar();
    });
  }

  // ماه بعد
  if (nextButton) {
    nextButton.addEventListener("click", function () {
      currentMonth++;

      if (currentMonth > 12) {
        currentMonth = 1;
        currentYear++;
      }

      selectedDay = null;

      if (selectedInfo) {
        selectedInfo.textContent =
          "برای دیدن اطلاعات روز، روی یکی از روزها بزنید.";
      }

      renderCalendar();
    });
  }

  // شروع برنامه
  updateClock();
  renderCalendar();

  // به‌روزرسانی ساعت
  setInterval(updateClock, 1000);

});
