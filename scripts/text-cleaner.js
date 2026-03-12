const textInput = document.getElementById('text-input');
const textOutput = document.getElementById('text-output');
const copyBtn = document.getElementById('copy-btn');

const opts = {
    spaces: document.getElementById('opt-spaces'),
    lines: document.getElementById('opt-lines'),
    smart: document.getElementById('opt-smart'),
    dashes: document.getElementById('opt-dashes'),
    html: document.getElementById('opt-html'),
    trim: document.getElementById('opt-trim'),
    unicode: document.getElementById('opt-unicode'),
    tabs: document.getElementById('opt-tabs'),
    linebreak: document.getElementById('opt-linebreak'),
};

function clean(text) {
    if (opts.html.checked) text = text.replace(/<[^>]+>/g, '');
    if (opts.smart.checked) text = text
        .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
        .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
        .replace(/\u2026/g, '...')
        .replace(/\u2013/g, '-')
        .replace(/\u2014/g, '--');
    if (opts.dashes.checked) text = text.replace(/\u2013|\u2014/g, '-');
    if (opts.tabs.checked) text = text.replace(/\t/g, '    ');
    if (opts.trim.checked) text = text.split('\n').map(l => l.trim()).join('\n');
    if (opts.spaces.checked) text = text.replace(/[ \t]{2,}/g, ' ');
    if (opts.lines.checked) text = text.replace(/\n{3,}/g, '\n\n');
    if (opts.unicode.checked) text = text.replace(/[^\x00-\x7F]/g, '');
    if (opts.linebreak.checked) text = text.replace(/\n+/g, ' ').trim();
    return text;
}

function update() {
    textOutput.textContent = clean(textInput.value);
}

textInput.addEventListener('input', update);
Object.values(opts).forEach(el => el.addEventListener('change', update));

copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(textOutput.textContent).then(() => {
        copyBtn.textContent = 'Copied!';
        setTimeout(() => copyBtn.textContent = 'Copy', 1500);
    });
});
