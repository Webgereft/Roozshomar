
"use strict";

const calendarTitle = document.getElementById("calendar-title");
const calendarDays = document.getElementById("calendar-days");
const selectedDateInfo = document.getElementById("selected-date-info");

let monthOffset = 0;
let selectedDayKey = null;

const persianFormatter = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "numeric",
    day: "numeric"
});

const persianTitleFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long"
});

const persianFullDateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
});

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

function getGregorianKey(date) {
    return [
        date.getUTCFullYear(),
        String(date.getUTCMonth() + 1).padStart(2, "0"),
        String(date.getUTCDate()).padStart(2, "0")
    ].join("-");
}

function samePersianMonth(date1, date2) {
    const a = getPersianParts(date1);
    const b = getPersianParts(date2);

    return a.year === b.year && a.month === b.month;
}

function makeUTCDate(year, month, day) {
    return new Date(Date.UTC(year, month, day, 12, 0, 0));
}

function getMonthStart(offset) {
    const now = new Date();

    let target = makeUTCDate(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
    );

    const currentParts = getPersianParts(target);

    target.setUTCDate(target.getUTCDate() + offset * 30);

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

function getSaturdayFirstWeekday(date) {
    return (date.getUTCDay() + 1) % 7;
}

function getNationalEvent(date) {
    const parts = getPersianParts(date);
    const key = parts.month + "-" + parts.day;

    return window.nationalEvents[key] || null;
}

function renderCalendar() {
    calendarDays.innerHTML = "";

    const start = getMonthStart(monthOffset);
    const monthParts = getPersianParts(start);

    calendarTitle.textContent = persianTitleFormatter.format(start);

    const firstWeekday = getSaturdayFirstWeekday(start);

    for (let i = 0; i < firstWeekday; i++) {
        const emptyCell = document.createElement("div");
        emptyCell.className = "calendar-day empty";
        emptyCell.setAttribute("aria-hidden", "true");
        calendarDays.appendChild(emptyCell);
    }

    const currentDate = new Date(start);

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

        const todayParts = getPersianParts(new Date());

        if (
            parts.year === todayParts.year &&
            parts.month === todayParts.month &&
            parts.day === todayParts.day
        ) {
            button.classList.add("today");
        }

        if (selectedDayKey === dateKey) {
            button.classList.add("selected");
        }

        const event = getNationalEvent(currentDate);

        if (event) {
            button.classList.add("has-event");
            button.title = event.title;
        }

        const selectedDate = new Date(currentDate);

        button.addEventListener("click", () => {
            selectedDayKey = dateKey;

            document.querySelectorAll(".calendar-day.selected")
                .forEach(element => element.classList.remove("selected"));

            button.classList.add("selected");

            const formattedDate = persianFullDateFormatter.format(selectedDate);

            if (event) {
                selectedDateInfo.textContent =
                    formattedDate + " | " +
                    event.title +
                    (event.holiday ? " | تعطیل رسمی" : " | مناسبت ملی");
            } else {
                const weekday = new Intl.DateTimeFormat("fa-IR", {
                    timeZone: "Asia/Tehran",
                    weekday: "long"
                }).format(selectedDate);

                selectedDateInfo.textContent =
                    formattedDate + " | " +
                    (weekday === "جمعه"
                        ? "تعطیل هفتگی"
                        : "روز عادی؛ مناسبت ثبت‌شده‌ای در فهرست نیست");
            }
        });

        calendarDays.appendChild(button);

        currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }
}

document.getElementById("prev-month").addEventListener("click", () => {
    monthOffset--;
    selectedDayKey = null;
    renderCalendar();
});

document.getElementById("next-month").addEventListener("click", () => {
    monthOffset++;
    selectedDayKey = null;
    renderCalendar();
});

renderCalendar();
