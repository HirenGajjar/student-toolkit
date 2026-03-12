let expr = '';
let lastResult = null;
let isDeg = true;
let justEvaluated = false;
const display = document.getElementById('display');
const exprEl = document.getElementById('expression');
const historyList = document.getElementById('history-list');

// Factorial
Math.factorial = n => {
    n = Math.floor(Math.abs(n));
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
};

function updateDisplay() {
    display.textContent = expr || '0';
    exprEl.textContent = '';
}

function press(val) {
    if (justEvaluated && /[0-9.]/.test(val)) {
        expr = val;
        justEvaluated = false;
    } else if (justEvaluated && /[+\-*/]/.test(val)) {
        expr = (lastResult !== null ? lastResult.toString() : '0') + val;
        justEvaluated = false;
    } else {
        expr += val;
        justEvaluated = false;
    }
    updateDisplay();
}

function evaluate() {
    if (!expr) return;
    try {
        let evalExpr = expr;
        if (isDeg) {
            // Convert trig args from degrees
            evalExpr = evalExpr
                .replace(/Math\.sin\(/g, 'Math.sin(Math.PI/180*')
                .replace(/Math\.cos\(/g, 'Math.cos(Math.PI/180*')
                .replace(/Math\.tan\(/g, 'Math.tan(Math.PI/180*')
                .replace(/Math\.asin\(/g, '(180/Math.PI)*Math.asin(')
                .replace(/Math\.acos\(/g, '(180/Math.PI)*Math.acos(')
                .replace(/Math\.atan\(/g, '(180/Math.PI)*Math.atan(');
        }
        const result = Function('"use strict"; return (' + evalExpr + ')')();
        if (!isFinite(result)) throw new Error('Infinity');
        const rounded = +parseFloat(result.toPrecision(12));
        exprEl.textContent = expr + ' =';
        addHistory(expr + ' = ' + rounded);
        lastResult = rounded;
        expr = rounded.toString();
        display.textContent = rounded;
        justEvaluated = true;
    } catch (e) {
        display.textContent = 'Error';
        exprEl.textContent = '';
        expr = '';
    }
}

function addHistory(entry) {
    const li = document.createElement('li');
    li.textContent = entry;
    historyList.prepend(li);
    while (historyList.children.length > 10) historyList.lastChild.remove();
}

// Button handler
document.querySelectorAll('.calc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const val = btn.dataset.val;
        const action = btn.dataset.action;
        if (action === 'clear') { expr = ''; justEvaluated = false; lastResult = null; updateDisplay(); exprEl.textContent = ''; }
        else if (action === 'del') { expr = expr.slice(0, -1); updateDisplay(); }
        else if (action === 'evaluate') evaluate();
        else if (action === 'sign') {
            if (expr.startsWith('-')) expr = expr.slice(1);
            else expr = '-' + expr;
            updateDisplay();
        }
        else if (action === 'reciprocal') {
            try { const r = Function('"use strict"; return 1/(' + expr + ')')(); expr = r.toString(); updateDisplay(); } catch {}
        }
        else if (val === ',') { /* EXP placeholder */ }
        else if (val) press(val);
    });
});

// Mode toggles
document.getElementById('mode-deg').addEventListener('click', () => {
    isDeg = true;
    document.getElementById('mode-deg').className = 'px-3 py-1 text-xs rounded-lg bg-accent text-white font-medium';
    document.getElementById('mode-rad').className = 'px-3 py-1 text-xs rounded-lg border border-border text-zinc-500 font-medium';
});
document.getElementById('mode-rad').addEventListener('click', () => {
    isDeg = false;
    document.getElementById('mode-rad').className = 'px-3 py-1 text-xs rounded-lg bg-accent text-white font-medium';
    document.getElementById('mode-deg').className = 'px-3 py-1 text-xs rounded-lg border border-border text-zinc-500 font-medium';
});
document.getElementById('clear-history').addEventListener('click', () => historyList.innerHTML = '');

// Keyboard support
document.addEventListener('keydown', e => {
    if (e.key >= '0' && e.key <= '9') press(e.key);
    else if ('+-*/.()'.includes(e.key)) press(e.key);
    else if (e.key === 'Enter' || e.key === '=') evaluate();
    else if (e.key === 'Backspace') { expr = expr.slice(0, -1); updateDisplay(); }
    else if (e.key === 'Escape') { expr = ''; updateDisplay(); }
});
