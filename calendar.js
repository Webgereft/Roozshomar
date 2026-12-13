
// ===============================
// تقویم شمسی مدرسه ولایت
// ===============================

const calendarTitle = document.getElementById("calendar-title");
const calendarDays = document.getElementById("calendar-days");
const previousMonthButton = document.getElementById("prev-month");
const nextMonthButton = document.getElementById("next-month");
const selectedDateInfo = document.getElementById("selected-date-info");


// نام ماه‌های شمسی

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


// نام روزهای هفته

const persianWeekdays = [
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
  "شنبه"
];


// تبدیل اعداد انگلیسی به فارسی

function toPersianNumber(number) {
  return String(number).replace(/\d/g, digit => {
    return "۰۱۲۳۴۵۶۷۸۹"[digit];
  });
}


// تاریخ امروز به وقت تهران

function getTehranToday() {
  const formatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }
  );

  const parts = formatter.formatToParts(new Date());

  const result = {};

  parts.forEach(part => {
    if (part.type === "year") {
      result.year = Number(part.value);
    }

    if (part.type === "month") {
      result.month = Number(part.value);
    }

    if (part.type === "day") {
      result.day = Number(part.value);
    }
  });

  return result;
}


// تبدیل تاریخ میلادی به شمسی

function getPersianDate(date) {
  const formatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }
  );

  const parts = formatter.formatToParts(date);

  const result = {};

  parts.forEach(part => {
    if (part.type === "year") {
      result.year = Number(part.value);
    }

    if (part.type === "month") {
      result.month = Number(part.value);
    }

    if (part.type === "day") {
      result.day = Number(part.value);
    }
  });

  return result;
}


// ساخت یک تاریخ میلادی با درنظرگرفتن اختلاف ماه شمسی

function getPersianMonthStart(year, month) {
  const approximateDate = new Date(
    Date.UTC(year + 621, month - 1, 21, 12)
  );

  for (let offset = -5; offset <= 5; offset++) {
    const testDate = new Date(approximateDate);

    testDate.setUTCDate(testDate.getUTCDate() + offset);

    const persianDate = getPersianDate(testDate);

    if (
      persianDate.year === year &&
      persianDate.month === month &&
      persianDate.day === 1
    ) {
      return testDate;
    }
  }

  return approximateDate;
}


// تعداد روزهای ماه شمسی

function getPersianMonthLength(year, month) {
  const start = getPersianMonthStart(year, month);

  let nextMonth;
  let nextYear = year;

  if (month === 12) {
    nextMonth = 1;
    nextYear++;
  } else {
    nextMonth = month + 1;
  }

  const nextStart = getPersianMonthStart(
    nextYear,
    nextMonth
  );

  const difference = Math.round(
    (nextStart.getTime() - start.getTime()) /
    (1000 * 60 * 60 * 24)
  );

  return difference;
}


// وضعیت فعلی تقویم

const today = getTehranToday();

let displayedYear = today.year;
let displayedMonth = today.month;

let selectedDay = today.day;


// رسم تقویم

function renderCalendar() {
  if (!calendarTitle || !calendarDays) {
    return;
  }

  calendarTitle.textContent =
    `${persianMonths[displayedMonth - 1]} ${toPersianNumber(displayedYear)}`;

  calendarDays.innerHTML = "";

  const firstDay = getPersianMonthStart(
    displayedYear,
    displayedMonth
  );

  // در تقویم شمسی، هفته از شنبه شروع می‌شود.
  // روز میلادی یکشنبه برابر 0 است؛ شنبه برابر 6.
  const firstWeekday = firstDay.getUTCDay();

  const startingOffset = (firstWeekday + 1) % 7;

  const monthLength = getPersianMonthLength(
    displayedYear,
    displayedMonth
  );

  // خانه‌های خالی ابتدای ماه

  for (let i = 0; i < startingOffset; i++) {
    const emptyCell = document.createElement("button");

    emptyCell.className = "empty-day";
    emptyCell.disabled = true;
    emptyCell.setAttribute("aria-hidden", "true");

    calendarDays.appendChild(emptyCell);
  }

  // روزهای ماه

  for (let day = 1; day <= monthLength; day++) {
    const dayButton = document.createElement("button");

    dayButton.type = "button";
    dayButton.textContent = toPersianNumber(day);

    dayButton.setAttribute(
      "aria-label",
      `${toPersianNumber(day)} ${persianMonths[displayedMonth - 1]}`
    );

    // مشخص‌کردن امروز

    if (
      displayedYear === today.year &&
      displayedMonth === today.month &&
      day === today.day
    ) {
      dayButton.classList.add("today");
    }

    // مشخص‌کردن روز انتخاب‌شده

    if (
      displayedYear === selectedYear &&
      displayedMonth === selectedMonth &&
      day === selectedDay
    ) {
      dayButton.classList.add("selected");
    }

    dayButton.addEventListener("click", function () {
      selectedDay = day;

      renderCalendar();
      showSelectedDate();
    });

    calendarDays.appendChild(dayButton);
  }

  showSelectedDate();
}


// تاریخ انتخاب‌شده

let selectedYear = displayedYear;
let selectedMonth = displayedMonth;


// نمایش اطلاعات روز انتخاب‌شده

function showSelectedDate() {
  if (!selectedDateInfo) {
    return;
  }

  const dateText =
    `${toPersianNumber(selectedDay)} ` +
    `${persianMonths[selectedMonth - 1]} ` +
    `${toPersianNumber(selectedYear)}`;

  const monthStart = getPersianMonthStart(
    selectedYear,
    selectedMonth
  );

  const selectedGregorianDate = new Date(monthStart);

  selectedGregorianDate.setUTCDate(
    selectedGregorianDate.getUTCDate() + selectedDay - 1
  );

  const weekday = persianWeekdays[
    selectedGregorianDate.getUTCDay()
  ];

  selectedDateInfo.textContent =
    `${weekday}، ${dateText}`;
}


// رفتن به ماه قبل

if (previousMonthButton) {
  previousMonthButton.addEventListener("click", function () {
    displayedMonth--;

    if (displayedMonth < 1) {
      displayedMonth = 12;
      displayedYear--;
    }

    selectedYear = displayedYear;
    selectedMonth = displayedMonth;
    selectedDay = 1;

    renderCalendar();
  });
}


// رفتن به ماه بعد

if (nextMonthButton) {
  nextMonthButton.addEventListener("click", function () {
    displayedMonth++;

    if (displayedMonth > 12) {
      displayedMonth = 1;
      displayedYear++;
    }

    selectedYear = displayedYear;
    selectedMonth = displayedMonth;
    selectedDay = 1;

    renderCalendar();
  });
}


// شروع تقویم

renderCalendar();
