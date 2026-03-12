let mode = 'deadline'; // 'deadline' or 'duration'
let intervalId = null;
let targetMs = null;
let remainMs = null;
let running = false;
let savedCountdowns = JSON.parse(localStorage.getItem('countdowns') || '[]');

const tabDeadline = document.getElementById('tab-deadline');
const tabDuration = document.getElementById('tab-duration');
const deadlinePanel = document.getElementById('deadline-panel');
const durationPanel = document.getElementById('duration-panel');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const doneMsg = document.getElementById('done-message');

const ACTIVE = 'px-4 py-2 rounded-xl text-sm font-medium border border-accent bg-accent/10 text-white';
const INACT = 'px-4 py-2 rounded-xl text-sm font-medium border border-border text-zinc-400 hover:border-accent/50';

function setMode(m) {
    mode = m;
    tabDeadline.className = m === 'deadline' ? ACTIVE : INACT;
    tabDuration.className = m === 'duration' ? ACTIVE : INACT;
    deadlinePanel.hidden = m !== 'deadline';
    durationPanel.hidden = m !== 'duration';
    reset();
}
tabDeadline.addEventListener('click', () => setMode('deadline'));
tabDuration.addEventListener('click', () => setMode('duration'));

function pad(n) { return String(Math.floor(n)).padStart(2, '0'); }

function updateDisplay(ms) {
    if (ms <= 0) { ms = 0; }
    const totalSec = Math.floor(ms / 1000);
    const s = totalSec % 60;
    const m = Math.floor(totalSec / 60) % 60;
    const h = Math.floor(totalSec / 3600) % 24;
    const d = Math.floor(totalSec / 86400);
    document.getElementById('d-days').textContent = pad(d);
    document.getElementById('d-hours').textContent = pad(h);
    document.getElementById('d-minutes').textContent = pad(m);
    document.getElementById('d-seconds').textContent = pad(s);

    // Urgency color
    const sec = document.getElementById('d-seconds');
    if (ms > 0 && ms < 60000) sec.style.color = '#ef4444';
    else if (ms > 0 && ms < 300000) sec.style.color = '#f97316';
    else sec.style.color = '#6366f1';
}

function tick() {
    if (mode === 'deadline') {
        remainMs = targetMs - Date.now();
    } else {
        remainMs -= 1000;
    }
    if (remainMs <= 0) {
        clearInterval(intervalId);
        intervalId = null;
        running = false;
        updateDisplay(0);
        doneMsg.hidden = false;
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('⏰ Time\'s up!', { body: document.getElementById('event-label').value || 'Countdown finished' });
        }
        return;
    }
    updateDisplay(remainMs);
}

function start() {
    doneMsg.hidden = true;
    if (mode === 'deadline') {
        const dlVal = document.getElementById('deadline-input').value;
        if (!dlVal) return;
        targetMs = new Date(dlVal).getTime();
        remainMs = targetMs - Date.now();
        if (remainMs <= 0) { updateDisplay(0); doneMsg.hidden = false; return; }
    } else {
        if (!remainMs) {
            const h = parseInt(document.getElementById('dur-hours').value) || 0;
            const m = parseInt(document.getElementById('dur-minutes').value) || 0;
            const s = parseInt(document.getElementById('dur-seconds').value) || 0;
            remainMs = (h * 3600 + m * 60 + s) * 1000;
            if (remainMs <= 0) return;
        }
    }
    running = true;
    startBtn.hidden = true;
    pauseBtn.hidden = false;
    updateDisplay(remainMs);
    intervalId = setInterval(tick, 1000);
    const label = document.getElementById('event-label').value;
    document.getElementById('event-name-display').textContent = label;
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
}

function pause() {
    if (running) { clearInterval(intervalId); running = false; pauseBtn.textContent = 'Resume'; }
    else { intervalId = setInterval(tick, 1000); running = true; pauseBtn.textContent = 'Pause'; }
}

function reset() {
    clearInterval(intervalId); intervalId = null; running = false;
    remainMs = null; targetMs = null;
    updateDisplay(0);
    startBtn.hidden = false;
    pauseBtn.hidden = true;
    pauseBtn.textContent = 'Pause';
    doneMsg.hidden = true;
}

startBtn.addEventListener('click', start);
pauseBtn.addEventListener('click', pause);
resetBtn.addEventListener('click', reset);

// Set default deadline to now + 1 hour
const now = new Date();
now.setHours(now.getHours() + 1, 0, 0, 0);
document.getElementById('deadline-input').value = now.toISOString().slice(0, 16);

updateDisplay(0);
