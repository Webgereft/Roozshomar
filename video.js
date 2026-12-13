
/* =====================================================
   مدرسه ولایت | سازنده کلیپ روزشمار روزانه
   خروجی: MP4
   تصاویر موردنیاز: 1.jpeg, 2.jpeg, 3.jpeg, 4.jpeg
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const musicInput = document.getElementById("music-file");
    const musicName = document.getElementById("music-name");
    const durationSelect = document.getElementById("video-duration");
    const generateButton = document.getElementById("generate-video");
    const statusText = document.getElementById("video-status");
    const preview = document.getElementById("video-preview");
    const downloadLink = document.getElementById("download-video");

    if (!musicInput || !generateButton || !statusText || !preview || !downloadLink) {
        console.error("بعضی از عناصر بخش ساخت کلیپ در HTML پیدا نشدند.");
        return;
    }

    let selectedMusic = null;
    let ffmpegInstance = null;
    let ffmpegLoading = null;
    let videoURL = null;

    const imageFiles = ["1.jpeg", "2.jpeg", "3.jpeg", "4.jpeg"];

    // انتخاب موسیقی
    musicInput.addEventListener("change", () => {
        selectedMusic = musicInput.files && musicInput.files[0]
            ? musicInput.files[0]
            : null;

        if (selectedMusic) {
            musicName.textContent = "موسیقی انتخاب‌شده: " + selectedMusic.name;
            setStatus("موسیقی انتخاب شد. اکنون می‌توانی کلیپ را بسازی.");
        } else {
            musicName.textContent = "هنوز موسیقی انتخاب نشده است.";
        }
    });

    function setStatus(message) {
        statusText.textContent = message;
    }

    // خواندن متن از بخش‌های سایت
    function getText(id, fallback) {
        const element = document.getElementById(id);
        const value = element ? element.textContent.trim() : "";
        return value || fallback;
    }

    function getDailyInformation() {
        const weekday = getText("today-weekday", "");
        const fullDate = getText("today-full-date", "");
        const liveDate = getText("live-date", "");
        const occasion = getText("national-today", "مناسبت امروز");
        const description = getText("national-description", "");
        const prayer = getText("prayer-arabic", "یا رب العالمین");
        const prayerMeaning = getText("prayer-meaning", "");

        return {
            weekday: weekday || getPersianWeekday(),
            date: fullDate || liveDate || getPersianDate(),
            occasion,
            description,
            prayer,
            prayerMeaning
        };
    }

    function getPersianDate() {
        return new Intl.DateTimeFormat("fa-IR", {
            timeZone: "Asia/Tehran",
            year: "numeric",
            month: "long",
            day: "numeric"
        }).format(new Date());
    }

    function getPersianWeekday() {
        return new Intl.DateTimeFormat("fa-IR", {
            timeZone: "Asia/Tehran",
            weekday: "long"
        }).format(new Date());
    }

    // بارگذاری FFmpeg
    async function loadFFmpeg() {
        if (ffmpegInstance) return ffmpegInstance;
        if (ffmpegLoading) return ffmpegLoading;

        ffmpegLoading = (async () => {
            if (!window.FFmpegWASM || !window.FFmpegUtil) {
                throw new Error(
                    "کتابخانه FFmpeg بارگذاری نشده است. تگ‌های script مربوط به FFmpeg را در index.html بررسی کن."
                );
            }

            const { FFmpeg } = window.FFmpegWASM;
            const { toBlobURL } = window.FFmpegUtil;

            const ffmpeg = new FFmpeg();

            ffmpeg.on("log", ({ message }) => {
                console.log("[FFmpeg]", message);
            });

            ffmpeg.on("progress", ({ progress }) => {
                if (typeof progress === "number") {
                    const percent = Math.max(
                        0,
                        Math.min(100, Math.round(progress * 100))
                    );
                    setStatus("در حال ساخت کلیپ... " + percent + "٪");
                }
            });

            const baseURL =
                "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";

            setStatus("در حال آماده‌سازی موتور ساخت ویدئو...");

            const coreURL = await toBlobURL(
                baseURL + "/ffmpeg-core.js",
                "text/javascript"
            );

            const wasmURL = await toBlobURL(
                baseURL + "/ffmpeg-core.wasm",
                "application/wasm"
            );

            const workerURL = await toBlobURL(
                baseURL + "/ffmpeg-core.worker.js",
                "text/javascript"
            );

            await ffmpeg.load({
                coreURL,
                wasmURL,
                workerURL
            });

            ffmpegInstance = ffmpeg;
            return ffmpeg;
        })();

        try {
            return await ffmpegLoading;
        } catch (error) {
            ffmpegLoading = null;
            throw error;
        }
    }

    // خواندن تصویر
    async function loadImage(path) {
        const response = await fetch(path, { cache: "no-store" });

        if (!response.ok) {
            throw new Error("تصویر " + path + " پیدا نشد.");
        }

        const blob = await response.blob();

        return await createImageBitmap(blob);
    }

    // نوشتن متن چندخطی فارسی
    function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
        if (!text) return y;

        const words = text.split(/\s+/);
        let line = "";
        let lines = [];

        for (const word of words) {
            const testLine = line ? line + " " + word : word;

            if (ctx.measureText(testLine).width > maxWidth && line) {
                lines.push(line);
                line = word;
            } else {
                line = testLine;
            }
        }

        if (line) lines.push(line);

        lines = lines.slice(0, maxLines);

        lines.forEach((item, index) => {
            ctx.fillText(item, x, y + index * lineHeight);
        });

        return y + lines.length * lineHeight;
    }

    // ساخت تصویر هر بخش کلیپ
    function drawVideoFrame(image, info, index) {
        const canvas = document.createElement("canvas");
        canvas.width = 1280;
        canvas.height = 720;

        const ctx = canvas.getContext("2d");

        // نمایش تصویر به صورت تمام‌صفحه
        const scale = Math.max(
            canvas.width / image.width,
            canvas.height / image.height
        );

        const width = image.width * scale;
        const height = image.height * scale;

        ctx.drawImage(
            image,
            (canvas.width - width) / 2,
            (canvas.height - height) / 2,
            width,
            height
        );

        // لایه تیره برای خوانایی نوشته‌ها
        const gradient = ctx.createLinearGradient(0, 0, 0, 720);
        gradient.addColorStop(0, "rgba(8, 24, 43, 0.18)");
        gradient.addColorStop(0.45, "rgba(8, 24, 43, 0.35)");
        gradient.addColorStop(1, "rgba(8, 24, 43, 0.92)");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1280, 720);

        ctx.direction = "rtl";
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffffff";

        // نام مدرسه
        ctx.font = "bold 30px Tahoma, sans-serif";
        ctx.fillStyle = "#f4d27a";
        ctx.fillText("مدرسه ولایت", 1160, 70);

        // خط تزئینی
        ctx.fillStyle = "#d8b45a";
        ctx.fillRect(100, 105, 1060, 3);

        // تاریخ
        ctx.font = "bold 38px Tahoma, sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(info.weekday + " | " + info.date, 1160, 180);

        // مناسبت
        ctx.font = "bold 32px Tahoma, sans-serif";
        ctx.fillStyle = "#f4d27a";
        ctx.fillText("امروز چه روزی است؟", 1160, 275);

        ctx.font = "bold 34px Tahoma, sans-serif";
        ctx.fillStyle = "#ffffff";

        let y = drawWrappedText(
            ctx,
            info.occasion,
            1160,
            330,
            1050,
            48,
            2
        );

        if (info.description && index === 1) {
            ctx.font = "23px Tahoma, sans-serif";
            ctx.fillStyle = "#eeeeee";

            y = drawWrappedText(
                ctx,
                info.description,
                1160,
                y + 15,
                1050,
                36,
                2
            );
        }

        // ذکر روز
        if (index >= 2) {
            ctx.font = "bold 30px Tahoma, sans-serif";
            ctx.fillStyle = "#f4d27a";
            ctx.fillText("ذکر روز", 1160, 475);

            ctx.font = "bold 38px Tahoma, sans-serif";
            ctx.fillStyle = "#ffffff";

            drawWrappedText(
                ctx,
                info.prayer,
                1160,
                535,
                1050,
                52,
                2
            );

            if (info.prayerMeaning) {
                ctx.font = "22px Tahoma, sans-serif";
                ctx.fillStyle = "#eeeeee";

                drawWrappedText(
                    ctx,
                    info.prayerMeaning,
                    1160,
                    640,
                    1050,
                    30,
                    1
                );
            }
        }

        // شماره تصویر
        ctx.direction = "ltr";
        ctx.textAlign = "left";
        ctx.font = "20px Tahoma, sans-serif";
        ctx.fillStyle = "#f4d27a";
        ctx.fillText((index + 1) + " / 4", 70, 680);

        return canvas;
    }

    // تبدیل Canvas به فایل PNG
    async function canvasToBlob(canvas) {
        return new Promise((resolve, reject) => {
            canvas.toBlob(blob => {
                if (blob) resolve(blob);
                else reject(new Error("ساخت تصویر ویدئو ناموفق بود."));
            }, "image/png");
        });
    }

    function getVideoDuration() {
        const value = durationSelect ? Number(durationSelect.value) : 20;

        if (Number.isFinite(value) && value >= 8 && value <= 120) {
            return value;
        }

        return 20;
    }

    function getSafeAudioExtension(fileName) {
        const match = fileName.toLowerCase().match(/\.([a-z0-9]{2,5})$/);
        const extension = match ? match[1] : "mp3";

        const allowed = [
            "mp3", "wav", "m4a", "aac", "ogg", "oga", "opus", "flac"
        ];

        return allowed.includes(extension) ? extension : "mp3";
    }

    // حذف فایل‌های موقت قبلی
    async function removeTempFile(ffmpeg, fileName) {
        try {
            await ffmpeg.deleteFile(fileName);
        } catch (_) {
            // فایل ممکن است هنوز وجود نداشته باشد.
        }
    }

    // ساخت کلیپ
    async function createVideo() {
        if (!selectedMusic) {
            setStatus("ابتدا یک فایل موسیقی از دستگاهت انتخاب کن.");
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
            setStatus("در حال آماده‌سازی اطلاعات روز...");

            const info = getDailyInformation();
            const duration = getVideoDuration();
            const secondsPerImage = duration / imageFiles.length;

            const ffmpeg = await loadFFmpeg();

            const audioExtension = getSafeAudioExtension(selectedMusic.name);
            const audioFileName = "daily_music." + audioExtension;

            // بارگذاری موسیقی
            setStatus("در حال بارگذاری موسیقی...");
            await removeTempFile(ffmpeg, audioFileName);

            const audioData = new Uint8Array(
                await selectedMusic.arrayBuffer()
            );

            await ffmpeg.writeFile(audioFileName, audioData);

            // ساخت چهار تصویر ویدئویی
            const concatLines = [];

            for (let i = 0; i < imageFiles.length; i++) {
                setStatus("در حال آماده‌سازی تصویر " + (i + 1) + " از 4...");

                const image = await loadImage(imageFiles[i]);
                const canvas = drawVideoFrame(image, info, i);
                const blob = await canvasToBlob(canvas);

                image.close();

                const frameName = "frame" + i + ".png";
                await removeTempFile(ffmpeg, frameName);

                const frameData = new Uint8Array(
                    await blob.arrayBuffer()
                );

                await ffmpeg.writeFile(frameName, frameData);

                concatLines.push("file '" + frameName + "'");
                concatLines.push("duration " + secondsPerImage.toFixed(3));
            }

            // تکرار فریم آخر برای حفظ مدت نمایش آن
            concatLines.push("file 'frame3.png'");

            await removeTempFile(ffmpeg, "frames.txt");

            await ffmpeg.writeFile(
                "frames.txt",
                new TextEncoder().encode(concatLines.join("\n"))
            );

            // ساخت فایل MP4
            setStatus("در حال ساخت ویدئوی MP4... لطفاً صفحه را نبند.");

            await removeTempFile(ffmpeg, "daily-video.mp4");

            const result = await ffmpeg.exec([
                "-f", "concat",
                "-safe", "0",
                "-i", "frames.txt",
                "-stream_loop", "-1",
                "-i", audioFileName,
                "-t", String(duration),
                "-vf", "fps=25,format=yuv420p",
                "-c:v", "libx264",
                "-preset", "ultrafast",
                "-pix_fmt", "yuv420p",
                "-c:a", "aac",
                "-b:a", "128k",
                "-movflags", "+faststart",
                "-shortest",
                "daily-video.mp4"
            ]);

            if (result !== 0) {
                throw new Error("FFmpeg نتوانست ویدئو را بسازد.");
            }

            // دریافت فایل نهایی
            setStatus("در حال آماده‌سازی فایل نهایی...");

            const output = await ffmpeg.readFile("daily-video.mp4");

            const videoBlob = new Blob(
                [output.buffer.slice(
                    output.byteOffset,
                    output.byteOffset + output.byteLength
                )],
                { type: "video/mp4" }
            );

            if (!videoBlob.size) {
                throw new Error("فایل ویدئو خالی است.");
            }

            videoURL = URL.createObjectURL(videoBlob);

            preview.src = videoURL;
            preview.controls = true;
            preview.load();

            downloadLink.href = videoURL;
            downloadLink.download = "velayat-daily-" +
                new Date().toISOString().slice(0, 10) + ".mp4";

            downloadLink.hidden = false;
            downloadLink.textContent = "دریافت کلیپ روزشمار MP4";

            setStatus("کلیپ روزشمار با موفقیت ساخته شد.");

        } catch (error) {
            console.error("Video creation error:", error);

            let message = error && error.message
                ? error.message
                : "خطای ناشناخته";

            if (message.includes("fetch")) {
                message += "؛ فایل‌های عکس یا کتابخانه‌های لازم در دسترس نیستند.";
            }

            setStatus("ساخت کلیپ ناموفق بود: " + message);

        } finally {
            generateButton.disabled = false;
        }
    }

    generateButton.addEventListener("click", createVideo);

    // متن اولیه
    if (downloadLink) {
        downloadLink.hidden = true;
    }

    setStatus("برای ساخت کلیپ، ابتدا موسیقی را انتخاب کن.");
});
