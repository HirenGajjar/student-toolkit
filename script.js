document.addEventListener('DOMContentLoaded', () => {
    const searchBox = document.getElementById('search-box');
    // Only select tool cards that are actually links (implemented tools)
    const allToolCards = document.querySelectorAll('.tool-card');

    const tools = Array.from(allToolCards).map((card, index) => {
        card.setAttribute('data-index', index);
        const title = card.querySelector('p:first-of-type')?.textContent.trim() || '';
        const desc = card.querySelector('p:last-of-type')?.textContent.trim() || '';
        return { index, title, description: desc };
    });

    const fuse = new Fuse(tools, {
        keys: ['title', 'description'],
        threshold: 0.4,
    });

    searchBox.addEventListener('input', (e) => {
        const term = e.target.value.trim();

        if (!term) {
            allToolCards.forEach(card => card.classList.remove('hidden'));
            // Also show all section headings
            document.querySelectorAll('section').forEach(s => s.classList.remove('hidden'));
            return;
        }

        const results = fuse.search(term);
        const visibleIndices = new Set(results.map(r => r.item.index));

        allToolCards.forEach(card => {
            const idx = parseInt(card.getAttribute('data-index'), 10);
            if (visibleIndices.has(idx)) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });

        // Hide sections that have no visible cards
        document.querySelectorAll('section').forEach(section => {
            const visibleCards = section.querySelectorAll('.tool-card:not(.hidden)');
            section.classList.toggle('hidden', visibleCards.length === 0);
        });
    });
});
