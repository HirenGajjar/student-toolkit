const LOREM_WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');

function randWord() { return LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]; }
function randSentence(minW=8, maxW=20) {
    const len = minW + Math.floor(Math.random() * (maxW - minW));
    const words = Array.from({length: len}, randWord);
    words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
    return words.join(' ') + '.';
}
function randParagraph(minS=3, maxS=7) {
    const len = minS + Math.floor(Math.random() * (maxS - minS));
    return Array.from({length: len}, randSentence).join(' ');
}

const LOREM_START = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

let currentType = 'paragraphs';

function generate() {
    const count = Math.min(50, Math.max(1, parseInt(document.getElementById('count-input').value) || 3));
    const startLorem = document.getElementById('start-lorem').checked;
    let out = '';

    if (currentType === 'paragraphs') {
        const paras = Array.from({length: count}, (_, i) => {
            const p = randParagraph();
            if (i === 0 && startLorem) return LOREM_START + ' ' + p;
            return p;
        });
        out = paras.join('\n\n');
    } else if (currentType === 'sentences') {
        const sents = Array.from({length: count}, (_, i) => {
            if (i === 0 && startLorem) return LOREM_START;
            return randSentence();
        });
        out = sents.join(' ');
    } else {
        const words = Array.from({length: count}, (_, i) => {
            if (i === 0 && startLorem) return 'lorem';
            return randWord();
        });
        out = words.join(' ');
    }

    document.getElementById('output').textContent = out;
    const wc = out.split(/\s+/).filter(Boolean).length;
    document.getElementById('word-count').textContent = `${wc.toLocaleString()} words`;
}

document.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        currentType = btn.dataset.type;
        document.querySelectorAll('.type-btn').forEach(b => b.className = 'type-btn px-3 py-1.5 rounded-lg text-sm border border-border text-zinc-400 hover:border-accent/50');
        btn.className = 'type-btn px-3 py-1.5 rounded-lg text-sm border border-accent bg-accent/10 text-white';
        generate();
    });
});

document.getElementById('count-input').addEventListener('input', generate);
document.getElementById('start-lorem').addEventListener('change', generate);
document.getElementById('refresh-btn').addEventListener('click', generate);
document.getElementById('copy-btn').addEventListener('click', () => {
    const text = document.getElementById('output').textContent;
    navigator.clipboard.writeText(text).then(() => {
        document.getElementById('copy-btn').style.borderColor = '#6366f1';
        setTimeout(() => document.getElementById('copy-btn').style.borderColor = '', 1200);
    });
});

generate();
