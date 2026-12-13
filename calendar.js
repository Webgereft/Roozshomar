
"use strict";

const calendarTitle = document.getElementById("calendar-title");
const calendarDays = document.getElementById("calendar-days");
const selectedDateInfo = document.getElementById("selected-date-info");
const prevMonthButton = document.getElementById("prev-month");
const nextMonthButton = document.getElementById("next-month");

let monthOffset = 0;
let selectedDayKey = null;

const persianFormatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
        timeZone: "Asia/Tehran",
        year: "numeric",
        month: "numeric",
        day: "numeric"
    }
);

const persianTitleFormatter = new Intl.DateTimeFormat(
    "fa-IR-u-ca-persian",
    {
        timeZone: "Asia/Tehran",
        year: "numeric",
        month: "long"
    }
);

const persianFullDateFormatter = new Intl.DateTimeFormat(
    "fa-IR-u-ca-persian",
    {
        timeZone: "Asia/Tehran",
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    }
);

// تبدیل تاریخ به اجزای عددی شمسی
function getPersianParts(date) {
    const parts = persianFormatter.formatToParts(date);
    const result = {};

    for (const part of parts) {
        if (part.type !== "literal") {
            result[part.type] = Number(part.value);
        }
    }

    return result;
}

// تاریخ میلادی به شکل YYYY-MM-DD
function getGregorianKey(date) {
    return [
        date.getUTCFullYear(),
        String(date.getUTCMonth() + 1).padStart(2, "0"),
        String(date.getUTCDate()).padStart(2, "0")
    ].join("-");
}

// مقایسه ماه و سال شمسی
function samePersianMonth(date1, date2) {
    const a = getPersianParts(date1);
    const b = getPersianParts(date2);

    return a.year === b.year && a.month === b.month;
}

// ساخت تاریخ UTC در ساعت ۱۲ ظهر
// این کار از مشکلات تغییر روز در مناطق زمانی جلوگیری می‌کند.
function makeUTCDate(year, month, day) {
    return new Date(Date.UTC(year, month, day, 12, 0, 0));
}

// پیدا کردن اولین روز ماه شمسی مورد نظر
function getMonthStart(offset) {
    const now = new Date();

    const todayUTC = makeUTCDate(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
    );

    const currentParts = getPersianParts(todayUTC);

    // جست‌وجوی یک تاریخ داخل ماه هدف
    let target = new Date(todayUTC);

    if (offset !== 0) {
        target.setUTCDate(target.getUTCDate() + offset * 30);
    }

    // اصلاح تاریخ هدف تا به ماه شمسی مورد نظر برسیم
    let attempts = 0;

    while (attempts < 24) {
        const parts = getPersianParts(target);

        if (
            offset === 0 ||
            parts.year !== currentParts.year ||
            parts.month !== currentParts.month
        ) {
            break;
        }

        target.setUTCDate(target.getUTCDate() + (offset > 0 ? 1 : -1));
        attempts++;
    }

    // پیدا کردن ابتدای ماه
    let start = new Date(target);

    for (let i = 0; i < 32; i++) {
        const previous = new Date(start);
        previous.setUTCDate(previous.getUTCDate() - 1);

        if (!samePersianMonth(previous, target)) {
            break;
        }

        start = previous;
    }

    return start;
}

// شنبه=0، یکشنبه=1 ... جمعه=6
function getSaturdayFirstWeekday(date) {
    const day = date.getUTCDay();

    return (day + 1) % 7;
}

// پیدا کردن مناسبت بر اساس تاریخ میلادی
function findEventForDate(date) {
    if (!Array.isArray(window.events)) {
        return null;
    }

    const key = getGregorianKey(date);

    return window.events.find(event => event.date === key) || null;
}

// نمایش تقویم
function renderCalendar() {
    calendarDays.innerHTML = "";

    const start = getMonthStart(monthOffset);
    const monthParts = getPersianParts(start);

    calendarTitle.textContent = persianTitleFormatter.format(start);

    const firstWeekday = getSaturdayFirstWeekday(start);

    // خانه‌های خالی ابتدای ماه
    for (let i = 0; i < firstWeekday; i++) {
        const emptyCell = document.createElement("div");

        emptyCell.className = "calendar-day empty";
        emptyCell.setAttribute("aria-hidden", "true");

        calendarDays.appendChild(emptyCell);
    }

    const currentDate = new Date(start);

    // تعداد روزها را از خود تقویم شمسی استخراج می‌کنیم
    for (let dayIndex = 0; dayIndex < 32; dayIndex++) {
        const parts = getPersianParts(currentDate);

        if (
            parts.year !== monthParts.year ||
            parts.month !== monthParts.month
        ) {
            break;
        }

        const button = document.createElement("button");

        button.type = "button";
        button.className = "calendar-day";
        button.textContent = parts.day.toLocaleString("fa-IR");

        const dateKey = getGregorianKey(currentDate);

        // روز جاری
        const todayParts = getPersianParts(new Date());

        if (
            parts.year === todayParts.year &&
            parts.month === todayParts.month &&
            parts.day === todayParts.day
        ) {
            button.classList.add("today");
        }

        // روز انتخاب‌شده
        if (selectedDayKey === dateKey) {
            button.classList.add("selected");
        }

        // مناسبت
        const event = findEventForDate(currentDate);

        if (event) {
            button.classList.add("has-event");
            button.title = event.title;
            button.setAttribute("aria-label", parts.day + " - " + event.title);
        }

        // ذخیره تاریخ برای کلیک
        const selectedDate = new Date(currentDate);

        button.addEventListener("click", () => {
            selectedDayKey = dateKey;

            document.querySelectorAll(".calendar-day.selected")
                .forEach(element => element.classList.remove("selected"));

            button.classList.add("selected");

            const formattedDate =
                persianFullDateFormatter.format(selectedDate);

            if (event) {
                selectedDateInfo.textContent =
                    formattedDate + " | مناسبت: " + event.title +
                    " | " + event.description;
            } else {
                selectedDateInfo.textContent =
                    formattedDate + " | مناسبتی در فهرست ثبت نشده است.";
            }
        });

        calendarDays.appendChild(button);

        // رفتن به روز بعد میلادی؛ Intl آن را به شمسی تبدیل می‌کند
        currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }
}

// ماه قبل
prevMonthButton.addEventListener("click", () => {
    monthOffset--;
    selectedDayKey = null;
    renderCalendar();
});

// ماه بعد
nextMonthButton.addEventListener("click", () => {
    monthOffset++;
    selectedDayKey = null;
    renderCalendar();
});

// شروع
renderCalendar();
