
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

  let ffmpeg = null;
  let loaded = false;
  let busy = false;
  let videoURL = null;

  function status(message) {
    statusBox.textContent = message;
  }

  async function loadEngine() {
    if (loaded) return;

    if (!window.FFmpegWASM || !window.FFmpegUtil) {
      throw new Error(
        "کتابخانه FFmpeg بارگذاری نشده است. اتصال اینترنت را بررسی کن."
      );
    }

    status("در حال بارگذاری موتور ساخت ویدئو...");

    const { FFmpeg } = window.FFmpegWASM;
    const { toBlobURL } = window.FFmpegUtil;

    ffmpeg = new FFmpeg();

    ffmpeg.on("log", ({ message }) => {
      console.log("FFmpeg:", message);
    });

    ffmpeg.on("progress", ({ progress }) => {
      if (Number.isFinite(progress)) {
        status(
          "در حال ساخت کلیپ: " +
          Math.round(progress * 100) + "٪"
        );
      }
    });

    const coreBase =
      "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";

    const coreURL = await toBlobURL(
      `${coreBase}/ffmpeg-core.js`,
      "text/javascript"
    );

    const wasmURL = await toBlobURL(
      `${coreBase}/ffmpeg-core.wasm`,
      "application/wasm"
    );

    const workerURL = await toBlobURL(
      "https://unpkg.com/@ffmpeg/ffmpeg@0.12.10/dist/umd/814.ffmpeg.js",
      "text/javascript"
    );

    await ffmpeg.load({
      coreURL,
      wasmURL,
      classWorkerURL: workerURL
    });

    loaded = true;
  }

  async function fetchLocalImage(name) {
    const response = await fetch("./" + name);

    if (!response.ok) {
      throw new Error("تصویر " + name + " پیدا نشد.");
    }

    return new Uint8Array(await response.arrayBuffer());
  }

  function getExtension(file) {
    const match = file.name.match(/\.([a-z0-9]+)$/i);
    return match ? match[1].toLowerCase() : "mp3";
  }

  async function makeVideo() {
    if (busy) return;

    const music = musicInput.files?.[0];

    if (!music) {
      status("ابتدا یک فایل موسیقی انتخاب کن.");
      return;
    }

    const duration = Number(durationInput.value);

    if (!Number.isFinite(duration) || duration < 10 || duration > 60) {
      status("مدت کلیپ باید بین ۱۰ تا ۶۰ ثانیه باشد.");
      return;
    }

    busy = true;
    generateButton.disabled = true;

    try {
      await loadEngine();

      status("در حال خواندن تصاویر...");

      const imageNames = [
        "1.jpeg",
        "2.jpeg",
        "3.jpeg",
        "4.jpeg"
      ];

      for (let i = 0; i < imageNames.length; i++) {
        const imageData = await fetchLocalImage(imageNames[i]);

        await ffmpeg.writeFile(
          `photo${i + 1}.jpeg`,
          imageData
        );
      }

      const extension = getExtension(music);
      const audioName = `music.${extension}`;

      status("در حال آماده‌سازی موسیقی...");

      await ffmpeg.writeFile(
        audioName,
        new Uint8Array(await music.arrayBuffer())
      );

      const fade = 0.7;
      const segment = (duration + 3 * fade) / 4;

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
        "-i", audioName
      );

      const filters = [];

      for (let i = 0; i < 4; i++) {
        filters.push(
          `[${i}:v]` +
          "scale=1280:720:force_original_aspect_ratio=increase," +
          "crop=1280:720," +
          "setsar=1," +
          "fps=25," +
          "format=yuv420p," +
          `trim=duration=${segment.toFixed(3)},` +
          "setpts=PTS-STARTPTS" +
          `[v${i}]`
        );
      }

      let previous = "v0";

      for (let i = 1; i < 4; i++) {
        const next = `transition${i}`;
        const offset = i * (segment - fade);

        filters.push(
          `[${previous}][v${i}]` +
          `xfade=transition=fade:duration=${fade}:` +
          `offset=${offset.toFixed(3)}` +
          `[${next}]`
        );

        previous = next;
      }

      filters.push(
        `[${previous}]` +
        `trim=duration=${duration},` +
        "setpts=PTS-STARTPTS[vout]"
      );

      filters.push(
        "[4:a]" +
        `atrim=duration=${duration},` +
        "asetpts=PTS-STARTPTS," +
        "afade=t=in:st=0:d=1.5," +
        `afade=t=out:st=${Math.max(0, duration - 2)}:d=2,` +
        "volume=0.85[aout]"
      );

      status("در حال ساخت ویدئو...");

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
        "velayat.mp4"
      ]);

      status("در حال آماده‌سازی فایل نهایی...");

      const result = await ffmpeg.readFile("velayat.mp4");

      const blob = new Blob(
        [result],
        { type: "video/mp4" }
      );

      if (videoURL) {
        URL.revokeObjectURL(videoURL);
      }

      videoURL = URL.createObjectURL(blob);

      preview.src = videoURL;
      preview.load();

      downloadButton.href = videoURL;
      downloadButton.download = "velayat-school.mp4";
      downloadButton.hidden = false;

      status("کلیپ MP4 ساخته شد.");

    } catch (error) {
      console.error(error);

      status(
        "خطا در ساخت کلیپ: " +
        (error?.message || "خطای نامشخص")
      );

    } finally {
      busy = false;
      generateButton.disabled = false;
    }
  }

  musicInput.addEventListener("change", () => {
    const file = musicInput.files?.[0];

    musicName.textContent = file
      ? file.name
      : "هنوز موسیقی انتخاب نشده است.";

    if (file) {
      status("موسیقی انتخاب شد. آماده ساخت کلیپ هستی.");
    }
  });

  generateButton.addEventListener("click", makeVideo);

  downloadButton.hidden = true;
})();
