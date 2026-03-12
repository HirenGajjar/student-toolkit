const jsonInput = document.getElementById('json-input');
const jsonOutput = document.getElementById('json-output');
const errorEl = document.getElementById('error-message');
const statusBadge = document.getElementById('status-badge');

function syntaxHighlight(json) {
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, match => {
        if (/^"/.test(match)) {
            if (/:$/.test(match)) return `<span class="json-key">${match}</span>`;
            return `<span class="json-string">${match}</span>`;
        }
        if (/true|false/.test(match)) return `<span class="json-bool">${match}</span>`;
        if (/null/.test(match)) return `<span class="json-null">${match}</span>`;
        return `<span class="json-number">${match}</span>`;
    });
}

function format() {
    const val = jsonInput.value.trim();
    errorEl.classList.add('hidden');
    statusBadge.classList.add('hidden');
    if (!val) { jsonOutput.innerHTML = ''; return; }
    try {
        const parsed = JSON.parse(val);
        const formatted = JSON.stringify(parsed, null, 2);
        jsonOutput.innerHTML = syntaxHighlight(formatted);
        statusBadge.textContent = '✓ Valid JSON';
        statusBadge.className = 'text-xs px-2 py-0.5 rounded-full bg-green-500/15 text-green-400';
        statusBadge.classList.remove('hidden');
    } catch (e) {
        jsonOutput.innerHTML = '';
        statusBadge.textContent = '✗ Invalid JSON';
        statusBadge.className = 'text-xs px-2 py-0.5 rounded-full bg-red-500/15 text-red-400';
        statusBadge.classList.remove('hidden');
        errorEl.textContent = e.message;
        errorEl.classList.remove('hidden');
    }
}

jsonInput.addEventListener('input', format);

document.getElementById('copy-btn').addEventListener('click', () => {
    navigator.clipboard.writeText(jsonOutput.innerText).then(() => {
        document.getElementById('copy-btn').textContent = 'Copied!';
        setTimeout(() => document.getElementById('copy-btn').textContent = 'Copy', 1500);
    });
});

document.getElementById('minify-btn').addEventListener('click', () => {
    try {
        const parsed = JSON.parse(jsonInput.value);
        jsonInput.value = JSON.stringify(parsed);
        format();
    } catch {}
});

document.getElementById('clear-btn').addEventListener('click', () => {
    jsonInput.value = ''; jsonOutput.innerHTML = '';
    statusBadge.classList.add('hidden'); errorEl.classList.add('hidden');
});
