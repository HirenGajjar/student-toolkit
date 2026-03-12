document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const convertPanel = document.getElementById('convert-panel');
    const fileInfoDisplay = document.getElementById('file-info-display');
    const previewImg = document.getElementById('preview-img');
    const convertBtn = document.getElementById('convert-btn');
    const qualitySlider = document.getElementById('quality-slider');
    const qualityVal = document.getElementById('quality-val');
    const qualityControl = document.getElementById('quality-control');
    const errorMessage = document.getElementById('error-message');

    let selectedFile = null;
    let imgBitmap = null;

    const formatExts = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
        'image/bmp': 'bmp',
    };

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('drag-over'); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); });

    qualitySlider.addEventListener('input', () => { qualityVal.textContent = qualitySlider.value + '%'; });
    document.querySelectorAll('input[name="format"]').forEach(r => {
        r.addEventListener('change', () => {
            // Hide quality for PNG and BMP (lossless)
            const lossless = ['image/png', 'image/bmp'].includes(r.value);
            qualityControl.classList.toggle('hidden', lossless);
        });
    });

    async function handleFile(file) {
        if (!file.type.startsWith('image/')) { showError('Please select an image file.'); return; }
        selectedFile = file;
        hideError();

        imgBitmap = await createImageBitmap(file);
        previewImg.src = URL.createObjectURL(file);

        const kb = (file.size / 1024).toFixed(1);
        fileInfoDisplay.innerHTML = `<strong>${file.name}</strong> · ${imgBitmap.width}×${imgBitmap.height}px · ${kb} KB`;

        dropZone.hidden = true;
        convertPanel.hidden = false;
        convertBtn.disabled = false;
    }

    convertBtn.addEventListener('click', async () => {
        if (!imgBitmap) return;
        convertBtn.disabled = true;
        convertBtn.textContent = 'Converting…';
        hideError();

        try {
            const format = document.querySelector('input[name="format"]:checked').value;
            const quality = parseInt(qualitySlider.value) / 100;
            const ext = formatExts[format] || 'jpg';

            const canvas = document.createElement('canvas');
            canvas.width = imgBitmap.width;
            canvas.height = imgBitmap.height;
            const ctx = canvas.getContext('2d');
            // For BMP/PNG with transparency, fill white background (for JPEG export)
            if (format === 'image/jpeg') {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            ctx.drawImage(imgBitmap, 0, 0);

            const lossless = ['image/png', 'image/bmp'].includes(format);
            const dataUrl = canvas.toDataURL(format, lossless ? 1 : quality);

            const baseName = selectedFile.name.replace(/\.[^.]+$/, '');
            downloadDataUrl(dataUrl, `${baseName}.${ext}`);
        } catch (err) {
            showError('Conversion failed: ' + err.message);
        } finally {
            convertBtn.disabled = false;
            convertBtn.textContent = 'Convert & Download';
        }
    });

    function downloadDataUrl(dataUrl, filename) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = filename;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a);
    }
    function showError(msg) { errorMessage.textContent = msg; errorMessage.hidden = false; }
    function hideError() { errorMessage.hidden = true; }
});
