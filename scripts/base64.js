let mode = 'encode';
const tabEncode = document.getElementById('tab-encode');
const tabDecode = document.getElementById('tab-decode');
const tabFile = document.getElementById('tab-file');
const textPanel = document.getElementById('text-panel');
const filePanel = document.getElementById('file-panel');
const textInput = document.getElementById('text-input');
const textOutput = document.getElementById('text-output');
const inputLabel = document.getElementById('input-label');
const outputLabel = document.getElementById('output-label');
const copyOutput = document.getElementById('copy-output');
const errorEl = document.getElementById('error-message');

const ACTIVE = 'px-4 py-2 rounded-xl text-sm font-medium border border-accent bg-accent/10 text-white';
const INACT = 'px-4 py-2 rounded-xl text-sm font-medium border border-border text-zinc-400 hover:border-accent/50';

function setMode(m) {
    mode = m;
    tabEncode.className = m === 'encode' ? ACTIVE : INACT;
    tabDecode.className = m === 'decode' ? ACTIVE : INACT;
    tabFile.className = m === 'file' ? ACTIVE : INACT;
    textPanel.hidden = m === 'file';
    filePanel.hidden = m !== 'file';
    if (m === 'encode') { inputLabel.textContent = 'Plain Text'; outputLabel.textContent = 'Base64'; }
    else if (m === 'decode') { inputLabel.textContent = 'Base64 String'; outputLabel.textContent = 'Decoded Text'; }
    textInput.value = ''; textOutput.value = '';
    errorEl.classList.add('hidden');
}

tabEncode.addEventListener('click', () => setMode('encode'));
tabDecode.addEventListener('click', () => setMode('decode'));
tabFile.addEventListener('click', () => setMode('file'));

textInput.addEventListener('input', () => {
    const val = textInput.value;
    errorEl.classList.add('hidden');
    try {
        if (mode === 'encode') {
            textOutput.value = btoa(unescape(encodeURIComponent(val)));
        } else {
            textOutput.value = decodeURIComponent(escape(atob(val.trim())));
        }
    } catch (e) {
        textOutput.value = '';
        if (val) { errorEl.textContent = mode === 'decode' ? 'Invalid Base64 string.' : 'Encoding error.'; errorEl.classList.remove('hidden'); }
    }
});

copyOutput.addEventListener('click', () => {
    if (!textOutput.value) return;
    navigator.clipboard.writeText(textOutput.value).then(() => { copyOutput.textContent = 'Copied!'; setTimeout(() => copyOutput.textContent = 'Copy', 1500); });
});

// File input
const fileInput = document.getElementById('file-input-b64');
const fileDrop = document.getElementById('file-drop');
const fileBrowse = document.getElementById('file-browse-trigger');
const fileResult = document.getElementById('file-result');
const fileOutputEl = document.getElementById('file-output');
const fileNameEl = document.getElementById('file-name');
const copyFileB64 = document.getElementById('copy-file-b64');
const downloadFileB64 = document.getElementById('download-file-b64');

fileBrowse.addEventListener('click', () => fileInput.click());
fileDrop.addEventListener('dragover', e => { e.preventDefault(); fileDrop.classList.add('border-accent'); });
fileDrop.addEventListener('dragleave', () => fileDrop.classList.remove('border-accent'));
fileDrop.addEventListener('drop', e => { e.preventDefault(); fileDrop.classList.remove('border-accent'); if (e.dataTransfer.files[0]) encodeFile(e.dataTransfer.files[0]); });
fileInput.addEventListener('change', () => { if (fileInput.files[0]) encodeFile(fileInput.files[0]); });

function encodeFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
        const b64 = reader.result.split(',')[1];
        fileNameEl.textContent = `${file.name} (${(file.size/1024).toFixed(1)} KB)`;
        fileOutputEl.value = `data:${file.type};base64,${b64}`;
        fileResult.hidden = false;
        copyFileB64.onclick = () => navigator.clipboard.writeText(fileOutputEl.value).then(() => { copyFileB64.textContent='Copied!'; setTimeout(()=>copyFileB64.textContent='Copy',1500); });
        downloadFileB64.onclick = () => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([fileOutputEl.value], {type:'text/plain'}));
            a.download = file.name + '.b64.txt'; a.click();
        };
    };
    reader.readAsDataURL(file);
}
