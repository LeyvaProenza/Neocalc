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

function runInfusionesCalculator(weight, insulinHyperDose = "0.010", insulinHypoDose = "0.050") {
    const mockElements = {
        pesoInf: makeMockElement("pesoInf"),
        matrixTableBody: makeMockElement("matrixTableBody"),
        insHyperDose: makeMockElement("insHyperDose"),
        insHypoDose: makeMockElement("insHypoDose"),
        insHyperResultLabel: makeMockElement("insHyperResultLabel"),
        insHypoResultLabel: makeMockElement("insHypoResultLabel"),
        fechaActual: makeMockElement("fechaActual")
    };

    mockElements.pesoInf.value = weight.toString();
    mockElements.insHyperDose.value = insulinHyperDose;
    mockElements.insHypoDose.value = insulinHypoDose;

    const sandbox = {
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
        calculateMatrix: null,
        updateInsulinCalculations: null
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
            const { mockElements } = runInfusionesCalculator(1.5);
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
            const { mockElements } = runInfusionesCalculator(1.5);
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

    describe('Insulin Infusion Calculations', () => {
        it('calculates Hyperglycemia insulin rate correctly', () => {
            const { mockElements } = runInfusionesCalculator(1.5, "0.010");
            // Rate for 0.010 UI/kg/h: (0.010 * 1.5) / 0.108 = 0.1388 => 0.14 mL/h
            assert.strictEqual(mockElements.insHyperResultLabel.innerText, "0.14 mL/h");
        });

        it('calculates Hyperkalemia insulin rate correctly', () => {
            const { mockElements } = runInfusionesCalculator(1.5, "0.050");
            // Rate for 0.050 UI/kg/h: (0.050 * 1.5) / 0.135 = 0.555 => 0.56 mL/h
            assert.strictEqual(mockElements.insHypoResultLabel.innerText, "0.56 mL/h");
        });
    });
});
