
"use strict";

const musicInput = document.getElementById("music-file");
const musicName = document.getElementById("music-name");
const durationInput = document.getElementById("video-duration");
const generateButton = document.getElementById("generate-video");
const videoStatus = document.getElementById("video-status");
const videoPreview = document.getElementById("video-preview");
const downloadButton = document.getElementById("download-video");

const imageFiles = [
  "1.jpeg",
  "2.jpeg",
  "3.jpeg",
  "4.jpeg"
];

let selectedMusic = null;
let ffmpeg = null;
let videoUrl = null;
let isLoading = false;

// نمایش موسیقی انتخاب شده
musicInput.addEventListener("change", function () {
  const file = musicInput.files[0];

  if (!file) {
    selectedMusic = null;
    musicName.textContent = "هنوز موسیقی انتخاب نشده است.";
    return;
  }

  if (!file.type.startsWith("audio/")) {
    selectedMusic = null;
    musicName.textContent = "لطفاً یک فایل صوتی معتبر انتخاب کنید.";
    musicInput.value = "";
    return;
  }

  selectedMusic = file;
  musicName.textContent = "موسیقی انتخاب شده: " + file.name;
});

// نمایش وضعیت
function setVideoStatus(message) {
  videoStatus.textContent = message;
}

// دریافت فایل از اینترنت
async function fetchFile(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("دریافت فایل ناموفق بود: " + url);
  }

  return await response.arrayBuffer();
}

// آماده‌سازی FFmpeg
async function loadFFmpeg() {
  if (ffmpeg) return;

  if (!window.FFmpegWASM || !window.FFmpegUtil) {
    throw new Error("کتابخانه ساخت ویدئو بارگذاری نشده است.");
  }

  const { FFmpeg } = window.FFmpegWASM;
  const { toBlobURL } = window.FFmpegUtil;

  ffmpeg = new FFmpeg();

  ffmpeg.on("log", ({ message }) => {
    console.log("[FFmpeg]", message);
  });

  ffmpeg.on("progress", ({ progress }) => {
    const percent = Math.max(
      0,
      Math.min(100, Math.round(progress * 100))
    );

    setVideoStatus("در حال ساخت کلیپ: " + percent + "٪");
  });

  setVideoStatus("در حال بارگذاری موتور ساخت ویدئو...");

  const baseURL = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";

  const workerURL = await toBlobURL(
    "https://unpkg.com/@ffmpeg/ffmpeg@0.12.10/dist/umd/814.ffmpeg.js",
    "text/javascript"
  );

  const coreURL = await toBlobURL(
    baseURL + "/ffmpeg-core.js",
    "text/javascript"
  );

  const wasmURL = await toBlobURL(
    baseURL + "/ffmpeg-core.wasm",
    "application/wasm"
  );

  await ffmpeg.load({
    classWorkerURL: workerURL,
    coreURL,
    wasmURL
  });
}

// پاک کردن فایل‌های قبلی
async function removeOldFiles() {
  const files = [
    "input.mp3",
    "photo1.jpeg",
    "photo2.jpeg",
    "photo3.jpeg",
    "photo4.jpeg",
    "output.mp4"
  ];

  for (const file of files) {
    try {
      await ffmpeg.deleteFile(file);
    } catch (error) {
      // فایل ممکن است هنوز وجود نداشته باشد.
    }
  }
}

// خواندن عکس‌های سایت
async function loadImages() {
  const imageData = [];

  for (let i = 0; i < imageFiles.length; i++) {
    setVideoStatus(
      "در حال آماده‌سازی عکس " + (i + 1) + " از 4..."
    );

    const data = await fetchFile(imageFiles[i]);

    imageData.push(new Uint8Array(data));
  }

  return imageData;
}

// ساخت کلیپ
async function createVideo() {
  if (isLoading) return;

  if (!selectedMusic) {
    setVideoStatus("ابتدا یک موسیقی انتخاب کنید.");
    return;
  }

  isLoading = true;
  generateButton.disabled = true;
  generateButton.textContent = "در حال ساخت...";

  try {
    await loadFFmpeg();

    await removeOldFiles();

    // ذخیره موسیقی انتخاب شده
    const audioData = new Uint8Array(
      await selectedMusic.arrayBuffer()
    );

    await ffmpeg.writeFile("input.mp3", audioData);

    // بارگذاری عکس‌ها
    const images = await loadImages();

    for (let i = 0; i < images.length; i++) {
      await ffmpeg.writeFile(
        "photo" + (i + 1) + ".jpeg",
        images[i]
      );
    }

    const duration = Number(durationInput.value) || 5;

    const totalDuration = duration * 4;

    setVideoStatus("در حال ساخت ویدئوی MP4...");

    // ساخت ویدئو با چهار تصویر و موسیقی
    const filter = [
      "[0:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,format=yuv420p[v0]",
      "[1:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,format=yuv420p[v1]",
      "[2:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,format=yuv420p[v2]",
      "[3:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,format=yuv420p[v3]"
    ].join(";");

    await ffmpeg.exec([
      "-loop", "1",
      "-t", String(duration),
      "-i", "photo1.jpeg",

      "-loop", "1",
      "-t", String(duration),
      "-i", "photo2.jpeg",

      "-loop", "1",
      "-t", String(duration),
      "-i", "photo3.jpeg",

      "-loop", "1",
      "-t", String(duration),
      "-i", "photo4.jpeg",

      "-i", "input.mp3",

      "-filter_complex",
      filter +
      ";[v0][v1][v2][v3]concat=n=4:v=1:a=0[v]",

      "-map", "[v]",
      "-map", "4:a:0",

      "-t", String(totalDuration),
      "-r", "25",

      "-c:v", "libx264",
      "-preset", "ultrafast",
      "-pix_fmt", "yuv420p",

      "-c:a", "aac",
      "-b:a", "128k",
      "-shortest",

      "-movflags", "+faststart",
      "output.mp4"
    ]);

    setVideoStatus("در حال آماده‌سازی فایل نهایی...");

    const output = await ffmpeg.readFile("output.mp4");

    const blob = new Blob(
      [output.buffer],
      { type: "video/mp4" }
    );

    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }

    videoUrl = URL.createObjectURL(blob);

    videoPreview.src = videoUrl;
    videoPreview.style.display = "block";

    downloadButton.href = videoUrl;
    downloadButton.style.display = "inline-block";
    downloadButton.download = "velayat-school.mp4";

    setVideoStatus("کلیپ با موفقیت ساخته شد!");

    videoPreview.load();

  } catch (error) {
    console.error("Video error:", error);

    setVideoStatus(
      "خطا در ساخت کلیپ: " +
      (error.message || "خطای ناشناخته")
    );

  } finally {
    isLoading = false;
    generateButton.disabled = false;
    generateButton.textContent = "ساخت کلیپ MP4";
  }
}

// اتصال دکمه ساخت کلیپ
generateButton.addEventListener("click", createVideo);
