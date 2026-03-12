const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const browseBtn = document.getElementById('browse-btn');
const tableWrap = document.getElementById('table-wrap');
const table = document.getElementById('csv-table');
const rowCount = document.getElementById('row-count');
const csvSearch = document.getElementById('csv-search');
const fileInfo = document.getElementById('file-info');
const errorEl = document.getElementById('error-message');

let allRows = [], headers = [], sortCol = null, sortDir = 1;

dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('border-accent'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('border-accent'));
dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('border-accent'); if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]); });
browseBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => { if (fileInput.files[0]) loadFile(fileInput.files[0]); });

function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    // Auto-detect delimiter
    const firstLine = lines[0];
    const delim = firstLine.includes('\t') ? '\t' : firstLine.includes(';') ? ';' : ',';
    function parseLine(line) {
        const result = [];
        let cur = '', inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            if (line[i] === '"') { inQuotes = !inQuotes; continue; }
            if (line[i] === delim && !inQuotes) { result.push(cur); cur = ''; continue; }
            cur += line[i];
        }
        result.push(cur);
        return result;
    }
    return lines.map(parseLine);
}

function loadFile(file) {
    const reader = new FileReader();
    reader.onload = e => {
        try {
            const parsed = parseCSV(e.target.result);
            if (parsed.length < 1) throw new Error('Empty file');
            headers = parsed[0];
            allRows = parsed.slice(1);
            fileInfo.textContent = `${file.name} · ${allRows.length} rows · ${headers.length} columns`;
            dropZone.style.display = 'none';
            tableWrap.classList.remove('hidden');
            renderTable(allRows);
            errorEl.classList.add('hidden');
        } catch (err) { errorEl.textContent = err.message; errorEl.classList.remove('hidden'); }
    };
    reader.readAsText(file);
}

function renderTable(rows) {
    table.innerHTML = '';
    // Header
    const thead = table.createTHead();
    const tr = thead.insertRow();
    headers.forEach((h, i) => {
        const th = document.createElement('th');
        th.className = 'text-xs text-zinc-500 font-semibold uppercase tracking-wider';
        const arrow = sortCol === i ? (sortDir === 1 ? '↑' : '↓') : '↕';
        th.innerHTML = `${h || `Col ${i+1}`} <span class="sort-icon ${sortCol === i ? 'sorted' : ''}">${arrow}</span>`;
        th.classList.toggle('sorted', sortCol === i);
        th.addEventListener('click', () => {
            if (sortCol === i) sortDir *= -1;
            else { sortCol = i; sortDir = 1; }
            const sorted = [...allRows].sort((a, b) => {
                const av = a[i] || '', bv = b[i] || '';
                const an = parseFloat(av), bn = parseFloat(bv);
                if (!isNaN(an) && !isNaN(bn)) return (an - bn) * sortDir;
                return av.localeCompare(bv) * sortDir;
            });
            renderTable(sorted);
        });
        tr.appendChild(th);
    });
    // Rows
    const tbody = table.createTBody();
    rows.forEach(row => {
        const tr = tbody.insertRow();
        headers.forEach((_, i) => {
            const td = tr.insertCell();
            td.textContent = row[i] ?? '';
            td.className = 'text-zinc-300';
        });
    });
    rowCount.textContent = `${rows.length} rows`;
}

let searchTimer;
csvSearch.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        const q = csvSearch.value.toLowerCase();
        if (!q) { renderTable(allRows); return; }
        renderTable(allRows.filter(row => row.some(cell => (cell || '').toLowerCase().includes(q))));
    }, 150);
});
