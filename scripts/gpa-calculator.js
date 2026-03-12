// GPA scales
const GRADES_4 = { 'A+': 4.0, 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'D-': 0.7, 'F': 0.0 };
const GRADES_10 = { 'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'P': 4, 'F': 0 };

let scale = 4;
let gradeMap = GRADES_4;
let courses = [];
let nextId = 1;

function gradeOptions() {
    return Object.keys(gradeMap).map(g => `<option value="${g}">${g}</option>`).join('');
}

function addCourse(name='', grade='', credits='') {
    const id = nextId++;
    courses.push({ id, name, grade: grade || Object.keys(gradeMap)[0], credits: parseFloat(credits) || 3 });
    renderCourses();
    updateGPA();
}

function renderCourses() {
    const list = document.getElementById('courses-list');
    list.innerHTML = '';
    courses.forEach(c => {
        const row = document.createElement('div');
        row.className = 'grid grid-cols-[1fr_120px_100px_40px] gap-0 border-b border-border last:border-b-0';
        row.innerHTML = `
            <input value="${c.name}" placeholder="e.g. Calculus" data-id="${c.id}" data-field="name"
                class="bg-transparent px-4 py-3 text-sm text-zinc-200 outline-none focus:bg-white/[.02] placeholder-zinc-700">
            <select data-id="${c.id}" data-field="grade"
                class="bg-transparent px-4 py-3 text-sm text-zinc-200 outline-none focus:bg-white/[.02] border-l border-border">
                ${Object.keys(gradeMap).map(g => `<option value="${g}" ${g===c.grade?'selected':''}>${g}</option>`).join('')}
            </select>
            <input type="number" value="${c.credits}" min="0" step="0.5" data-id="${c.id}" data-field="credits"
                class="bg-transparent border-l border-border px-4 py-3 text-sm text-zinc-200 outline-none focus:bg-white/[.02]">
            <button data-id="${c.id}" data-action="delete"
                class="text-zinc-700 hover:text-red-400 transition-colors flex items-center justify-center border-l border-border">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>`;
        list.appendChild(row);
    });
}

function updateGPA() {
    let totalPoints = 0, totalCredits = 0;
    courses.forEach(c => {
        const pts = gradeMap[c.grade];
        if (pts !== undefined && c.credits > 0) {
            totalPoints += pts * c.credits;
            totalCredits += c.credits;
        }
    });
    const gpa = totalCredits ? totalPoints / totalCredits : null;
    document.getElementById('gpa-result').textContent = gpa !== null ? gpa.toFixed(2) : '—';
    document.getElementById('total-credits').textContent = totalCredits;
    
    if (gpa !== null) {
        let label = '';
        if (scale === 4) {
            if (gpa >= 3.7) label = 'Excellent';
            else if (gpa >= 3.0) label = 'Good standing';
            else if (gpa >= 2.0) label = 'Satisfactory';
            else label = 'Below average';
        } else {
            if (gpa >= 8.5) label = 'Distinction';
            else if (gpa >= 7) label = 'First Class';
            else if (gpa >= 6) label = 'Second Class';
            else label = 'Pass';
        }
        document.getElementById('gpa-label').textContent = label;
    }
}

// Event delegation
document.getElementById('courses-list').addEventListener('change', e => {
    const el = e.target;
    const id = parseInt(el.dataset.id);
    const field = el.dataset.field;
    if (!id || !field) return;
    const course = courses.find(c => c.id === id);
    if (!course) return;
    if (field === 'credits') course.credits = parseFloat(el.value) || 0;
    else course[field] = el.value;
    updateGPA();
});
document.getElementById('courses-list').addEventListener('input', e => {
    const el = e.target;
    const id = parseInt(el.dataset.id);
    const field = el.dataset.field;
    if (!id || !field) return;
    const course = courses.find(c => c.id === id);
    if (!course) return;
    if (field === 'name') course.name = el.value;
    updateGPA();
});
document.getElementById('courses-list').addEventListener('click', e => {
    const btn = e.target.closest('[data-action="delete"]');
    if (!btn) return;
    const id = parseInt(btn.dataset.id);
    courses = courses.filter(c => c.id !== id);
    renderCourses(); updateGPA();
});

document.getElementById('add-course-btn').addEventListener('click', () => addCourse());

document.getElementById('scale-4').addEventListener('click', () => {
    scale = 4; gradeMap = GRADES_4;
    document.getElementById('scale-4').className = 'px-4 py-2 rounded-xl text-sm font-medium border border-accent bg-accent/10 text-white';
    document.getElementById('scale-10').className = 'px-4 py-2 rounded-xl text-sm font-medium border border-border text-zinc-400 hover:border-accent/50';
    renderCourses(); updateGPA();
});
document.getElementById('scale-10').addEventListener('click', () => {
    scale = 10; gradeMap = GRADES_10;
    document.getElementById('scale-10').className = 'px-4 py-2 rounded-xl text-sm font-medium border border-accent bg-accent/10 text-white';
    document.getElementById('scale-4').className = 'px-4 py-2 rounded-xl text-sm font-medium border border-border text-zinc-400 hover:border-accent/50';
    renderCourses(); updateGPA();
});

// Init with 3 sample courses
addCourse('Mathematics', 'A', 4);
addCourse('Physics', 'B+', 3);
addCourse('English', 'A-', 2);
