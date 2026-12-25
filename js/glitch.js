"use strict";
const src = "assets/yamanoku.png";
const THUMBWIDTH = 480;
const THUMBHEIGHT = 480;
const FRAME_MS = 50;
const JPEG_QUALITY = 0.92;
// Search bytes that tend to make the JPEG undecodable if used as the replace-from value.
const SKIP_SEARCH_BYTES = new Set([1, 2, 3, 4, 6, 7, 8, 9, 12, 16, 17, 24, 29, 34]);
const canvas = getElement("canvas");
const ctx = getCanvasContext(canvas);
const glitchImg = getElement("glitch");
const rangeInput = getElement("range");
const rangeValue = getElement("rangevalue");
const startButton = getElement("start");
const stopButton = getElement("stop");
const fileInput = getElement("upload");
const applyButton = getElement("submit");
const image = new Image();
let baseBytes = null;
let threshold = Number(rangeInput.value);
let running = false;
let timerId = null;
let pendingDataUrl = null;
let displayedUrl = null;
let displayToken = 0;
function getElement(id) {
    const element = document.getElementById(id);
    if (!element)
        throw new Error(`Missing element: #${id}`);
    return element;
}
function getCanvasContext(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx)
        throw new Error("2D canvas context is not available");
    return ctx;
}
function fitSize(width, height) {
    const scale = Math.min(THUMBWIDTH / width, THUMBHEIGHT / height, 1);
    return {
        width: Math.max(1, Math.round(width * scale)),
        height: Math.max(1, Math.round(height * scale)),
    };
}
function dataUrlToBytes(dataUrl) {
    const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}
function pickPair() {
    let from;
    do {
        from = Math.floor(Math.random() * 100);
    } while (SKIP_SEARCH_BYTES.has(from));
    return [from, Math.floor(Math.random() * 100)];
}
function showBytes(bytes) {
    const url = URL.createObjectURL(new Blob([bytes], { type: "image/jpeg" }));
    const token = ++displayToken;
    const probe = new Image();
    const drop = () => {
        if (url !== displayedUrl)
            URL.revokeObjectURL(url);
    };
    probe.onload = () => {
        if (token !== displayToken) {
            drop();
            return;
        }
        const previous = displayedUrl;
        const reveal = () => {
            if (previous && previous !== url)
                URL.revokeObjectURL(previous);
        };
        glitchImg.addEventListener("load", reveal, { once: true });
        glitchImg.addEventListener("error", reveal, { once: true });
        displayedUrl = url;
        glitchImg.src = url;
    };
    probe.onerror = drop;
    probe.src = url;
}
function glitch() {
    if (!baseBytes)
        return;
    const [from, to] = pickPair();
    const bytes = baseBytes.slice();
    for (let i = 0; i < bytes.length; i++) {
        if (bytes[i] === from && Math.random() > threshold) {
            bytes[i] = to;
        }
    }
    showBytes(bytes);
}
function tick() {
    if (!running)
        return;
    glitch();
    if (!running)
        return;
    timerId = setTimeout(tick, FRAME_MS);
}
function startTimer() {
    if (!baseBytes)
        return;
    running = true;
    startButton.disabled = true;
    stopButton.disabled = false;
    if (timerId !== null)
        clearTimeout(timerId);
    glitch();
    timerId = setTimeout(tick, FRAME_MS);
}
function stopTimer() {
    running = false;
    if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
    }
    stopButton.disabled = true;
    startButton.disabled = false;
}
function captureSource() {
    const { width, height } = fitSize(image.naturalWidth, image.naturalHeight);
    canvas.width = width;
    canvas.height = height;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, width, height);
    glitchImg.width = width;
    glitchImg.height = height;
    baseBytes = dataUrlToBytes(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
    startTimer();
}
image.onload = () => {
    captureSource();
};
image.onerror = () => {
    baseBytes = null;
    stopTimer();
};
function syncThreshold() {
    threshold = Number(rangeInput.value);
    rangeValue.value = rangeInput.value;
    rangeInput.setAttribute("aria-valuetext", rangeInput.value);
}
rangeInput.addEventListener("input", syncThreshold);
syncThreshold();
function isSupportedImage(file) {
    return /^image\/(png|jpe?g|gif)$/.test(file.type);
}
fileInput.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement))
        return;
    const file = target.files?.[0];
    if (!file || !isSupportedImage(file))
        return;
    const reader = new FileReader();
    reader.onload = () => {
        if (typeof reader.result === "string")
            pendingDataUrl = reader.result;
    };
    reader.readAsDataURL(file);
});
function applySelectedFile() {
    if (typeof pendingDataUrl !== "string")
        return;
    stopTimer();
    if (image.getAttribute("src") === pendingDataUrl && image.complete && image.naturalWidth) {
        captureSource();
        return;
    }
    image.src = pendingDataUrl;
}
startButton.addEventListener("click", startTimer);
stopButton.addEventListener("click", stopTimer);
applyButton.addEventListener("click", applySelectedFile);
document.addEventListener("keydown", (event) => {
    if (event.repeat || event.isComposing || event.metaKey || event.ctrlKey || event.altKey)
        return;
    const target = event.target;
    if (target instanceof HTMLInputElement &&
        target.type !== "button" &&
        target.type !== "range" &&
        target.type !== "file") {
        return;
    }
    switch (event.key.toLowerCase()) {
        case "a":
            stopTimer();
            break;
        case "s":
            startTimer();
            break;
        case "x":
            applySelectedFile();
            break;
        case "z":
            fileInput.click();
            break;
        default:
            return;
    }
});
image.src = src;
