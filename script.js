
"use strict";

// ========================================
// تنظیمات سایت مدرسه ولایت
// ========================================

const TIME_ZONE = "Asia/Tehran";

const $ = (id) => document.getElementById(id);

// ========================================
// تاریخ شمسی و ساعت زنده تهران
// ========================================

function updateClock() {
    const now = new Date();

    const clock = $("clock");
    const date = $("date");

    if (!clock || !date) return;

    clock.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: TIME_ZONE,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    }).format(now);

    date.textContent = new Intl.DateTimeFormat("fa-IR", {
        timeZone: TIME_ZONE,
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    }).format(now);
}

updateClock();
setInterval(updateClock, 1000);

// ========================================
// ذکر و دعای روزهای هفته
// ========================================

// ترتیب آرایه:
// شنبه، یکشنبه، دوشنبه، سه‌شنبه، چهارشنبه، پنجشنبه، جمعه

const dailyPrayers = [
    {
        day: "شنبه",
        arabic: "يا رَبَّ الْعالَمِينَ",
        meaning: "ای پروردگار جهانیان"
    },
    {
        day: "یکشنبه",
        arabic: "يا ذَا الْجَلالِ وَ الْإِكْرامِ",
        meaning: "ای صاحب شکوه و بزرگواری"
    },
    {
        day: "دوشنبه",
        arabic: "يا قاضِيَ الْحاجاتِ",
        meaning: "ای برآورنده نیازها"
    },
    {
        day: "سه‌شنبه",
        arabic: "يا أَرْحَمَ الرّاحِمِينَ",
        meaning: "ای مهربان‌ترین مهربانان"
    },
    {
        day: "چهارشنبه",
        arabic: "يا حَيُّ يا قَيُّومُ",
        meaning: "ای زنده پایدار و نگهدارنده هستی"
    },
    {
        day: "پنجشنبه",
        arabic: "يا غَفّارَ الذُّنُوبِ",
        meaning: "ای بسیار آمرزنده گناهان"
    },
    {
        day: "جمعه",
        arabic: "يا ذَا الْجُودِ وَ الْكَرَمِ",
        meaning: "ای صاحب بخشش و بزرگواری"
    }
];

function showDailyPrayer() {
    const now = new Date();

    // محاسبه روز هفته بر اساس ساعت تهران
    const weekday = new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_ZONE,
        weekday: "short"
    }).format(now);

    const dayNumbers = {
        Sat: 0,
        Sun: 1,
        Mon: 2,
        Tue: 3,
        Wed: 4,
        Thu: 5,
        Fri: 6
    };

    const index = dayNumbers[weekday];
    const prayer = dailyPrayers[index];

    if (!prayer) return;

    if ($("prayer-day")) {
        $("prayer-day").textContent = "ذکر روز " + prayer.day;
    }

    if ($("prayer-arabic")) {
        $("prayer-arabic").textContent = prayer.arabic;
    }

    if ($("prayer-meaning")) {
        $("prayer-meaning").textContent = prayer.meaning;
    }
}

showDailyPrayer();

// ========================================
// مناسبت‌های تقویم
// ========================================

// تاریخ‌ها نمونه‌اند و به صورت میلادی وارد شده‌اند.
// برای تقویم رسمی کامل باید اطلاعات دقیق هر سال اضافه شود.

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
        description: "توجه به حفظ محیط زیست و طبیعت"
    },
    {
        title: "روز دانش‌آموز",
        date: "2027-11-04",
        description: "گرامیداشت دانش‌آموزان"
    },
    {
        title: "روز جهانی معلم",
        date: "2027-10-05",
        description: "گرامیداشت مقام معلم"
    },
    {
        title: "روز جهانی کتاب",
        date: "2027-04-23",
        description: "گرامیداشت کتاب و فرهنگ مطالعه"
    }
];

// تبدیل تاریخ میلادی به زمان نیمه‌شب تهران
function eventDateToTehran(dateString) {
    return new Date(dateString + "T00:00:00+03:30");
}

// نمایش تاریخ شمسی یک مناسبت
function formatPersianDate(dateString) {
    const date = eventDateToTehran(dateString);

    return new Intl.DateTimeFormat("fa-IR", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "long",
        day: "numeric"
    }).format(date);
}

// ========================================
// نمایش مناسبت‌ها در صفحه
// ========================================

function renderEvents() {
    const eventsContainer = $("events");

    if (!eventsContainer) return;

    eventsContainer.innerHTML = "";

    const sortedEvents = [...events].sort((a, b) => {
        return eventDateToTehran(a.date) - eventDateToTehran(b.date);
    });

    sortedEvents.forEach((event) => {
        const card = document.createElement("article");
        card.className = "event";

        const title = document.createElement("h3");
        title.textContent = event.title;

        const date = document.createElement("p");
        date.textContent = "📅 " + formatPersianDate(event.date);

        const description = document.createElement("p");
        description.textContent = event.description;

        card.appendChild(title);
        card.appendChild(date);
        card.appendChild(description);

        eventsContainer.appendChild(card);
    });
}

renderEvents();

// ========================================
// پیدا کردن مناسبت بعدی
// ========================================

function getNextEvent() {
    const now = new Date();

    const upcomingEvents = events
        .map((event) => ({
            ...event,
            timestamp: eventDateToTehran(event.date).getTime()
        }))
        .filter((event) => event.timestamp > now.getTime())
        .sort((a, b) => a.timestamp - b.timestamp);

    return upcomingEvents[0] || null;
}

// ========================================
// شمارش معکوس تا مناسبت بعدی
// ========================================

function updateCountdown() {
    const nextEvent = getNextEvent();

    if (!nextEvent) {
        if ($("next-event-name")) {
            $("next-event-name").textContent =
                "مناسبت آینده‌ای در فهرست ثبت نشده است";
        }

        return;
    }

    const now = new Date();
    const target = eventDateToTehran(nextEvent.date);

    const difference = target.getTime() - now.getTime();

    if ($("next-event-name")) {
        $("next-event-name").textContent =
            "مناسبت بعدی: " + nextEvent.title;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
    );
    const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
    );
    const seconds = Math.floor(
        (difference / 1000) % 60
    );

    if ($("days")) {
        $("days").textContent = days.toLocaleString("fa-IR");
    }

    if ($("hours")) {
        $("hours").textContent = hours.toLocaleString("fa-IR");
    }

    if ($("minutes")) {
        $("minutes").textContent = minutes.toLocaleString("fa-IR");
    }

    if ($("seconds")) {
        $("seconds").textContent = seconds.toLocaleString("fa-IR");
    }
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ========================================
// ساخت کلیپ متحرک ۱۰ ثانیه‌ای
// خروجی WebM
// ========================================

const videoButton = $("generate-video");

if (videoButton) {
    videoButton.addEventListener("click", createVideo);
}

async function createVideo() {
    const canvas = $("video-canvas");
    const status = $("video-status");
    const button = $("generate-video");

    if (!canvas || !status || !button) return;

    if (!canvas.captureStream || !window.MediaRecorder) {
        status.textContent =
            "مرورگر شما از ساخت کلیپ پشتیبانی نمی‌کند.";
        return;
    }

    button.disabled = true;
    status.textContent = "در حال ساخت کلیپ... لطفاً ۱۰ ثانیه صبر کنید.";

    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;

    const nextEvent = getNextEvent();

    const eventTitle = nextEvent
        ? nextEvent.title
        : "مدرسه ولایت";

    const today = new Intl.DateTimeFormat("fa-IR", {
        timeZone: TIME_ZONE,
        dateStyle: "long"
    }).format(new Date());

    const stream = canvas.captureStream(30);

    let mimeType = "video/webm";

    if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) {
        mimeType = "video/webm;codecs=vp9";
    } else if (MediaRecorder.isTypeSupported("video/webm;codecs=vp8")) {
        mimeType = "video/webm;codecs=vp8";
    }

    const recorder = new MediaRecorder(stream, {
        mimeType: mimeType
    });

    const chunks = [];

    recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
            chunks.push(event.data);
        }
    };

    recorder.onerror = () => {
        status.textContent = "خطا در ساخت کلیپ رخ داد.";
        button.disabled = false;
    };

    recorder.onstop = () => {
        const blob = new Blob(chunks, {
            type: "video/webm"
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "velayat-school-event.webm";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 60000);

        stream.getTracks().forEach((track) => track.stop());

        status.textContent = "کلیپ ساخته شد و دانلود آن آغاز شد.";
        button.disabled = false;
    };

    const startTime = performance.now();

    function drawFrame(timestamp) {
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / 10000, 1);

        // پس‌زمینه
        const gradient = ctx.createLinearGradient(
            0, 0, width, height
        );

        gradient.addColorStop(0, "#07131d");
        gradient.addColorStop(0.5, "#153344");
        gradient.addColorStop(1, "#07131d");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // نور متحرک
        const glowX = width * (0.25 + 0.5 * progress);

        const glow = ctx.createRadialGradient(
            glowX, height * 0.35, 10,
            glowX, height * 0.35, 450
        );

        glow.addColorStop(0, "rgba(46,139,112,0.25)");
        glow.addColorStop(1, "rgba(46,139,112,0)");

        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);

        // خط طلایی
        ctx.fillStyle = "#c8a96a";
        ctx.fillRect(width / 2 - 100, 145, 200, 3);

        // عنوان مدرسه
        ctx.textAlign = "center";
        ctx.direction = "rtl";

        ctx.fillStyle = "#f1f5f2";
        ctx.font = "bold 58px Tahoma";

        ctx.fillText(
            "مدرسه ولایت",
            width / 2,
            250
        );

        // عنوان مناسبت
        ctx.fillStyle = "#58c5a0";
        ctx.font = "bold 44px Tahoma";

        ctx.fillText(
            eventTitle,
            width / 2,
            370
        );

        // تاریخ
        ctx.fillStyle = "#c8a96a";
        ctx.font = "30px Tahoma";

        ctx.fillText(
            today,
            width / 2,
            455
        );

        // جمله پایانی
        ctx.fillStyle = "#dce7e2";
        ctx.font = "28px Tahoma";

        ctx.fillText(
            "علم، ایمان، اخلاق و آینده‌ای روشن",
            width / 2,
            560
        );

        // نور و خطوط متحرک پایین تصویر
        const lineWidth = 250 + progress * 500;

        ctx.fillStyle = "rgba(88,197,160,0.5)";
        ctx.fillRect(
            width / 2 - lineWidth / 2,
            620,
            lineWidth,
            2
        );

        if (elapsed < 10000) {
            requestAnimationFrame(drawFrame);
        } else {
            recorder.stop();
        }
    }

    recorder.start();

    requestAnimationFrame(drawFrame);
}
