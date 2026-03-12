document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const organizePanel = document.getElementById('organize-panel');
    const fileInfoDisplay = document.getElementById('file-info-display');
    const saveBtn = document.getElementById('save-btn');
    const errorMessage = document.getElementById('error-message');
    const pagesInner = document.getElementById('pages-inner');
    const previewLoader = document.getElementById('preview-loader');

    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let selectedFile = null;
    // pageOrder[i] = original 0-based page index
    let pageOrder = [];
    let dragSrcIndex = null;

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault(); dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); });

    async function handleFile(file) {
        if (file.type !== 'application/pdf') { showError('Please select a PDF file.'); return; }
        selectedFile = file;
        hideError();
        fileInfoDisplay.innerHTML = `File: <strong>${file.name}</strong>`;
        dropZone.hidden = true;
        organizePanel.hidden = false;
        saveBtn.disabled = false;
        previewLoader.hidden = false;
        pagesInner.innerHTML = '';
        pageOrder = [];

        const ab = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(new Uint8Array(ab)).promise;

        for (let i = 1; i <= pdf.numPages; i++) {
            pageOrder.push(i - 1);
            const page = await pdf.getPage(i);
            const vp = page.getViewport({ scale: 0.5 });
            const canvas = document.createElement('canvas');
            canvas.width = vp.width; canvas.height = vp.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
            pagesInner.appendChild(createCard(canvas, i - 1, i));
        }
        previewLoader.hidden = true;
    }

    function createCard(canvas, origIndex, pageNum) {
        const card = document.createElement('div');
        card.className = 'page-card';
        card.dataset.origIndex = origIndex;
        card.draggable = true;

        card.appendChild(canvas);

        const num = document.createElement('span');
        num.className = 'page-num';
        num.textContent = `Page ${pageNum}`;
        card.appendChild(num);

        const del = document.createElement('button');
        del.className = 'delete-page';
        del.innerHTML = '×';
        del.title = 'Remove page';
        del.addEventListener('click', e => { e.stopPropagation(); card.remove(); syncPageOrder(); });
        card.appendChild(del);

        // Drag events
        card.addEventListener('dragstart', e => {
            dragSrcIndex = Array.from(pagesInner.children).indexOf(card);
            card.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });
        card.addEventListener('dragend', () => { card.classList.remove('dragging'); syncPageOrder(); });
        card.addEventListener('dragover', e => {
            e.preventDefault();
            const dragging = document.querySelector('.page-card.dragging');
            if (dragging && dragging !== card) {
                const cards = Array.from(pagesInner.children);
                const dragIdx = cards.indexOf(dragging);
                const targetIdx = cards.indexOf(card);
                if (dragIdx < targetIdx) pagesInner.insertBefore(dragging, card.nextSibling);
                else pagesInner.insertBefore(dragging, card);
            }
        });

        return card;
    }

    function syncPageOrder() {
        pageOrder = Array.from(pagesInner.children).map(c => parseInt(c.dataset.origIndex));
    }

    saveBtn.addEventListener('click', async () => {
        if (!selectedFile) return;
        syncPageOrder();
        if (pageOrder.length === 0) { showError('No pages remaining.'); return; }

        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving…';
        hideError();

        try {
            const { PDFDocument } = PDFLib;
            const src = await PDFDocument.load(await selectedFile.arrayBuffer());
            const dest = await PDFDocument.create();
            const pages = await dest.copyPages(src, pageOrder);
            pages.forEach(p => dest.addPage(p));
            const bytes = await dest.save();
            download(bytes, `organized-${selectedFile.name}`, 'application/pdf');
        } catch (err) {
            showError('Error: ' + err.message);
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Save Organized PDF';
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
