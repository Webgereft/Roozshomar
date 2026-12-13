
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // ۱. عناصر صفحه
    // ==========================================

    const musicInput = document.getElementById("music-file");
    const musicName = document.getElementById("music-name");
    const durationSelect = document.getElementById("video-duration");
    const generateButton = document.getElementById("generate-video");
    const statusText = document.getElementById("video-status");
    const preview = document.getElementById("video-preview");
    const downloadLink = document.getElementById("download-video");

    if (
        !musicInput ||
        !musicName ||
        !generateButton ||
        !statusText ||
        !preview ||
        !downloadLink
    ) {
        console.error("عناصر کلیپ‌ساز در HTML پیدا نشدند.");
        return;
    }

    let selectedMusic = null;
    let ffmpeg = null;
    let ffmpegLoading = null;
    let videoURL = null;

    const images = [
        "1.jpeg",
        "2.jpeg",
        "3.jpeg",
        "4.jpeg"
    ];

    function setStatus(message) {
        statusText.textContent = message;
    }

    // ==========================================
    // ۲. انتخاب موسیقی
    // ==========================================

    musicInput.addEventListener("change", function () {

        const file = this.files && this.files[0];

        if (!file) {
            selectedMusic = null;
            window.selectedMusicFile = null;
            musicName.textContent = "هنوز موسیقی انتخاب نشده است.";
            return;
        }

        const validAudio =
            file.type.startsWith("audio/") ||
            /\.(mp3|wav|m4a|aac|ogg|flac|opus)$/i.test(file.name);

        if (!validAudio) {
            selectedMusic = null;
            window.selectedMusicFile = null;

            musicName.textContent =
                "لطفاً یک فایل صوتی انتخاب کن.";

            this.value = "";
            return;
        }

        selectedMusic = file;
        window.selectedMusicFile = file;

        const size =
            (file.size / (1024 * 1024)).toFixed(2);

        musicName.textContent =
            "🎵 موسیقی انتخاب شد: " +
            file.name +
            " (" + size + " مگابایت)";

        musicName.style.color = "#276749";

        setStatus(
            "موسیقی انتخاب شد. اکنون می‌توانی کلیپ را بسازی."
        );

    });

    // ==========================================
    // ۳. دریافت اطلاعات روز
    // ==========================================

    function getText(id, fallback = "") {

        const element = document.getElementById(id);

        return element
            ? element.textContent.trim() || fallback
            : fallback;
    }

    function getDailyInfo() {

        const weekday = getText("today-weekday");

        const date =
            getText("today-full-date") ||
            getText("live-date");

        const occasion = getText(
            "national-today",
            "مناسبت امروز"
        );

        const description = getText(
            "national-description"
        );

        const prayer = getText(
            "prayer-arabic",
            "یا رب العالمین"
        );

        const meaning = getText(
            "prayer-meaning"
        );

        return {
            weekday: weekday || new Intl.DateTimeFormat(
                "fa-IR",
                {
                    timeZone: "Asia/Tehran",
                    weekday: "long"
                }
            ).format(new Date()),

            date: date || new Intl.DateTimeFormat(
                "fa-IR",
                {
                    timeZone: "Asia/Tehran",
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                }
            ).format(new Date()),

            occasion,
            description,
            prayer,
            meaning
        };
    }

    // ==========================================
    // ۴. بارگذاری صحیح FFmpeg و Worker
    // ==========================================

    async function loadFFmpeg() {

        if (ffmpeg) return ffmpeg;

        if (ffmpegLoading) {
            return ffmpegLoading;
        }

        ffmpegLoading = (async () => {

            if (
                !window.FFmpegWASM ||
                !window.FFmpegUtil
            ) {
                throw new Error(
                    "کتابخانه FFmpeg بارگذاری نشده است. تگ‌های script در index.html را بررسی کن."
                );
            }

            const { FFmpeg } = window.FFmpegWASM;
            const { toBlobURL } = window.FFmpegUtil;

            const instance = new FFmpeg();

            instance.on("log", ({ message }) => {
                console.log("[FFmpeg]", message);
            });

            instance.on("progress", ({ progress }) => {

                if (typeof progress === "number") {

                    const percent = Math.max(
                        0,
                        Math.min(100, Math.round(progress * 100))
                    );

                    setStatus(
                        "در حال ساخت کلیپ: " +
                        percent +
                        "٪"
                    );
                }
            });

            const base =
                "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";

            const ffmpegBase =
                "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/umd";

            setStatus(
                "در حال آماده‌سازی موتور ساخت ویدئو..."
            );

            // فایل اصلی FFmpeg
            const coreURL = await toBlobURL(
                base + "/ffmpeg-core.js",
                "text/javascript"
            );

            // فایل WebAssembly
            const wasmURL = await toBlobURL(
                base + "/ffmpeg-core.wasm",
                "application/wasm"
            );

            // فایل Worker موتور
            const workerURL = await toBlobURL(
                base + "/ffmpeg-core.worker.js",
                "text/javascript"
            );

            // بارگذاری کتابخانه
            await instance.load({
                classWorkerURL:
                    ffmpegBase + "/814.ffmpeg.js",
                coreURL,
                wasmURL,
                workerURL
            });

            ffmpeg = instance;

            return instance;

        })();

        try {

            return await ffmpegLoading;

        } catch (error) {

            ffmpegLoading = null;

            throw error;
        }
    }

    // ==========================================
    // ۵. خواندن تصاویر
    // ==========================================

    async function loadImage(path) {

        const response = await fetch(
            path,
            { cache: "no-store" }
        );

        if (!response.ok) {
            throw new Error(
                "تصویر پیدا نشد: " + path
            );
        }

        const blob = await response.blob();

        return await createImageBitmap(blob);
    }

    // ==========================================
    // ۶. نوشتن متن روی تصویر
    // ==========================================

    function drawText(
        ctx,
        text,
        x,
        y,
        maxWidth,
        lineHeight,
        maxLines = 3
    ) {

        if (!text) return y;

        const words = text.split(/\s+/);

        let line = "";
        const lines = [];

        for (const word of words) {

            const testLine = line
                ? line + " " + word
                : word;

            if (
                ctx.measureText(testLine).width > maxWidth &&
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

        const visibleLines = lines.slice(
            0,
            maxLines
        );

        visibleLines.forEach((item, index) => {

            ctx.fillText(
                item,
                x,
                y + index * lineHeight
            );

        });

        return y + visibleLines.length * lineHeight;
    }

    // ==========================================
    // ۷. ساخت هر فریم
    // ==========================================

    function createFrame(image, info, index) {

        const canvas = document.createElement("canvas");

        canvas.width = 1280;
        canvas.height = 720;

        const ctx = canvas.getContext("2d");

        const scale = Math.max(
            1280 / image.width,
            720 / image.height
        );

        const width = image.width * scale;
        const height = image.height * scale;

        ctx.drawImage(
            image,
            (1280 - width) / 2,
            (720 - height) / 2,
            width,
            height
        );

        const gradient = ctx.createLinearGradient(
            0,
            0,
            0,
            720
        );

        gradient.addColorStop(
            0,
            "rgba(8,24,43,0.2)"
        );

        gradient.addColorStop(
            0.5,
            "rgba(8,24,43,0.4)"
        );

        gradient.addColorStop(
            1,
            "rgba(8,24,43,0.93)"
        );

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1280, 720);

        ctx.direction = "rtl";
        ctx.textAlign = "right";

        ctx.font = "bold 32px Tahoma";
        ctx.fillStyle = "#f4d27a";

        ctx.fillText(
            "مدرسه ولایت",
            1160,
            75
        );

        ctx.fillStyle = "#d8b45a";
        ctx.fillRect(100, 105, 1060, 3);

        ctx.font = "bold 39px Tahoma";
        ctx.fillStyle = "#ffffff";

        ctx.fillText(
            info.weekday + " | " + info.date,
            1160,
            180
        );

        ctx.font = "bold 32px Tahoma";
        ctx.fillStyle = "#f4d27a";

        ctx.fillText(
            "امروز چه روزی است؟",
            1160,
            275
        );

        ctx.font = "bold 35px Tahoma";
        ctx.fillStyle = "#ffffff";

        let y = drawText(
            ctx,
            info.occasion,
            1160,
            335,
            1050,
            50,
            2
        );

        if (info.description && index === 1) {

            ctx.font = "24px Tahoma";
            ctx.fillStyle = "#eeeeee";

            y = drawText(
                ctx,
                info.description,
                1160,
                y + 15,
                1050,
                36,
                2
            );
        }

        if (index >= 2) {

            ctx.font = "bold 30px Tahoma";
            ctx.fillStyle = "#f4d27a";

            ctx.fillText(
                "ذکر روز",
                1160,
                490
            );

            ctx.font = "bold 39px Tahoma";
            ctx.fillStyle = "#ffffff";

            drawText(
                ctx,
                info.prayer,
                1160,
                550,
                1050,
                48,
                2
            );

            if (info.meaning) {

                ctx.font = "22px Tahoma";
                ctx.fillStyle = "#eeeeee";

                drawText(
                    ctx,
                    info.meaning,
                    1160,
                    650,
                    1050,
                    30,
                    1
                );
            }
        }

        ctx.direction = "ltr";
        ctx.textAlign = "left";
        ctx.font = "20px Tahoma";
        ctx.fillStyle = "#f4d27a";

        ctx.fillText(
            (index + 1) + " / 4",
            70,
            680
        );

        return canvas;
    }

    // ==========================================
    // ۸. تبدیل تصویر به فایل
    // ==========================================

    async function canvasToBlob(canvas) {

        return new Promise((resolve, reject) => {

            canvas.toBlob(blob => {

                if (blob) {
                    resolve(blob);
                } else {
                    reject(
                        new Error("تبدیل تصویر ناموفق بود.")
                    );
                }

            }, "image/png");

        });
    }

    // ==========================================
    // ۹. ساخت کلیپ نهایی
    // ==========================================

    async function createVideo() {

        selectedMusic =
            window.selectedMusicFile || selectedMusic;

        if (!selectedMusic) {

            setStatus(
                "ابتدا یک موسیقی انتخاب کن."
            );

            musicInput.click();

            return;
        }

        generateButton.disabled = true;
        downloadLink.hidden = true;

        if (videoURL) {

            URL.revokeObjectURL(videoURL);

            videoURL = null;
        }

        try {

            const info = getDailyInfo();

            const durationValue = durationSelect
                ? Number(durationSelect.value)
                : 20;

            const duration =
                Number.isFinite(durationValue) &&
                durationValue >= 8 &&
                durationValue <= 120
                    ? durationValue
                    : 20;

            const secondsPerImage = duration / 4;

            const instance = await loadFFmpeg();

            const extensionMatch =
                selectedMusic.name.match(
                    /\.([a-z0-9]+)$/i
                );

            const extension = extensionMatch
                ? extensionMatch[1].toLowerCase()
                : "mp3";

            const allowed = [
                "mp3",
                "wav",
                "m4a",
                "aac",
                "ogg",
                "oga",
                "opus",
                "flac"
            ];

            const audioExtension = allowed.includes(
                extension
            ) ? extension : "mp3";

            const audioFile =
                "daily_music." + audioExtension;

            setStatus("در حال بارگذاری موسیقی...");

            await instance.writeFile(
                audioFile,
                new Uint8Array(
                    await selectedMusic.arrayBuffer()
                )
            );

            const concatLines = [];

            for (
                let i = 0;
                i < images.length;
                i++
            ) {

                setStatus(
                    "در حال آماده‌سازی تصویر " +
                    (i + 1) +
                    " از 4..."
                );

                const image = await loadImage(
                    images[i]
                );

                const canvas = createFrame(
                    image,
                    info,
                    i
                );

                image.close();

                const blob = await canvasToBlob(
                    canvas
                );

                const frameName =
                    "frame" + i + ".png";

                await instance.writeFile(
                    frameName,
                    new Uint8Array(
                        await blob.arrayBuffer()
                    )
                );

                concatLines.push(
                    "file '" + frameName + "'"
                );

                concatLines.push(
                    "duration " +
                    secondsPerImage.toFixed(3)
                );
            }

            concatLines.push(
                "file 'frame3.png'"
            );

            await instance.writeFile(
                "frames.txt",
                new TextEncoder().encode(
                    concatLines.join("\n")
                )
            );

            setStatus(
                "در حال ساخت ویدئوی MP4..."
            );

            const result = await instance.exec([

                "-f",
                "concat",

                "-safe",
                "0",

                "-i",
                "frames.txt",

                "-stream_loop",
                "-1",

                "-i",
                audioFile,

                "-t",
                String(duration),

                "-vf",
                "fps=25,format=yuv420p",

                "-c:v",
                "libx264",

                "-preset",
                "ultrafast",

                "-pix_fmt",
                "yuv420p",

                "-c:a",
                "aac",

                "-b:a",
                "128k",

                "-movflags",
                "+faststart",

                "daily-video.mp4"

            ]);

            if (result !== 0) {

                throw new Error(
                    "ساخت ویدئو با خطا مواجه شد."
                );
            }

            setStatus(
                "در حال آماده‌سازی فایل نهایی..."
            );

            const output = await instance.readFile(
                "daily-video.mp4"
            );

            const videoBlob = new Blob(
                [output],
                {
                    type: "video/mp4"
                }
            );

            if (!videoBlob.size) {

                throw new Error(
                    "فایل ویدئو خالی است."
                );
            }

            videoURL = URL.createObjectURL(
                videoBlob
            );

            preview.src = videoURL;
            preview.controls = true;
            preview.load();

            downloadLink.href = videoURL;

            downloadLink.download =
                "velayat-daily-" +
                new Date().toISOString().slice(0, 10) +
                ".mp4";

            downloadLink.hidden = false;

            setStatus(
                "کلیپ روزشمار با موفقیت ساخته شد."
            );

        } catch (error) {

            console.error(
                "Video error:",
                error
            );

            setStatus(
                "خطا در ساخت کلیپ: " +
                (error.message || "خطای ناشناخته")
            );

        } finally {

            generateButton.disabled = false;
        }
    }

    // ==========================================
    // ۱۰. اتصال دکمه
    // ==========================================

    generateButton.addEventListener(
        "click",
        createVideo
    );

    downloadLink.hidden = true;

    setStatus(
        "ابتدا موسیقی را انتخاب کن."
    );

});
