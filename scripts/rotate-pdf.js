document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const rotatePanel = document.getElementById('rotate-panel');
    const fileInfoDisplay = document.getElementById('file-info-display');
    const applyBtn = document.getElementById('apply-btn');
    const errorMessage = document.getElementById('error-message');
    const thumbsInner = document.getElementById('thumbs-inner');
    const previewLoader = document.getElementById('preview-loader');

    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let selectedFile = null;
    let totalPages = 0;
    // rotations[i] = extra degrees added (0, 90, 180, 270)
    let rotations = [];
    let selectedPages = new Set();

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('drag-over'); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); });

    async function handleFile(file) {
        if (file.type !== 'application/pdf') { showError('Please select a PDF file.'); return; }
        selectedFile = file;
        hideError();

        fileInfoDisplay.innerHTML = `File: <strong>${file.name}</strong>`;
        dropZone.hidden = true;
        rotatePanel.hidden = false;
        applyBtn.disabled = false;
        previewLoader.hidden = false;
        thumbsInner.innerHTML = '';

        const ab = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(new Uint8Array(ab)).promise;
        totalPages = pdf.numPages;
        rotations = Array(totalPages).fill(0);

        for (let i = 1; i <= totalPages; i++) {
            const page = await pdf.getPage(i);
            const vp = page.getViewport({ scale: 0.5 });
            const canvas = document.createElement('canvas');
            canvas.width = vp.width; canvas.height = vp.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;

            const card = document.createElement('div');
            card.className = 'page-thumb';
            card.dataset.index = i - 1;
            card.title = `Page ${i} — click to select`;

            const badge = document.createElement('span');
            badge.className = 'rotation-badge hidden';
            badge.textContent = '0°';

            card.appendChild(canvas);
            card.appendChild(badge);
            const label = document.createElement('span');
            label.className = 'thumb-label';
            label.textContent = `Page ${i}`;
            card.appendChild(label);

            card.addEventListener('click', () => {
                const idx = parseInt(card.dataset.index);
                if (selectedPages.has(idx)) {
                    selectedPages.delete(idx);
                    card.classList.remove('selected');
                } else {
                    selectedPages.add(idx);
                    card.classList.add('selected');
                }
            });

            thumbsInner.appendChild(card);
        }
        previewLoader.hidden = true;
    }

    // Rotation controls
    document.getElementById('select-all-btn').addEventListener('click', () => {
        for (let i = 0; i < totalPages; i++) selectedPages.add(i);
        document.querySelectorAll('.page-thumb').forEach(c => c.classList.add('selected'));
    });
    document.getElementById('deselect-all-btn').addEventListener('click', () => {
        selectedPages.clear();
        document.querySelectorAll('.page-thumb').forEach(c => c.classList.remove('selected'));
    });

    function applyRotation(degrees) {
        const targets = selectedPages.size > 0 ? selectedPages : new Set([...Array(totalPages).keys()]);
        targets.forEach(idx => {
            rotations[idx] = (rotations[idx] + degrees + 360) % 360;
            const card = document.querySelector(`.page-thumb[data-index="${idx}"]`);
            if (card) {
                const badge = card.querySelector('.rotation-badge');
                badge.textContent = rotations[idx] + '°';
                badge.classList.toggle('hidden', rotations[idx] === 0);
            }
        });
    }

    document.getElementById('rotate-cw-btn').addEventListener('click', () => applyRotation(90));
    document.getElementById('rotate-ccw-btn').addEventListener('click', () => applyRotation(-90));
    document.getElementById('rotate-180-btn').addEventListener('click', () => applyRotation(180));

    applyBtn.addEventListener('click', async () => {
        if (!selectedFile) return;
        applyBtn.disabled = true;
        applyBtn.textContent = 'Saving…';
        hideError();

        try {
            const { PDFDocument, degrees } = PDFLib;
            const pdfDoc = await PDFDocument.load(await selectedFile.arrayBuffer());
            const pages = pdfDoc.getPages();
            pages.forEach((page, i) => {
                if (rotations[i]) {
                    const current = page.getRotation().angle;
                    page.setRotation(degrees((current + rotations[i]) % 360));
                }
            });
            const bytes = await pdfDoc.save();
            download(bytes, `rotated-${selectedFile.name}`, 'application/pdf');
        } catch (err) {
            showError('Failed to rotate: ' + err.message);
        } finally {
            applyBtn.disabled = false;
            applyBtn.textContent = 'Apply Rotations & Download';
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
