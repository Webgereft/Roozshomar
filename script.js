
const $ = id => document.getElementById(id);

/* ساعت تهران و تاریخ */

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
  $("national-status").textContent = "مناسبت امروز";
}

/* ذکر روز */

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

/* ساخت مستقیم MP4 */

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

    if (musicUrl) {
      URL.revokeObjectURL(musicUrl);
    }

    musicUrl = URL.createObjectURL(musicFile);
    musicPreview.src = musicUrl;

    musicName.textContent = `موسیقی انتخاب‌شده: ${musicFile.name}`;
    status.textContent = "موسیقی انتخاب شد. آماده ساخت کلیپ هستید.";
  });

  async function loadFFmpeg() {
    status.textContent = "در حال بارگذاری موتور MP4...";

    const { FFmpeg } = await import(
      "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js"
    );

    const { toBlobURL } = await import(
      "https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.1/dist/esm/index.js"
    );

    const ffmpeg = new FFmpeg();

    const baseURL =
      "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";

    ffmpeg.on("log", ({ message }) => {
      console.log("[FFmpeg]", message);
    });

    ffmpeg.on("progress", ({ progress }) => {
      const percent = Math.max(
        0,
        Math.min(100, Math.round(progress * 100))
      );

      status.textContent = `در حال ساخت MP4... ${percent}٪`;
    });

    await ffmpeg.load({
      coreURL: await toBlobURL(
        `${baseURL}/ffmpeg-core.js`,
        "text/javascript"
      ),
      wasmURL: await toBlobURL(
        `${baseURL}/ffmpeg-core.wasm`,
        "application/wasm"
      )
    });

    return ffmpeg;
  }

  async function createMP4(ffmpeg, audioFile, duration) {
    status.textContent = "در حال آماده‌سازی تصاویر...";

    const imageNames = [
      "1.jpeg",
      "2.jpeg",
      "3.jpeg",
      "4.jpeg"
    ];

    for (let i = 0; i < imageNames.length; i++) {
      const name = imageNames[i];

      status.textContent = `در حال بارگذاری تصویر ${i + 1} از 4...`;

      const response = await fetch(name);

      if (!response.ok) {
        throw new Error(
          `تصویر ${name} پیدا نشد. مطمئن شوید عکس در ریشه سایت قرار دارد.`
        );
      }

      const data = new Uint8Array(await response.arrayBuffer());

      await ffmpeg.writeFile(name, data);
    }

    const audioExtension = audioFile.name.split(".").pop()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    const audioName = `music.${audioExtension || "mp3"}`;

    await ffmpeg.writeFile(
      audioName,
      new Uint8Array(await audioFile.arrayBuffer())
    );

    /*
      ایجاد فهرست تصاویر برای FFmpeg.
      هر تصویر به اندازه یک چهارم زمان کلیپ نمایش داده می‌شود.
    */

    const segmentDuration = duration / 4;

    const concatContent = [
      "file '1.jpeg'",
      `duration ${segmentDuration}`,
      "file '2.jpeg'",
      `duration ${segmentDuration}`,
      "file '3.jpeg'",
      `duration ${segmentDuration}`,
      "file '4.jpeg'",
      `duration ${segmentDuration}`,
      "file '4.jpeg'"
    ].join("\n");

    await ffmpeg.writeFile(
      "images.txt",
      new TextEncoder().encode(concatContent)
    );

    status.textContent = "در حال تبدیل مستقیم تصاویر و موسیقی به MP4...";

    /*
      تبدیل مستقیم به MP4:
      - رزولوشن 1280x720
      - نرخ 25 فریم
      - ویدیوی H.264
      - صدای AAC
      - پخش تکراری آهنگ در صورت کوتاه بودن
    */

    const result = await ffmpeg.exec([
      "-f", "concat",
      "-safe", "0",
      "-i", "images.txt",

      "-stream_loop", "-1",
      "-i", audioName,

      "-t", String(duration),

      "-vf",
      "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,fps=25,format=yuv420p",

      "-c:v", "libx264",
      "-preset", "ultrafast",
      "-crf", "23",

      "-c:a", "aac",
      "-b:a", "192k",

      "-map", "0:v:0",
      "-map", "1:a:0",

      "-movflags", "+faststart",

      "final-video.mp4"
    ]);

    if (result !== 0) {
      throw new Error("FFmpeg نتوانست فایل MP4 را تولید کند.");
    }

    status.textContent = "در حال آماده‌سازی فایل دانلود...";

    const output = await ffmpeg.readFile("final-video.mp4");

    if (!output || output.length < 1000) {
      throw new Error("فایل خروجی ساخته نشده یا حجم آن بسیار کم است.");
    }

    return new Blob(
      [output],
      { type: "video/mp4" }
    );
  }

  generateButton.addEventListener("click", async () => {
    if (busy) return;

    if (!musicFile) {
      status.textContent = "ابتدا موسیقی را از دستگاه انتخاب کنید.";
      musicInput.focus();
      return;
    }

    busy = true;
    generateButton.disabled = true;
    generateButton.textContent = "در حال ساخت کلیپ...";
    downloadButton.classList.add("hidden");

    try {
      const duration = Number($("video-duration").value);

      const ffmpeg = await loadFFmpeg();

      const mp4Blob = await createMP4(
        ffmpeg,
        musicFile,
        duration
      );

      if (resultUrl) {
        URL.revokeObjectURL(resultUrl);
      }

      resultUrl = URL.createObjectURL(mp4Blob);

      videoPreview.src = resultUrl;
      videoPreview.load();

      downloadButton.href = resultUrl;
      downloadButton.download = "velayat-autumn.mp4";
      downloadButton.classList.remove("hidden");

      status.textContent =
        "کلیپ MP4 با موفقیت ساخته شد. برای ذخیره روی دستگاه، دانلود را بزنید.";

    } catch (error) {
      console.error("Video creation error:", error);

      status.textContent =
        "ساخت کلیپ ناموفق بود: " +
        (error?.message || "خطای ناشناخته") +
        " لطفاً دوباره امتحان کنید.";

    } finally {
      busy = false;
      generateButton.disabled = false;
      generateButton.textContent = "ساخت کلیپ MP4";
    }
  });
});
