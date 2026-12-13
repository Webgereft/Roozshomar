
const IRAN_TIMEZONE = "Asia/Tehran";

// تبدیل تاریخ میلادی به تاریخ شمسی با قابلیت داخلی مرورگر
function getPersianDate(date = new Date()) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: IRAN_TIMEZONE,
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long"
  }).format(date);
}

// ساعت دقیق ایران
function getIranTime() {
  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: IRAN_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(new Date());
}

// تاریخ میلادی
function getGregorianDate() {
  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: IRAN_TIMEZONE,
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(new Date());
}

// مناسبت‌های نمونه
// برای تقویم کامل رسمی، باید دیتاست معتبر هر سال به این بخش وصل شود.
const events = [
  {
    title: "نوروز",
    date: "2027-03-21T00:00:00+03:30",
    description: "آغاز سال نو و جشن باستانی ایرانیان"
  },
  {
    title: "روز جمهوری اسلامی",
    date: "2027-04-01T00:00:00+03:30",
    description: "مناسبت ملی ایران"
  },
  {
    title: "روز طبیعت",
    date: "2027-04-02T00:00:00+03:30",
    description: "سیزده‌بدر و روز طبیعت"
  },
  {
    title: "روز ملی خلیج فارس",
    date: "2027-04-30T00:00:00+03:30",
    description: "گرامیداشت نام و هویت تاریخی خلیج فارس"
  }
];

// پیدا کردن نزدیک‌ترین مناسبت آینده
function getNextEvent() {
  const now = new Date();

  return events
    .map(event => ({
      ...event,
      timestamp: new Date(event.date).getTime()
    }))
    .filter(event => event.timestamp > now.getTime())
    .sort((a, b) => a.timestamp - b.timestamp)[0];
}

// نمایش ساعت و تاریخ
function updateClock() {
  document.getElementById("date").textContent =
    getPersianDate();

  document.getElementById("clock").textContent =
    getIranTime();

  document.getElementById("gregorian").textContent =
    "تاریخ میلادی: " + getGregorianDate();
}

// نمایش شمارش معکوس
function updateCountdown() {
  const event = getNextEvent();

  if (!event) {
    document.getElementById("event-title").textContent =
      "مناسبتی ثبت نشده";

    return;
  }

  document.getElementById("event-title").textContent =
    event.title;

  document.getElementById("event-description").textContent =
    event.description;

  const distance = event.timestamp - Date.now();

  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance % 86400000) / 3600000);
  const minutes = Math.floor((distance % 3600000) / 60000);
  const seconds = Math.floor((distance % 60000) / 1000);

  document.getElementById("days").textContent =
    String(days).padStart(2, "0");

  document.getElementById("hours").textContent =
    String(hours).padStart(2, "0");

  document.getElementById("minutes").textContent =
    String(minutes).padStart(2, "0");

  document.getElementById("seconds").textContent =
    String(seconds).padStart(2, "0");
}

// نمایش لیست مناسبت‌ها
function renderEvents() {
  const container = document.getElementById("events");

  container.innerHTML = "";

  document.getElementById("event-count").textContent =
    events.length.toLocaleString("fa-IR") + " رویداد";

  events.forEach(event => {
    const card = document.createElement("article");
    card.className = "event";

    const title = document.createElement("h3");
    title.textContent = event.title;

    const date = document.createElement("p");
    date.className = "event-date";
    date.textContent = new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "long",
      timeZone: IRAN_TIMEZONE,
      calendar: "persian"
    }).format(new Date(event.date));

    const description = document.createElement("p");
    description.textContent = event.description;

    card.append(date, title, description);
    container.appendChild(card);
  });
}

// اجرای ساعت و شمارش معکوس
function startClock() {
  updateClock();
  updateCountdown();

  setInterval(updateClock, 1000);
  setInterval(updateCountdown, 1000);
}

renderEvents();
startClock();

// --------------------------------------
// ساخت کلیپ متحرک 10 ثانیه‌ای با Canvas
// --------------------------------------

const videoButton = document.getElementById("video-btn");
const videoStatus = document.getElementById("video-status");

videoButton.addEventListener("click", async () => {
  if (!window.MediaRecorder) {
    videoStatus.textContent =
      "مرورگر شما ضبط ویدئو را پشتیبانی نمی‌کند.";
    return;
  }

  videoButton.disabled = true;
  videoStatus.textContent = "در حال ساخت کلیپ...";

  try {
    const canvas = document.createElement("canvas");

    canvas.width = 1080;
    canvas.height = 1920;

    const ctx = canvas.getContext("2d");

    const stream = canvas.captureStream(30);

    const mimeType = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm"
    ].find(type => MediaRecorder.isTypeSupported(type));

    const recorder = new MediaRecorder(
      stream,
      mimeType ? { mimeType } : undefined
    );

    const chunks = [];

    recorder.ondataavailable = event => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, {
        type: recorder.mimeType || "video/webm"
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "iran-countdown.webm";
      link.click();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      stream.getTracks().forEach(track => track.stop());

      videoStatus.textContent = "کلیپ ۱۰ ثانیه‌ای ساخته شد!";
      videoButton.disabled = false;
    };

    const startTime = performance.now();

    recorder.start();

    function drawFrame(now) {
      const elapsed = (now - startTime) / 1000;

      const progress = Math.min(elapsed / 10, 1);

      // پس‌زمینه متحرک
      const gradient = ctx.createLinearGradient(
        0, 0, 1080, 1920
      );

      gradient.addColorStop(0, "#101c3b");
      gradient.addColorStop(0.5, "#080b18");
      gradient.addColorStop(1, "#261b35");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1080, 1920);

      // افکت نور متحرک
      const glowX = 540 + Math.sin(elapsed) * 250;
      const glowY = 700 + Math.cos(elapsed * 0.7) * 250;

      const glow = ctx.createRadialGradient(
        glowX, glowY, 20,
        glowX, glowY, 600
      );

      glow.addColorStop(0, "rgba(104,124,255,0.22)");
      glow.addColorStop(1, "rgba(104,124,255,0)");

      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 1080, 1920);

      // ستاره‌ها
      for (let i = 0; i < 80; i++) {
        const x = (i * 137 + elapsed * 15) % 1080;
        const y = (i * 251) % 1920;
        const alpha = 0.3 + Math.sin(elapsed * 2 + i) * 0.4;

        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // متن فارسی
      ctx.textAlign = "center";
      ctx.direction = "rtl";

      ctx.fillStyle = "#d7b56d";
      ctx.font = "40px sans-serif";
      ctx.fillText("تقویم ایران", 540, 450);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 65px sans-serif";
      ctx.fillText(getPersianDate(), 540, 600);

      ctx.fillStyle = "#9fb3ff";
      ctx.font = "bold 110px sans-serif";
      ctx.fillText(getIranTime(), 540, 850);

      const event = getNextEvent();

      if (event) {
        ctx.fillStyle = "#d7b56d";
        ctx.font = "45px sans-serif";
        ctx.fillText("تا " + event.title, 540, 1200);

        const remaining = Math.max(
          0,
          event.timestamp - Date.now()
        );

        const days = Math.floor(remaining / 86400000);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 120px sans-serif";
        ctx.fillText(
          days.toLocaleString("fa-IR") + " روز",
          540,
          1400
        );
      }

      ctx.fillStyle = "#8e9ab8";
      ctx.font = "30px sans-serif";
      ctx.fillText("IRANIAN NATIONAL CALENDAR", 540, 1700);

      if (elapsed < 10) {
        requestAnimationFrame(drawFrame);
      } else {
        recorder.stop();
      }
    }

    requestAnimationFrame(drawFrame);

  } catch (error) {
    console.error(error);

    videoStatus.textContent =
      "خطا در ساخت کلیپ. لطفاً از مرورگر دیگری استفاده کنید.";

    videoButton.disabled = false;
  }
});
