import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../scores.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

// Strip DOMContentLoaded wrapper from scores.js
const runnableCode = jsCode
    .replace('document.addEventListener("DOMContentLoaded", () => {', '// DOMContentLoaded wrapper removed')
    .replace(/\}\);\s*$/, '// Wrapper end removed');

function makeMockElement(id = "") {
    const elObj = {
        id,
        innerHTML: "",
        value: "",
        innerText: "",
        textContent: "",
        style: { display: "", opacity: "", filter: "", height: "", backgroundColor: "" },
        classList: {
            add: () => {},
            remove: () => {},
            contains: () => false
        },
        nodes: [],
        appendChild: function(node) {
            this.nodes.push(node);
        },
        getAttribute: () => "",
        setAttribute: () => {},
        addEventListener: () => {},
        querySelectorAll: () => [],
        closest: () => elObj,
        querySelector: () => null
    };
    return elObj;
}

function getSandboxContext() {
    const mockElements = {};

    const sandbox = {
        validateGlobalPatientData: () => true,
        getSharedWeightG: () => '1500',
        getSharedWeeks: () => '32',
        getSharedDol: () => '3',
        document: {
            addEventListener: () => {},
            querySelectorAll: () => [],
            querySelector: () => null,
            createElement: (tag) => makeMockElement(tag),
            getElementById: (id) => {
                if (!mockElements[id]) mockElements[id] = makeMockElement(id);
                return mockElements[id];
            }
        },
        localStorage: {
            getItem: () => null,
            setItem: () => {}
        },
        el: (id) => {
            if (!mockElements[id]) mockElements[id] = makeMockElement(id);
            return mockElements[id];
        },
        console: console,
        window: {},
        activeTab: "",
        state: null,
        selectOption: null,
        switchTab: null,
        calculateActiveTab: null
    };
    sandbox.window = sandbox;

    const context = vm.createContext(sandbox);
    vm.runInContext(runnableCode, context);

    return { context, mockElements };
}

describe('Clinical Scores Calculations', () => {
    describe('APGAR Score', () => {
        it('calculates perfect score (10) for normal adaptation', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("apgar");
            context.selectOption("apgar-apariencia", "2");
            context.selectOption("apgar-pulso", "2");
            context.selectOption("apgar-gesto", "2");
            context.selectOption("apgar-actividad", "2");
            context.selectOption("apgar-respiracion", "2");

            context.calculateActiveTab();

            assert.strictEqual(mockElements.totalScoreVal.textContent, 10);
            assert.strictEqual(mockElements.severityBadge.textContent, "Normal / Sin depresión");
        });

        it('calculates moderate depression (5)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("apgar");
            context.selectOption("apgar-apariencia", "1");
            context.selectOption("apgar-pulso", "1");
            context.selectOption("apgar-gesto", "1");
            context.selectOption("apgar-actividad", "1");
            context.selectOption("apgar-respiracion", "1");

            context.calculateActiveTab();

            assert.strictEqual(mockElements.totalScoreVal.textContent, 5);
            assert.strictEqual(mockElements.severityBadge.textContent, "Depresión moderada");
        });

        it('calculates severe depression (0)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("apgar");
            context.selectOption("apgar-apariencia", "0");
            context.selectOption("apgar-pulso", "0");
            context.selectOption("apgar-gesto", "0");
            context.selectOption("apgar-actividad", "0");
            context.selectOption("apgar-respiracion", "0");

            context.calculateActiveTab();

            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "Depresión severa");
        });
    });

    describe('Silverman-Andersen Score', () => {
        it('calculates perfect score (0) for no respiratory distress', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("silverman");
            context.selectOption("silverman-toracoabdominal", "0");
            context.selectOption("silverman-tiraje", "0");
            context.selectOption("silverman-retraccion", "0");
            context.selectOption("silverman-aleteo", "0");
            context.selectOption("silverman-quejido", "0");

            context.calculateActiveTab();

            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "Sin Dificultad Respiratoria");
        });

        it('calculates moderate distress (5)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("silverman");
            context.selectOption("silverman-toracoabdominal", "1");
            context.selectOption("silverman-tiraje", "1");
            context.selectOption("silverman-retraccion", "1");
            context.selectOption("silverman-aleteo", "1");
            context.selectOption("silverman-quejido", "1");

            context.calculateActiveTab();

            assert.strictEqual(mockElements.totalScoreVal.textContent, 5);
            assert.strictEqual(mockElements.severityBadge.textContent, "Dificultad Respiratoria Moderada");
        });
    });

    describe('Capurro Gestational Age Score', () => {
        it('calculates gestational age correctly', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("capurro");
            context.selectOption("capurro-oreja", "24");
            context.selectOption("capurro-glandula", "15");
            context.selectOption("capurro-pezon", "15");
            context.selectOption("capurro-piel", "15");
            context.selectOption("capurro-pliegues", "15");

            context.calculateActiveTab();

            // Total Capurro sum: 24 + 15 + 15 + 15 + 15 = 84
            // Gestational age: (84 + 204) / 7 = 288 / 7 = 41.14w => 41s 1d
            assert.strictEqual(mockElements.totalScoreVal.textContent, "41s 1d");
        });
    });
});
