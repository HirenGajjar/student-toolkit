const input = document.getElementById('numbers-input');
const resultsGrid = document.getElementById('results-grid');
const errorEl = document.getElementById('error-message');

function parseNumbers(raw) {
    return raw.split(/[\s,;]+/).map(s => s.trim()).filter(s => s !== '').map(s => {
        const n = parseFloat(s);
        if (isNaN(n)) throw new Error(`"${s}" is not a valid number`);
        return n;
    });
}

function median(sorted) {
    const m = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[m-1] + sorted[m]) / 2 : sorted[m];
}

function mode(nums) {
    const freq = {};
    nums.forEach(n => freq[n] = (freq[n] || 0) + 1);
    const max = Math.max(...Object.values(freq));
    const modes = Object.keys(freq).filter(k => freq[k] === max);
    if (modes.length === nums.length) return 'none';
    return modes.join(', ');
}

function quartile(sorted, q) {
    const pos = (sorted.length - 1) * q;
    const lo = Math.floor(pos), hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function fmt(n) {
    if (typeof n !== 'number') return n;
    return +n.toPrecision(8);
}

function calculate() {
    const raw = input.value.trim();
    if (!raw) { resultsGrid.classList.add('hidden'); errorEl.classList.add('hidden'); return; }
    try {
        const nums = parseNumbers(raw);
        if (nums.length === 0) { resultsGrid.classList.add('hidden'); return; }
        const sorted = [...nums].sort((a, b) => a - b);
        const n = nums.length;
        const sum = nums.reduce((a, b) => a + b, 0);
        const mean = sum / n;
        const variance = nums.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
        const stdev = Math.sqrt(variance);

        document.getElementById('stat-count').textContent = n;
        document.getElementById('stat-sum').textContent = fmt(sum);
        document.getElementById('stat-mean').textContent = fmt(mean);
        document.getElementById('stat-median').textContent = fmt(median(sorted));
        document.getElementById('stat-mode').textContent = mode(nums);
        document.getElementById('stat-range').textContent = fmt(sorted[n-1] - sorted[0]);
        document.getElementById('stat-stdev').textContent = fmt(stdev);
        document.getElementById('stat-variance').textContent = fmt(variance);
        document.getElementById('stat-min').textContent = sorted[0];
        document.getElementById('stat-max').textContent = sorted[n-1];
        document.getElementById('stat-q1').textContent = fmt(quartile(sorted, 0.25));
        document.getElementById('stat-q3').textContent = fmt(quartile(sorted, 0.75));

        resultsGrid.classList.remove('hidden');
        errorEl.classList.add('hidden');
    } catch (e) {
        resultsGrid.classList.add('hidden');
        errorEl.textContent = e.message;
        errorEl.classList.remove('hidden');
    }
}

input.addEventListener('input', calculate);
