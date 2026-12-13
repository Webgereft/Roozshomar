
// ===============================
// ساعت زنده تهران و تاریخ شمسی
// ===============================

function updateClock() {
  const now = new Date();

  const timeFormatter = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });

  const dateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  const weekdayFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    weekday: "long"
  });

  const clock = document.getElementById("live-clock");
  const liveDate = document.getElementById("live-date");
  const todayWeekday = document.getElementById("today-weekday");
  const todayFullDate = document.getElementById("today-full-date");
  const nationalDate = document.getElementById("national-date");

  if (clock) {
    clock.textContent = timeFormatter.format(now);
  }

  if (liveDate) {
    liveDate.textContent = dateFormatter.format(now);
  }

  if (todayWeekday) {
    todayWeekday.textContent = weekdayFormatter.format(now);
  }

  if (todayFullDate) {
    todayFullDate.textContent = dateFormatter.format(now);
  }

  if (nationalDate) {
    nationalDate.textContent = dateFormatter.format(now);
  }
}

updateClock();
setInterval(updateClock, 1000);


// ===============================
// ذکر روزانه
// ===============================

const dailyPrayers = {
  "شنبه": {
    name: "ذکر روز شنبه",
    arabic: "یا رَبَّ الْعالَمین",
    meaning: "ای پروردگار جهانیان"
  },

  "یکشنبه": {
    name: "ذکر روز یکشنبه",
    arabic: "یا ذَا الْجَلالِ وَ الْاِکْرام",
    meaning: "ای صاحب شکوه و بزرگواری"
  },

  "دوشنبه": {
    name: "ذکر روز دوشنبه",
    arabic: "یا قاضِیَ الْحاجات",
    meaning: "ای برآورنده نیازها"
  },

  "سه‌شنبه": {
    name: "ذکر روز سه‌شنبه",
    arabic: "یا اَرْحَمَ الرّاحِمین",
    meaning: "ای مهربان‌ترین مهربانان"
  },

  "چهارشنبه": {
    name: "ذکر روز چهارشنبه",
    arabic: "یا حَیُّ یا قَیّوم",
    meaning: "ای زنده و پاینده"
  },

  "پنجشنبه": {
    name: "ذکر روز پنجشنبه",
    arabic: "یا غَفّارَ الذُّنوب",
    meaning: "ای آمرزنده گناهان"
  },

  "جمعه": {
    name: "ذکر روز جمعه",
    arabic: "اَللّهُمَّ صَلِّ عَلی مُحَمَّدٍ وَ آلِ مُحَمَّد",
    meaning: "خدایا بر محمد و خاندان محمد درود فرست"
  }
};

function updateDailyPrayer() {
  const now = new Date();

  const weekday = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    weekday: "long"
  }).format(now);

  const prayer = dailyPrayers[weekday];

  if (!prayer) return;

  const dayElement = document.getElementById("prayer-day");
  const arabicElement = document.getElementById("prayer-arabic");
  const meaningElement = document.getElementById("prayer-meaning");

  if (dayElement) {
    dayElement.textContent = prayer.name;
  }

  if (arabicElement) {
    arabicElement.textContent = prayer.arabic;
  }

  if (meaningElement) {
    meaningElement.textContent = prayer.meaning;
  }
}

updateDailyPrayer();


// ===============================
// مناسبت امروز
// ===============================

// این فهرست نمونه‌ای از مناسبت‌هاست.
// برای داشتن تقویم رسمی و کامل، باید دیتای معتبر تقویم اضافه شود.

const nationalEvents = {
  "1-1": {
    title: "نوروز",
    description: "آغاز سال نو و جشن باستانی نوروز."
  },

  "1-2": {
    title: "عید نوروز",
    description: "ادامه جشن نوروز و آغاز فصل بهار."
  },

  "1-3": {
    title: "عید نوروز",
    description: "روز سوم تعطیلات نوروز."
  },

  "1-4": {
    title: "عید نوروز",
    description: "روز چهارم تعطیلات نوروز."
  },

  "1-12": {
    title: "روز جمهوری اسلامی ایران",
    description: "روز برگزاری همه‌پرسی جمهوری اسلامی ایران."
  },

  "1-13": {
    title: "روز طبیعت",
    description: "روز گردش در طبیعت و پاسداشت محیط زیست."
  },

  "2-1": {
    title: "روز بزرگداشت سعدی",
    description: "گرامیداشت شاعر بزرگ ایران، سعدی شیرازی."
  },

  "2-25": {
    title: "روز بزرگداشت فردوسی",
    description: "گرامیداشت حکیم ابوالقاسم فردوسی."
  },

  "3-14": {
    title: "رحلت امام خمینی",
    description: "یادبود رحلت بنیان‌گذار جمهوری اسلامی ایران."
  },

  "3-15": {
    title: "قیام پانزده خرداد",
    description: "یادبود قیام تاریخی پانزدهم خرداد."
  },

  "6-31": {
    title: "روز صنعت دفاعی",
    description: "گرامیداشت تلاش‌های صنعت دفاعی کشور."
  },

  "7-1": {
    title: "آغاز مهر",
    description: "آغاز سال تحصیلی و بازگشایی مدارس."
  },

  "7-20": {
    title: "روز بزرگداشت حافظ",
    description: "گرامیداشت شاعر بزرگ ایران، حافظ شیرازی."
  },

  "8-13": {
    title: "روز دانش‌آموز",
    description: "گرامیداشت دانش‌آموزان و روز ملی مبارزه با استکبار جهانی."
  },

  "9-16": {
    title: "روز دانشجو",
    description: "گرامیداشت جایگاه دانشجو و فعالیت‌های علمی."
  },

  "10-1": {
    title: "شب یلدا",
    description: "بلندترین شب سال و جشن باستانی یلدا."
  },

  "11-22": {
    title: "پیروزی انقلاب اسلامی",
    description: "سالروز پیروزی انقلاب اسلامی ایران."
  },

  "12-29": {
    title: "روز ملی شدن صنعت نفت",
    description: "گرامیداشت ملی شدن صنعت نفت ایران."
  }
};

function updateNationalEvent() {
  const now = new Date();

  const formatter = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    timeZone: "Asia/Tehran",
    month: "numeric",
    day: "numeric"
  });

  const parts = formatter.formatToParts(now);

  let month = "";
  let day = "";

  parts.forEach(part => {
    if (part.type === "month") month = part.value;
    if (part.type === "day") day = part.value;
  });

  const key = `${Number(month)}-${Number(day)}`;

  const statusElement = document.getElementById("national-status");
  const descriptionElement = document.getElementById("national-description");

  const event = nationalEvents[key];

  if (event) {
    if (statusElement) {
      statusElement.textContent = event.title;
    }

    if (descriptionElement) {
      descriptionElement.textContent = event.description;
    }
  } else {
    if (statusElement) {
      statusElement.textContent = "روز جاری";

    }

    if (descriptionElement) {
      descriptionElement.textContent =
        "برای این تاریخ، مناسبت خاصی در فهرست گزیده سایت ثبت نشده است.";
    }
  }
}

updateNationalEvent();


// ===============================
// ساخت کلیپ از تصاویر و موسیقی
// ===============================

const musicInput = document.getElementById("music-file");
const musicName = document.getElementById("music-name");
const durationSelect = document.getElementById("video-duration");
const generateButton = document.getElementById("generate-video");
const videoStatus = document.getElementById("video-status");
const canvas = document.getElementById("video-canvas");
const videoPreview = document.getElementById("video-preview");
const downloadLink = document.getElementById("download-video");

let selectedMusic = null;
let generatedVideoURL = null;


// دریافت موسیقی انتخاب‌شده

if (musicInput) {
  musicInput.addEventListener("change", function () {
    const file = musicInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      musicName.textContent = "لطفاً یک فایل صوتی انتخاب کن.";
      selectedMusic = null;
      return;
    }

    selectedMusic = file;

    musicName.textContent = `موسیقی انتخاب‌شده: ${file.name}`;

    videoStatus.textContent =
      "موسیقی آماده است. حالا می‌توانی کلیپ بسازی.";
  });
}


// تصاویر گالری

const imagePaths = [
  "1.jpeg",
  "2.jpeg",
  "3.jpeg",
  "4.jpeg"
];

function loadGalleryImages() {
  return Promise.all(
    imagePaths.map(path => {
      return new Promise((resolve, reject) => {
        const image = new Image();

        image.onload = () => resolve(image);
        image.onerror = () => reject(
          new Error(`تصویر ${path} پیدا نشد.`)
        );

        image.src = path;
      });
    })
  );
}


// رسم تصویر متناسب با قاب

function drawCoverImage(ctx, image, width, height) {
  const imageRatio = image.width / image.height;
  const canvasRatio = width / height;

  let drawWidth;
  let drawHeight;
  let offsetX;
  let offsetY;

  if (imageRatio > canvasRatio) {
    drawHeight = height;
    drawWidth = height * imageRatio;

    offsetX = (width - drawWidth) / 2;
    offsetY = 0;
  } else {
    drawWidth = width;
    drawHeight = width / imageRatio;

    offsetX = 0;
    offsetY = (height - drawHeight) / 2;
  }

  ctx.drawImage(
    image,
    offsetX,
    offsetY,
    drawWidth,
    drawHeight
  );
}


// رسم هر فریم کلیپ

function drawVideoFrame(ctx, images, frameIndex, elapsed, totalDuration) {
  const width = canvas.width;
  const height = canvas.height;

  const imageIndex = Math.floor(elapsed / (totalDuration / images.length));

  const currentImage = images[
    Math.min(imageIndex, images.length - 1)
  ];

  ctx.clearRect(0, 0, width, height);

  // تصویر اصلی
  drawCoverImage(ctx, currentImage, width, height);

  // لایه تیره برای خوانایی
  const overlay = ctx.createLinearGradient(
    0,
    height * 0.55,
    0,
    height
  );

  overlay.addColorStop(0, "rgba(0,0,0,0)");
  overlay.addColorStop(1, "rgba(0,0,0,0.65)");

  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, width, height);

  // عنوان مدرسه
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "bold 52px Tahoma";

  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 10;

  ctx.fillText(
    "مدرسه ولایت",
    width / 2,
    height - 110
  );

  ctx.font = "28px Tahoma";

  ctx.fillStyle = "#e7d09b";

  ctx.fillText(
    "لحظه‌های زیبای پاییز",
    width / 2,
    height - 55
  );

  ctx.shadowBlur = 0;
}


// ساخت کلیپ

async function generateVideo() {
  if (!selectedMusic) {
    videoStatus.textContent =
      "ابتدا یک فایل موسیقی انتخاب کن.";

    return;
  }

  if (!canvas || !canvas.captureStream) {
    videoStatus.textContent =
      "مرورگر شما از ضبط تصویر پشتیبانی نمی‌کند.";

    return;
  }

  generateButton.disabled = true;

  videoStatus.textContent =
    "در حال آماده‌سازی تصاویر و موسیقی...";

  try {
    const images = await loadGalleryImages();

    const duration = Number(durationSelect.value) || 10;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("امکان ساخت تصویر در مرورگر وجود ندارد.");
    }

    const canvasStream = canvas.captureStream(30);

    const audioElement = new Audio();

    const musicURL = URL.createObjectURL(selectedMusic);

    audioElement.src = musicURL;
    audioElement.loop = true;
    audioElement.volume = 1;

    await audioElement.play();

    let audioStream = null;

    if (audioElement.captureStream) {
      audioStream = audioElement.captureStream();
    } else if (audioElement.mozCaptureStream) {
      audioStream = audioElement.mozCaptureStream();
    }

    if (audioStream) {
      audioStream.getAudioTracks().forEach(track => {
        canvasStream.addTrack(track);
      });
    }

    const mimeTypes = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm"
    ];

    let mimeType = "";

    for (const type of mimeTypes) {
      if (MediaRecorder.isTypeSupported(type)) {
        mimeType = type;
        break;
      }
    }

    const recorder = new MediaRecorder(
      canvasStream,
      mimeType ? { mimeType } : undefined
    );

    const chunks = [];

    recorder.ondataavailable = function (event) {
      if (event.data && event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    recorder.onstop = function () {
      audioElement.pause();

      URL.revokeObjectURL(musicURL);

      const blob = new Blob(chunks, {
        type: recorder.mimeType || "video/webm"
      });

      if (generatedVideoURL) {
        URL.revokeObjectURL(generatedVideoURL);
      }

      generatedVideoURL = URL.createObjectURL(blob);

      videoPreview.src = generatedVideoURL;
      videoPreview.hidden = false;

      downloadLink.href = generatedVideoURL;
      downloadLink.hidden = false;

      videoStatus.textContent =
        "کلیپ ساخته شد! می‌توانی آن را مشاهده یا دانلود کنی.";

      generateButton.disabled = false;
    };

    recorder.onerror = function () {
      audioElement.pause();

      URL.revokeObjectURL(musicURL);

      videoStatus.textContent =
        "در ضبط کلیپ خطایی رخ داد.";

      generateButton.disabled = false;
    };

    let startTime = performance.now();

    recorder.start();

    videoStatus.textContent =
      "در حال ساخت کلیپ... لطفاً این صفحه را باز نگه دار.";

    function animateFrame(now) {
      const elapsed = (now - startTime) / 1000;

      if (elapsed >= duration) {
        recorder.stop();
        return;
      }

      const frameIndex = Math.floor(elapsed * 30);

      drawVideoFrame(
        ctx,
        images,
        frameIndex,
        elapsed,
        duration
      );

      requestAnimationFrame(animateFrame);
    }

    requestAnimationFrame(animateFrame);

  } catch (error) {
    console.error(error);

    videoStatus.textContent =
      error.message || "ساخت کلیپ ناموفق بود.";

    generateButton.disabled = false;
  }
}

if (generateButton) {
  generateButton.addEventListener("click", generateVideo);
}
