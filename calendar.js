
"use strict";

const calendarTitle = document.getElementById("calendar-title");
const calendarDays = document.getElementById("calendar-days");
const selectedDateInfo = document.getElementById("selected-date-info");

let monthOffset = 0;

const tehranFormatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian",
    {
        timeZone: "Asia/Tehran",
        year: "numeric",
        month: "numeric",
        day: "numeric"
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
    const parts = tehranFormatter.formatToParts(date);
    const result = {};

    parts.forEach(part => {
        if (part.type !== "literal") {
            result[part.type] = Number(part.value);
        }
    });

    return result;
}

function getWeekdayIndex(date) {
    const weekdays = {
        Sat: 0,
        Sun: 1,
        Mon: 2,
        Tue: 3,
        Wed: 4,
        Thu: 5,
        Fri: 6
    };

    return weekdays[weekdayFormatter.format(date)] ?? 0;
}

function samePersianMonth(a, b) {
    const p1 = getPersianParts(a);
    const p2 = getPersianParts(b);

    return p1.year === p2.year && p1.month === p2.month;
}

function getMonthStart(offset) {
    const now = new Date();

    const target = new Date(
        Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate(),
            12
        )
    );

    target.setUTCDate(target.getUTCDate() + offset * 30);

    let start = new Date(target);

    // حرکت به عقب تا روز اول ماه شمسی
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

function renderCalendar() {
    calendarDays.innerHTML = "";

    const start = getMonthStart(monthOffset);
    const parts = getPersianParts(start);

    calendarTitle.textContent =
        new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
            timeZone: "Asia/Tehran",
            year: "numeric",
            month: "long"
        }).format(start);

    const weekdayOffset = getWeekdayIndex(start);

    for (let i = 0; i < weekdayOffset; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-day empty";
        calendarDays.appendChild(empty);
    }

    const date = new Date(start);

    for (let day = 1; day <= 31; day++) {
        const currentParts = getPersianParts(date);

        if (
            currentParts.year !== parts.year ||
            currentParts.month !== parts.month
        ) {
            break;
        }

        const button = document.createElement("button");
        button.className = "calendar-day";
        button.textContent = currentParts.day.toLocaleString("fa-IR");

        const todayParts = getPersianParts(new Date());

        if (
            currentParts.year === todayParts.year &&
            currentParts.month === todayParts.month &&
            currentParts.day === todayParts.day
        ) {
            button.classList.add("today");
        }

        const event = findEventForDate(date);

        if (event) {
            button.classList.add("has-event");
            button.title = event.title;
        }

        const selectedDate = new Date(date);

        button.addEventListener("click", () => {
            document.querySelectorAll(".calendar-day.selected")
                .forEach(element => element.classList.remove("selected"));

            button.classList.add("selected");

            const formatted = window.persianDate(selectedDate, {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            });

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
