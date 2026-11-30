import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../tension.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

function makeMockElement(id = "") {
    return {
        id,
        innerHTML: "",
        value: "",
        innerText: "",
        placeholder: "",
        className: "",
        classList: { add: () => {}, remove: () => {} },
        addEventListener: () => {}
    };
}

function runTensionCalculator(inputs = {}) {
    const mockElements = {
        'in-ga': makeMockElement('in-ga'),
        'in-dol': makeMockElement('in-dol'),
        'in-sys': makeMockElement('in-sys'),
        'in-dia': makeMockElement('in-dia'),
        'in-map': makeMockElement('in-map'),

        'ref-sys-10': makeMockElement('ref-sys-10'),
        'ref-sys-90': makeMockElement('ref-sys-90'),
        'ref-dia-10': makeMockElement('ref-dia-10'),
        'ref-dia-90': makeMockElement('ref-dia-90'),
        'ref-map-10': makeMockElement('ref-map-10'),
        'ref-map-90': makeMockElement('ref-map-90'),

        'out-cohort': makeMockElement('out-cohort'),
        'out-evaluation': makeMockElement('out-evaluation')
    };

    // Populate input mock values
    for (const key in inputs) {
        if (mockElements[key]) {
            mockElements[key].value = inputs[key].toString();
        }
    }

    const sandbox = {
        validateGlobalPatientData: () => true,
        getSharedWeightG: () => '1500',
        getSharedWeeks: () => '32',
        getSharedDol: () => '3',
        document: {
            addEventListener: () => {},
            querySelectorAll: () => []
        },
        localStorage: {
            getItem: () => null,
            setItem: () => {}
        },
        el: (id) => mockElements[id],
        console: console,
        window: {},
        calculateAll: null
    };
    sandbox.window = sandbox;

    const context = vm.createContext(sandbox);
    vm.runInContext(jsCode, context);

    context.calculateAll();

    return mockElements;
}

describe('Neonatal Blood Pressure Calculator (Tensión Arterial)', () => {
    
    it('calculates MAP automatically if not provided', () => {
        // SYS = 80, DIA = 50. MAP should be 50 + (80 - 50)/3 = 60
        const outputs = runTensionCalculator({
            'in-ga': 32,
            'in-dol': 5,
            'in-sys': 80,
            'in-dia': 50,
            'in-map': 0
        });

        assert.ok(outputs['in-map'].placeholder.includes('60'), `Expected MAP placeholder to include 60, got ${outputs['in-map'].placeholder}`);
    });

    describe('Transitional Period (Zubrow et al., <= 14 days)', () => {
        
        it('identifies hypotension when MAP is less than Gestational Age', () => {
            // GA = 28w, DOL = 2. MAP = 25 (less than GA 28)
            const outputs = runTensionCalculator({
                'in-ga': 28,
                'in-dol': 2,
                'in-sys': 50,
                'in-dia': 15,
                'in-map': 25
            });

            assert.ok(outputs['out-evaluation'].innerHTML.includes('HIPOTENSIÓN'), `Expected evaluation to include HIPOTENSIÓN, got ${outputs['out-evaluation'].innerHTML}`);
            assert.ok(outputs['out-evaluation'].innerHTML.includes('menor que la Edad Gestacional'), `Expected rationale to mention MAP < GA`);
        });

        it('looks up proper Zubrow percentiles for GA 32-34 and DOL 8-14', () => {
            // GA = 32w, DOL = 10 (Transitional)
            // ZUBROW "32-34", "8-14": { sbp50: 65, sbp95: 85, dbp50: 40, dbp95: 55, map50: 48, map95: 65 }
            // Diff SBP = 85 - 65 = 20. P10 = 65 - 0.778*20 = 49. P90 = 65 + 0.778*20 = 81
            // Diff DBP = 15. P10 = 40 - 0.778*15 = 28. P90 = 40 + 0.778*15 = 52
            // Diff MAP = 17. P10 = 48 - 0.778*17 = 35. P90 = 48 + 0.778*17 = 61
            const outputs = runTensionCalculator({
                'in-ga': 32,
                'in-dol': 10
            });

            assert.strictEqual(outputs['ref-sys-10'].innerText, 49);
            assert.strictEqual(outputs['ref-sys-90'].innerText, 81);
            assert.strictEqual(outputs['ref-dia-10'].innerText, 28);
            assert.strictEqual(outputs['ref-dia-90'].innerText, 52);
            assert.strictEqual(outputs['ref-map-10'].innerText, 35);
            assert.strictEqual(outputs['ref-map-90'].innerText, 61);
        });

        it('flags normal, hypertension and hypotension correctly', () => {
            // Normal case
            let outputs = runTensionCalculator({
                'in-ga': 32,
                'in-dol': 10,
                'in-sys': 65,
                'in-dia': 40,
                'in-map': 48
            });
            assert.ok(outputs['out-evaluation'].innerHTML.includes('NORMAL'));

            // Hypertension case (sys >= 81 or dia >= 52 or map >= 61)
            outputs = runTensionCalculator({
                'in-ga': 32,
                'in-dol': 10,
                'in-sys': 85,
                'in-dia': 40,
                'in-map': 48
            });
            assert.ok(outputs['out-evaluation'].innerHTML.includes('HIPERTENSIÓN'));

            // Hypotension case (sys < 49 or dia < 28 or map < 35)
            outputs = runTensionCalculator({
                'in-ga': 32,
                'in-dol': 10,
                'in-sys': 45,
                'in-dia': 25,
                'in-map': 30
            });
            assert.ok(outputs['out-evaluation'].innerHTML.includes('HIPOTENSIÓN'));
        });
    });

    describe('Post-transitional Period (Dionne / Harriet Lane, > 14 days)', () => {
        
        it('looks up and interpolates proper Dionne percentiles based on PMA', () => {
            // GA = 30w, DOL = 28 (4 weeks). PMA = 34w.
            // DIONNE PMA 34: sbp50: 70, sbp95: 85, dbp50: 40, dbp95: 55, map50: 50, map95: 65
            // Diff SBP = 15. P10 = 70 - 0.778*15 = 58. P90 = 70 + 0.778*15 = 82
            const outputs = runTensionCalculator({
                'in-ga': 30,
                'in-dol': 28
            });

            assert.strictEqual(outputs['ref-sys-10'].innerText, 58);
            assert.strictEqual(outputs['ref-sys-90'].innerText, 82);
            assert.ok(outputs['out-cohort'].innerText.includes('Post-transicional'));
        });

        it('evaluates severe hypertension based on Dionne P99 values', () => {
            // GA = 30w, DOL = 28 (PMA 34w)
            // Dionne PMA 34 P99: sbp99 = 90
            const outputs = runTensionCalculator({
                'in-ga': 30,
                'in-dol': 28,
                'in-sys': 92, // >= 90 P99
                'in-dia': 40
            });

            assert.ok(outputs['out-evaluation'].innerHTML.includes('HIPERTENSIÓN NEONATAL SEVERA'));
        });

        it('uses corrected Dionne 2012 DBP P95 (65) and P99 (70) at 40w PMA', () => {
            // GA = 36w, DOL = 28 (4w) -> PMA = 40w. Dionne 40w: dbp95 = 65, dbp99 = 70
            let outputs = runTensionCalculator({
                'in-ga': 36,
                'in-dol': 28,
                'in-sys': 80,
                'in-dia': 66 // >= P95 (65) and < P99 (70)
            });
            assert.ok(outputs['out-evaluation'].innerHTML.includes('HIPERTENSIÓN NEONATAL (≥ P95)'));

            outputs = runTensionCalculator({
                'in-ga': 36,
                'in-dol': 28,
                'in-sys': 80,
                'in-dia': 70 // >= P99 (70)
            });
            assert.ok(outputs['out-evaluation'].innerHTML.includes('HIPERTENSIÓN NEONATAL SEVERA'));
        });
    });
});
