import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../liquidos.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

function makeMockElement(id = "", type = "text") {
    return {
        id,
        innerHTML: "",
        value: "",
        innerText: "",
        checked: false,
        className: "",
        style: { display: "", opacity: "", filter: "", height: "" },
        classList: { add: () => {}, remove: () => {} },
        getAttribute: () => "",
        setAttribute: () => {},
        addEventListener: () => {}
    };
}

const ICONS = {
    check: "check_icon",
    warn: "warn_icon",
    danger: "danger_icon",
    x: "x_icon",
    error: "error_icon"
};

function runLiquidosCalculator(inputs = {}, action = "calculate") {
    // Standard mock list for outputs and inputs
    const mockElements = {
        'in-birthweight': makeMockElement('in-birthweight'),
        'in-currentweight': makeMockElement('in-currentweight'),
        'in-ga': makeMockElement('in-ga'),
        'in-dol': makeMockElement('in-dol'),
        'in-risk': makeMockElement('in-risk'),
        'in-urine': makeMockElement('in-urine'),
        'in-humidity': makeMockElement('in-humidity'),
        'in-photo': makeMockElement('in-photo'),
        'in-warmer': makeMockElement('in-warmer'),
        'in-glucose': makeMockElement('in-glucose'),
        'in-na': makeMockElement('in-na'),
        'in-k': makeMockElement('in-k'),
        'in-targetfluid': makeMockElement('in-targetfluid'),
        'in-targetgir': makeMockElement('in-targetgir'),
        'in-targetna': makeMockElement('in-targetna'),
        'in-targetk': makeMockElement('in-targetk'),
        'in-targetca': makeMockElement('in-targetca'),
        'in-calcium-route': makeMockElement('in-calcium-route'),
        'in-recipe-format': makeMockElement('in-recipe-format'),

        'out-vig': makeMockElement('out-vig'),
        'out-glucoseload': makeMockElement('out-glucoseload'),
        'out-totalglucose': makeMockElement('out-totalglucose'),
        'out-dextrosepct': makeMockElement('out-dextrosepct'),
        'out-rate': makeMockElement('out-rate'),
        'out-targetna-val': makeMockElement('out-targetna-val'),
        'out-targetk-val': makeMockElement('out-targetk-val'),
        'out-targetca-val': makeMockElement('out-targetca-val'),
        'out-totalna': makeMockElement('out-totalna'),
        'out-totalk': makeMockElement('out-totalk'),
        'out-totalca': makeMockElement('out-totalca'),

        'lbl-ga': makeMockElement('lbl-ga'),
        'lbl-weight': makeMockElement('lbl-weight'),
        'lbl-dol': makeMockElement('lbl-dol'),
        'lbl-fluid': makeMockElement('lbl-fluid'),
        'lbl-totalvol': makeMockElement('lbl-totalvol'),
        'lbl-rate': makeMockElement('lbl-rate'),
        'lbl-vig': makeMockElement('lbl-vig'),
        'lbl-dextrosepct': makeMockElement('lbl-dextrosepct'),
        'lbl-na': makeMockElement('lbl-na'),
        'lbl-na-total': makeMockElement('lbl-na-total'),
        'lbl-k': makeMockElement('lbl-k'),
        'lbl-k-total': makeMockElement('lbl-k-total'),
        'lbl-ca': makeMockElement('lbl-ca'),
        'lbl-ca-total': makeMockElement('lbl-ca-total'),
        'lbl-ca-placement': makeMockElement('lbl-ca-placement'),

        'txt-us-order': makeMockElement('txt-us-order'),
        'out-vascular-access': makeMockElement('out-vascular-access'),
        'out-gluc-alerts': makeMockElement('out-gluc-alerts'),
        'out-elec-alerts': makeMockElement('out-elec-alerts'),

        'btn-apply-consensus': makeMockElement('btn-apply-consensus'),
        'btn-copy-order': makeMockElement('btn-copy-order')
    };

    // Load custom values
    for (const key in inputs) {
        if (mockElements[key]) {
            if (typeof inputs[key] === 'boolean') {
                mockElements[key].checked = inputs[key];
            } else {
                mockElements[key].value = inputs[key].toString();
            }
        }
    }

    const sandbox = {
        validateGlobalPatientData: () => true,
        getSharedWeightG: () => '1500',
        getSharedWeeks: () => '32',
        getSharedDol: () => '3',
        document: {
            addEventListener: () => {},
            querySelectorAll: () => [],
            createElement: (tag) => makeMockElement(tag)
        },
        el: (id) => mockElements[id],
        ICONS: ICONS,
        console: console,
        window: {},
        applyConsensus: null,
        calculateAll: null
    };
    sandbox.window = sandbox;

    const context = vm.createContext(sandbox);
    vm.runInContext(jsCode, context);

    if (action === "consensus") {
        context.applyConsensus();
    } else {
        context.calculateAll();
    }

    // Return the updated mock elements and inputs
    return mockElements;
}

describe('Fluid Management and VIG Calculations', () => {
    describe('Central Math Equations', () => {
        it('calculates correct dextrose %, rate and loads for a standard neonate', () => {
            const outputs = runLiquidosCalculator({
                'in-birthweight': 1500,
                'in-currentweight': 1450,
                'in-ga': 32,
                'in-dol': 3,
                'in-targetfluid': 100,
                'in-targetgir': 5.5,
                'in-targetna': 2,
                'in-targetk': 1,
                'in-targetca': 100
            });

            // weight = 1.45 kg
            // total fluid = 145 mL
            // rate = 6.0 mL/h
            // dextrose % = (5.5 * 144) / 100 = 7.92 %
            assert.strictEqual(outputs['out-rate'].innerText, "6.0");
            assert.strictEqual(outputs['out-dextrosepct'].innerText, "7.9");
            assert.strictEqual(outputs['out-glucoseload'].innerText, (5.5 * 1.44).toFixed(1));
            assert.strictEqual(outputs['out-totalglucose'].innerText, (5.5 * 1.44 * 1.45).toFixed(1));
            
            // Sodium = 2.0 * 1.45 = 2.9 mEq
            // Potassium = 1.0 * 1.45 = 1.45 mEq => 1.4 mEq in JS toFixed(1)
            // Calcium = 100 * 1.45 = 145.0 mg
            assert.strictEqual(outputs['out-totalna'].innerText, "2.9");
            assert.strictEqual(outputs['out-totalk'].innerText, "1.4");
            assert.strictEqual(outputs['out-totalca'].innerText, "145.0");
        });

        it('reverts to birth weight if current weight is zero or invalid', () => {
            const outputs = runLiquidosCalculator({
                'in-birthweight': 1500,
                'in-currentweight': 0,
                'in-targetfluid': 100,
                'in-targetgir': 5.5
            });

            // Uses birthWeight = 1.5 kg
            // total fluid = 150 mL
            // rate = 6.3 mL/h
            assert.strictEqual(outputs['out-rate'].innerText, "6.3");
            assert.strictEqual(outputs['lbl-weight'].innerText, "1.500");
        });

        it('generates the correct US-style recipe string for 100ml format', () => {
            const outputs = runLiquidosCalculator({
                'in-birthweight': 1500,
                'in-currentweight': 1500,
                'in-targetfluid': 100,
                'in-targetgir': 5.5,
                'in-targetna': 2,
                'in-targetk': 1,
                'in-targetca': 100,
                'in-calcium-route': 'in',
                'in-recipe-format': '100ml'
            });

            const expectedRecipe = "D7.9% + NaCl 2.0 mEq/100mL + KCl 1.0 mEq/100mL + Ca Gluconate 10% (sal) 100.0 mg/100mL @ 6.3 mL/hr (Provides GIR: 5.5 mg/kg/min, Fluid: 100 mL/kg/day)";
            assert.strictEqual(outputs['txt-us-order'].value, expectedRecipe);
        });

        it('generates the correct US-style recipe string for Liter format', () => {
            const outputs = runLiquidosCalculator({
                'in-birthweight': 1500,
                'in-currentweight': 1500,
                'in-targetfluid': 100,
                'in-targetgir': 5.5,
                'in-targetna': 2,
                'in-targetk': 1,
                'in-targetca': 100,
                'in-calcium-route': 'in',
                'in-recipe-format': 'liter'
            });

            const expectedRecipe = "D7.9% with NaCl 20.0 mEq/L, KCl 10.0 mEq/L, Ca Gluconate 10% (sal) 1.00 g/L @ 6.3 mL/hr (Provides GIR: 5.5 mg/kg/min, Fluid: 100 mL/kg/day)";
            assert.strictEqual(outputs['txt-us-order'].value, expectedRecipe);
        });
    });

    describe('Clinical Consensus Suggestions', () => {
        it('suggests conservative fluid and VIG for extremely low birth weight (ELBW) on Day 1', () => {
            const outputs = runLiquidosCalculator({
                'in-birthweight': 900,
                'in-currentweight': 900,
                'in-ga': 27,
                'in-dol': 1,
                'in-humidity': 80,
                'in-photo': false,
                'in-warmer': false
            }, "consensus");

            // ELBW < 1000g, Day 1, humidity >= 80% => suggested fluids: 80 mL/kg/day
            // ga < 30 weeks => suggested VIG: 4.5 mg/kg/min
            // dol <= 2 => suggested Na: 0, K: 0, Ca: 100 (since ga < 35)
            assert.strictEqual(outputs['in-targetfluid'].value, 80);
            assert.strictEqual(outputs['in-targetgir'].value, 4.5);
            assert.strictEqual(outputs['in-targetna'].value, 0);
            assert.strictEqual(outputs['in-targetk'].value, 0);
            assert.strictEqual(outputs['in-targetca'].value, 100);
        });

        it('increases suggested fluid when phototherapy and cuna radiante are active', () => {
            const outputs = runLiquidosCalculator({
                'in-birthweight': 1400,
                'in-currentweight': 1400,
                'in-ga': 32,
                'in-dol': 2,
                'in-humidity': 80,
                'in-photo': true, // +10
                'in-warmer': true // +15
            }, "consensus");

            // VLBW, Day 2 => 90 mL/kg/day basal
            // photo (+10) + warmer (+15) = 115 mL/kg/day
            assert.strictEqual(outputs['in-targetfluid'].value, 115);
        });
    });

    describe('Clinical Safety Alerts (Gomella)', () => {
        it('triggers central access warning if dextrose exceeds 12.5%', () => {
            const outputs = runLiquidosCalculator({
                'in-birthweight': 1500,
                'in-currentweight': 1500,
                'in-targetfluid': 60,
                'in-targetgir': 8.0
            });

            // D% = (8.0 * 144) / 60 = 19.2% (> 12.5%)
            assert.ok(outputs['out-vascular-access'].className.includes("danger"));
            assert.ok(outputs['out-vascular-access'].innerHTML.includes("ACCESO VENOSO CENTRAL REQUERIDO"));
        });

        it('triggers 48h rule warning if electrolytes are dosed too early', () => {
            const outputs = runLiquidosCalculator({
                'in-birthweight': 1500,
                'in-currentweight': 1500,
                'in-dol': 1,
                'in-targetfluid': 80,
                'in-targetna': 2, // Violates 48h rule
                'in-targetk': 0
            });

            assert.ok(outputs['out-elec-alerts'].innerHTML.includes("WARNING - REGLA DE LAS 48 HORAS"));
        });

        it('triggers oliguria potassium danger if diuresis is < 1.0 mL/kg/h', () => {
            const outputs = runLiquidosCalculator({
                'in-birthweight': 1500,
                'in-currentweight': 1500,
                'in-dol': 3,
                'in-urine': 0.7, // Oliguria
                'in-targetfluid': 100,
                'in-targetk': 1 // Dangerous to give potassium
            });

            assert.ok(outputs['out-elec-alerts'].innerHTML.includes("DIURESIS COMPROMETIDA - PELIGRO DE POTASIO"));
        });
    });
});
