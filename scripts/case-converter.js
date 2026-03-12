document.addEventListener('DOMContentLoaded', () => {
    const textInput = document.getElementById('text-input');
    const outputSection = document.getElementById('output-section');
    const outputText = document.getElementById('output-text');
    const copyBtn = document.getElementById('copy-btn');

    const conversions = {
        'btn-upper': s => s.toUpperCase(),
        'btn-lower': s => s.toLowerCase(),
        'btn-title': s => s.replace(/\b\w/g, c => c.toUpperCase()),
        'btn-sentence': s => s.replace(/(^\s*\w|[.!?]\s+\w)/g, c => c.toUpperCase()).replace(/(^\s*\W*\w)/g, c => c.toUpperCase()).replace(/([.!?]\s+)(\w)/g, (_, p, c) => p + c.toUpperCase()).replace(/^([\s\S])/, c => c.toUpperCase()),
        'btn-camel': s => s.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()),
        'btn-pascal': s => s.toLowerCase().replace(/(^|[^a-zA-Z0-9]+)(.)/g, (_, __, c) => c.toUpperCase()),
        'btn-snake': s => s.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, ''),
        'btn-kebab': s => s.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        'btn-alternate': s => s.split('').map((c, i) => i % 2 === 0 ? c.toLowerCase() : c.toUpperCase()).join(''),
    };

    // Better sentence case
    conversions['btn-sentence'] = s => {
        return s.replace(/(^|[.!?]\s+)(\w)/g, (m) => m.toUpperCase());
    };

    document.querySelectorAll('.case-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const text = textInput.value;
            if (!text.trim()) return;
            const fn = conversions[btn.id];
            if (!fn) return;
            outputText.textContent = fn(text);
            outputSection.hidden = false;
        });
    });

    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(outputText.textContent).then(() => {
            copyBtn.textContent = 'Copied!';
            setTimeout(() => copyBtn.textContent = 'Copy', 1500);
        });
    });
});
