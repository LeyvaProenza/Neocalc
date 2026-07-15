import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../glucosa.js');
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
        addEventListener: () => {}
    };
}

function getVolumesFromTable(tbodyElement) {
    const volumes = { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false };
    
    const hasError = tbodyElement.nodes.some(node => node.className === "error-row");
    if (hasError) {
        volumes.error = true;
        return volumes;
    }

    tbodyElement.nodes.forEach(node => {
        const html = node.innerHTML;
        if (!html) return;
        
        const volMatch = html.match(/class="recipe-volume">([\d.]+) mL/);
        if (volMatch) {
            const vol = parseFloat(volMatch[1]);
            if (html.includes("Agua Destilada")) volumes.water = vol;
            else if (html.includes("Dextrosa al 5%")) volumes.dx5 = vol;
            else if (html.includes("Dextrosa al 10%")) volumes.dx10 = vol;
            else if (html.includes("Dextrosa al 50%")) volumes.dx50 = vol;
        }
    });
    return volumes;
}

function runGlucosaCalculator(C, V_tot, method = "M1", priorities = null) {
    const mockElements = {
        concObjetivoNum: makeMockElement("concObjetivoNum"),
        concObjetivoSlider: makeMockElement("concObjetivoSlider"),
        volObjetivo: makeMockElement("volObjetivo"),
        sliderValDisplay: makeMockElement("sliderValDisplay"),
        summaryVol: makeMockElement("summaryVol"),
        summaryConc: makeMockElement("summaryConc"),
        prioritiesContainer: makeMockElement("prioritiesContainer"),
        prioritiesToggle: makeMockElement("prioritiesToggle"),
        prioritiesContent: makeMockElement("prioritiesContent"),
        cardM1: makeMockElement("cardM1"),
        cardM2: makeMockElement("cardM2"),
        tbodyM1: makeMockElement("tbodyM1"),
        tbodyM2: makeMockElement("tbodyM2"),
        fillWater: makeMockElement("fillWater"),
        fillDx5: makeMockElement("fillDx5"),
        fillDx10: makeMockElement("fillDx10"),
        fillDx50: makeMockElement("fillDx50"),
        valDiagWater: makeMockElement("valDiagWater"),
        valDiagDx5: makeMockElement("valDiagDx5"),
        valDiagDx10: makeMockElement("valDiagDx10"),
        valDiagDx50: makeMockElement("valDiagDx50"),
        diagWater: makeMockElement("diagWater"),
        diagDx5: makeMockElement("diagDx5"),
        diagDx10: makeMockElement("diagDx10"),
        diagDx50: makeMockElement("diagDx50"),
        copyBtn: makeMockElement("copyBtn")
    };

    mockElements.concObjetivoNum.value = C.toString();
    mockElements.volObjetivo.value = V_tot.toString();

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
                if (key === "neoCalcDextrosePriority" && priorities) {
                    return JSON.stringify(priorities);
                }
                return null;
            },
            setItem: () => {}
        },
        el: (id) => mockElements[id],
        console: console,
        window: {},
        calculatedVolumes: null,
        stockPriorities: null,
        STOCKS: null,
        calculate: null
    };
    sandbox.window = sandbox;

    const context = vm.createContext(sandbox);
    vm.runInContext(jsCode, context);

    // Set method tab preference
    context.activeMethod = method;

    context.calculate();

    return {
        m1: getVolumesFromTable(mockElements.tbodyM1),
        m2: getVolumesFromTable(mockElements.tbodyM2),
        mockElements
    };
}

describe('Glucose Double Mixture Calculations', () => {
    describe('Method 1: Bracketing / Cercanía', () => {
        it('calculates mixture for C = 3% (Water + DX 5%)', () => {
            const { m1 } = runGlucosaCalculator(3, 100, "M1");
            assert.strictEqual(m1.error, false);
            assert.ok(Math.abs(m1.water - 40.0) < 0.1);
            assert.ok(Math.abs(m1.dx5 - 60.0) < 0.1);
            assert.strictEqual(m1.dx10, 0);
            assert.strictEqual(m1.dx50, 0);
        });

        it('calculates mixture for C = 8% (DX 5% + DX 10%)', () => {
            const { m1 } = runGlucosaCalculator(8, 100, "M1");
            assert.strictEqual(m1.error, false);
            assert.strictEqual(m1.water, 0);
            assert.ok(Math.abs(m1.dx5 - 40.0) < 0.1);
            assert.ok(Math.abs(m1.dx10 - 60.0) < 0.1);
            assert.strictEqual(m1.dx50, 0);
        });

        it('calculates mixture for C = 12.5% (DX 10% + DX 50%)', () => {
            const { m1 } = runGlucosaCalculator(12.5, 100, "M1");
            assert.strictEqual(m1.error, false);
            assert.strictEqual(m1.water, 0);
            assert.strictEqual(m1.dx5, 0);
            assert.ok(Math.abs(m1.dx10 - 93.8) < 0.2);
            assert.ok(Math.abs(m1.dx50 - 6.3) < 0.2);
        });

        it('clamps concentration to 50% and formulates D50% for inputs > 50%', () => {
            const { m1 } = runGlucosaCalculator(55, 100, "M1");
            assert.strictEqual(m1.error, false);
            assert.strictEqual(m1.water, 0);
            assert.strictEqual(m1.dx5, 0);
            assert.strictEqual(m1.dx10, 0);
            assert.ok(Math.abs(m1.dx50 - 100.0) < 0.1);
        });
    });

    describe('Method 2: Priorities / Prioridad', () => {
        it('respects DX10 + DX50 preference for high concentration', () => {
            const priorities = ["dx50", "dx10", "dx5", "water"];
            const { m2 } = runGlucosaCalculator(12.5, 100, "M2", priorities);
            assert.strictEqual(m2.error, false);
            assert.ok(Math.abs(m2.dx10 - 93.8) < 0.2);
            assert.ok(Math.abs(m2.dx50 - 6.3) < 0.2);
        });

        it('excludes DX50 for concentrations <= 10%', () => {
            const priorities = ["dx50", "dx10", "dx5", "water"];
            const { m2 } = runGlucosaCalculator(8, 100, "M2", priorities);
            assert.strictEqual(m2.error, false);
            assert.strictEqual(m2.dx50, 0);
            assert.ok(Math.abs(m2.dx5 - 40.0) < 0.1);
            assert.ok(Math.abs(m2.dx10 - 60.0) < 0.1);
        });
    });
});
