const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const editorPanel = document.getElementById('editor-panel');
const canvas = document.getElementById('img-canvas');
const ctx = canvas.getContext('2d');
const cropSel = document.getElementById('crop-selector');
const errorEl = document.getElementById('error-message');

let img = null, displayScale = 1;
let crop = { x: 20, y: 20, w: 160, h: 120 };
let lockRatio = true, aspectRatio = 1;
let origW = 0, origH = 0;
let dragging = null, resizing = null, startX, startY, startCrop;

// Drop zone
dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('border-accent'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('border-accent'));
dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('border-accent'); if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]); });
dropZone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => { if (fileInput.files[0]) loadFile(fileInput.files[0]); });

function loadFile(file) {
    if (!file.type.startsWith('image/')) { errorEl.textContent = 'Please select an image file.'; errorEl.classList.remove('hidden'); return; }
    const url = URL.createObjectURL(file);
    img = new Image();
    img.onload = () => {
        origW = img.naturalWidth; origH = img.naturalHeight;
        displayScale = Math.min(1, 720 / origW, 500 / origH);
        canvas.width = Math.round(origW * displayScale);
        canvas.height = Math.round(origH * displayScale);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        // init crop to center 60%
        crop = { x: canvas.width*.2, y: canvas.height*.2, w: canvas.width*.6, h: canvas.height*.6 };
        updateCropEl();
        document.getElementById('resize-w').value = origW;
        document.getElementById('resize-h').value = origH;
        document.getElementById('orig-dims').textContent = `Orig: ${origW}×${origH}`;
        aspectRatio = origW / origH;
        dropZone.style.display = 'none';
        editorPanel.classList.remove('hidden');
        editorPanel.style.display = 'flex';
        errorEl.classList.add('hidden');
    };
    img.src = url;
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function updateCropEl() {
    crop.x = clamp(crop.x, 0, canvas.width - crop.w);
    crop.y = clamp(crop.y, 0, canvas.height - crop.h);
    crop.w = clamp(crop.w, 20, canvas.width - crop.x);
    crop.h = clamp(crop.h, 20, canvas.height - crop.y);
    cropSel.style.left = crop.x + 'px';
    cropSel.style.top = crop.y + 'px';
    cropSel.style.width = crop.w + 'px';
    cropSel.style.height = crop.h + 'px';
    const sx = Math.round(crop.x / displayScale), sy = Math.round(crop.y / displayScale);
    const sw = Math.round(crop.w / displayScale), sh = Math.round(crop.h / displayScale);
    document.getElementById('crop-dims').textContent = `Selection: ${sw}×${sh} px at (${sx}, ${sy})`;
}

// Drag and resize
cropSel.addEventListener('mousedown', e => {
    const corner = e.target.classList.contains('corner') ? e.target : null;
    startX = e.clientX; startY = e.clientY;
    startCrop = { ...crop };
    if (corner) resizing = corner.classList[1]; // tl, tr, bl, br
    else dragging = true;
    e.preventDefault();
});

document.addEventListener('mousemove', e => {
    if (!dragging && !resizing) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (dragging) {
        crop.x = clamp(startCrop.x + dx, 0, canvas.width - crop.w);
        crop.y = clamp(startCrop.y + dy, 0, canvas.height - crop.h);
    } else if (resizing) {
        if (resizing === 'br') { crop.w = clamp(startCrop.w + dx, 20, canvas.width - crop.x); crop.h = clamp(startCrop.h + dy, 20, canvas.height - crop.y); }
        if (resizing === 'tr') { crop.w = clamp(startCrop.w + dx, 20, canvas.width - crop.x); const newH = clamp(startCrop.h - dy, 20); crop.y = startCrop.y + startCrop.h - newH; crop.h = newH; }
        if (resizing === 'bl') { const newW = clamp(startCrop.w - dx, 20); crop.x = startCrop.x + startCrop.w - newW; crop.w = newW; crop.h = clamp(startCrop.h + dy, 20, canvas.height - crop.y); }
        if (resizing === 'tl') { const newW = clamp(startCrop.w - dx, 20); crop.x = startCrop.x + startCrop.w - newW; crop.w = newW; const newH = clamp(startCrop.h - dy, 20); crop.y = startCrop.y + startCrop.h - newH; crop.h = newH; }
    }
    updateCropEl();
});
document.addEventListener('mouseup', () => { dragging = null; resizing = null; });

// Aspect ratio lock
document.getElementById('lock-ratio-btn').addEventListener('click', () => {
    lockRatio = !lockRatio;
    document.getElementById('lock-icon').style.opacity = lockRatio ? '1' : '0.3';
});

// Resize inputs
document.getElementById('resize-w').addEventListener('input', e => {
    const w = parseInt(e.target.value);
    if (!isNaN(w) && lockRatio) document.getElementById('resize-h').value = Math.round(w / aspectRatio);
});
document.getElementById('resize-h').addEventListener('input', e => {
    const h = parseInt(e.target.value);
    if (!isNaN(h) && lockRatio) document.getElementById('resize-w').value = Math.round(h * aspectRatio);
});

function getFormat() { return document.getElementById('export-format').value; }
function getQuality() { return parseInt(document.getElementById('export-quality').value) / 100; }
document.getElementById('export-quality').addEventListener('input', e => { document.getElementById('quality-val').textContent = e.target.value + '%'; });

function getExt(format) { return format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png'; }

document.getElementById('download-crop').addEventListener('click', () => {
    if (!img) return;
    const sx = crop.x / displayScale, sy = crop.y / displayScale;
    const sw = crop.w / displayScale, sh = crop.h / displayScale;
    const out = document.createElement('canvas');
    out.width = Math.round(sw); out.height = Math.round(sh);
    out.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, out.width, out.height);
    const format = getFormat();
    const a = document.createElement('a');
    a.href = out.toDataURL(format, getQuality());
    a.download = `cropped.${getExt(format)}`; a.click();
});

document.getElementById('download-resize').addEventListener('click', () => {
    if (!img) return;
    const w = parseInt(document.getElementById('resize-w').value) || origW;
    const h = parseInt(document.getElementById('resize-h').value) || origH;
    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    out.getContext('2d').drawImage(img, 0, 0, w, h);
    const format = getFormat();
    const a = document.createElement('a');
    a.href = out.toDataURL(format, getQuality());
    a.download = `resized.${getExt(format)}`; a.click();
});
