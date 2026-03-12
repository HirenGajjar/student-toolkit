const inputs = {
    base2: document.getElementById('base2'),
    base8: document.getElementById('base8'),
    base10: document.getElementById('base10'),
    base16: document.getElementById('base16'),
};
const errorEl = document.getElementById('error-message');

const BASES = { base2: 2, base8: 8, base10: 10, base16: 16 };
const VALID = { base2: /^-?[01]*$/, base8: /^-?[0-7]*$/, base10: /^-?[0-9]*$/, base16: /^-?[0-9a-fA-F]*$/ };

let updating = false;

Object.keys(inputs).forEach(key => {
    inputs[key].addEventListener('input', () => {
        if (updating) return;
        const val = inputs[key].value.trim();
        if (!val || val === '-') {
            // clear others
            Object.keys(inputs).forEach(k => { if (k !== key) inputs[k].value = ''; });
            errorEl.classList.add('hidden');
            return;
        }
        if (!VALID[key].test(val)) {
            errorEl.textContent = `Invalid ${BASES[key]}-base value`;
            errorEl.classList.remove('hidden');
            return;
        }
        try {
            const dec = parseInt(val, BASES[key]);
            if (isNaN(dec)) throw new Error();
            updating = true;
            Object.keys(inputs).forEach(k => {
                if (k !== key) inputs[k].value = dec.toString(BASES[k]).toUpperCase();
            });
            updating = false;
            errorEl.classList.add('hidden');
        } catch {
            errorEl.textContent = 'Invalid number';
            errorEl.classList.remove('hidden');
        }
    });
});

// Copy buttons
document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const inp = document.getElementById(btn.dataset.target);
        if (!inp || !inp.value) return;
        navigator.clipboard.writeText(inp.value).then(() => {
            btn.style.borderColor = '#6366f1';
            setTimeout(() => btn.style.borderColor = '', 1200);
        });
    });
});
