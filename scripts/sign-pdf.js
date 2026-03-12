document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const signPanel = document.getElementById('sign-panel');
    const fileInfoDisplay = document.getElementById('file-info-display');
    const sigCanvas = document.getElementById('sig-canvas');
    const clearBtn = document.getElementById('clear-sig-btn');
    const tabDraw = document.getElementById('tab-draw');
    const tabType = document.getElementById('tab-type');
    const drawPanel = document.getElementById('draw-panel');
    const typePanel = document.getElementById('type-panel');
    const typedSig = document.getElementById('typed-sig');
    const signBtn = document.getElementById('sign-btn');
    const errorMessage = document.getElementById('error-message');

    let selectedFile = null;
    let isDrawing = false;
    let activeTab = 'draw';

    // File input
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('drag-over'); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); });

    function handleFile(file) {
        if (file.type !== 'application/pdf') { showError('Please select a PDF file.'); return; }
        selectedFile = file;
        fileInfoDisplay.innerHTML = `File: <strong>${file.name}</strong>`;
        dropZone.hidden = true;
        signPanel.hidden = false;
        signBtn.disabled = false;
        hideError();
    }

    // Tab switching
    tabDraw.addEventListener('click', () => {
        activeTab = 'draw';
        tabDraw.className = 'sig-tab px-4 py-2 rounded-xl text-sm font-medium border border-accent bg-accent/10 text-white transition-all';
        tabType.className = 'sig-tab px-4 py-2 rounded-xl text-sm font-medium border border-border text-zinc-400 hover:border-accent/60 transition-all';
        drawPanel.classList.remove('hidden');
        typePanel.classList.add('hidden');
    });
    tabType.addEventListener('click', () => {
        activeTab = 'type';
        tabType.className = 'sig-tab px-4 py-2 rounded-xl text-sm font-medium border border-accent bg-accent/10 text-white transition-all';
        tabDraw.className = 'sig-tab px-4 py-2 rounded-xl text-sm font-medium border border-border text-zinc-400 hover:border-accent/60 transition-all';
        typePanel.classList.remove('hidden');
        drawPanel.classList.add('hidden');
    });

    // Canvas drawing
    const ctx = sigCanvas.getContext('2d');
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    function getPos(e) {
        const rect = sigCanvas.getBoundingClientRect();
        const scaleX = sigCanvas.width / rect.width;
        const scaleY = sigCanvas.height / rect.height;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
    }

    sigCanvas.addEventListener('mousedown', e => { isDrawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
    sigCanvas.addEventListener('mousemove', e => { if (!isDrawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
    sigCanvas.addEventListener('mouseup', () => isDrawing = false);
    sigCanvas.addEventListener('mouseleave', () => isDrawing = false);
    sigCanvas.addEventListener('touchstart', e => { e.preventDefault(); isDrawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
    sigCanvas.addEventListener('touchmove', e => { e.preventDefault(); if (!isDrawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
    sigCanvas.addEventListener('touchend', () => isDrawing = false);

    clearBtn.addEventListener('click', () => ctx.clearRect(0, 0, sigCanvas.width, sigCanvas.height));

    // Apply signature
    signBtn.addEventListener('click', async () => {
        if (!selectedFile) return;
        hideError();
        signBtn.disabled = true;
        signBtn.textContent = 'Processing…';

        try {
            let sigImageBytes;

            if (activeTab === 'draw') {
                // Check if canvas has anything drawn
                const blank = document.createElement('canvas');
                blank.width = sigCanvas.width;
                blank.height = sigCanvas.height;
                if (sigCanvas.toDataURL() === blank.toDataURL()) {
                    showError('Please draw your signature first.');
                    signBtn.disabled = false;
                    signBtn.textContent = 'Apply Signature & Download';
                    return;
                }
                const dataUrl = sigCanvas.toDataURL('image/png');
                const res = await fetch(dataUrl);
                sigImageBytes = new Uint8Array(await res.arrayBuffer());
            } else {
                const text = typedSig.value.trim();
                if (!text) {
                    showError('Please type your signature.');
                    signBtn.disabled = false;
                    signBtn.textContent = 'Apply Signature & Download';
                    return;
                }
                // Render text to canvas
                const tCanvas = document.createElement('canvas');
                tCanvas.width = 400; tCanvas.height = 120;
                const tCtx = tCanvas.getContext('2d');
                tCtx.fillStyle = 'transparent';
                tCtx.font = '64px cursive';
                tCtx.fillStyle = '#222';
                tCtx.fillText(text, 20, 90);
                const dataUrl = tCanvas.toDataURL('image/png');
                const res = await fetch(dataUrl);
                sigImageBytes = new Uint8Array(await res.arrayBuffer());
            }

            const { PDFDocument } = PDFLib;
            const pdfDoc = await PDFDocument.load(await selectedFile.arrayBuffer());
            const sigImage = await pdfDoc.embedPng(sigImageBytes);

            const pageTarget = document.getElementById('page-select').value;
            const pageIndex = pageTarget === 'last' ? pdfDoc.getPageCount() - 1 : 0;
            const page = pdfDoc.getPage(pageIndex);
            const { width, height } = page.getSize();

            const sigW = 160, sigH = 60;
            const position = document.getElementById('position-select').value;
            const margin = 30;
            let x, y;
            if (position === 'bottom-right') { x = width - sigW - margin; y = margin; }
            else if (position === 'bottom-left') { x = margin; y = margin; }
            else { x = (width - sigW) / 2; y = margin; }

            page.drawImage(sigImage, { x, y, width: sigW, height: sigH });

            const pdfBytes = await pdfDoc.save();
            download(pdfBytes, `signed-${selectedFile.name}`, 'application/pdf');
        } catch (err) {
            showError('Failed to apply signature. ' + err.message);
            console.error(err);
        } finally {
            signBtn.disabled = false;
            signBtn.textContent = 'Apply Signature & Download';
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
