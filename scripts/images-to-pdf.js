document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const imagesPanel = document.getElementById('images-panel');
    const imagesGrid = document.getElementById('images-grid');
    const addMoreBtn = document.getElementById('add-more-btn');
    const convertBtn = document.getElementById('convert-btn');
    const errorMessage = document.getElementById('error-message');

    let imageFiles = []; // array of File objects
    let dragSrcIndex = null;

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault(); dropZone.classList.remove('drag-over');
        handleFiles(Array.from(e.dataTransfer.files));
    });
    browseBtn.addEventListener('click', () => fileInput.click());
    addMoreBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => { handleFiles(Array.from(fileInput.files)); fileInput.value = ''; });

    document.addEventListener('paste', e => {
        const pastedFiles = [];
        if (e.clipboardData && e.clipboardData.items) {
            for (const item of e.clipboardData.items) {
                if (item.type.indexOf('image/') === 0) {
                    pastedFiles.push(item.getAsFile());
                }
            }
        }
        if (pastedFiles.length > 0) {
            handleFiles(pastedFiles);
        }
    });

    function handleFiles(files) {
        const imgs = files.filter(f => f.type.startsWith('image/'));
        if (imgs.length === 0) { showError('Please select image files (JPG, PNG, WebP, GIF).'); return; }
        hideError();
        imageFiles.push(...imgs);
        renderGrid();
        imagesPanel.hidden = false;
        convertBtn.disabled = false;
        dropZone.hidden = true;
    }

    function renderGrid() {
        imagesGrid.innerHTML = '';
        imageFiles.forEach((file, i) => {
            const thumb = document.createElement('div');
            thumb.className = 'img-thumb';
            thumb.draggable = true;
            thumb.dataset.index = i;

            const img = document.createElement('img');
            img.src = URL.createObjectURL(file);
            img.alt = file.name;
            thumb.appendChild(img);

            const del = document.createElement('button');
            del.className = 'remove-img';
            del.innerHTML = '×';
            del.addEventListener('click', e => {
                e.stopPropagation();
                imageFiles.splice(i, 1);
                renderGrid();
                if (imageFiles.length === 0) {
                    imagesPanel.hidden = true;
                    dropZone.hidden = false;
                    convertBtn.disabled = true;
                }
            });
            thumb.appendChild(del);

            // Drag reorder
            thumb.addEventListener('dragstart', e => {
                dragSrcIndex = i;
                thumb.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            });
            thumb.addEventListener('dragend', () => thumb.classList.remove('dragging'));
            thumb.addEventListener('dragover', e => {
                e.preventDefault();
                const dragging = document.querySelector('.img-thumb.dragging');
                if (dragging && dragging !== thumb) {
                    const srcI = parseInt(dragging.dataset.index);
                    const tgtI = parseInt(thumb.dataset.index);
                    const moved = imageFiles.splice(srcI, 1)[0];
                    imageFiles.splice(tgtI, 0, moved);
                    renderGrid();
                }
            });

            imagesGrid.appendChild(thumb);
        });
    }

    convertBtn.addEventListener('click', async () => {
        if (imageFiles.length === 0) return;
        convertBtn.disabled = true;
        convertBtn.textContent = 'Creating PDF…';
        hideError();

        try {
            const { PDFDocument } = PDFLib;
            const pdfDoc = await PDFDocument.create();
            const pageSize = document.querySelector('input[name="page-size"]:checked').value;

            for (const file of imageFiles) {
                const ab = await file.arrayBuffer();
                let img;
                if (file.type === 'image/jpeg') {
                    img = await pdfDoc.embedJpg(ab);
                } else {
                    // Convert via canvas to PNG
                    const bitmap = await createImageBitmap(file);
                    const canvas = document.createElement('canvas');
                    canvas.width = bitmap.width; canvas.height = bitmap.height;
                    canvas.getContext('2d').drawImage(bitmap, 0, 0);
                    const pngBlob = await new Promise(res => canvas.toBlob(res, 'image/png'));
                    const pngAb = await pngBlob.arrayBuffer();
                    img = await pdfDoc.embedPng(pngAb);
                }

                let pw, ph;
                if (pageSize === 'fit') {
                    pw = img.width; ph = img.height;
                } else {
                    // A4 in points: 595.28 x 841.89
                    pw = 595.28; ph = 841.89;
                }
                const page = pdfDoc.addPage([pw, ph]);

                // Scale image to fit page
                const scale = Math.min(pw / img.width, ph / img.height);
                const w = img.width * scale;
                const h = img.height * scale;
                page.drawImage(img, {
                    x: (pw - w) / 2,
                    y: (ph - h) / 2,
                    width: w,
                    height: h,
                });
            }

            const bytes = await pdfDoc.save();
            download(bytes, `images-${Date.now()}.pdf`, 'application/pdf');
        } catch (err) {
            showError('Error creating PDF: ' + err.message);
            console.error(err);
        } finally {
            convertBtn.disabled = false;
            convertBtn.textContent = 'Create PDF';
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
