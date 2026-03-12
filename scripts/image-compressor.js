document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const compressPanel = document.getElementById('compress-panel');
    const fileInfoDisplay = document.getElementById('file-info-display');
    const originalImg = document.getElementById('original-img');
    const compressedImg = document.getElementById('compressed-img');
    const originalSize = document.getElementById('original-size');
    const compressedSize = document.getElementById('compressed-size');
    const qualitySlider = document.getElementById('quality-slider');
    const qualityPct = document.getElementById('quality-pct');
    const downloadBtn = document.getElementById('download-btn');
    const errorMessage = document.getElementById('error-message');

    let selectedFile = null;
    let imgBitmap = null;
    let compressedDataUrl = null;
    let debounceTimer = null;

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('drag-over'); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); });

    qualitySlider.addEventListener('input', () => {
        qualityPct.textContent = qualitySlider.value + '%';
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(updateCompression, 200);
    });

    async function handleFile(file) {
        if (!file.type.match(/image\/(jpeg|png|webp)/)) { showError('Please select a JPG, PNG or WebP image.'); return; }
        selectedFile = file;
        hideError();

        imgBitmap = await createImageBitmap(file);
        const kb = (file.size / 1024).toFixed(1);
        fileInfoDisplay.innerHTML = `<strong>${file.name}</strong> · ${imgBitmap.width}×${imgBitmap.height}px · ${kb} KB`;
        originalImg.src = URL.createObjectURL(file);
        originalSize.textContent = formatBytes(file.size);

        dropZone.hidden = true;
        compressPanel.hidden = false;
        downloadBtn.disabled = false;

        updateCompression();
    }

    function updateCompression() {
        if (!imgBitmap) return;
        const quality = parseInt(qualitySlider.value) / 100;
        const canvas = document.createElement('canvas');
        canvas.width = imgBitmap.width;
        canvas.height = imgBitmap.height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(imgBitmap, 0, 0);
        compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        compressedImg.src = compressedDataUrl;

        // Estimate size from base64
        const base64 = compressedDataUrl.split(',')[1];
        const estBytes = Math.round(base64.length * 0.75);
        const savings = Math.round((1 - estBytes / selectedFile.size) * 100);
        compressedSize.textContent = `~${formatBytes(estBytes)} (${savings > 0 ? savings + '% smaller' : 'no reduction'})`;
    }

    downloadBtn.addEventListener('click', () => {
        if (!compressedDataUrl) return;
        const baseName = selectedFile.name.replace(/\.[^.]+$/, '');
        const a = document.createElement('a');
        a.href = compressedDataUrl;
        a.download = `${baseName}-compressed.jpg`;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a);
    });

    function formatBytes(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1024 / 1024).toFixed(2) + ' MB';
    }
    function showError(msg) { errorMessage.textContent = msg; errorMessage.hidden = false; }
    function hideError() { errorMessage.hidden = true; }
});
