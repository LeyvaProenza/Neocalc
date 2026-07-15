import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../infusiones.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

function makeMockElement(id = "") {
    return {
        id,
        innerHTML: "",
        value: "",
        innerText: "",
        style: { display: "", opacity: "", filter: "", height: "" },
        classList: { add: () => {}, remove: () => {} },
        nodes: [],
        appendChild: function(node) {
            this.nodes.push(node);
        },
        getAttribute: () => "",
        setAttribute: () => {},
        addEventListener: () => {},
        querySelectorAll: () => []
    };
}

function runInfusionesCalculator(weight) {
    const mockElements = {
        pesoInf: makeMockElement("pesoInf"),
        matrixTableBody: makeMockElement("matrixTableBody"),
        fechaActual: makeMockElement("fechaActual")
    };

    mockElements.pesoInf.value = weight.toString();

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
        localStorage: {
            getItem: () => null,
            setItem: () => {}
        },
        el: (id) => mockElements[id],
        console: console,
        window: {},
        MATRIX_DRUGS: null,
        matrixState: null,
        calculateMatrix: null
    };
    sandbox.window = sandbox;

    const context = vm.createContext(sandbox);
    vm.runInContext(jsCode, context);

    context.calculateMatrix();

    return {
        mockElements,
        drugs: context.MATRIX_DRUGS,
        state: context.matrixState
    };
}

describe('Continuous Vasoactive and Insulin Infusions', () => {
    describe('Vasoactive Infusion Calculations (Ecuador Neodosis Matrix)', () => {
        it('calculates Dopamine syringe preparation and infusion rate correctly', () => {
            const { mockElements } = runInfusionesCalculator(1500);
            // Search for Dopamine row in appended elements
            const dopamineNode = mockElements.matrixTableBody.nodes.find(n => n.innerHTML.includes("Dopamina"));
            assert.ok(dopamineNode);

            // Syringe prep for 1.5kg: 60 * 1.5 = 90 mg (DPM)
            assert.ok(dopamineNode.innerHTML.includes("90 mg"));
            // Volume to add: 90 / 40 = 2.25 mL
            assert.ok(dopamineNode.innerHTML.includes("2.25 mL"));
            // Default rate for 5 ug/kg/min: 5 / 20 = 0.25 mL/h
            assert.ok(dopamineNode.innerHTML.includes("0.25 mL/h"));
        });

        it('calculates Adrenaline syringe preparation and infusion rate correctly', () => {
            const { mockElements } = runInfusionesCalculator(1500);
            const adrenalineNode = mockElements.matrixTableBody.nodes.find(n => n.innerHTML.includes("Adrenalina"));
            assert.ok(adrenalineNode);

            // Syringe prep for 1.5kg: 1.5 * 1.5 = 2.25 mg
            assert.ok(adrenalineNode.innerHTML.includes("2.25 mg"));
            // Volume to add: 2.25 / 1 = 2.25 mL
            assert.ok(adrenalineNode.innerHTML.includes("2.25 mL"));
            // Default rate for 0.1 ug/kg/min: 0.1 / 1 = 0.10 mL/h
            assert.ok(adrenalineNode.innerHTML.includes("0.10 mL/h"));
        });
    });
});
