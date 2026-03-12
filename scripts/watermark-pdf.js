document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const watermarkPanel = document.getElementById('watermark-panel');
    const fileInfoDisplay = document.getElementById('file-info-display');
    const watermarkBtn = document.getElementById('watermark-btn');
    const watermarkText = document.getElementById('watermark-text');
    const opacitySlider = document.getElementById('opacity-slider');
    const opacityValue = document.getElementById('opacity-value');
    const fontSizeInput = document.getElementById('font-size');
    const errorMessage = document.getElementById('error-message');
    const colorBtns = document.querySelectorAll('.wm-color');

    let selectedFile = null;
    let selectedColor = { r: 128, g: 128, b: 128 };

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('drag-over'); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); });

    opacitySlider.addEventListener('input', () => { opacityValue.textContent = opacitySlider.value + '%'; });

    colorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            colorBtns.forEach(b => b.classList.remove('selected', 'border-accent', 'bg-accent/10'));
            btn.classList.add('selected', 'border-accent', 'bg-accent/10');
            selectedColor = { r: parseInt(btn.dataset.r), g: parseInt(btn.dataset.g), b: parseInt(btn.dataset.b) };
        });
    });

    function handleFile(file) {
        if (file.type !== 'application/pdf') { showError('Please select a PDF file.'); return; }
        selectedFile = file;
        fileInfoDisplay.innerHTML = `File: <strong>${file.name}</strong>`;
        dropZone.hidden = true;
        watermarkPanel.hidden = false;
        watermarkBtn.disabled = false;
        hideError();
    }

    watermarkBtn.addEventListener('click', async () => {
        if (!selectedFile) return;
        const text = watermarkText.value.trim();
        if (!text) { showError('Please enter watermark text.'); return; }

        watermarkBtn.disabled = true;
        watermarkBtn.textContent = 'Processing…';
        hideError();

        try {
            const { PDFDocument, rgb, StandardFonts, degrees } = PDFLib;
            const pdfDoc = await PDFDocument.load(await selectedFile.arrayBuffer());
            const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
            const pages = pdfDoc.getPages();
            const opacity = parseInt(opacitySlider.value) / 100;
            const fontSize = parseInt(fontSizeInput.value) || 60;
            const color = rgb(selectedColor.r / 255, selectedColor.g / 255, selectedColor.b / 255);

            for (const page of pages) {
                const { width, height } = page.getSize();
                const textWidth = font.widthOfTextAtSize(text, fontSize);
                page.drawText(text, {
                    x: (width - textWidth) / 2,
                    y: (height - fontSize) / 2,
                    size: fontSize,
                    font,
                    color,
                    opacity,
                    rotate: degrees(45),
                });
            }

            const pdfBytes = await pdfDoc.save();
            download(pdfBytes, `watermarked-${selectedFile.name}`, 'application/pdf');
        } catch (err) {
            showError('Failed to add watermark: ' + err.message);
            console.error(err);
        } finally {
            watermarkBtn.disabled = false;
            watermarkBtn.textContent = 'Add Watermark & Download';
        }
    });

    function download(data, filename, type) {
        const blob = new Blob([data], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filename;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a); URL.revokeObjectURL(url);
    }
    function showError(msg) { errorMessage.textContent = msg; errorMessage.hidden = false; }
    function hideError() { errorMessage.hidden = true; }
});
