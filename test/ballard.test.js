import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../ballard.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

// Strip DOMContentLoaded wrapper from ballard.js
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
            classes: new Set(),
            add: function(c) { this.classes.add(c); },
            remove: function(c) { this.classes.delete(c); },
            contains: function(c) { return this.classes.has(c); }
        },
        listeners: {},
        addEventListener: function(event, callback) {
            this.listeners[event] = this.listeners[event] || [];
            this.listeners[event].push(callback);
        },
        click: function() {
            if (this.listeners['click']) {
                this.listeners['click'].forEach(cb => cb());
            }
        },
        nodes: [],
        appendChild: function(node) {
            this.nodes.push(node);
        },
        getAttribute: function(attr) {
            if (attr === 'data-value') return this.value;
            return "";
        },
        setAttribute: () => {},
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
            createElementNS: (ns, tag) => makeMockElement(tag),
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
        selectOption: null,
        calculate: null
    };
    sandbox.window = sandbox;

    const context = vm.createContext(sandbox);
    vm.runInContext(runnableCode, context);

    return { context, mockElements };
}

describe('Test de Ballard Gestational Age Estimation', () => {
    
    it('estimates minimum score of -10 as 20 weeks (Prematuro Extremo)', () => {
        const { context, mockElements } = getSandboxContext();
        
        // Setup gender to Male by clicking the button
        mockElements.genderMale.click();

        // Set all neuromuscular criteria to standard minimums (sum = -4)
        context.selectOption("postura", "0");
        context.selectOption("ventana", "-1");
        context.selectOption("retroceso", "0");
        context.selectOption("popliteo", "-1");
        context.selectOption("bufanda", "-1");
        context.selectOption("talon", "-1");

        // Set all physical criteria to sum to exactly -6
        context.selectOption("piel", "-1");
        context.selectOption("lanugo", "-1");
        context.selectOption("plantar", "-1");
        context.selectOption("mama", "-1");
        context.selectOption("ojoOreja", "-1");
        context.selectOption("genitalesM", "-1");

        assert.strictEqual(mockElements.totalScoreVal.textContent, -10);
        assert.strictEqual(mockElements.gestationalAgeWeeks.textContent, "20 semanas");
        assert.strictEqual(mockElements.maturityClassification.textContent, "Prematuro Extremo (Menor a 28 semanas)");
    });

    it('estimates maximum score of 50 as 44 weeks (Postérmino)', () => {
        const { context, mockElements } = getSandboxContext();

        // Setup gender to Male by clicking the button
        mockElements.genderMale.click();

        // Set all neuromuscular criteria to maximums
        context.selectOption("postura", "4");
        context.selectOption("ventana", "4");
        context.selectOption("retroceso", "4");
        context.selectOption("popliteo", "5");
        context.selectOption("bufanda", "4");
        context.selectOption("talon", "4");

        // Set all physical criteria to maximums
        context.selectOption("piel", "5");
        context.selectOption("lanugo", "4");
        context.selectOption("plantar", "4");
        context.selectOption("mama", "4");
        context.selectOption("ojoOreja", "4");
        context.selectOption("genitalesM", "4");

        assert.strictEqual(mockElements.totalScoreVal.textContent, 50);
        assert.strictEqual(mockElements.gestationalAgeWeeks.textContent, "44 semanas");
        assert.strictEqual(mockElements.maturityClassification.textContent, "Recién Nacido Postérmino (Mayor a 42 semanas)");
    });

    it('correctly maps intermediate score (e.g. 20) to 32 weeks (Prematuro Moderado) with Female gender', () => {
        const { context, mockElements } = getSandboxContext();
        
        // Setup gender to Female by clicking the button
        mockElements.genderFemale.click();

        // Setup state to sum up to exactly 20 points
        context.selectOption("postura", "2");
        context.selectOption("ventana", "2");
        context.selectOption("retroceso", "2");
        context.selectOption("popliteo", "2");
        context.selectOption("bufanda", "2");
        context.selectOption("talon", "2"); // NM = 12

        context.selectOption("piel", "2");
        context.selectOption("lanugo", "2");
        context.selectOption("plantar", "2");
        context.selectOption("mama", "2"); // 12 + 8 = 20
        context.selectOption("ojoOreja", "0");
        context.selectOption("genitalesF", "0");

        assert.strictEqual(mockElements.totalScoreVal.textContent, 20);
        assert.strictEqual(mockElements.gestationalAgeWeeks.textContent, "32 semanas");
        assert.strictEqual(mockElements.maturityClassification.textContent, "Prematuro Moderado a Tardío (32 a 37 semanas)");
    });

    it('correctly handles fractional days mapping (e.g. score 12 -> 28.8 weeks -> 28 weeks 6 days)', () => {
        const { context, mockElements } = getSandboxContext();

        // Setup gender to Male by clicking the button
        mockElements.genderMale.click();

        // Setup state to sum up to exactly 12 points
        context.selectOption("postura", "1");
        context.selectOption("ventana", "1");
        context.selectOption("retroceso", "1");
        context.selectOption("popliteo", "1");
        context.selectOption("bufanda", "1");
        context.selectOption("talon", "1"); // NM = 6

        context.selectOption("piel", "1");
        context.selectOption("lanugo", "1");
        context.selectOption("plantar", "1");
        context.selectOption("mama", "1");
        context.selectOption("ojoOreja", "1");
        context.selectOption("genitalesM", "1"); // Phys = 6, total = 12

        assert.strictEqual(mockElements.totalScoreVal.textContent, 12);
        assert.strictEqual(mockElements.gestationalAgeWeeks.textContent, "28 semanas y 6 días");
    });
});
