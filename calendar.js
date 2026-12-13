
const persianMonths = [
  "فروردین", "اردیبهشت", "خرداد", "تیر",
  "مرداد", "شهریور", "مهر", "آبان",
  "آذر", "دی", "بهمن", "اسفند"
];

const persianWeekdays = [
  "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه",
  "پنجشنبه", "جمعه", "شنبه"
];

function getPersianParts(date) {
  const parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "numeric",
    day: "numeric"
  }).formatToParts(date);

  const result = {};
  parts.forEach(part => {
    if (part.type !== "literal") {
      result[part.type] = Number(
        part.value.replace(/[۰-۹]/g, digit =>
          "۰۱۲۳۴۵۶۷۸۹".indexOf(digit)
        )
      );
    }
  });

  return result;
}

function persianNumber(value) {
  return Number(value).toLocaleString("fa-IR");
}

function getPersianDateText(date) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(date);
}

function getPersianMonthName(date) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    month: "long",
    year: "numeric"
  }).format(date);
}

function normalizePersianNumber(value) {
  return String(value)
    .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
}

const calendarEvents = {
  "1-1": {
    title: "آغاز سال نو",
    description: "فرارسیدن نوروز و آغاز سال جدید خورشیدی."
  },
  "1-2": {
    title: "تعطیلات نوروز",
    description: "روزهای آغاز سال نو و فرصت دیدار خانواده."
  },
  "1-12": {
    title: "روز جمهوری اسلامی ایران",
    description: "یکی از مناسبت‌های ملی تقویم ایران."
  },
  "1-13": {
    title: "روز طبیعت",
    description: "روز توجه به طبیعت و پاسداشت محیط زیست."
  },
  "2-1": {
    title: "روز بزرگداشت سعدی",
    description: "گرامیداشت شاعر نامدار ایرانی، سعدی شیرازی."
  },
  "3-14": {
    title: "روز بزرگداشت فردوسی",
    description: "گرامیداشت حکیم ابوالقاسم فردوسی."
  },
  "6-31": {
    title: "روز صنعت دفاعی",
    description: "یکی از مناسبت‌های تقویم ملی."
  },
  "7-1": {
    title: "آغاز مهر",
    description: "شروع فصل پاییز و بازگشایی مدارس."
  },
  "9-30": {
    title: "شب یلدا",
    description: "آیین دیرینه ایرانی در بلندترین شب سال."
  },
  "11-22": {
    title: "سالروز پیروزی انقلاب اسلامی",
    description: "یکی از مناسبت‌های رسمی تقویم ایران."
  }
};

function getEventForDate(date) {
  const parts = getPersianParts(date);
  return calendarEvents[`${parts.month}-${parts.day}`] || null;
}

function getTodayEvent() {
  const event = getEventForDate(new Date());

  if (event) {
    return event;
  }

  return {
    title: "روز عادی و پربرکت",
    description: "امروز فرصتی تازه برای یادگیری، رشد و مهربانی است."
  };
}

function getTehranDate() {
  const now = new Date();

  const tehranText = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(now);

  const [year, month, day] = tehranText.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day, 12));
}

function getTehranWeekday() {
  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    weekday: "long"
  }).format(new Date());
}

function renderCalendar() {
  const container = document.getElementById("calendar-days");
  const title = document.getElementById("calendar-title");
  const info = document.getElementById("selected-date-info");

  if (!container || !title) return;

  const currentPersian = getPersianParts(calendarCursor);
  title.textContent = getPersianMonthName(calendarCursor);

  container.innerHTML = "";

  // پیدا کردن روز اول ماه شمسی با پیمایش تاریخ میلادی
  let firstDay = new Date(calendarCursor);
  firstDay.setUTCDate(1);

  let found = null;

  for (let offset = -10; offset <= 10; offset++) {
    const test = new Date(firstDay);
    test.setUTCDate(firstDay.getUTCDate() + offset);

    const p = getPersianParts(test);

    if (p.year === currentPersian.year &&
        p.month === currentPersian.month &&
        p.day === 1) {
      found = test;
      break;
    }
  }

  if (!found) {
    info.textContent = "نمایش این ماه در مرورگر پشتیبانی نشد.";
    return;
  }

  const offset = (found.getUTCDay() + 1) % 7;
  const monthDays = [];

  const date = new Date(found);

  while (true) {
    const p = getPersianParts(date);

    if (p.year !== currentPersian.year ||
        p.month !== currentPersian.month) {
      break;
    }

    monthDays.push(new Date(date));
    date.setUTCDate(date.getUTCDate() + 1);
  }

  for (let i = 0; i < offset; i++) {
    const empty = document.createElement("button");
    empty.className = "empty";
    empty.disabled = true;
    container.appendChild(empty);
  }

  const today = getPersianParts(new Date());

  monthDays.forEach(dayDate => {
    const parts = getPersianParts(dayDate);
    const button = document.createElement("button");

    button.textContent = persianNumber(parts.day);

    if (parts.year === today.year &&
        parts.month === today.month &&
        parts.day === today.day) {
      button.classList.add("today");
    }

    button.addEventListener("click", () => {
      container.querySelectorAll("button").forEach(btn =>
        btn.classList.remove("selected")
      );

      button.classList.add("selected");

      const event = getEventForDate(dayDate);

      info.textContent = event
        ? `${getPersianDateText(dayDate)} — ${event.title}: ${event.description}`
        : `${getPersianDateText(dayDate)} — روزی تازه برای یادگیری و امید.`;
    });

    container.appendChild(button);
  });
}

let calendarCursor = new Date();
calendarCursor.setUTCHours(12, 0, 0, 0);

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("prev-month")?.addEventListener("click", () => {
    calendarCursor.setUTCDate(1);
    calendarCursor.setUTCMonth(calendarCursor.getUTCMonth() - 1);
    renderCalendar();
  });

  document.getElementById("next-month")?.addEventListener("click", () => {
    calendarCursor.setUTCDate(1);
    calendarCursor.setUTCMonth(calendarCursor.getUTCMonth() + 1);
    renderCalendar();
  });

  renderCalendar();
});
