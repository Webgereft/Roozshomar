
"use strict";

const $ = id => document.getElementById(id);
const TIME_ZONE = "Asia/Tehran";

function persianDate(date = new Date(), options = {}) {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        timeZone: TIME_ZONE,
        ...options
    }).format(date);
}

function tehranWeekday(date = new Date()) {
    return new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        timeZone: TIME_ZONE
    }).format(date);
}

// ساعت زنده
function updateClock() {
    $("clock").textContent = new Intl.DateTimeFormat("fa-IR", {
        timeZone: TIME_ZONE,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    }).format(new Date());

    $("date").textContent = persianDate(new Date(), {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

updateClock();
setInterval(updateClock, 1000);

// ذکر روزانه
const dailyPrayers = {
    Sat: {
        day: "شنبه",
        arabic: "يا رَبَّ الْعالَمِينَ",
        meaning: "ای پروردگار جهانیان"
    },
    Sun: {
        day: "یکشنبه",
        arabic: "يا ذَا الْجَلالِ وَ الْإِكْرامِ",
        meaning: "ای صاحب شکوه و بزرگواری"
    },
    Mon: {
        day: "دوشنبه",
        arabic: "يا قاضِيَ الْحاجاتِ",
        meaning: "ای برآورنده نیازها"
    },
    Tue: {
        day: "سه‌شنبه",
        arabic: "يا أَرْحَمَ الرّاحِمِينَ",
        meaning: "ای مهربان‌ترین مهربانان"
    },
    Wed: {
        day: "چهارشنبه",
        arabic: "يا حَيُّ يا قَيُّومُ",
        meaning: "ای زنده پایدار و نگهدارنده هستی"
    },
    Thu: {
        day: "پنجشنبه",
        arabic: "يا غَفّارَ الذُّنُوبِ",
        meaning: "ای بسیار آمرزنده گناهان"
    },
    Fri: {
        day: "جمعه",
        arabic: "يا ذَا الْجُودِ وَ الْكَرَمِ",
        meaning: "ای صاحب بخشش و بزرگواری"
    }
};

function showDailyPrayer() {
    const prayer = dailyPrayers[tehranWeekday()];

    if (!prayer) return;

    $("prayer-day").textContent = "ذکر روز " + prayer.day;
    $("prayer-arabic").textContent = prayer.arabic;
    $("prayer-meaning").textContent = prayer.meaning;
}

showDailyPrayer();

// مناسبت‌های نمونه
// برای تقویم رسمی کامل، دیتاست معتبر مناسبت‌ها باید اضافه شود.
const events = [
    {
        title: "نوروز",
        date: "2027-03-21",
        description: "آغاز سال نو و فصل بهار"
    },
    {
        title: "روز جمهوری اسلامی ایران",
        date: "2027-04-01",
        description: "روز ملی جمهوری اسلامی ایران"
    },
    {
        title: "روز طبیعت",
        date: "2027-04-02",
        description: "روز پاسداشت طبیعت و محیط زیست"
    },
    {
        title: "روز ملی خلیج فارس",
        date: "2027-04-30",
        description: "گرامیداشت هویت تاریخی خلیج فارس"
    },
    {
        title: "روز جهانی محیط زیست",
        date: "2027-06-05",
        description: "توجه به حفاظت از محیط زیست"
    },
    {
        title: "روز جهانی کتاب",
        date: "2027-04-23",
        description: "گرامیداشت کتاب و فرهنگ مطالعه"
    },
    {
        title: "روز جهانی معلم",
        date: "2027-10-05",
        description: "گرامیداشت مقام معلم"
    },
    {
        title: "روز دانش‌آموز",
        date: "2027-11-04",
        description: "گرامیداشت دانش‌آموزان"
    }
];

// تاریخ مناسبت را به ساعت تهران تبدیل می‌کنیم
function eventDate(dateString) {
    return new Date(dateString + "T00:00:00+03:30");
}

// نمایش تاریخ شمسی
function eventPersianDate(dateString) {
    return persianDate(eventDate(dateString), {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

// نمایش مناسبت‌ها
function renderEvents() {
    const container = $("events");
    container.innerHTML = "";

    events.forEach(event => {
        const card = document.createElement("article");
        card.className = "event";

        const title = document.createElement("h3");
        title.textContent = event.title;

        const date = document.createElement("p");
        date.textContent = "📅 " + eventPersianDate(event.date);

        const description = document.createElement("p");
        description.textContent = event.description;

        card.append(title, date, description);
        container.appendChild(card);
    });
}

renderEvents();

// مناسبت بعدی
function getNextEvent() {
    const now = new Date();

    return events
        .map(event => ({
            ...event,
            timestamp: eventDate(event.date).getTime()
        }))
        .filter(event => event.timestamp > now.getTime())
        .sort((a, b) => a.timestamp - b.timestamp)[0] || null;
}

// شمارش معکوس
function updateCountdown() {
    const next = getNextEvent();

    if (!next) {
        $("next-event-name").textContent =
            "مناسبت آینده‌ای در فهرست ثبت نشده است";
        return;
    }

    $("next-event-name").textContent =
        "مناسبت بعدی: " + next.title;

    const difference = Math.max(
        0,
        next.timestamp - Date.now()
    );

    const days = Math.floor(difference / 86400000);
    const hours = Math.floor(difference / 3600000) % 24;
    const minutes = Math.floor(difference / 60000) % 60;
    const seconds = Math.floor(difference / 1000) % 60;

    $("days").textContent = days.toLocaleString("fa-IR");
    $("hours").textContent = hours.toLocaleString("fa-IR");
    $("minutes").textContent = minutes.toLocaleString("fa-IR");
    $("seconds").textContent = seconds.toLocaleString("fa-IR");
}

updateCountdown();
setInterval(updateCountdown, 1000);

// =====================================
// ساخت کلیپ متحرک 10 ثانیه‌ای
// خروجی WebM
// =====================================

$("generate-video").addEventListener("click", createVideo);

function createVideo() {
    const canvas = $("video-canvas");
    const ctx = canvas.getContext("2d");
    const button = $("generate-video");
    const status = $("video-status");

    if (!canvas.captureStream || !window.MediaRecorder) {
        status.textContent =
            "مرورگر شما امکان ساخت کلیپ را ندارد. از Chrome یا Edge استفاده کنید.";
        return;
    }

    button.disabled = true;
    status.textContent = "در حال ساخت کلیپ متحرک...";

    const stream = canvas.captureStream(30);
    let mimeType = "video/webm";

    if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) {
        mimeType = "video/webm;codecs=vp9";
    } else if (MediaRecorder.isTypeSupported("video/webm;codecs=vp8")) {
        mimeType = "video/webm;codecs=vp8";
    }

    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];

    recorder.ondataavailable = event => {
        if (event.data.size) chunks.push(event.data);
    };

    recorder.onerror = () => {
        status.textContent = "ساخت کلیپ با خطا مواجه شد.";
        button.disabled = false;
    };

    recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "velayat-school-calendar.webm";
        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 60000);
        stream.getTracks().forEach(track => track.stop());

        button.disabled = false;
        status.textContent = "کلیپ ساخته شد و دانلود آن آغاز شد.";
    };

    const next = getNextEvent();
    const eventTitle = next ? next.title : "تقویم مدرسه ولایت";
    const dateText = persianDate(new Date(), {
        year: "numeric",
        month: "long",
        day: "numeric"
    });

    const width = canvas.width;
    const height = canvas.height;
    const start = performance.now();

    // ذرات طلایی متحرک
    const particles = Array.from({ length: 65 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 3 + 1,
        speed: Math.random() * 1.8 + 0.3,
        alpha: Math.random() * 0.6 + 0.2
    }));

    function draw(timestamp) {
        const elapsed = timestamp - start;
        const progress = Math.min(elapsed / 10000, 1);
        const fade = Math.min(progress * 4, 1);

        // پس‌زمینه
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, "#06111b");
        bg.addColorStop(0.5, "#163746");
        bg.addColorStop(1, "#07131d");

        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // نور متحرک
        const glowX = width * (0.25 + progress * 0.5);
        const glow = ctx.createRadialGradient(
            glowX, 300, 10, glowX, 300, 500
        );

        glow.addColorStop(0, "rgba(46,139,112,0.35)");
        glow.addColorStop(1, "rgba(46,139,112,0)");

        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);

        // ذرات نور
        particles.forEach(p => {
            p.y -= p.speed;

            if (p.y < 0) {
                p.y = height;
                p.x = Math.random() * width;
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(200,169,106,${p.alpha})`;
            ctx.fill();
        });

        ctx.save();
        ctx.globalAlpha = fade;
        ctx.textAlign = "center";
        ctx.direction = "rtl";

        // قاب طلایی
        ctx.strokeStyle = "rgba(200,169,106,0.65)";
        ctx.lineWidth = 2;
        ctx.strokeRect(90, 75, width - 180, height - 150);

        // عنوان
        ctx.fillStyle = "#c8a96a";
        ctx.font = "36px Tahoma";
        ctx.fillText("سامانه فرهنگی و تقویمی", width / 2, 180);

        ctx.fillStyle = "#f1f5f2";
        ctx.font = "bold 70px Tahoma";
        ctx.fillText("مدرسه ولایت", width / 2, 290);

        // مناسبت
        ctx.fillStyle = "#58c5a0";
        ctx.font = "bold 48px Tahoma";
        ctx.fillText(eventTitle, width / 2, 400);

        // تاریخ
        ctx.fillStyle = "#c8a96a";
        ctx.font = "32px Tahoma";
        ctx.fillText(dateText, width / 2, 490);

        ctx.fillStyle = "#dce7e2";
        ctx.font = "30px Tahoma";
        ctx.fillText(
            "علم، ایمان، اخلاق و آینده‌ای روشن",
            width / 2,
            580
        );

        // خط نورانی
        const lineWidth = 150 + progress * 600;

        ctx.fillStyle = "#58c5a0";
        ctx.fillRect(
            width / 2 - lineWidth / 2,
            630,
            lineWidth,
            3
        );

        ctx.restore();

        if (elapsed < 10000) {
            requestAnimationFrame(draw);
        } else {
            recorder.stop();
        }
    }

    recorder.start();
    requestAnimationFrame(draw);
}
