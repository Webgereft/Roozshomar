
document.addEventListener("DOMContentLoaded", () => {
  const musicInput = document.getElementById("music-file");
  const musicName = document.getElementById("music-name");
  const durationSelect = document.getElementById("video-duration");
  const generateButton = document.getElementById("generate-video");
  const statusElement = document.getElementById("video-status");
  const preview = document.getElementById("video-preview");
  const downloadButton = document.getElementById("download-video");

  let selectedMusic = null;
  let ffmpeg = null;
  let isLoading = false;
  let videoURL = null;

  const imageFiles = [
    "1.jpeg",
    "2.jpeg",
    "3.jpeg",
    "4.jpeg"
  ];

  const prayers = {
    "شنبه": {
      arabic: "يا رَبَّ الْعالَمِينَ",
      meaning: "ای پروردگار جهانیان"
    },
    "یکشنبه": {
      arabic: "يا ذَا الْجَلالِ وَالْإِكْرامِ",
      meaning: "ای صاحب شکوه و بزرگواری"
    },
    "دوشنبه": {
      arabic: "يا قاضِيَ الْحاجاتِ",
      meaning: "ای برآورنده نیازها"
    },
    "سه‌شنبه": {
      arabic: "يا أَرْحَمَ الرّاحِمِينَ",
      meaning: "ای مهربان‌ترین مهربانان"
    },
    "چهارشنبه": {
      arabic: "يا حَيُّ يا قَيُّومُ",
      meaning: "ای زنده و پاینده"
    },
    "پنجشنبه": {
      arabic: "لا إِلهَ إِلَّا اللَّهُ الْمَلِكُ الْحَقُّ الْمُبِينُ",
      meaning: "معبودی جز خدای فرمانروای حق و آشکار نیست"
    },
    "جمعه": {
      arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ",
      meaning: "خدایا بر محمد و خاندان محمد درود فرست"
    }
  };

  function setStatus(message) {
    if (statusElement) {
      statusElement.textContent = message;
    }
  }

  function getPersianDate() {
    const now = new Date();

    const dateParts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(now);

    const weekday = new Intl.DateTimeFormat("fa-IR", {
      weekday: "long"
    }).format(now);

    return {
      date: dateParts,
      weekday,
      fullDate: `${weekday}، ${dateParts}`
    };
  }

  function getDailyPrayer(weekday) {
    return prayers[weekday] || prayers["شنبه"];
  }

  function getOccasion() {
    const element = document.getElementById("national-description");

    if (element && element.textContent.trim()) {
      return element.textContent.trim();
    }

    return "امروز را با امید، تلاش و یاد خدا آغاز کنیم.";
  }

  function getCanvasText() {
    const date = getPersianDate();
    const prayer = getDailyPrayer(date.weekday);

    return {
      date: date.date,
      weekday: date.weekday,
      occasion: getOccasion(),
      prayer: prayer.arabic,
      meaning: prayer.meaning
    };
  }

  function drawTextOnImage(image, information, index) {
    const canvas = document.createElement("canvas");
    const width = 1280;
    const height = 720;

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    context.drawImage(image, 0, 0, width, height);

    // لایه تیره برای خوانایی نوشته‌ها
    const overlay = context.createLinearGradient(0, 0, 0, height);
    overlay.addColorStop(0, "rgba(0, 0, 0, 0.18)");
    overlay.addColorStop(0.45, "rgba(0, 0, 0, 0.30)");
    overlay.addColorStop(1, "rgba(0, 0, 0, 0.78)");

    context.fillStyle = overlay;
    context.fillRect(0, 0, width, height);

    context.textAlign = "center";
    context.direction = "rtl";

    // عنوان مدرسه
    context.fillStyle = "#f3d37a";
    context.font = "bold 34px sans-serif";
    context.fillText("مدرسه ولایت", width / 2, 70);

    // عنوان کلیپ
    context.fillStyle = "#ffffff";
    context.font = "bold 46px sans-serif";
    context.fillText("روزشمار امروز", width / 2, 150);

    // روز هفته
    context.fillStyle = "#f3d37a";
    context.font = "bold 48px sans-serif";
    context.fillText(information.weekday, width / 2, 245);

    // تاریخ شمسی
    context.fillStyle = "#ffffff";
    context.font = "bold 36px sans-serif";
    context.fillText(information.date, width / 2, 305);

    // مناسبت
    context.fillStyle = "#f3d37a";
    context.font = "bold 30px sans-serif";
    context.fillText("مناسبت امروز", width / 2, 390);

    context.fillStyle = "#ffffff";
    context.font = "26px sans-serif";

    drawWrappedText(
      context,
      information.occasion,
      width / 2,
      435,
      1080,
      38,
      2
    );

    // ذکر روز
    context.fillStyle = "#f3d37a";
    context.font = "bold 28px sans-serif";
    context.fillText("ذکر روز", width / 2, 555);

    context.fillStyle = "#ffffff";
    context.font = "bold 32px sans-serif";
    context.fillText(information.prayer, width / 2, 605);

    context.fillStyle = "#e8e8e8";
    context.font = "23px sans-serif";
    context.fillText(information.meaning, width / 2, 650);

    // شماره تصویر
    context.fillStyle = "rgba(255,255,255,0.75)";
    context.font = "18px sans-serif";
    context.fillText(
      `${index + 1} / 4`,
      width / 2,
      695
    );

    return canvas;
  }

  function drawWrappedText(
    context,
    text,
    x,
    y,
    maxWidth,
    lineHeight,
    maxLines
  ) {
    const words = text.split(/\s+/);
    let line = "";
    let lines = [];

    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;

      if (
        context.measureText(testLine).width > maxWidth &&
        line
      ) {
        lines.push(line);
        line = word;
      } else {
        line = testLine;
      }
    }

    if (line) {
      lines.push(line);
    }

    lines = lines.slice(0, maxLines);

    lines.forEach((item, index) => {
      context.fillText(
        item,
        x,
        y + index * lineHeight
      );
    });
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();

      image.onload = () => resolve(image);
      image.onerror = () => {
        reject(new Error(`بارگذاری تصویر ${url} ناموفق بود.`));
      };

      image.src = url;
    });
  }

  async function getFFmpeg() {
    if (ffmpeg) {
      return ffmpeg;
    }

    if (!window.FFmpegWASM || !window.FFmpegUtil) {
      throw new Error(
        "کتابخانه FFmpeg بارگذاری نشده است. تگ‌های script در index.html را بررسی کن."
      );
    }

    const { FFmpeg } = FFmpegWASM;
    const { toBlobURL } = FFmpegUtil;

    ffmpeg = new FFmpeg();

    ffmpeg.on("log", ({ message }) => {
      console.log("[FFmpeg]", message);
    });

    ffmpeg.on("progress", ({ progress }) => {
      const percent = Math.max(
        0,
        Math.min(100, Math.round(progress * 100))
      );

      setStatus(`در حال ساخت کلیپ: ${percent}٪`);
    });

    const ffmpegBase =
      "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/umd";

    const coreBase =
      "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";

    setStatus("در حال آماده‌سازی موتور ساخت ویدئو...");

    // تبدیل فایل Worker به Blob URL برای جلوگیری از خطای CORS
    const classWorkerURL = await toBlobURL(
      `${ffmpegBase}/814.ffmpeg.js`,
      "text/javascript"
    );

    const coreURL = await toBlobURL(
      `${coreBase}/ffmpeg-core.js`,
      "text/javascript"
    );

    const wasmURL = await toBlobURL(
      `${coreBase}/ffmpeg-core.wasm`,
      "application/wasm"
    );

    const workerURL = await toBlobURL(
      `${coreBase}/ffmpeg-core.worker.js`,
      "text/javascript"
    );

    await ffmpeg.load({
      classWorkerURL,
      coreURL,
      wasmURL,
      workerURL
    });

    return ffmpeg;
  }

  async function prepareImages(engine) {
    const information = getCanvasText();

    for (let i = 0; i < imageFiles.length; i++) {
      setStatus(`در حال آماده‌سازی تصویر ${i + 1} از 4...`);

      const image = await loadImage(imageFiles[i]);

      const canvas = drawTextOnImage(
        image,
        information,
        i
      );

      const blob = await new Promise(resolve => {
        canvas.toBlob(resolve, "image/jpeg", 0.92);
      });

      if (!blob) {
        throw new Error("تبدیل تصویر به فایل ویدئویی ناموفق بود.");
      }

      const bytes = new Uint8Array(
        await blob.arrayBuffer()
      );

      await engine.writeFile(
        `image${i + 1}.jpg`,
        bytes
      );
    }
  }

  async function createVideo() {
    if (isLoading) return;

    if (!selectedMusic) {
      setStatus("ابتدا یک فایل موسیقی انتخاب کن.");
      return;
    }

    isLoading = true;
    generateButton.disabled = true;

    if (downloadButton) {
      downloadButton.style.display = "none";
    }

    try {
      const engine = await getFFmpeg();

      await prepareImages(engine);

      const selectedDuration = Number(
        durationSelect?.value || 20
      );

      const totalDuration = Math.max(
        8,
        Math.min(120, selectedDuration)
      );

      const segmentDuration = totalDuration / 4;

      setStatus("در حال آماده‌سازی موسیقی...");

      const { fetchFile } = FFmpegUtil;

      const musicBytes = await fetchFile(selectedMusic);

      const extension = (
        selectedMusic.name.split(".").pop() || "mp3"
      ).toLowerCase().replace(/[^a-z0-9]/g, "");

      const musicFileName = `music.${extension}`;

      await engine.writeFile(
        musicFileName,
        musicBytes
      );

      const concatContent = [
        `file 'image1.jpg'`,
        `duration ${segmentDuration}`,
        `file 'image2.jpg'`,
        `duration ${segmentDuration}`,
        `file 'image3.jpg'`,
        `duration ${segmentDuration}`,
        `file 'image4.jpg'`,
        `duration ${segmentDuration}`,
        `file 'image4.jpg'`
      ].join("\n");

      await engine.writeFile(
        "images.txt",
        new TextEncoder().encode(concatContent)
      );

      setStatus("در حال ساخت فایل MP4...");

      await engine.exec([
        "-f", "concat",
        "-safe", "0",
        "-i", "images.txt",
        "-i", musicFileName,
        "-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1",
        "-c:v", "libx264",
        "-preset", "ultrafast",
        "-pix_fmt", "yuv420p",
        "-r", "25",
        "-c:a", "aac",
        "-b:a", "128k",
        "-t", String(totalDuration),
        "-shortest",
        "-movflags", "+faststart",
        "daily-video.mp4"
      ]);

      setStatus("در حال آماده‌سازی فایل نهایی...");

      const result = await engine.readFile("daily-video.mp4");

      const videoBlob = new Blob(
        [result.buffer],
        { type: "video/mp4" }
      );

      if (videoURL) {
        URL.revokeObjectURL(videoURL);
      }

      videoURL = URL.createObjectURL(videoBlob);

      if (preview) {
        preview.src = videoURL;
        preview.controls = true;
        preview.style.display = "block";
        preview.load();
      }

      if (downloadButton) {
        downloadButton.href = videoURL;
        downloadButton.download = "roozshomar-velayat.mp4";
        downloadButton.style.display = "inline-block";
        downloadButton.textContent = "دانلود کلیپ MP4";
      }

      setStatus("کلیپ روزشمار با موفقیت ساخته شد.");

    } catch (error) {
      console.error("Video creation error:", error);

      setStatus(
        "خطا در ساخت کلیپ: " +
        (error?.message || String(error))
      );

    } finally {
      isLoading = false;
      generateButton.disabled = false;
    }
  }

  // انتخاب موسیقی
  if (musicInput) {
    musicInput.addEventListener("change", () => {
      const file = musicInput.files?.[0];

      if (!file) {
        selectedMusic = null;

        if (musicName) {
          musicName.textContent = "هنوز موسیقی انتخاب نشده است.";
        }

        return;
      }

      if (!file.type.startsWith("audio/")) {
        selectedMusic = null;

        if (musicName) {
          musicName.textContent = "لطفاً یک فایل صوتی انتخاب کن.";
        }

        musicInput.value = "";
        return;
      }

      selectedMusic = file;

      if (musicName) {
        musicName.textContent = `موسیقی انتخاب‌شده: ${file.name}`;
      }

      setStatus("موسیقی انتخاب شد. اکنون می‌توانی کلیپ را بسازی.");
    });
  }

  // ساخت کلیپ
  if (generateButton) {
    generateButton.addEventListener("click", createVideo);
  } else {
    console.error("دکمه generate-video در صفحه پیدا نشد.");
  }

  // پیام اولیه
  setStatus("برای ساخت کلیپ، ابتدا موسیقی انتخاب کن.");
});
