
"use strict";

// ===================================
// ابزار تاریخ شمسی
// ===================================

window.persianDate = function(date = new Date(), options = {}) {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        timeZone: "Asia/Tehran",
        ...options
    }).format(date);
};

window.persianParts = function(date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
        timeZone: "Asia/Tehran",
        year: "numeric",
        month: "numeric",
        day: "numeric"
    }).formatToParts(date);

    const result = {};

    parts.forEach(part => {
        if (part.type !== "literal") {
            result[part.type] = Number(part.value);
        }
    });

    return result;
};

const $ = id => document.getElementById(id);

// ===================================
// ساعت و تاریخ تهران
// ===================================

function updateClock() {
    const clockElement = $("clock");
    const dateElement = $("date");

    if (!clockElement || !dateElement) {
        return;
    }

    clockElement.textContent = new Intl.DateTimeFormat("fa-IR", {
        timeZone: "Asia/Tehran",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    }).format(new Date());

    dateElement.textContent = window.persianDate(new Date(), {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

updateClock();
setInterval(updateClock, 1000);

// ===================================
// ذکر روزانه
// ===================================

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
    const weekday = new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        timeZone: "Asia/Tehran"
    }).format(new Date());

    const prayer = dailyPrayers[weekday];

    if (!prayer) {
        return;
    }

    $("prayer-day").textContent = "ذکر روز " + prayer.day;
    $("prayer-arabic").textContent = prayer.arabic;
    $("prayer-meaning").textContent = prayer.meaning;
}

showDailyPrayer();

// ===================================
// مناسبت‌ها
// ===================================

// تاریخ‌ها میلادی هستند.
// این فهرست نمونه است و تقویم رسمی کامل ایران نیست.

window.events = [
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
        title: "روز جهانی کتاب",
        date: "2027-04-23",
        description: "گرامیداشت کتاب و فرهنگ مطالعه"
    },
    {
        title: "روز جهانی محیط زیست",
        date: "2027-06-05",
        description: "توجه به حفاظت از محیط زیست"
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

// ===================================
// شمارش معکوس مناسبت
// ===================================

function getEventTimestamp(event) {
    // زمان شروع مناسبت بر اساس ساعت تهران
    return new Date(event.date + "T00:00:00+03:30").getTime();
}

function getNextEvent() {
    const now = Date.now();

    return window.events
        .map(event => ({
            ...event,
            timestamp: getEventTimestamp(event)
        }))
        .filter(event => event.timestamp > now)
        .sort((a, b) => a.timestamp - b.timestamp)[0] || null;
}

function updateCountdown() {
    const next = getNextEvent();

    if (!next) {
        $("next-event-name").textContent =
            "مناسبت آینده‌ای در فهرست ثبت نشده است";

        $("days").textContent = "۰";
        $("hours").textContent = "۰۰";
        $("minutes").textContent = "۰۰";
        $("seconds").textContent = "۰۰";

        return;
    }

    $("next-event-name").textContent =
        "مناسبت بعدی: " + next.title;

    const difference = Math.max(0, next.timestamp - Date.now());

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

// ===================================
// ساخت کلیپ با موسیقی دلخواه
// ===================================

const musicInput = $("music-file");
const musicName = $("music-name");
const videoButton = $("generate-video");
const videoStatus = $("video-status");

let selectedMusic = null;

musicInput.addEventListener("change", () => {
    if (!musicInput.files || !musicInput.files.length) {
        return;
    }

    selectedMusic = musicInput.files[0];

    musicName.textContent =
        "🎵 آهنگ انتخاب‌شده: " + selectedMusic.name;

    videoStatus.textContent =
        "آهنگ آماده ساخت کلیپ است.";
});

videoButton.addEventListener("click", createMusicVideo);

async function createMusicVideo() {
    const canvas = $("video-canvas");
    const ctx = canvas.getContext("2d");

    if (!selectedMusic) {
        videoStatus.textContent =
            "ابتدا یک آهنگ از گوشی انتخاب کن.";
        return;
    }

    if (!canvas.captureStream || !window.MediaRecorder) {
        videoStatus.textContent =
            "مرورگر شما از ساخت ویدیو پشتیبانی نمی‌کند.";
        return;
    }

    videoButton.disabled = true;

    const duration = Number($("video-duration").value) || 10;
    const musicURL = URL.createObjectURL(selectedMusic);
    const audio = new Audio(musicURL);

    audio.preload = "auto";

    videoStatus.textContent =
        "در حال آماده‌سازی آهنگ و کلیپ...";

    try {
        await new Promise((resolve, reject) => {
            audio.addEventListener("canplay", resolve, { once: true });
            audio.addEventListener("error", reject, { once: true });
            audio.load();
        });

        const captureAudio =
            audio.captureStream || audio.mozCaptureStream;

        if (!captureAudio) {
            throw new Error("Audio capture is not supported");
        }

        const audioStream = captureAudio.call(audio);
        const videoStream = canvas.captureStream(30);

        audioStream.getAudioTracks().forEach(track => {
            videoStream.addTrack(track);
        });

        let mimeType = "video/webm";

        if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")) {
            mimeType = "video/webm;codecs=vp9,opus";
        } else if (MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")) {
            mimeType = "video/webm;codecs=vp8,opus";
        }

        const recorder = new MediaRecorder(videoStream, {
            mimeType
        });

        const chunks = [];

        recorder.ondataavailable = event => {
            if (event.data.size > 0) {
                chunks.push(event.data);
            }
        };

        recorder.onerror = () => {
            videoStatus.textContent =
                "در ضبط کلیپ خطایی رخ داد.";

            videoButton.disabled = false;
        };

        recorder.onstop = () => {
            const blob = new Blob(chunks, {
                type: "video/webm"
            });

            const downloadURL = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = downloadURL;
            link.download = "velayat-school-video.webm";

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => {
                URL.revokeObjectURL(downloadURL);
            }, 60000);

            audio.pause();
            audio.src = "";

            URL.revokeObjectURL(musicURL);

            videoStream.getTracks().forEach(track => track.stop());
            audioStream.getTracks().forEach(track => track.stop());

            videoButton.disabled = false;

            videoStatus.textContent =
                "کلیپ ساخته شد و دانلود آن آغاز شد.";
        };

        const width = canvas.width;
        const height = canvas.height;
        const start = performance.now();

        const particles = Array.from({
            length: 70
        }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 4 + 1,
            speed: Math.random() * 1.5 + 0.4
        }));

        function drawFrame(timestamp) {
            const elapsed = timestamp - start;
            const progress = Math.min(
                elapsed / (duration * 1000),
                1
            );

            // پس‌زمینه
            const background = ctx.createLinearGradient(
                0, 0, width, height
            );

            background.addColorStop(0, "#07131d");
            background.addColorStop(0.5, "#163746");
            background.addColorStop(1, "#07131d");

            ctx.fillStyle = background;
            ctx.fillRect(0, 0, width, height);

            // نور متحرک
            const glowX = width * (0.3 + progress * 0.4);

            const glow = ctx.createRadialGradient(
                glowX, height * 0.4, 20,
                glowX, height * 0.4, 600
            );

            glow.addColorStop(0, "rgba(46,139,112,.35)");
            glow.addColorStop(1, "rgba(46,139,112,0)");

            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, width, height);

            // ذرات طلایی
            particles.forEach(p => {
                p.y -= p.speed;

                if (p.y < 0) {
                    p.y = height;
                    p.x = Math.random() * width;
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

                ctx.fillStyle = "rgba(200,169,106,.7)";
                ctx.fill();
            });

            // قاب طلایی
            ctx.strokeStyle = "rgba(200,169,106,.7)";
            ctx.lineWidth = 3;

            ctx.strokeRect(
                90, 75,
                width - 180,
                height - 150
            );

            ctx.textAlign = "center";
            ctx.direction = "rtl";

            ctx.fillStyle = "#c8a96a";
            ctx.font = "36px Tahoma";

            ctx.fillText(
                "سامانه فرهنگی و تقویمی",
                width / 2,
                180
            );

            ctx.fillStyle = "#f1f5f2";
            ctx.font = "bold 80px Tahoma";

            ctx.fillText(
                "مدرسه ولایت",
                width / 2,
                300
            );

            ctx.fillStyle = "#58c5a0";
            ctx.font = "bold 44px Tahoma";

            ctx.fillText(
                window.persianDate(new Date(), {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                }),
                width / 2,
                410
            );

            ctx.fillStyle = "#c8a96a";
            ctx.font = "30px Tahoma";

            ctx.fillText(
                "علم، ایمان، اخلاق و آینده‌ای روشن",
                width / 2,
                520
            );

            // خط متحرک
            const lineWidth = 150 + progress * 600;

            ctx.fillStyle = "#58c5a0";

            ctx.fillRect(
                width / 2 - lineWidth / 2,
                600,
                lineWidth,
                4
            );

            if (elapsed < duration * 1000) {
                requestAnimationFrame(drawFrame);
            }
        }

        recorder.start();

        await audio.play();

        requestAnimationFrame(drawFrame);

        setTimeout(() => {
            if (recorder.state === "recording") {
                recorder.stop();
            }
        }, duration * 1000);

        videoStatus.textContent =
            "کلیپ همراه موسیقی در حال ساخته شدن است.";

    } catch (error) {
        console.error(error);

        videoStatus.textContent =
            "ساخت کلیپ ممکن نشد. مرورگر Chrome یا Edge را امتحان کن.";

        videoButton.disabled = false;

        audio.pause();
        URL.revokeObjectURL(musicURL);
    }
}
