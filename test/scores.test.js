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

    describe('Downes (Ecuador) Score', () => {
        it('calculates perfect score (0) and maximum (10)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("downes");
            context.selectOption("downes-fr", "0");
            context.selectOption("downes-cianosis", "0");
            context.selectOption("downes-aire", "0");
            context.selectOption("downes-quejido", "0");
            context.selectOption("downes-tiraje", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "Sin Insuficiencia Respiratoria");

            context.selectOption("downes-fr", "2");
            context.selectOption("downes-cianosis", "2");
            context.selectOption("downes-aire", "2");
            context.selectOption("downes-quejido", "2");
            context.selectOption("downes-tiraje", "2");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 10);
            assert.strictEqual(mockElements.severityBadge.textContent, "Insuficiencia Grave");
        });
    });

    describe('NIPS Pain Score', () => {
        it('calculates perfect score (0) and maximum (7)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("nips");
            context.selectOption("nips-expresion", "0");
            context.selectOption("nips-llanto", "0");
            context.selectOption("nips-respiracion", "0");
            context.selectOption("nips-brazos", "0");
            context.selectOption("nips-piernas", "0");
            context.selectOption("nips-alerta", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "Dolor Leve / Sin Dolor");

            context.selectOption("nips-expresion", "1");
            context.selectOption("nips-llanto", "2");
            context.selectOption("nips-respiracion", "1");
            context.selectOption("nips-brazos", "1");
            context.selectOption("nips-piernas", "1");
            context.selectOption("nips-alerta", "1");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 7);
            assert.strictEqual(mockElements.severityBadge.textContent, "Dolor Grave");
        });
    });

    describe('Abstinencia Neonatal (Finnegan) Score', () => {
        it('calculates perfect score (0) and maximum (8)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("abstinencia");
            context.selectOption("abs-llanto", "0");
            context.selectOption("abs-tono", "0");
            context.selectOption("abs-alimentacion", "0");
            context.selectOption("abs-reflejos", "0");
            context.selectOption("abs-respiracion", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "SAN Leve / Ausente");

            context.selectOption("abs-llanto", "2");
            context.selectOption("abs-tono", "2");
            context.selectOption("abs-alimentacion", "2");
            context.selectOption("abs-reflejos", "1");
            context.selectOption("abs-respiracion", "1");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 8);
            assert.strictEqual(mockElements.severityBadge.textContent, "Abstinencia Moderada a Grave");
        });
    });

    describe('WAT-1 Score', () => {
        it('calculates perfect score (0) and maximum (12)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("wat1");
            context.selectOption("wat1-deposiciones", "0");
            context.selectOption("wat1-vomitos", "0");
            context.selectOption("wat1-temperatura", "0");
            context.selectOption("wat1-estado", "0");
            context.selectOption("wat1-temblor", "0");
            context.selectOption("wat1-sudoracion", "0");
            context.selectOption("wat1-movimientos", "0");
            context.selectOption("wat1-bostezos", "0");
            context.selectOption("wat1-sobresalto", "0");
            context.selectOption("wat1-tono", "0");
            context.selectOption("wat1-recuperacion", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "Abstinencia Leve o Nula");

            context.selectOption("wat1-deposiciones", "1");
            context.selectOption("wat1-vomitos", "1");
            context.selectOption("wat1-temperatura", "1");
            context.selectOption("wat1-estado", "1");
            context.selectOption("wat1-temblor", "1");
            context.selectOption("wat1-sudoracion", "1");
            context.selectOption("wat1-movimientos", "1");
            context.selectOption("wat1-bostezos", "1");
            context.selectOption("wat1-sobresalto", "1");
            context.selectOption("wat1-tono", "1");
            context.selectOption("wat1-recuperacion", "2");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 12);
            assert.strictEqual(mockElements.severityBadge.textContent, "Abstinencia Significativa");
        });
    });

    describe('PIPP-R Score', () => {
        it('calculates perfect score (0) and maximum (21)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("pippr");
            context.selectOption("pippr-eg", "0");
            context.selectOption("pippr-estado", "0");
            context.selectOption("pippr-fc", "0");
            context.selectOption("pippr-saturacion", "0");
            context.selectOption("pippr-cejas", "0");
            context.selectOption("pippr-ojos", "0");
            context.selectOption("pippr-surco", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "Dolor Leve o Nulo");

            context.selectOption("pippr-eg", "3");
            context.selectOption("pippr-estado", "3");
            context.selectOption("pippr-fc", "3");
            context.selectOption("pippr-saturacion", "3");
            context.selectOption("pippr-cejas", "3");
            context.selectOption("pippr-ojos", "3");
            context.selectOption("pippr-surco", "3");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 21);
            assert.strictEqual(mockElements.severityBadge.textContent, "Dolor Grave");
        });

        it('returns 0 when pain indicators are all 0 even with preterm EG/state modifiers (Stevens 2014)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("pippr");
            context.selectOption("pippr-eg", "3");
            context.selectOption("pippr-estado", "3");
            context.selectOption("pippr-fc", "0");
            context.selectOption("pippr-saturacion", "0");
            context.selectOption("pippr-cejas", "0");
            context.selectOption("pippr-ojos", "0");
            context.selectOption("pippr-surco", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
        });
    });

    describe('CRIES Score', () => {
        it('calculates perfect score (0) and maximum (10)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("cries");
            context.selectOption("cries-llanto", "0");
            context.selectOption("cries-oxigeno", "0");
            context.selectOption("cries-vitales", "0");
            context.selectOption("cries-expresion", "0");
            context.selectOption("cries-sueño", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "Dolor Postoperatorio Leve");

            context.selectOption("cries-llanto", "2");
            context.selectOption("cries-oxigeno", "2");
            context.selectOption("cries-vitales", "2");
            context.selectOption("cries-expresion", "2");
            context.selectOption("cries-sueño", "2");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 10);
            assert.strictEqual(mockElements.severityBadge.textContent, "Dolor Postoperatorio Grave");
        });
    });

    describe('Kramer Score', () => {
        it('calculates 0 and 5', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("kramer");
            context.selectOption("kramer-zonas", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "Sin Ictericia Visible");

            context.selectOption("kramer-zonas", "5");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 5);
            assert.strictEqual(mockElements.severityBadge.textContent, "Zona 5 (Palmas y Plantas)");
        });
    });

    describe('Sarnat Score', () => {
        it('calculates Stage I and Stage III', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("sarnat");
            context.selectOption("sarnat-conciencia", "0");
            context.selectOption("sarnat-tono", "0");
            context.selectOption("sarnat-reflejos", "0");
            context.selectOption("sarnat-pupilas", "0");
            context.selectOption("sarnat-respiracion", "0");
            context.selectOption("sarnat-convulsiones", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, "I");
            assert.strictEqual(mockElements.severityBadge.textContent, "Leve (Estadio I)");

            context.selectOption("sarnat-conciencia", "2");
            context.selectOption("sarnat-tono", "2");
            context.selectOption("sarnat-reflejos", "2");
            context.selectOption("sarnat-pupilas", "2");
            context.selectOption("sarnat-respiracion", "2");
            context.selectOption("sarnat-convulsiones", "2");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, "III");
            assert.strictEqual(mockElements.severityBadge.textContent, "Severa (Estadio III)");
        });

        it('resolves II/III tie to Stage III and upgrades Stage I with convulsions to Stage II', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("sarnat");
            context.selectOption("sarnat-conciencia", "1");
            context.selectOption("sarnat-tono", "1");
            context.selectOption("sarnat-reflejos", "1");
            context.selectOption("sarnat-pupilas", "2");
            context.selectOption("sarnat-respiracion", "2");
            context.selectOption("sarnat-convulsiones", "2");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, "III");

            context.selectOption("sarnat-conciencia", "0");
            context.selectOption("sarnat-tono", "0");
            context.selectOption("sarnat-reflejos", "0");
            context.selectOption("sarnat-pupilas", "0");
            context.selectOption("sarnat-respiracion", "0");
            context.selectOption("sarnat-convulsiones", "1");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, "II");
        });
    });

    describe('Bell (ECN) Score', () => {
        it('calculates normal and stage IIIB', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("bell");
            context.selectOption("bell-sistemicos", "0");
            context.selectOption("bell-abdominales", "0");
            context.selectOption("bell-radiológicos", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, "0");
            assert.strictEqual(mockElements.severityBadge.textContent, "Normal");

            context.selectOption("bell-radiológicos", "4");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, "IIIB");
            assert.strictEqual(mockElements.severityBadge.textContent, "ECN Avanzada (Perforada)");
        });
    });

    describe('Thompson Score', () => {
        it('calculates perfect score (0) and high score (18)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("thompson");
            context.selectOption("thompson-tono", "0");
            context.selectOption("thompson-conciencia", "0");
            context.selectOption("thompson-convulsiones", "0");
            context.selectOption("thompson-postura", "0");
            context.selectOption("thompson-moro", "0");
            context.selectOption("thompson-prension", "0");
            context.selectOption("thompson-succion", "0");
            context.selectOption("thompson-respiracion", "0");
            context.selectOption("thompson-fontanela", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "EHI Leve");

            context.selectOption("thompson-tono", "2");
            context.selectOption("thompson-conciencia", "2");
            context.selectOption("thompson-convulsiones", "2");
            context.selectOption("thompson-postura", "2");
            context.selectOption("thompson-moro", "2");
            context.selectOption("thompson-prension", "2");
            context.selectOption("thompson-succion", "2");
            context.selectOption("thompson-respiracion", "2");
            context.selectOption("thompson-fontanela", "2");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 18);
            assert.strictEqual(mockElements.severityBadge.textContent, "EHI Grave");
        });
    });

    describe('CRIB-II Score', () => {
        it('calculates perfect score (0) and maximum (36)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("crib2");
            context.selectOption("crib2-eg", "0");
            context.selectOption("crib2-peso", "0");
            context.selectOption("crib2-sexo", "0");
            context.selectOption("crib2-temperatura", "0");
            context.selectOption("crib2-bases", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "Riesgo Bajo (I)");

            context.selectOption("crib2-eg", "15");
            context.selectOption("crib2-peso", "10");
            context.selectOption("crib2-sexo", "1");
            context.selectOption("crib2-temperatura", "5");
            context.selectOption("crib2-bases", "5");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 36);
            assert.strictEqual(mockElements.severityBadge.textContent, "Riesgo Muy Alto (IV)");
        });
    });

    describe('SNAPPE-II Score', () => {
        it('calculates perfect score (0) and maximum (162)', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("snappe2");
            context.selectOption("snappe2-pam", "0");
            context.selectOption("snappe2-temp", "0");
            context.selectOption("snappe2-o2", "0");
            context.snappe2ph = "0"; // Note: pH item name is snappe2-ph
            context.selectOption("snappe2-ph", "0");
            context.selectOption("snappe2-convulsiones", "0");
            context.selectOption("snappe2-diuresis", "0");
            context.selectOption("snappe2-peso", "0");
            context.selectOption("snappe2-apgar", "0");
            context.selectOption("snappe2-peg", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 0);
            assert.strictEqual(mockElements.severityBadge.textContent, "Severidad Leve");

            context.selectOption("snappe2-pam", "19");
            context.selectOption("snappe2-temp", "15");
            context.selectOption("snappe2-o2", "28");
            context.selectOption("snappe2-ph", "16");
            context.selectOption("snappe2-convulsiones", "19");
            context.selectOption("snappe2-diuresis", "18");
            context.selectOption("snappe2-peso", "17");
            context.selectOption("snappe2-apgar", "18");
            context.selectOption("snappe2-peg", "12");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, 162);
            assert.strictEqual(mockElements.severityBadge.textContent, "Severidad Muy Alta");
        });
    });

    describe('Usher Score', () => {
        it('calculates minimum and maximum classifications', () => {
            const { context, mockElements } = getSandboxContext();
            context.switchTab("usher");
            context.selectOption("usher-cabello", "0");
            context.selectOption("usher-oreja", "0");
            context.selectOption("usher-nodulo", "0");
            context.selectOption("usher-genitales", "0");
            context.selectOption("usher-pliegues", "0");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, "< 36 sem");
            assert.strictEqual(mockElements.severityBadge.textContent, "Prematuro (< 36 sem)");

            context.selectOption("usher-cabello", "2");
            context.selectOption("usher-oreja", "2");
            context.selectOption("usher-nodulo", "2");
            context.selectOption("usher-genitales", "2");
            context.selectOption("usher-pliegues", "2");
            context.calculateActiveTab();
            assert.strictEqual(mockElements.totalScoreVal.textContent, "> 38 sem");
            assert.strictEqual(mockElements.severityBadge.textContent, "A Término (> 38 sem)");
        });
    });
});
