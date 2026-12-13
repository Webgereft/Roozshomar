
document.addEventListener("DOMContentLoaded", function () {

  // عناصر ساعت و تاریخ
  const clockElement = document.getElementById("live-clock");
  const dateElement = document.getElementById("live-date");
  const weekdayElement = document.getElementById("today-weekday");
  const fullDateElement = document.getElementById("today-full-date");

  // عناصر تقویم
  const calendarTitle = document.getElementById("calendar-title");
  const calendarDays = document.getElementById("calendar-days");
  const selectedDateInfo = document.getElementById("selected-date-info");
  const prevButton = document.getElementById("prev-month");
  const nextButton = document.getElementById("next-month");

  const timeZone = "Asia/Tehran";

  const persianMonths = [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند"
  ];

  const weekDays = [
    "شنبه",
    "یکشنبه",
    "دوشنبه",
    "سه‌شنبه",
    "چهارشنبه",
    "پنجشنبه",
    "جمعه"
  ];

  const persianNumbers = new Intl.NumberFormat("fa-IR");

  const persianFormatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
      timeZone: timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }
  );

  const weekdayFormatter = new Intl.DateTimeFormat(
    "fa-IR",
    {
      timeZone: timeZone,
      weekday: "long"
    }
  );

  let currentYear;
  let currentMonth;
  let selectedDay = null;

  // تبدیل تاریخ میلادی به شمسی
  function getPersianDate(date) {
    const parts = persianFormatter.formatToParts(date);

    const result = {};

    parts.forEach(function (part) {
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

  // تبدیل اعداد به فارسی
  function faNumber(number) {
    return persianNumbers.format(number);
  }

  // ساعت زنده تهران
  function updateClock() {
    const now = new Date();

    if (clockElement) {
      clockElement.textContent = new Intl.DateTimeFormat(
        "fa-IR",
        {
          timeZone: timeZone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false
        }
      ).format(now);
    }

    if (dateElement) {
      dateElement.textContent = new Intl.DateTimeFormat(
        "fa-IR",
        {
          timeZone: timeZone,
          year: "numeric",
          month: "long",
          day: "numeric"
        }
      ).format(now);
    }

    if (weekdayElement) {
      weekdayElement.textContent = weekdayFormatter.format(now);
    }

    if (fullDateElement) {
      fullDateElement.textContent = new Intl.DateTimeFormat(
        "fa-IR",
        {
          timeZone: timeZone,
          year: "numeric",
          month: "long",
          day: "numeric",
          weekday: "long"
        }
      ).format(now);
    }
  }

  // ساخت تاریخ UTC از تاریخ شمسی
  function getUTCDate(year, month, day) {
    const start = Date.UTC(2020, 2, 20);
    const end = Date.UTC(2035, 2, 20);

    let low = start;
    let high = end;

    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      const timestamp = Math.floor(middle / 86400000) * 86400000;

      const date = new Date(timestamp);
      const p = getPersianDate(date);

      const currentValue = p.year * 10000 + p.month * 100 + p.day;
      const targetValue = year * 10000 + month * 100 + day;

      if (currentValue === targetValue) {
        return date;
      }

      if (currentValue < targetValue) {
        low = timestamp + 86400000;
      } else {
        high = timestamp - 86400000;
      }
    }

    return null;
  }

  // تعداد روزهای ماه شمسی
  function getMonthDays(year, month) {
    const first = getUTCDate(year, month, 1);

    if (!first) return 30;

    let count = 0;
    let date = new Date(first);

    while (count < 32) {
      const p = getPersianDate(date);

      if (p.year !== year || p.month !== month) {
        break;
      }

      count++;
      date = new Date(date.getTime() + 86400000);
    }

    return count;
  }

  // روز هفته اولین روز ماه
  function getFirstWeekday(year, month) {
    const first = getUTCDate(year, month, 1);

    if (!first) return 0;

    // شنبه = صفر
    return (first.getUTCDay() + 1) % 7;
  }

  // نمایش تقویم
  function renderCalendar() {
    if (!calendarDays || !calendarTitle) return;

    calendarTitle.textContent =
      persianMonths[currentMonth - 1] + " " + faNumber(currentYear);

    calendarDays.innerHTML = "";

    const firstDay = getFirstWeekday(currentYear, currentMonth);
    const totalDays = getMonthDays(currentYear, currentMonth);

    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement("div");
      empty.className = "calendar-empty";
      calendarDays.appendChild(empty);
    }

    const today = getPersianDate(new Date());

    for (let day = 1; day <= totalDays; day++) {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "calendar-day";
      button.textContent = faNumber(day);

      if (
        today.year === currentYear &&
        today.month === currentMonth &&
        today.day === day
      ) {
        button.classList.add("today");
      }

      if (
        selectedDay === day &&
        selectedDay !== null
      ) {
        button.classList.add("selected");
      }

      button.addEventListener("click", function () {
        selectedDay = day;

        if (selectedDateInfo) {
          selectedDateInfo.textContent =
            weekDays[
              (firstDay + day - 1) % 7
            ] +
            "، " +
            faNumber(day) +
            " " +
            persianMonths[currentMonth - 1] +
            " " +
            faNumber(currentYear);
        }

        renderCalendar();
      });

      calendarDays.appendChild(button);
    }
  }

  // رفتن به ماه قبل
  if (prevButton) {
    prevButton.addEventListener("click", function () {
      currentMonth--;

      if (currentMonth < 1) {
        currentMonth = 12;
        currentYear--;
      }

      selectedDay = null;

      if (selectedDateInfo) {
        selectedDateInfo.textContent =
          "برای دیدن اطلاعات روز، روی یکی از روزها بزنید.";
      }

      renderCalendar();
    });
  }

  // رفتن به ماه بعد
  if (nextButton) {
    nextButton.addEventListener("click", function () {
      currentMonth++;

      if (currentMonth > 12) {
        currentMonth = 1;
        currentYear++;
      }

      selectedDay = null;

      if (selectedDateInfo) {
        selectedDateInfo.textContent =
          "برای دیدن اطلاعات روز، روی یکی از روزها بزنید.";
      }

      renderCalendar();
    });
  }

  // راه‌اندازی اولیه
  const today = getPersianDate(new Date());

  currentYear = today.year;
  currentMonth = today.month;

  updateClock();
  renderCalendar();

  // به‌روزرسانی ساعت هر ثانیه
  setInterval(updateClock, 1000);

});
