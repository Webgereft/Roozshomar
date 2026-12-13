
"use strict";

const calendarTitle = document.getElementById("calendar-title");
const calendarDays = document.getElementById("calendar-days");
const selectedDateInfo = document.getElementById("selected-date-info");

let monthOffset = 0;
let selectedDayButton = null;

const persianFormatter = new Intl.DateTimeFormat(
    "fa-IR-u-ca-persian",
    {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Asia/Tehran"
    }
);

const weekdayFormatter = new Intl.DateTimeFormat(
    "en-US",
    {
        weekday: "short",
        timeZone: "Asia/Tehran"
    }
);

function getPersianParts(date) {
    const parts = persianFormatter.formatToParts(date);
    const result = {};

    parts.forEach(part => {
        if (part.type !== "literal") {
            result[part.type] = part.value;
        }
    });

    return result;
}

function persianDay(date) {
    return Number(
        getPersianParts(date).day.replace(/[^\d]/g, "")
    );
}

function persianYear(date) {
    return Number(
        getPersianParts(date).year.replace(/[^\d]/g, "")
    );
}

function persianMonth(date) {
    return getPersianParts(date).month;
}

function getWeekdayIndex(date) {
    const names = {
        Sat: 0,
        Sun: 1,
        Mon: 2,
        Tue: 3,
        Wed: 4,
        Thu: 5,
        Fri: 6
    };

    return names[weekdayFormatter.format(date)] ?? 0;
}

// پیدا کردن تاریخ تقریبی ماه هدف
function getTargetDate(offset) {
    const now = new Date();

    const target = new Date(
        Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate(),
            12
        )
    );

    target.setUTCDate(target.getUTCDate() + offset * 32);

    return target;
}

// پیدا کردن روز اول ماه شمسی هدف
function getMonthStart(offset) {
    const target = getTargetDate(offset);

    let date = new Date(target);

    while (true) {
        const previous = new Date(date);
        previous.setUTCDate(previous.getUTCDate() - 1);

        if (
            persianMonth(previous) !== persianMonth(target) ||
            persianYear(previous) !== persianYear(target)
        ) {
            break;
        }

        date = previous;
    }

    return date;
}

// بررسی مناسبت در یک تاریخ
function findEventForDate(date) {
    if (!Array.isArray(window.events)) return null;

    const selected = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Tehran",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);

    return window.events.find(event => event.date === selected) || null;
}

// نمایش تقویم
function renderCalendar() {
    calendarDays.innerHTML = "";
    selectedDayButton = null;

    const start = getMonthStart(monthOffset);
    const year = persianYear(start);
    const month = persianMonth(start);

    calendarTitle.textContent = month + " " + year;

    const weekdayOffset = getWeekdayIndex(start);

    // خانه‌های خالی ابتدای ماه
    for (let i = 0; i < weekdayOffset; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-day empty";
        calendarDays.appendChild(empty);
    }

    const date = new Date(start);

    while (
        persianMonth(date) === month &&
        persianYear(date) === year
    ) {
        const dayNumber = persianDay(date);

        const button = document.createElement("button");
        button.className = "calendar-day";
        button.textContent = dayNumber.toLocaleString("fa-IR");

        const currentDate = new Date(date);

        // مشخص کردن امروز
        const today = new Date();

        if (
            persianDay(currentDate) === persianDay(today) &&
            persianMonth(currentDate) === persianMonth(today) &&
            persianYear(currentDate) === persianYear(today)
        ) {
            button.classList.add("today");
        }

        // مناسبت روز
        const event = findEventForDate(currentDate);

        if (event) {
            button.classList.add("has-event");
            button.title = event.title;
        }

        button.addEventListener("click", () => {
            document.querySelectorAll(".calendar-day.selected")
                .forEach(element => {
                    element.classList.remove("selected");
                });

            button.classList.add("selected");
            selectedDayButton = button;

            const formatted = new Intl.DateTimeFormat("fa-IR", {
                timeZone: "Asia/Tehran",
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            }).format(currentDate);

            if (event) {
                selectedDateInfo.textContent =
                    formatted + " | مناسبت: " + event.title;
            } else {
                selectedDateInfo.textContent =
                    formatted + " | مناسبتی در فهرست ثبت نشده است.";
            }
        });

        calendarDays.appendChild(button);

        date.setUTCDate(date.getUTCDate() + 1);
    }
}

document.getElementById("prev-month").addEventListener("click", () => {
    monthOffset--;
    renderCalendar();
});

document.getElementById("next-month").addEventListener("click", () => {
    monthOffset++;
    renderCalendar();
});

renderCalendar();
