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
const jsPath = join(__dirname, '../bilirrubina_aap.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

// Strip DOMContentLoaded wrapper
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
        riskHemolysis: makeMockElement("riskHemolysis"),
        riskG6PD: makeMockElement("riskG6PD"),
        riskSepsis: makeMockElement("riskSepsis"),
        riskInstability: makeMockElement("riskInstability"),
        riskAlbumin: makeMockElement("riskAlbumin"),
        riskLevelBadge: makeMockElement("riskLevelBadge"),
        recommendationText: makeMockElement("recommendationText"),
        recommendationTitle: makeMockElement("recommendationTitle"),
        recommendationDesc: makeMockElement("recommendationDesc"),
        patientBiliDisplay: makeMockElement("patientBiliDisplay"),
        photoThresholdDisplay: makeMockElement("photoThresholdDisplay"),
        escalationThresholdDisplay: makeMockElement("escalationThresholdDisplay"),
        exchangeThresholdDisplay: makeMockElement("exchangeThresholdDisplay"),
        nextControlDisplay: makeMockElement("nextControlDisplay"),
        niceChart: makeMockElement("niceChart"),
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

describe('AAP 2022 Hyperbilirubinemia Curve Thresholds', () => {
    describe('Term Infants (40 weeks) - No Risk Factors', () => {
        it('calculates 40w thresholds at 24 hours', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(40, 24, 'photo', false);
            const exchange = context.calculateThreshold(40, 24, 'exchange', false);
            assert.strictEqual(photo, 13.3);
            assert.strictEqual(exchange, 21.4);
        });

        it('calculates 40w thresholds at 48 hours', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(40, 48, 'photo', false);
            const exchange = context.calculateThreshold(40, 48, 'exchange', false);
            assert.strictEqual(photo, 17);
            assert.strictEqual(exchange, 24);
        });

        it('calculates 40w thresholds at 72 hours', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(40, 72, 'photo', false);
            const exchange = context.calculateThreshold(40, 72, 'exchange', false);
            assert.strictEqual(photo, 19.8);
            assert.strictEqual(exchange, 25.9);
        });
    });

    describe('Term Infants (40 weeks) - With Risk Factors', () => {
        it('calculates 40w thresholds at 24 hours', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(40, 24, 'photo', true);
            const exchange = context.calculateThreshold(40, 24, 'exchange', true);
            assert.strictEqual(photo, 10.5);
            assert.strictEqual(exchange, 17.7);
        });
    });

    describe('Preterm Infants (35 weeks) - No Risk Factors', () => {
        it('calculates 35w thresholds at 24 hours', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(35, 24, 'photo', false);
            const exchange = context.calculateThreshold(35, 24, 'exchange', false);
            assert.strictEqual(photo, 10.6);
            assert.strictEqual(exchange, 17.9);
        });
    });

    describe('Preterm Infants (35 weeks) - With Risk Factors', () => {
        it('calculates 35w thresholds at 24 hours', () => {
            const { context } = getSandboxContext();
            const photo = context.calculateThreshold(35, 24, 'photo', true);
            const exchange = context.calculateThreshold(35, 24, 'exchange', true);
            assert.strictEqual(photo, 8.9);
            assert.strictEqual(exchange, 16.1);
        });
    });
});
