
const $ = id => document.getElementById(id);

function updateClock() {
  const now = new Date();

  $("live-clock").textContent = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(now);

  $("live-date").textContent = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    dateStyle: "full"
  }).format(now);

  $("today-weekday").textContent = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    weekday: "long"
  }).format(now);

  $("today-full-date").textContent = new Intl.DateTimeFormat(
    "fa-IR-u-ca-persian",
    {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "long",
      day: "numeric"
    }
  ).format(now);
}

function updateTodayEvent() {
  const event = getTodayEvent();

  $("national-today").textContent = event.title;
  $("national-description").textContent = event.description;
  $("national-status").textContent = "بر اساس مناسبت‌های نمونه سایت";
}

const dailyPrayers = {
  "شنبه": {
    arabic: "یا رَبَّ الْعالَمین",
    meaning: "ای پروردگار جهانیان"
  },
  "یکشنبه": {
    arabic: "یا ذَا الْجَلالِ وَ الْاِکْرام",
    meaning: "ای صاحب شکوه و بزرگواری"
  },
  "دوشنبه": {
    arabic: "یا قاضِیَ الْحاجات",
    meaning: "ای برآورنده نیازها"
  },
  "سه‌شنبه": {
    arabic: "یا أَرْحَمَ الرّاحِمین",
    meaning: "ای مهربان‌ترین مهربانان"
  },
  "چهارشنبه": {
    arabic: "یا حَیُّ یا قَیّوم",
    meaning: "ای زنده و پاینده"
  },
  "پنجشنبه": {
    arabic: "یا غَفّارَ الذُّنوب",
    meaning: "ای آمرزنده گناهان"
  },
  "جمعه": {
    arabic: "یا ذَا الْجَلالِ وَ الْاِکْرام",
    meaning: "ای صاحب شکوه و بزرگواری"
  }
};

function normalizeWeekday(name) {
  return name.replace(/\s/g, "").replace("ي", "ی");
}

function updatePrayer() {
  const weekday = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    weekday: "long"
  }).format(new Date());

  const key = normalizeWeekday(weekday);

  const prayer = Object.entries(dailyPrayers).find(([day]) =>
    normalizeWeekday(day) === key
  );

  const data = prayer ? prayer[1] : dailyPrayers["شنبه"];

  $("prayer-day").textContent = `ذکر روز ${weekday}`;
  $("prayer-arabic").textContent = data.arabic;
  $("prayer-meaning").textContent = data.meaning;
}

document.addEventListener("DOMContentLoaded", () => {
  updateClock();
  updateTodayEvent();
  updatePrayer();

  setInterval(updateClock, 1000);

  const musicInput = $("music-file");
  const musicPreview = $("music-preview");
  const musicName = $("music-name");
  const generateButton = $("generate-video");
  const downloadButton = $("download-video");
  const videoPreview = $("video-preview");
  const status = $("video-status");
  const canvas = $("video-canvas");
  const ctx = canvas.getContext("2d");

  let musicFile = null;
  let musicUrl = null;
  let resultUrl = null;
  let busy = false;

  musicInput.addEventListener("change", () => {
    musicFile = musicInput.files?.[0] || null;

    if (!musicFile) {
      musicName.textContent = "هنوز موسیقی انتخاب نشده است.";
      return;
    }

    if (musicUrl) URL.revokeObjectURL(musicUrl);

    musicUrl = URL.createObjectURL(musicFile);
    musicPreview.src = musicUrl;

    musicName.textContent = `فایل انتخاب‌شده: ${musicFile.name}`;
    status.textContent = "موسیقی انتخاب شد. برای ساخت کلیپ آماده‌ای.";
  });

  function loadImages() {
    const paths = ["1.jpeg", "2.jpeg", "3.jpeg", "4.jpeg"];

    return Promise.all(paths.map(src => new Promise((resolve, reject) => {
      const img = new Image();

      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`بارگذاری عکس ${src} ناموفق بود.`));
      img.src = src;
    })));
  }

  function drawCover(img, zoom, offsetX = 0, offsetY = 0) {
    const cw = canvas.width;
    const ch = canvas.height;

    const scale = Math.max(cw / img.width, ch / img.height) * zoom;
    const width = img.width * scale;
    const height = img.height * scale;

    const x = (cw - width) / 2 + offsetX;
    const y = (ch - height) / 2 + offsetY;

    ctx.drawImage(img, x, y, width, height);
  }

  function drawFrame(images, elapsed, totalDuration) {
    const segmentDuration = totalDuration / images.length;
    const index = Math.min(
      images.length - 1,
      Math.floor(elapsed / segmentDuration)
    );

    const localProgress = (elapsed % segmentDuration) / segmentDuration;
    const img = images[index];

    ctx.fillStyle = "#123c35";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // حرکت آرام تصویر
    const zoom = 1.04 + localProgress * 0.09;
    const movementX = Math.sin(localProgress * Math.PI) * 12;
    const movementY = Math.cos(localProgress * Math.PI) * 8;

    drawCover(img, zoom, movementX, movementY);

    // لایه تیره برای خوانایی و ظاهر سینمایی
    const gradient = ctx.createLinearGradient(
      0, canvas.height * 0.5, 0, canvas.height
    );

    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,0.55)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // نوشته کوتاه پایین قاب
    ctx.textAlign = "center";
    ctx.fillStyle = "#f3dfb2";
    ctx.font = "bold 42px Tahoma";
    ctx.fillText("مدرسه ولایت", canvas.width / 2, canvas.height - 65);
  }

  function recordCanvas(images, duration) {
    return new Promise((resolve, reject) => {
      const stream = canvas.captureStream(30);

      let recorder;

      try {
        const mimeType = [
          "video/webm;codecs=vp9",
          "video/webm;codecs=vp8",
          "video/webm"
        ].find(type => MediaRecorder.isTypeSupported(type));

        recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      } catch (error) {
        stream.getTracks().forEach(track => track.stop());
        reject(new Error("ضبط ویدیوی مرورگر پشتیبانی نشد."));
        return;
      }

      const chunks = [];
      const start = performance.now();

      recorder.ondataavailable = event => {
        if (event.data && event.data.size) chunks.push(event.data);
      };

      recorder.onerror = () => {
        stream.getTracks().forEach(track => track.stop());
        reject(new Error("هنگام ضبط ویدیوی خام خطایی رخ داد."));
      };

      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());

        const blob = new Blob(chunks, {
          type: recorder.mimeType || "video/webm"
        });

        if (!blob.size) {
          reject(new Error("فایل ویدیوی خام خالی است."));
          return;
        }

        resolve(blob);
      };

      function animate() {
        const elapsed = Math.min(
          duration,
          (performance.now() - start) / 1000
        );

        drawFrame(images, elapsed, duration);

        if (elapsed < duration && recorder.state === "recording") {
          requestAnimationFrame(animate);
        }
      }

      recorder.start(1000);
      animate();

      setTimeout(() => {
        if (recorder.state === "recording") {
          recorder.stop();
        }
      }, duration * 1000 + 100);
    });
  }

  function getAudioExtension(file) {
    const name = file.name.toLowerCase();

    if (name.endsWith(".mp3")) return "mp3";
    if (name.endsWith(".wav")) return "wav";
    if (name.endsWith(".m4a")) return "m4a";
    if (name.endsWith(".aac")) return "aac";
    if (name.endsWith(".ogg")) return "ogg";
    if (name.endsWith(".flac")) return "flac";

    if (file.type.includes("mpeg")) return "mp3";
    if (file.type.includes("wav")) return "wav";
    if (file.type.includes("mp4")) return "m4a";
    if (file.type.includes("ogg")) return "ogg";

    return "audio";
  }

  async function convertToMp4(webmBlob, audioFile, duration) {
    status.textContent = "در حال بارگذاری موتور تبدیل MP4...";

    // نسخه FFmpeg.wasm
    const { FFmpeg } = await import(
      "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js"
    );

    const { toBlobURL } = await import(
      "https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.1/dist/esm/index.js"
    );

    const ffmpeg = new FFmpeg();

    const baseURL = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";

    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm")
    });

    ffmpeg.on("progress", ({ progress }) => {
      const percent = Math.max(0, Math.min(100, Math.round(progress * 100)));
      status.textContent = `در حال تبدیل MP4... ${percent}٪`;
    });

    const videoBytes = new Uint8Array(await webmBlob.arrayBuffer());
    const audioBytes = new Uint8Array(await audioFile.arrayBuffer());

    const audioExtension = getAudioExtension(audioFile);
    const audioInput = `music.${audioExtension}`;

    await ffmpeg.writeFile("slideshow.webm", videoBytes);
    await ffmpeg.writeFile(audioInput, audioBytes);

    status.textContent = "در حال ترکیب تصویر و موسیقی...";

    const result = await ffmpeg.exec([
      "-i", "slideshow.webm",
      "-i", audioInput,
      "-map", "0:v:0",
      "-map", "1:a:0",
      "-t", String(duration),
      "-c:v", "libx264",
      "-preset", "ultrafast",
      "-pix_fmt", "yuv420p",
      "-c:a", "aac",
      "-b:a", "192k",
      "-movflags", "+faststart",
      "-shortest",
      "velayat.mp4"
    ]);

    if (result !== 0) {
      throw new Error(
        "تبدیل MP4 ناموفق بود. ممکن است فرمت آهنگ پشتیبانی نشده باشد."
      );
    }

    const output = await ffmpeg.readFile("velayat.mp4");

    if (!output || output.length === 0) {
      throw new Error("فایل MP4 خروجی ساخته نشد.");
    }

    return new Blob([output], { type: "video/mp4" });
  }

  generateButton.addEventListener("click", async () => {
    if (busy) return;

    if (!musicFile) {
      status.textContent = "ابتدا یک فایل موسیقی از دستگاه انتخاب کنید.";
      musicInput.focus();
      return;
    }

    busy = true;
    generateButton.disabled = true;
    generateButton.textContent = "در حال ساخت کلیپ...";
    downloadButton.classList.add("hidden");

    try {
      status.textContent = "در حال بارگذاری تصاویر...";

      const images = await loadImages();
      const duration = Number($("video-duration").value);

      status.textContent = "در حال ساخت ویدیوی متحرک...";

      const rawVideo = await recordCanvas(images, duration);

      const mp4Blob = await convertToMp4(
        rawVideo,
        musicFile,
        duration
      );

      if (resultUrl) URL.revokeObjectURL(resultUrl);

      resultUrl = URL.createObjectURL(mp4Blob);

      videoPreview.src = resultUrl;
      videoPreview.load();

      downloadButton.href = resultUrl;
      downloadButton.classList.remove("hidden");

      status.textContent = "کلیپ MP4 با موفقیت ساخته شد. می‌توانید آن را دانلود کنید.";
    } catch (error) {
      console.error(error);

      status.textContent =
        "ساخت کلیپ ناموفق بود: " +
        (error?.message || "خطای ناشناخته") +
        " لطفاً مرورگر را به‌روز کنید و دوباره امتحان کنید.";
    } finally {
      busy = false;
      generateButton.disabled = false;
      generateButton.textContent = "ساخت کلیپ MP4";
    }
  });
});
