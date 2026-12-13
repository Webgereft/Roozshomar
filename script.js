
const $ = id => document.getElementById(id);

/* =========================
   ساعت و تاریخ تهران
========================= */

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
  if (typeof getTodayEvent !== "function") return;

  const event = getTodayEvent();

  $("national-today").textContent = event.title;
  $("national-description").textContent = event.description;
  $("national-status").textContent = "مناسبت امروز";
}

/* =========================
   ذکر روز
========================= */

const dailyPrayers = {
  "شنبه": ["یا رَبَّ الْعالَمین", "ای پروردگار جهانیان"],
  "یکشنبه": ["یا ذَا الْجَلالِ وَ الْاِکْرام", "ای صاحب شکوه و بزرگواری"],
  "دوشنبه": ["یا قاضِیَ الْحاجات", "ای برآورنده نیازها"],
  "سه‌شنبه": ["یا أَرْحَمَ الرّاحِمین", "ای مهربان‌ترین مهربانان"],
  "چهارشنبه": ["یا حَیُّ یا قَیّوم", "ای زنده و پاینده"],
  "پنجشنبه": ["یا غَفّارَ الذُّنوب", "ای آمرزنده گناهان"],
  "جمعه": ["یا ذَا الْجَلالِ وَ الْاِکْرام", "ای صاحب شکوه و بزرگواری"]
};

function updatePrayer() {
  const weekday = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    weekday: "long"
  }).format(new Date());

  const normalized = weekday.replace(/\s/g, "").replace("ي", "ی");

  const entry = Object.entries(dailyPrayers).find(([day]) =>
    day.replace(/\s/g, "").replace("ي", "ی") === normalized
  );

  const data = entry ? entry[1] : dailyPrayers["شنبه"];

  $("prayer-day").textContent = `ذکر روز ${weekday}`;
  $("prayer-arabic").textContent = data[0];
  $("prayer-meaning").textContent = data[1];
}

/* =========================
   ساخت کلیپ سینمایی MP4
========================= */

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
  let outputUrl = null;
  let isWorking = false;

  musicInput.addEventListener("change", () => {
    musicFile = musicInput.files?.[0] || null;

    if (!musicFile) return;

    if (musicUrl) URL.revokeObjectURL(musicUrl);

    musicUrl = URL.createObjectURL(musicFile);
    musicPreview.src = musicUrl;

    musicName.textContent = `آهنگ انتخابی: ${musicFile.name}`;
    status.textContent = "آهنگ انتخاب شد. آماده ساخت کلیپ هستید.";
  });

  async function createFFmpeg() {
    status.textContent = "در حال بارگذاری موتور ساخت MP4...";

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

      status.textContent = `در حال رندر کلیپ حرفه‌ای... ${percent}٪`;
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

  async function fetchImage(ffmpeg, fileName) {
    status.textContent = `در حال بارگذاری تصویر ${fileName}...`;

    const response = await fetch(fileName);

    if (!response.ok) {
      throw new Error(
        `تصویر ${fileName} پیدا نشد. آن را در ریشه ریپازیتوری قرار دهید.`
      );
    }

    const bytes = new Uint8Array(await response.arrayBuffer());

    await ffmpeg.writeFile(fileName, bytes);
  }

  function getSafeAudioName(file) {
    const ext = file.name.split(".").pop()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    return `music.${ext || "mp3"}`;
  }

  async function createProfessionalVideo(ffmpeg, audioFile, duration) {
    const images = ["1.jpeg", "2.jpeg", "3.jpeg", "4.jpeg"];

    for (const image of images) {
      await fetchImage(ffmpeg, image);
    }

    const audioName = getSafeAudioName(audioFile);

    status.textContent = "در حال آماده‌سازی موسیقی...";

    await ffmpeg.writeFile(
      audioName,
      new Uint8Array(await audioFile.arrayBuffer())
    );

    /*
      چهار صحنه با حرکت آرام زوم
      و محو شدن نرم بین عکس‌ها
    */

    const transition = 0.8;
    const segment = (duration + 3 * transition) / 4;
    const frames = Math.round(segment * 25);

    const filter = `
[0:v]scale=1280:720:force_original_aspect_ratio=increase,
crop=1280:720,
zoompan=z='min(zoom+0.0012,1.12)':d=${frames}:s=1280x720:fps=25,
setsar=1,format=yuv420p[v0];

[1:v]scale=1280:720:force_original_aspect_ratio=increase,
crop=1280:720,
zoompan=z='min(zoom+0.0012,1.12)':d=${frames}:s=1280x720:fps=25,
setsar=1,format=yuv420p[v1];

[2:v]scale=1280:720:force_original_aspect_ratio=increase,
crop=1280:720,
zoompan=z='min(zoom+0.0012,1.12)':d=${frames}:s=1280x720:fps=25,
setsar=1,format=yuv420p[v2];

[3:v]scale=1280:720:force_original_aspect_ratio=increase,
crop=1280:720,
zoompan=z='min(zoom+0.0012,1.12)':d=${frames}:s=1280x720:fps=25,
setsar=1,format=yuv420p[v3];

[v0][v1]xfade=transition=fade:duration=${transition}:offset=${segment - transition}[x1];

[x1][v2]xfade=transition=fade:duration=${transition}:offset=${2 * segment - 2 * transition}[x2];

[x2][v3]xfade=transition=fade:duration=${transition}:offset=${3 * segment - 3 * transition}[outv];

[4:a]afade=t=in:st=0:d=1,
afade=t=out:st=${Math.max(0, duration - 2)}:d=2,
volume=0.90,
atrim=0:${duration},
asetpts=PTS-STARTPTS[outa]
`.replace(/\n/g, "");

    const result = await ffmpeg.exec([
      "-loop", "1", "-t", String(segment), "-i", "1.jpeg",
      "-loop", "1", "-t", String(segment), "-i", "2.jpeg",
      "-loop", "1", "-t", String(segment), "-i", "3.jpeg",
      "-loop", "1", "-t", String(segment), "-i", "4.jpeg",

      "-stream_loop", "-1", "-i", audioName,

      "-filter_complex", filter,

      "-map", "[outv]",
      "-map", "[outa]",

      "-t", String(duration),

      "-c:v", "libx264",
      "-preset", "ultrafast",
      "-crf", "20",
      "-pix_fmt", "yuv420p",

      "-c:a", "aac",
      "-b:a", "192k",

      "-movflags", "+faststart",

      "-shortest",

      "velayat-professional.mp4"
    ]);

    if (result !== 0) {
      throw new Error("تبدیل تصاویر به MP4 با خطا مواجه شد.");
    }

    const output = await ffmpeg.readFile("velayat-professional.mp4");

    if (!output || output.length < 1000) {
      throw new Error("فایل خروجی معتبر نیست.");
    }

    return new Blob([output], {
      type: "video/mp4"
    });
  }

  generateButton.addEventListener("click", async () => {
    if (isWorking) return;

    if (!musicFile) {
      status.textContent = "ابتدا یک آهنگ از دستگاه انتخاب کنید.";
      musicInput.focus();
      return;
    }

    isWorking = true;

    generateButton.disabled = true;
    generateButton.textContent = "در حال ساخت کلیپ...";
    downloadButton.classList.add("hidden");

    try {
      const duration = Number($("video-duration").value);

      const ffmpeg = await createFFmpeg();

      const blob = await createProfessionalVideo(
        ffmpeg,
        musicFile,
        duration
      );

      if (outputUrl) URL.revokeObjectURL(outputUrl);

      outputUrl = URL.createObjectURL(blob);

      videoPreview.src = outputUrl;
      videoPreview.load();

      downloadButton.href = outputUrl;
      downloadButton.download = "velayat-professional.mp4";
      downloadButton.classList.remove("hidden");

      status.textContent =
        "کلیپ حرفه‌ای MP4 ساخته شد. می‌توانید آن را پخش یا دانلود کنید.";

    } catch (error) {
      console.error(error);

      status.textContent =
        "ساخت کلیپ ناموفق بود: " +
        (error?.message || "خطای ناشناخته") +
        " لطفاً دوباره امتحان کنید.";

    } finally {
      isWorking = false;

      generateButton.disabled = false;
      generateButton.textContent = "ساخت کلیپ MP4";
    }
  });
});
