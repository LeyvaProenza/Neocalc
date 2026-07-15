import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const utilsPath = join(__dirname, '../utils.js');
const utilsCode = fs.readFileSync(utilsPath, 'utf8');
const jsPath = join(__dirname, '../bilirrubina.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

// Strip DOMContentLoaded wrapper from bilirrubina.js
const runnableCode = jsCode
    .replace('document.addEventListener("DOMContentLoaded", () => {', '// DOMContentLoaded wrapper removed')
    .replace(/\}\);\s*$/, '// Wrapper end removed');

function makeMockElement(id = "") {
    return {
        id,
        innerHTML: "",
        value: "",
        innerText: "",
        textContent: "",
        style: { display: "", opacity: "", filter: "", height: "", backgroundColor: "" },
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

function getSandboxContext() {
    const mockElements = {
        egSelect: makeMockElement("egSelect"),
        epnHours: makeMockElement("epnHours"),
        bilirubinVal: makeMockElement("bilirubinVal"),
        unitMgDl: makeMockElement("unitMgDl"),
        unitUmolL: makeMockElement("unitUmolL"),
        riskVisible24: makeMockElement("riskVisible24"),
        riskSibling: makeMockElement("riskSibling"),
        riskFeeding: makeMockElement("riskFeeding"),
        riskHemolysis: makeMockElement("riskHemolysis"),
        riskLevelBadge: makeMockElement("riskLevelBadge"),
        recommendationText: makeMockElement("recommendationText"),
        recommendationTitle: makeMockElement("recommendationTitle"),
        recommendationDesc: makeMockElement("recommendationDesc"),
        patientBiliDisplay: makeMockElement("patientBiliDisplay"),
        photoThresholdDisplay: makeMockElement("photoThresholdDisplay"),
        exchangeThresholdDisplay: makeMockElement("exchangeThresholdDisplay"),
        nextControlDisplay: makeMockElement("nextControlDisplay"),
        niceChart: makeMockElement("niceChart"),
        chartTooltip: makeMockElement("chartTooltip"),
        legendPatientDotColor: makeMockElement("legendPatientDotColor"),
        birthDate: makeMockElement("birthDate"),
        birthTime: makeMockElement("birthTime"),
        sampleDate: makeMockElement("sampleDate"),
        sampleTime: makeMockElement("sampleTime"),
        btnCalculateHours: makeMockElement("btnCalculateHours")
    };

    const sandbox = {
        validateGlobalPatientData: () => true,
        getSharedWeightG: () => '1500',
        getSharedWeeks: () => '32',
        getSharedDol: () => '3',
        document: {
            addEventListener: () => {},
            querySelectorAll: () => [],
            createElement: (tag) => makeMockElement(tag),
            getElementById: (id) => mockElements[id]
        },
        localStorage: {
            getItem: () => null,
            setItem: () => {}
        },
        el: (id) => mockElements[id],
        console: console,
        window: {},
        calculateThreshold: null,
        calculate: null
    };
    sandbox.window = sandbox;

    const context = vm.createContext(sandbox);
    vm.runInContext(utilsCode, context);
    vm.runInContext(runnableCode, context);

    return { context, mockElements };
}

describe('Bilirubin NICE CG98 Curve Thresholds', () => {
    describe('Term Infants (>= 38 weeks)', () => {
        it('calculates 38w thresholds at 0 hours', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(38, 0, 'photo');
            const exchange = context.calculateThreshold(38, 0, 'exchange');
            assert.strictEqual(photo, 100);
            assert.strictEqual(exchange, 100);
        });

        it('calculates 38w thresholds at 24 hours', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(38, 24, 'photo');
            const exchange = context.calculateThreshold(38, 24, 'exchange');
            assert.strictEqual(photo, 200);
            assert.strictEqual(exchange, 300);
        });

        it('calculates 38w thresholds at 48 hours', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(38, 48, 'photo');
            const exchange = context.calculateThreshold(38, 48, 'exchange');
            assert.strictEqual(photo, 250);
            assert.strictEqual(exchange, 450);
        });

        it('calculates 38w thresholds at 96 hours (plateau)', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(38, 96, 'photo');
            const exchange = context.calculateThreshold(38, 96, 'exchange');
            assert.strictEqual(photo, 350);
            assert.strictEqual(exchange, 450);
        });
    });

    describe('Preterm Infants (< 38 weeks)', () => {
        it('calculates 35w thresholds at 0 hours', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(35, 0, 'photo');
            const exchange = context.calculateThreshold(35, 0, 'exchange');
            assert.strictEqual(photo, 40);
            assert.strictEqual(exchange, 80);
        });

        it('calculates 35w thresholds at 36 hours (linear rise)', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(35, 36, 'photo');
            const exchange = context.calculateThreshold(35, 36, 'exchange');
            // photo plateau = 35 * 10 - 100 = 250. Halfway rise from 40 to 250 is 145
            assert.strictEqual(photo, 145);
            // exchange plateau = 35 * 10 = 350. Halfway rise from 80 to 350 is 215
            assert.strictEqual(exchange, 215);
        });

        it('calculates 35w thresholds at 72 hours (plateau)', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(35, 72, 'photo');
            const exchange = context.calculateThreshold(35, 72, 'exchange');
            assert.strictEqual(photo, 250);
            assert.strictEqual(exchange, 350);
        });
    });
});
