import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../insulina.js');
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

function runInsulinaCalculator(weightG, insulinHyperDose = "0.010", insulinHypoDose = "0.050") {
    const mockElements = {
        pesoIns: makeMockElement("pesoIns"),
        insHyperDose: makeMockElement("insHyperDose"),
        insHypoDose: makeMockElement("insHypoDose"),
        insHyperDilVol: makeMockElement("insHyperDilVol"),
        insHypoDilVol: makeMockElement("insHypoDilVol"),
        insHyperResultLabel: makeMockElement("insHyperResultLabel"),
        insHypoResultLabel: makeMockElement("insHypoResultLabel"),
        patientInfoDisplay: makeMockElement("patientInfoDisplay")
    };

    mockElements.pesoIns.value = weightG.toString();
    mockElements.insHyperDose.value = insulinHyperDose;
    mockElements.insHypoDose.value = insulinHypoDose;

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
            getItem: (key) => {
                if (key === "neoCalcShare_weight" || key === "neoCalcFenton_weight") return weightG.toString();
                if (key === "neoCalcShare_weeks" || key === "neoCalcFenton_weeks") return "37";
                if (key === "neoCalcShare_days" || key === "neoCalcFenton_days") return "0";
                return null;
            },
            setItem: () => {}
        },
        el: (id) => mockElements[id],
        console: console,
        window: {},
        updatePatientInfoDisplay: null,
        calculateInsulin: null
    };
    sandbox.window = sandbox;

    const context = vm.createContext(sandbox);
    vm.runInContext(jsCode, context);

    context.updatePatientInfoDisplay();

    return {
        mockElements
    };
}

describe('Insulin Infusion Calculations (Dedicated Module)', () => {
    it('calculates preparation volumes based on patient weight', () => {
        const { mockElements } = runInsulinaCalculator(1500); // 1.5 kg
        // Prep Volume (Standard dilution): 50 mL SF + (Weight * 3.6) or (Weight * 4.5)
        assert.strictEqual(mockElements.insHyperDilVol.innerText, "50 mL SF + 5.4 UI Insulina");
        assert.strictEqual(mockElements.insHypoDilVol.innerText, "40 mL Dx10% + 5.4 UI Insulina");
    });

    it('calculates Hyperglycemia pump rate correctly', () => {
        const { mockElements } = runInsulinaCalculator(1500, "0.010"); // 1.5 kg, 0.010 UI/kg/h
        // Rate: 0.010 / 0.072 = 0.1388... => 0.14 mL/h
        assert.strictEqual(mockElements.insHyperResultLabel.innerText, "0.14 mL/h");
    });

    it('calculates Hyperkalemia pump rate correctly', () => {
        const { mockElements } = runInsulinaCalculator(1500, "0.050"); // 1.5 kg, 0.050 UI/kg/h
        // Rate: 0.050 / 0.090 = 0.5555... => 0.56 mL/h
        assert.strictEqual(mockElements.insHypoResultLabel.innerText, "0.56 mL/h");
    });
});
