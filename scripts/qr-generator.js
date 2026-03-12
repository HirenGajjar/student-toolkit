document.addEventListener('DOMContentLoaded', () => {
    const typeSelector = document.getElementById('type-selector');
    const simpleInput = document.getElementById('simple-input');
    const emailInput = document.getElementById('email-input');
    const wifiInput = document.getElementById('wifi-input');
    const qrInput = document.getElementById('qr-input');
    const qrOutput = document.getElementById('qr-output');
    const qrCanvasContainer = document.getElementById('qr-canvas-container');
    const downloadBtn = document.getElementById('download-btn');
    const qrSizeEl = document.getElementById('qr-size');
    const qrErrorEl = document.getElementById('qr-error');
    const errorMessage = document.getElementById('error-message');

    let currentType = 'url';
    let debounceTimer = null;

    // Set placeholder per type
    const placeholders = {
        url: 'https://example.com',
        text: 'Enter any text…',
        phone: '+1 555 000 1234',
    };

    // Type button switching
    typeSelector.addEventListener('click', e => {
        const btn = e.target.closest('.qr-type-btn');
        if (!btn) return;
        currentType = btn.dataset.type;
        document.querySelectorAll('.qr-type-btn').forEach(b => {
            b.className = 'qr-type-btn px-3 py-1.5 rounded-lg text-sm border border-border text-zinc-400 hover:border-accent/60 transition-all';
        });
        btn.className = 'qr-type-btn px-3 py-1.5 rounded-lg text-sm border border-accent bg-accent/10 text-white transition-all';

        // Show/hide input panels
        simpleInput.hidden = !['url', 'text', 'phone'].includes(currentType);
        emailInput.hidden = currentType !== 'email';
        wifiInput.hidden = currentType !== 'wifi';

        if (qrInput) {
            qrInput.placeholder = placeholders[currentType] || '';
            qrInput.type = currentType === 'phone' ? 'tel' : 'text';
        }
        scheduleGenerate();
    });

    // Live updates
    document.querySelectorAll('input, select, textarea').forEach(el => {
        el.addEventListener('input', scheduleGenerate);
    });

    function scheduleGenerate() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(generateQR, 300);
    }

    function buildQRContent() {
        switch (currentType) {
            case 'url': return qrInput.value.trim() || null;
            case 'text': return qrInput.value.trim() || null;
            case 'phone': return qrInput.value.trim() ? `tel:${qrInput.value.trim()}` : null;
            case 'email': {
                const email = document.getElementById('qr-email').value.trim();
                if (!email) return null;
                const subj = encodeURIComponent(document.getElementById('qr-subject').value.trim());
                const body = encodeURIComponent(document.getElementById('qr-body').value.trim());
                return `mailto:${email}?subject=${subj}&body=${body}`;
            }
            case 'wifi': {
                const ssid = document.getElementById('wifi-ssid').value.trim();
                if (!ssid) return null;
                const pass = document.getElementById('wifi-password').value;
                const sec = document.getElementById('wifi-security').value;
                return `WIFI:T:${sec};S:${ssid};P:${pass};;`;
            }
            default: return null;
        }
    }

    async function generateQR() {
        const content = buildQRContent();
        if (!content) { qrOutput.hidden = true; return; }
        hideError();

        const size = parseInt(qrSizeEl.value);
        const errorCorrectionLevel = qrErrorEl.value;

        try {
            qrCanvasContainer.innerHTML = '';
            const canvas = document.createElement('canvas');
            canvas.id = 'qr-canvas';
            qrCanvasContainer.appendChild(canvas);

            await QRCode.toCanvas(canvas, content, {
                width: size,
                margin: 2,
                errorCorrectionLevel,
                color: { dark: '#000000', light: '#ffffff' }
            });
            qrOutput.hidden = false;
        } catch (err) {
            showError('Could not generate QR code: ' + err.message);
            qrOutput.hidden = true;
        }
    }

    downloadBtn.addEventListener('click', () => {
        const canvas = document.getElementById('qr-canvas');
        if (!canvas) return;
        const link = document.createElement('a');
        link.download = `qrcode-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    });

    // Initial
    generateQR();

    function showError(msg) { errorMessage.textContent = msg; errorMessage.hidden = false; }
    function hideError() { errorMessage.hidden = true; }
});
