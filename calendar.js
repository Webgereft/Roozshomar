
document.addEventListener("DOMContentLoaded", function () {

  const $ = id => document.getElementById(id);

  const container = $("calendar-days");
  const title = $("calendar-title");
  const info = $("selected-date-info");
  const prev = $("prev-month");
  const next = $("next-month");

  const months = [
    "فروردین", "اردیبهشت", "خرداد", "تیر",
    "مرداد", "شهریور", "مهر", "آبان",
    "آذر", "دی", "بهمن", "اسفند"
  ];

  const weekdays = [
    "شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه",
    "چهارشنبه", "پنجشنبه", "جمعه"
  ];

  const fa = n => Number(n).toLocaleString("fa-IR");

  const formatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
      timeZone: "UTC",
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }
  );

  function getParts(date) {
    const result = {};

    formatter.formatToParts(date).forEach(part => {
      if (part.type !== "literal") {
        result[part.type] = Number(part.value);
      }
    });

    return result;
  }

  function getTehranToday() {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }).formatToParts(new Date());

    const values = {};

    parts.forEach(part => {
      if (part.type !== "literal") {
        values[part.type] = Number(part.value);
      }
    });

    return new Date(Date.UTC(
      values.year,
      values.month - 1,
      values.day,
      12
    ));
  }

  const events = {
    "1-1": {
      title: "آغاز سال نو",
      description: "فرارسیدن نوروز و آغاز سال جدید خورشیدی."
    },
    "1-2": {
      title: "تعطیلات نوروز",
      description: "روزهای آغاز سال نو."
    },
    "1-12": {
      title: "روز جمهوری اسلامی ایران",
      description: "یکی از مناسبت‌های ملی ایران."
    },
    "1-13": {
      title: "روز طبیعت",
      description: "روز توجه به طبیعت و محیط زیست."
    },
    "2-1": {
      title: "روز بزرگداشت سعدی",
      description: "گرامیداشت سعدی شیرازی."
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
      description: "آیین دیرینه ایرانی."
    },
    "11-22": {
      title: "سالروز پیروزی انقلاب اسلامی",
      description: "یکی از مناسبت‌های رسمی تقویم ایران."
    }
  };

  function getEvent(year, month, day) {
    return events[month + "-" + day] || null;
  }

  function getPersianDateText(date) {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      timeZone: "UTC",
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(date);
  }

  // تاریخ مرجع برای ماه نمایش‌داده‌شده
  let cursor = getTehranToday();

  let selectedDate = null;

  // پیدا کردن روز اول ماه شمسی
  function findMonthStart(date) {
    const current = new Date(date);
    current.setUTCHours(12, 0, 0, 0);

    const target = getParts(current);

    for (let i = 0; i <= 31; i++) {
      const test = new Date(current);
      test.setUTCDate(test.getUTCDate() - i);

      const p = getParts(test);

      if (
        p.year === target.year &&
        p.month === target.month &&
        p.day === 1
      ) {
        return test;
      }
    }

    return null;
  }

  function renderCalendar() {
    if (!container || !title) return;

    const firstDay = findMonthStart(cursor);

    if (!firstDay) {
      title.textContent = "خطا در تقویم";
      container.textContent = "تقویم قابل نمایش نیست.";
      return;
    }

    const current = getParts(firstDay);
    const year = current.year;
    const month = current.month;

    title.textContent = months[month - 1] + " " + fa(year);

    container.innerHTML = "";

    const offset = (firstDay.getUTCDay() + 1) % 7;

    const today = getParts(getTehranToday());

    const monthDates = [];
    const date = new Date(firstDay);

    while (true) {
      const p = getParts(date);

      if (p.year !== year || p.month !== month) {
        break;
      }

      monthDates.push(new Date(date));
      date.setUTCDate(date.getUTCDate() + 1);
    }

    // خانه‌های خالی ابتدای ماه
    for (let i = 0; i < offset; i++) {
      const empty = document.createElement("div");
      empty.className = "calendar-empty";
      container.appendChild(empty);
    }

    monthDates.forEach(dayDate => {
      const p = getParts(dayDate);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "calendar-day";
      button.textContent = fa(p.day);

      if (
        p.year === today.year &&
        p.month === today.month &&
        p.day === today.day
      ) {
        button.classList.add("today");
      }

      if (
        selectedDate &&
        selectedDate.year === p.year &&
        selectedDate.month === p.month &&
        selectedDate.day === p.day
      ) {
        button.classList.add("selected");
      }

      button.addEventListener("click", function () {
        selectedDate = {
          year: p.year,
          month: p.month,
          day: p.day
        };

        const dayName = weekdays[
          (offset + p.day - 1) % 7
        ];

        const event = getEvent(p.year, p.month, p.day);

        if (info) {
          info.textContent = event
            ? dayName + "، " + getPersianDateText(dayDate) +
              " — " + event.title + ": " + event.description
            : dayName + "، " + getPersianDateText(dayDate) +
              " — روزی تازه برای یادگیری و امید.";
        }

        renderCalendar();
      });

      container.appendChild(button);
    });
  }

  if (prev) {
    prev.addEventListener("click", function () {
      const first = findMonthStart(cursor);

      if (!first) return;

      cursor = new Date(first);
      cursor.setUTCDate(cursor.getUTCDate() - 1);

      selectedDate = null;

      if (info) {
        info.textContent = "برای دیدن اطلاعات روز، روی یکی از روزها بزنید.";
      }

      renderCalendar();
    });
  }

  if (next) {
    next.addEventListener("click", function () {
      const first = findMonthStart(cursor);

      if (!first) return;

      const p = getParts(first);

      // پیدا کردن روز اول ماه بعد
      const nextMonth = p.month === 12 ? 1 : p.month + 1;
      const nextYear = p.month === 12 ? p.year + 1 : p.year;

      const nextCursor = new Date(first);
      nextCursor.setUTCDate(nextCursor.getUTCDate() + 32);

      for (let i = 0; i < 32; i++) {
        const test = new Date(first);
        test.setUTCDate(test.getUTCDate() + i);

        const parts = getParts(test);

        if (
          parts.year === nextYear &&
          parts.month === nextMonth &&
          parts.day === 1
        ) {
          cursor = test;
          break;
        }
      }

      selectedDate = null;

      if (info) {
        info.textContent = "برای دیدن اطلاعات روز، روی یکی از روزها بزنید.";
      }

      renderCalendar();
    });
  }

  renderCalendar();

});
