const UNITS = {
    length: {
        name: 'Length',
        base: 'm',
        units: { m: 1, km: 1e3, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254, nm: 1e-9, µm: 1e-6 }
    },
    mass: {
        name: 'Mass',
        base: 'kg',
        units: { kg: 1, g: 0.001, mg: 1e-6, lb: 0.453592, oz: 0.0283495, t: 1000, µg: 1e-9 }
    },
    temperature: { name: 'Temperature', special: true },
    speed: {
        name: 'Speed',
        base: 'm/s',
        units: { 'm/s': 1, 'km/h': 1/3.6, 'mph': 0.44704, 'knot': 0.514444, 'ft/s': 0.3048, 'mach': 340.29 }
    },
    area: {
        name: 'Area',
        base: 'm²',
        units: { 'm²': 1, 'km²': 1e6, 'cm²': 1e-4, 'mm²': 1e-6, 'hectare': 1e4, 'acre': 4046.86, 'ft²': 0.092903, 'in²': 0.00064516, 'mi²': 2.59e6 }
    },
    volume: {
        name: 'Volume',
        base: 'L',
        units: { L: 1, mL: 0.001, m³: 1000, cm³: 0.001, 'fl oz': 0.0295735, cup: 0.236588, pint: 0.473176, quart: 0.946353, gallon: 3.78541, 'ft³': 28.3168 }
    },
    time: {
        name: 'Time',
        base: 's',
        units: { s: 1, ms: 0.001, µs: 1e-6, min: 60, h: 3600, day: 86400, week: 604800, month: 2629800, year: 31557600, decade: 3.15576e8 }
    },
    data: {
        name: 'Data',
        base: 'B',
        units: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1.099511628e12, bit: 0.125, Kbit: 128, Mbit: 131072, Gbit: 134217728 }
    },
    pressure: {
        name: 'Pressure',
        base: 'Pa',
        units: { Pa: 1, kPa: 1000, MPa: 1e6, bar: 1e5, mbar: 100, atm: 101325, psi: 6894.76, mmHg: 133.322, torr: 133.322 }
    },
};

const TEMP_CONV = {
    'C': { to: { 'F': v => v*9/5+32, 'K': v => v+273.15, 'C': v => v, 'R': v => (v+273.15)*9/5 }},
    'F': { to: { 'C': v => (v-32)*5/9, 'K': v => (v-32)*5/9+273.15, 'F': v => v, 'R': v => v+459.67 }},
    'K': { to: { 'C': v => v-273.15, 'F': v => (v-273.15)*9/5+32, 'K': v => v, 'R': v => v*9/5 }},
    'R': { to: { 'C': v => (v-491.67)*5/9, 'F': v => v-459.67, 'K': v => v*5/9, 'R': v => v }},
};
const TEMP_UNITS = ['C', 'F', 'K', 'R'];

let currentCat = 'length';

const fromUnit = document.getElementById('from-unit');
const toUnit = document.getElementById('to-unit');
const fromVal = document.getElementById('from-val');
const result = document.getElementById('result');
const formula = document.getElementById('formula');

function populateSelects(cat) {
    fromUnit.innerHTML = '';
    toUnit.innerHTML = '';
    const units = cat === 'temperature' ? TEMP_UNITS : Object.keys(UNITS[cat].units);
    units.forEach((u, i) => {
        fromUnit.add(new Option(u, u));
        toUnit.add(new Option(u, u));
    });
    if (units.length > 1) toUnit.selectedIndex = 1;
}

function convert() {
    const val = parseFloat(fromVal.value);
    if (isNaN(val)) { result.textContent = '—'; formula.textContent = ''; return; }
    const from = fromUnit.value, to = toUnit.value;

    let res;
    if (currentCat === 'temperature') {
        res = TEMP_CONV[from]?.to[to]?.(val);
        formula.textContent = `${val} ${from} → ${to}`;
    } else {
        const cat = UNITS[currentCat];
        const inBase = val * cat.units[from];
        res = inBase / cat.units[to];
        formula.textContent = `1 ${from} = ${(cat.units[from]/cat.units[to]).toPrecision(6)} ${to}`;
    }

    if (res === undefined) { result.textContent = '—'; return; }
    result.textContent = `${+res.toPrecision(10)} ${to}`;
}

document.getElementById('category-tabs').addEventListener('click', e => {
    const btn = e.target.closest('.cat-tab');
    if (!btn) return;
    currentCat = btn.dataset.cat;
    document.querySelectorAll('.cat-tab').forEach(b => {
        b.className = 'cat-tab px-3 py-1.5 rounded-lg text-sm border border-border text-zinc-400 hover:border-accent/50';
    });
    btn.className = 'cat-tab px-3 py-1.5 rounded-lg text-sm border border-accent bg-accent/10 text-white';
    populateSelects(currentCat);
    convert();
});

fromUnit.addEventListener('change', convert);
toUnit.addEventListener('change', convert);
fromVal.addEventListener('input', convert);

populateSelects('length');
convert();
