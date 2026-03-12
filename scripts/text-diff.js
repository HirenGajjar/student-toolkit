const textA = document.getElementById('text-a');
const textB = document.getElementById('text-b');
const diffOutput = document.getElementById('diff-output');
const diffStats = document.getElementById('diff-stats');
const wordLevelChk = document.getElementById('word-level');
const ignoreCaseChk = document.getElementById('ignore-case');

// Simple LCS-based word/char diff
function lcs(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({length: m+1}, () => new Array(n+1).fill(0));
    for (let i = 1; i <= m; i++)
        for (let j = 1; j <= n; j++)
            if (a[i-1] === b[j-1]) dp[i][j] = dp[i-1][j-1] + 1;
            else dp[i][j] = Math.max(dp[i-1][j], dp[i][j-1]);

    const res = [];
    let i = m, j = n;
    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && a[i-1] === b[j-1]) { res.unshift({type:'same', val:a[i-1]}); i--; j--; }
        else if (j > 0 && (i === 0 || dp[i][j-1] >= dp[i-1][j])) { res.unshift({type:'add', val:b[j-1]}); j--; }
        else { res.unshift({type:'del', val:a[i-1]}); i--; }
    }
    return res;
}

function renderDiff() {
    let a = textA.value, b = textB.value;
    if (ignoreCaseChk.checked) { a = a.toLowerCase(); b = b.toLowerCase(); }
    const wordLevel = wordLevelChk.checked;
    const tokA = wordLevel ? a.match(/\S+|\s+/g) || [] : a.split('');
    const tokB = wordLevel ? b.match(/\S+|\s+/g) || [] : b.split('');

    if (!a && !b) { diffOutput.innerHTML = '<span class="text-zinc-700">Diff will appear here as you type…</span>'; diffStats.innerHTML = ''; return; }

    const diff = lcs(tokA, tokB);
    let added = 0, removed = 0;

    diffOutput.innerHTML = diff.map(d => {
        const esc = d.val.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>');
        if (d.type === 'add') { added++; return `<span class="diff-add">${esc}</span>`; }
        if (d.type === 'del') { removed++; return `<span class="diff-del">${esc}</span>`; }
        return `<span class="diff-same">${esc}</span>`;
    }).join('');

    diffStats.innerHTML = `
        <span class="text-xs text-green-400">+${added} added</span>
        <span class="text-xs text-red-400">−${removed} removed</span>
        <span class="text-xs text-zinc-600">${diff.filter(d=>d.type==='same').length} unchanged</span>
    `;
}

textA.addEventListener('input', renderDiff);
textB.addEventListener('input', renderDiff);
wordLevelChk.addEventListener('change', renderDiff);
ignoreCaseChk.addEventListener('change', renderDiff);
