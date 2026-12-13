
"use strict";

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

// ساعت تهران
function updateClock() {
    $("clock").textContent = new Intl.DateTimeFormat("fa-IR", {
        timeZone: "Asia/Tehran",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    }).format(new Date());

    $("date").textContent = window.persianDate(new Date(), {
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
    const weekday = new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        timeZone: "Asia/Tehran"
    }).format(new Date());

    const prayer = dailyPrayers[weekday];

    if (!prayer) return;

    $("prayer-day").textContent = "ذکر روز " + prayer.day;
    $("prayer-arabic").textContent = prayer.arabic;
    $("prayer-meaning").textContent = prayer.meaning;
}

showDailyPrayer();

// مناسبت‌های مهم تقویم رسمی ۱۴۰۵
// کلیدها به صورت ماه-روز شمسی هستند.
// این فهرست گزیده‌ای از مناسبت‌هاست و همه مناسبت‌های رسمی را شامل نمی‌شود.

window.nationalEvents = {
    "1-1": {
        title: "عید نوروز و عید سعید فطر",
        holiday: true
    },
    "1-2": {
        title: "عید نوروز",
        holiday: true
    },
    "1-3": {
        title: "عید نوروز",
        holiday: true
    },
    "1-4": {
        title: "عید نوروز",
        holiday: true
    },
    "1-6": {
        title: "زادروز زرتشت پیامبر",
        holiday: false
    },
    "1-7": {
        title: "روز هنرهای نمایشی",
        holiday: false
    },
    "1-12": {
        title: "روز جمهوری اسلامی ایران",
        holiday: true
    },
    "1-13": {
        title: "روز طبیعت",
        holiday: true
    },
    "1-17": {
        title: "روز فرهنگ پهلوانی و ورزش زورخانه‌ای",
        holiday: false
    },
    "1-18": {
        title: "روز سلامتی",
        holiday: false
    },
    "1-20": {
        title: "روز ملی فناوری هسته‌ای و روز هنر انقلاب اسلامی",
        holiday: false
    },
    "1-25": {
        title: "شهادت امام جعفر صادق (ع) و روز بزرگداشت عطار نیشابوری",
        holiday: true
    },
    "1-29": {
        title: "روز ارتش جمهوری اسلامی ایران",
        holiday: false
    },
    "1-30": {
        title: "ولادت حضرت معصومه (س) و روز دختران",
        holiday: false
    },
    "2-1": {
        title: "روز بزرگداشت سعدی و روز نثر فارسی",
        holiday: false
    },
    "2-3": {
        title: "روز بزرگداشت شیخ بهایی و روز معمار",
        holiday: false
    },
    "2-9": {
        title: "ولادت امام رضا (ع) و روز شوراها",
        holiday: false
    },
    "2-10": {
        title: "روز ملی خلیج فارس",
        holiday: false
    },
    "2-12": {
        title: "روز معلم",
        holiday: false
    },
    "2-25": {
        title: "روز پاسداشت زبان فارسی و بزرگداشت فردوسی",
        holiday: false
    },
    "2-28": {
        title: "روز ازدواج و بزرگداشت حکیم عمر خیام",
        holiday: false
    },
    "3-3": {
        title: "فتح خرمشهر و روز مقاومت، ایثار و پیروزی",
        holiday: false
    },
    "3-5": {
        title: "روز عرفه",
        holiday: false
    },
    "3-6": {
        title: "عید سعید قربان",
        holiday: true
    },
    "3-14": {
        title: "عید غدیر خم و رحلت امام خمینی (ره)",
        holiday: true
    },
    "3-15": {
        title: "قیام ۱۵ خرداد",
        holiday: true
    },
    "3-20": {
        title: "روز صنایع دستی و روز ملی فرش",
        holiday: false
    },
    "3-23": {
        title: "روز شهدای اقتدار و اتحاد ملی ایران",
        holiday: false
    },
    "4-3": {
        title: "تاسوعای حسینی",
        holiday: true
    },
    "4-4": {
        title: "عاشورای حسینی",
        holiday: true
    },
    "4-7": {
        title: "روز تبلیغ و اطلاع‌رسانی دینی و روز اصناف",
        holiday: false
    },
    "4-14": {
        title: "روز قلم",
        holiday: false
    },
    "4-21": {
        title: "شهادت امام سجاد (ع)",
        holiday: false
    },
    "5-5": {
        title: "روز بزرگداشت شیخ اشراق",
        holiday: false
    },
    "5-8": {
        title: "روز بزرگداشت شیخ شهاب‌الدین سهروردی",
        holiday: false
    },
    "5-14": {
        title: "روز خبرنگار",
        holiday: false
    },
    "5-28": {
        title: "روز بزرگداشت ملاصدرا",
        holiday: false
    },
    "6-8": {
        title: "میلاد پیامبر اکرم (ص) و امام جعفر صادق (ع)",
        holiday: true
    },
    "6-17": {
        title: "قیام ۱۷ شهریور",
        holiday: false
    },
    "6-31": {
        title: "آغاز هفته دفاع مقدس",
        holiday: false
    },
    "7-13": {
        title: "روز نیروی انتظامی",
        holiday: false
    },
    "7-20": {
        title: "روز بزرگداشت حافظ",
        holiday: false
    },
    "8-13": {
        title: "روز دانش‌آموز",
        holiday: false
    },
    "8-22": {
        title: "شهادت حضرت فاطمه زهرا (س)",
        holiday: true
    },
    "9-5": {
        title: "روز بسیج مستضعفان",
        holiday: false
    },
    "9-7": {
        title: "روز نیروی دریایی",
        holiday: false
    },
    "9-9": {
        title: "ولادت حضرت فاطمه زهرا (س) و روز زن و مادر",
        holiday: false
    },
    "9-10": {
        title: "روز مجلس",
        holiday: false
    },
    "9-12": {
        title: "روز تصویب قانون اساسی",
        holiday: false
    },
    "9-16": {
        title: "روز دانشجو",
        holiday: false
    },
    "9-30": {
        title: "شب یلدا",
        holiday: false
    },
    "10-2": {
        title: "ولادت امام علی (ع) و روز پدر",
        holiday: true
    },
    "10-16": {
        title: "مبعث پیامبر اکرم (ص)",
        holiday: true
    },
    "11-4": {
        title: "ولادت حضرت مهدی (عج) و جشن نیمه شعبان",
        holiday: true
    },
    "11-12": {
        title: "بازگشت امام خمینی به ایران و آغاز دهه فجر",
        holiday: false
    },
    "11-19": {
        title: "روز نیروی هوایی",
        holiday: false
    },
    "11-22": {
        title: "پیروزی انقلاب اسلامی ایران",
        holiday: true
    },
    "12-9": {
        title: "شهادت امام علی (ع)",
        holiday: true
    },
    "12-15": {
        title: "روز درختکاری",
        holiday: false
    },
    "12-19": {
        title: "عید سعید فطر",
        holiday: true
    },
    "12-20": {
        title: "تعطیل عید سعید فطر",
        holiday: true
    },
    "12-29": {
        title: "روز ملی شدن صنعت نفت ایران",
        holiday: true
    }
};

// نمایش عنوان روز جاری
function showNationalToday() {
    const today = new Date();
    const parts = window.persianParts(today);
    const key = parts.month + "-" + parts.day;

    const event = window.nationalEvents[key];

    const weekday = new Intl.DateTimeFormat("fa-IR", {
        timeZone: "Asia/Tehran",
        weekday: "long"
    }).format(today);

    $("national-date").textContent =
        window.persianDate(today, {
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    if (event) {
        $("national-today").textContent = event.title;

        $("national-status").textContent =
            event.holiday
                ? "تعطیل رسمی"
                : "مناسبت تقویم ملی";
    } else {
        $("national-today").textContent =
            weekday === "جمعه"
                ? "جمعه؛ تعطیل هفتگی"
                : "روز عادی در تقویم ملی";

        $("national-status").textContent =
            weekday === "جمعه"
                ? "تعطیل هفتگی"
                : "مناسبت ثبت‌شده‌ای در فهرست این سایت وجود ندارد.";
    }
}

showNationalToday();

// ===================================
// ساخت کلیپ با موسیقی
// ===================================

const musicInput = $("music-file");
const musicName = $("music-name");
const videoButton = $("generate-video");
const videoStatus = $("video-status");

let selectedMusic = null;

musicInput.addEventListener("change", () => {
    if (!musicInput.files || !musicInput.files.length) return;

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

        const recorder = new MediaRecorder(videoStream, { mimeType });
        const chunks = [];

        recorder.ondataavailable = event => {
            if (event.data.size > 0) chunks.push(event.data);
        };

        recorder.onerror = () => {
            videoStatus.textContent = "در ضبط کلیپ خطایی رخ داد.";
            videoButton.disabled = false;
        };

        recorder.onstop = () => {
            const blob = new Blob(chunks, { type: "video/webm" });
            const downloadURL = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = downloadURL;
            link.download = "velayat-school-video.webm";

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(downloadURL), 60000);

            audio.pause();
            audio.src = "";
            URL.revokeObjectURL(musicURL);

            videoStream.getTracks().forEach(track => track.stop());
            audioStream.getTracks().forEach(track => track.stop());

            videoButton.disabled = false;
            videoStatus.textContent = "کلیپ ساخته شد و دانلود آن آغاز شد.";
        };

        const width = canvas.width;
        const height = canvas.height;
        const start = performance.now();

        const particles = Array.from({ length: 70 }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 4 + 1,
            speed: Math.random() * 1.5 + .4
        }));

        function drawFrame(timestamp) {
            const elapsed = timestamp - start;
            const progress = Math.min(elapsed / (duration * 1000), 1);

            const background = ctx.createLinearGradient(0, 0, width, height);
            background.addColorStop(0, "#07131d");
            background.addColorStop(.5, "#163746");
            background.addColorStop(1, "#07131d");

            ctx.fillStyle = background;
            ctx.fillRect(0, 0, width, height);

            const glowX = width * (.3 + progress * .4);

            const glow = ctx.createRadialGradient(
                glowX, height * .4, 20,
                glowX, height * .4, 600
            );

            glow.addColorStop(0, "rgba(46,139,112,.35)");
            glow.addColorStop(1, "rgba(46,139,112,0)");

            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, width, height);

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

            ctx.strokeStyle = "rgba(200,169,106,.7)";
            ctx.lineWidth = 3;
            ctx.strokeRect(90, 75, width - 180, height - 150);

            ctx.textAlign = "center";
            ctx.direction = "rtl";

            ctx.fillStyle = "#c8a96a";
            ctx.font = "36px Tahoma";
            ctx.fillText("سامانه فرهنگی و تقویمی", width / 2, 180);

            ctx.fillStyle = "#f1f5f2";
            ctx.font = "bold 80px Tahoma";
            ctx.fillText("مدرسه ولایت", width / 2, 300);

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
            ctx.fillText("علم، ایمان، اخلاق و آینده‌ای روشن", width / 2, 520);

            const lineWidth = 150 + progress * 600;

            ctx.fillStyle = "#58c5a0";
            ctx.fillRect(width / 2 - lineWidth / 2, 600, lineWidth, 4);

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
