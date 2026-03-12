let cards = JSON.parse(localStorage.getItem('flashcards') || '[]');
let deck = [];
let currentIndex = 0;
let flipped = false;

const tabStudy = document.getElementById('tab-study');
const tabEdit = document.getElementById('tab-edit');
const studyView = document.getElementById('study-view');
const editView = document.getElementById('edit-view');
const deckEmpty = document.getElementById('deck-empty');
const studyArea = document.getElementById('study-area');
const flashcard = document.getElementById('flashcard');
const flashcardInner = document.getElementById('flashcard-inner');
const cardFront = document.getElementById('card-front');
const cardBack = document.getElementById('card-back');
const cardProgress = document.getElementById('card-progress');
const cardsList = document.getElementById('cards-list');
const addCardBtn = document.getElementById('add-card-btn');

const ACTIVE = 'px-4 py-2 rounded-xl text-sm font-medium border border-accent bg-accent/10 text-white';
const INACT = 'px-4 py-2 rounded-xl text-sm font-medium border border-border text-zinc-400 hover:border-accent/50';

function save() { localStorage.setItem('flashcards', JSON.stringify(cards)); }

function showView(view) {
    tabStudy.className = view === 'study' ? ACTIVE : INACT;
    tabEdit.className = view === 'edit' ? ACTIVE : INACT;
    studyView.hidden = view !== 'study';
    editView.hidden = view !== 'edit';
    if (view === 'study') loadDeck();
    else renderEditList();
}

function loadDeck() {
    deck = [...cards];
    currentIndex = 0;
    deckEmpty.hidden = deck.length > 0;
    studyArea.classList.toggle('hidden', deck.length === 0);
    if (deck.length > 0) showCard();
}

function showCard() {
    const card = deck[currentIndex];
    cardFront.textContent = card.front;
    cardBack.textContent = card.back;
    flashcardInner.classList.remove('flipped');
    flipped = false;
    cardProgress.textContent = `${currentIndex + 1} / ${deck.length}`;
    document.getElementById('prev-btn').disabled = currentIndex === 0;
    document.getElementById('next-btn').disabled = currentIndex === deck.length - 1;
}

flashcard.addEventListener('click', () => {
    flashcardInner.classList.toggle('flipped');
    flipped = !flipped;
});

document.getElementById('next-btn').addEventListener('click', () => {
    if (currentIndex < deck.length - 1) { currentIndex++; showCard(); }
});
document.getElementById('prev-btn').addEventListener('click', () => {
    if (currentIndex > 0) { currentIndex--; showCard(); }
});
document.getElementById('shuffle-btn').addEventListener('click', () => {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    currentIndex = 0; showCard();
});
document.getElementById('restart-btn').addEventListener('click', () => { currentIndex = 0; showCard(); });

// Edit view
function renderEditList() {
    cardsList.innerHTML = '';
    if (cards.length === 0) {
        cardsList.innerHTML = '<p class="text-zinc-600 text-sm">No cards yet.</p>';
        return;
    }
    cards.forEach((card, i) => {
        const div = document.createElement('div');
        div.className = 'bg-surface border border-border rounded-xl overflow-hidden';
        div.innerHTML = `
            <div class="grid grid-cols-[1fr_1fr_40px]">
                <textarea rows="2" placeholder="Question" data-index="${i}" data-field="front"
                    class="bg-transparent p-3 text-sm text-zinc-200 outline-none resize-none placeholder-zinc-700 focus:bg-white/[.02]">${card.front}</textarea>
                <textarea rows="2" placeholder="Answer" data-index="${i}" data-field="back"
                    class="bg-transparent border-l border-border p-3 text-sm text-zinc-200 outline-none resize-none placeholder-zinc-700 focus:bg-white/[.02]">${card.back}</textarea>
                <button data-index="${i}" data-action="delete" class="text-zinc-700 hover:text-red-400 transition-colors flex items-center justify-center border-l border-border">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>`;
        cardsList.appendChild(div);
    });
}

cardsList.addEventListener('input', e => {
    const el = e.target;
    const idx = parseInt(el.dataset.index), field = el.dataset.field;
    if (!isNaN(idx) && field) { cards[idx][field] = el.value; save(); }
});
cardsList.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="delete"]');
    if (!btn) return;
    cards.splice(parseInt(btn.dataset.index), 1);
    save(); renderEditList();
});

addCardBtn.addEventListener('click', () => {
    cards.push({ front: '', back: '' });
    save(); renderEditList();
    const textareas = cardsList.querySelectorAll('textarea');
    if (textareas.length >= 2) textareas[textareas.length - 2].focus();
});

tabStudy.addEventListener('click', () => showView('study'));
tabEdit.addEventListener('click', () => showView('edit'));

// Keyboard navigation
document.addEventListener('keydown', e => {
    if (studyView.hidden || document.activeElement.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight') document.getElementById('next-btn').click();
    else if (e.key === 'ArrowLeft') document.getElementById('prev-btn').click();
    else if (e.key === ' ') { e.preventDefault(); flashcard.click(); }
});

showView('study');
