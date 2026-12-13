
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const musicInput = $("music-file");
  const musicName = $("music-name");
  const durationInput = $("video-duration");
  const generateButton = $("generate-video");
  const statusBox = $("video-status");
  const preview = $("video-preview");
  const downloadButton = $("download-video");

  if (!musicInput || !generateButton || !statusBox || !preview) {
    console.error("ابزار ساخت کلیپ: عناصر HTML پیدا نشدند.");
    return;
  }

  let ffmpeg = null;
  let isLoaded = false;
  let isGenerating = false;
  let outputURL = null;

  function setStatus(message) {
    statusBox.textContent = message;
  }

  function getLocalURL(path) {
    return new URL(path, document.baseURI).href;
  }

  async function loadFFmpeg() {
    if (isLoaded) return;

    if (!window.FFmpegWASM?.FFmpeg) {
      throw new Error(
        "کتابخانه ffmpeg.js بارگذاری نشده است. مسیر فایل را بررسی کن."
      );
    }

    setStatus("در حال آماده‌سازی موتور ساخت ویدئو...");

    ffmpeg = new window.FFmpegWASM.FFmpeg();

    ffmpeg.on("log", ({ message }) => {
      console.log("[FFmpeg]", message);
    });

    ffmpeg.on("progress", ({ progress }) => {
      if (Number.isFinite(progress)) {
        const percent = Math.max(
          0,
          Math.min(100, Math.round(progress * 100))
        );

        setStatus(`در حال ساخت کلیپ... ${percent}٪`);
      }
    });

    const workerURL = getLocalURL("./ffmpeg/814.ffmpeg.js");

    await ffmpeg.load({
      coreURL: getLocalURL("./ffmpeg/ffmpeg-core.js"),
      wasmURL: getLocalURL("./ffmpeg/ffmpeg-core.wasm"),
      classWorkerURL: workerURL
    });

    isLoaded = true;
    setStatus("موتور ساخت ویدئو آماده است.");
  }

  function getMusicExtension(file) {
    const match = file.name.match(/\.([a-zA-Z0-9]+)$/);
    return match ? match[1].toLowerCase() : "mp3";
  }

  async function fetchImage(path) {
    const response = await fetch(getLocalURL(path));

    if (!response.ok) {
      throw new Error(`تصویر ${path} پیدا نشد.`);
    }

    return new Uint8Array(await response.arrayBuffer());
  }

  async function createVideo() {
    if (isGenerating) return;

    const musicFile = musicInput.files?.[0];

    if (!musicFile) {
      setStatus("لطفاً ابتدا فایل موسیقی را انتخاب کن.");
      return;
    }

    const duration = Number(durationInput?.value || 30);

    if (!Number.isFinite(duration) || duration < 10) {
      setStatus("مدت کلیپ معتبر نیست.");
      return;
    }

    isGenerating = true;
    generateButton.disabled = true;

    try {
      await loadFFmpeg();

      setStatus("در حال آماده‌سازی تصاویر...");

      const images = [
        "1.jpeg",
        "2.jpeg",
        "3.jpeg",
        "4.jpeg"
      ];

      for (let i = 0; i < images.length; i++) {
        const data = await fetchImage(images[i]);
        await ffmpeg.writeFile(`photo${i + 1}.jpeg`, data);
      }

      const extension = getMusicExtension(musicFile);
      const audioFileName = `music.${extension}`;

      await ffmpeg.writeFile(
        audioFileName,
        new Uint8Array(await musicFile.arrayBuffer())
      );

      const transition = 0.8;
      const segment = (duration + 3 * transition) / 4;
      const frames = Math.round(segment * 25);

      const args = [];

      for (let i = 1; i <= 4; i++) {
        args.push(
          "-loop", "1",
          "-framerate", "25",
          "-t", segment.toFixed(3),
          "-i", `photo${i}.jpeg`
        );
      }

      args.push(
        "-stream_loop", "-1",
        "-i", audioFileName
      );

      const filters = [];

      for (let i = 0; i < 4; i++) {
        filters.push(
          `[${i}:v]` +
          `scale=1280:720:force_original_aspect_ratio=increase,` +
          `crop=1280:720,` +
          `setsar=1,` +
          `fps=25,` +
          `zoompan=z='min(zoom+0.001,1.12)':` +
          `d=1:s=1280x720:fps=25,` +
          `format=yuv420p,` +
          `settb=AVTB,` +
          `setpts=PTS-STARTPTS[v${i}]`
        );
      }

      let lastVideo = "v0";

      for (let i = 1; i < 4; i++) {
        const offset = (segment - transition) * i;
        const nextVideo = `x${i}`;

        filters.push(
          `[${lastVideo}][v${i}]` +
          `xfade=transition=fade:` +
          `duration=${transition}:` +
          `offset=${offset.toFixed(3)}[${nextVideo}]`
        );

        lastVideo = nextVideo;
      }

      filters.push(
        `[${lastVideo}]trim=duration=${duration},` +
        `setpts=PTS-STARTPTS[vout]`
      );

      filters.push(
        `[4:a]` +
        `atrim=duration=${duration},` +
        `asetpts=PTS-STARTPTS,` +
        `afade=t=in:st=0:d=1.5,` +
        `afade=t=out:st=${Math.max(0, duration - 2)}:d=2,` +
        `volume=0.85[aout]`
      );

      setStatus("در حال ساخت کلیپ حرفه‌ای...");

      await ffmpeg.exec([
        ...args,
        "-filter_complex",
        filters.join(";"),
        "-map", "[vout]",
        "-map", "[aout]",
        "-t", String(duration),
        "-c:v", "libx264",
        "-preset", "ultrafast",
        "-crf", "23",
        "-pix_fmt", "yuv420p",
        "-r", "25",
        "-c:a", "aac",
        "-b:a", "192k",
        "-movflags", "+faststart",
        "-shortest",
        "velayat-professional.mp4"
      ]);

      setStatus("در حال آماده‌سازی فایل MP4...");

      const result = await ffmpeg.readFile(
        "velayat-professional.mp4"
      );

      const videoBlob = new Blob(
        [result],
        { type: "video/mp4" }
      );

      if (outputURL) {
        URL.revokeObjectURL(outputURL);
      }

      outputURL = URL.createObjectURL(videoBlob);
      preview.src = outputURL;
      preview.load();

      if (downloadButton) {
        downloadButton.href = outputURL;
        downloadButton.download = "velayat-school.mp4";
        downloadButton.hidden = false;
      }

      setStatus("کلیپ با موفقیت ساخته شد. می‌توانی آن را تماشا یا دانلود کنی.");

    } catch (error) {
      console.error(error);

      setStatus(
        "ساخت کلیپ ناموفق بود: " +
        (error?.message || "خطای ناشناخته")
      );

    } finally {
      isGenerating = false;
      generateButton.disabled = false;
    }
  }

  musicInput.addEventListener("change", () => {
    const file = musicInput.files?.[0];

    if (musicName) {
      musicName.textContent = file
        ? file.name
        : "هنوز موسیقی انتخاب نشده است";
    }

    if (file) {
      setStatus("موسیقی انتخاب شد. برای ساخت کلیپ آماده‌ای.");
    }
  });

  generateButton.addEventListener("click", createVideo);

  if (downloadButton) {
    downloadButton.hidden = true;
  }
})();
