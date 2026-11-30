import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../liquidos_guardia.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

function makeMockElement(id = "") {
    return {
        id,
        innerHTML: "",
        textContent: "",
        value: "",
        className: "",
        style: { display: "" },
        addEventListener: () => {},
        dataset: {}
    };
}

function runLiquidosGuardia(inputs = {}) {
    const mockElements = {
        'peso': makeMockElement('peso'),
        'glucosa': makeMockElement('glucosa'),
        'tipo-rn': makeMockElement('tipo-rn'),
        'liquidos-val': makeMockElement('liquidos-val'),
        'liquidos': makeMockElement('liquidos'),
        'antibioticos': makeMockElement('antibioticos'),
        'calcio': makeMockElement('calcio'),
        'na-aportes': makeMockElement('na-aportes'),
        'k-aportes': makeMockElement('k-aportes'),
        'leche-val': makeMockElement('leche-val'),
        'leche-slider': makeMockElement('leche-slider'),
        'leche-volume-calc': makeMockElement('leche-volume-calc'),

        'res-vol-total': makeMockElement('res-vol-total'),
        'res-vol-meds': makeMockElement('res-vol-meds'),
        'res-vol-leche': makeMockElement('res-vol-leche'),
        'res-leche-pct-label': makeMockElement('res-leche-pct-label'),
        'res-vol-neto': makeMockElement('res-vol-neto'),
        'res-vel-hora': makeMockElement('res-vel-hora'),
        'res-tig': makeMockElement('res-tig'),
        'tig-status-badge': makeMockElement('tig-status-badge'),
        'res-na': makeMockElement('res-na'),
        'res-k': makeMockElement('res-k'),
        'res-na-desc': makeMockElement('res-na-desc'),
        'res-k-desc': makeMockElement('res-k-desc'),
        'alerts': makeMockElement('alerts'),
        'medicalIndicationText': makeMockElement('medicalIndicationText'),
        'input-vig-display': makeMockElement('input-vig-display'),
        'themeToggle': makeMockElement('themeToggle')
    };

    // Load custom inputs
    for (const key in inputs) {
        if (mockElements[key]) {
            mockElements[key].value = String(inputs[key]);
        }
    }

    const localStorageMock = {
        store: {
            "neoCalcShare_weeks": "38",
            "neoCalcShare_weight": "1500",
            "neoCalcShare_sex": "M",
            "neoCalcShare_dol": "3"
        },
        getItem(key) { return this.store[key] || null; },
        setItem(key, val) { this.store[key] = String(val); }
    };

    const documentMock = {
        getElementById(id) { return mockElements[id] || null; },
        querySelectorAll(selector) {
            if (selector === '.calc-input') {
                return Object.values(mockElements).filter(el => ['peso', 'glucosa', 'tipo-rn', 'liquidos-val', 'antibioticos', 'calcio', 'na-aportes', 'k-aportes', 'leche-val'].includes(el.id));
            }
            if (selector === '.toggle-btn') {
                return [];
            }
            return [];
        },
        querySelector(selector) { return null; },
        addEventListener() {}
    };

    const windowMock = {
        localStorage: localStorageMock,
        document: documentMock,
        addEventListener() {},
        validateGlobalPatientData() { return true; }
    };

    const context = vm.createContext({
        window: windowMock,
        document: documentMock,
        localStorage: localStorageMock,
        validateGlobalPatientData() { return true; },
        console: console,
        setTimeout() {}
    });

    // Run the code
    vm.runInContext(jsCode, context);
    
    // Trigger calculate
    vm.runInContext("calcular();", context);

    return mockElements;
}

describe('Líquidos de Guardia — Math Calculations', () => {
    it('calculates correct total fluids, net dextrose volume, sodium, and potassium per 100ml', () => {
        const result = runLiquidosGuardia({
            'peso': 1500,        // 1500g = 1.5 kg
            'glucosa': 10,       // Dextrose 10%
            'tipo-rn': 'termino',
            'liquidos-val': 80,  // 80 mL/kg/d total -> 120 mL total fluid
            'antibioticos': 10,  // 10 mL
            'calcio': 5,         // 5 mL of Gluconato de Calcio 10%
            'na-aportes': 2,     // 2 mEq/kg/d Na -> 3 mEq total Na
            'k-aportes': 1,      // 1 mEq/kg/d K -> 1.5 mEq total K
            'leche-val': 20      // 20 mL/kg/d enteral -> 30 mL enteral
        });

        // 1. Total fluid: 1.5 * 80 = 120 mL
        assert.equal(result['res-vol-total'].textContent, '120.0 mL');

        // 2. Meds volume: 10 (antibioticos) + 5 (calcio) = 15 mL
        assert.equal(result['res-vol-meds'].textContent, '-15.0 mL');

        // 3. Leche enteral: 20 * 1.5 = 30 mL
        assert.equal(result['res-vol-leche'].textContent, '-30.0 mL');

        // 4. Net volume: 120 - 15 - 30 = 75 mL
        assert.equal(result['res-vol-neto'].textContent, '75.0 mL');

        // 5. Total IV pump rate: (net volume + calcium) / 24 = (75 + 5) / 24 = 80 / 24 = 3.33 mL/h
        assert.equal(result['res-vel-hora'].textContent, '3.3 mL/h');

        // 6. VIG (TIG) is only from the dextrose solution: (10 * (75/24)) / (1.5 * 6) = 3.47 mg/kg/min
        assert.equal(result['res-tig'].textContent, '3.47 mg/kg/min');

        // 7. Sodium: 3 mEq total Na over 80 mL IV solution -> (3 * 100) / 80 = 3.75 mEq/100 mL
        assert.equal(result['res-na'].textContent, '3.00 mEq/d');
        assert.match(result['res-na-desc'].textContent, /Concentración: 3\.75 mEq\/100 mL/);

        // 8. Potassium: 1.5 mEq total K over 80 mL IV solution -> (1.5 * 100) / 80 = 1.88 mEq/100 mL
        assert.equal(result['res-k'].textContent, '1.50 mEq/d');
        assert.match(result['res-k-desc'].textContent, /Concentración: 1\.88 mEq\/100 mL/);

        // 9. Calcium concentration: 5 mL total over 80 mL IV solution -> (5 * 100) / 80 = 6.25 mL/100 mL
        // Check if indication text includes the calcium concentration and total pump rate
        const text = result['medicalIndicationText'].textContent;
        assert.match(text, /\+ gluconato de calcio 10% 6\.25 ml/);
        assert.match(text, /pasar intravenoso a 3\.3 ml\/h/);
    });
});
