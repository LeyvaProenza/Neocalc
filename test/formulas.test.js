import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../formulas.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

function getFormulasContext() {
    const sandbox = {
        console: console,
        exports: {}, // Provide exports object for script to populate
        window: {}
    };
    const context = vm.createContext(sandbox);
    vm.runInContext(jsCode, context);
    return sandbox.exports; // Return the populated exports
}

const { FORMULAS_DB, CLINICAL_GUIDELINES, getFormulas, generatePrescriptionText } = getFormulasContext();

describe('Infant Formulas Catalog and Logic', () => {
    
    describe('Database Integrity', () => {
        it('has a valid array database of formulas with at least 20 items', () => {
            assert.ok(Array.isArray(FORMULAS_DB));
            assert.ok(FORMULAS_DB.length >= 20);
        });

        it('verifies all formulas have required clinical and commercial fields', () => {
            FORMULAS_DB.forEach(formula => {
                assert.ok(formula.id, 'Missing id');
                assert.ok(formula.name, 'Missing name');
                assert.ok(formula.brand, 'Missing brand');
                assert.ok(formula.type, 'Missing type');
                assert.ok(formula.stage, 'Missing stage');
                assert.ok(formula.presentation, 'Missing presentation');
                assert.ok(Array.isArray(formula.highlights), 'Highlights must be an array');
                assert.ok(formula.proteins, 'Missing proteins');
                assert.ok(formula.carbs, 'Missing carbs');
                assert.ok(formula.fats, 'Missing fats');
                assert.ok(formula.dilution, 'Missing dilution');
                assert.ok(formula.image, 'Missing image');
            });
        });

        it('verifies clinical guidelines exist for all category keys', () => {
            const keys = ['inicio', 'continuacion', 'crecimiento', 'prematuros', 'antireflujo', 'confort', 'sin_lactosa', 'hidrolizadas'];
            keys.forEach(key => {
                const guide = CLINICAL_GUIDELINES[key];
                assert.ok(guide, `Missing guide for ${key}`);
                assert.ok(guide.title, `Missing title in ${key}`);
                assert.ok(guide.indication, `Missing indication in ${key}`);
                assert.ok(guide.rationale, `Missing rationale in ${key}`);
                assert.ok(guide.warning, `Missing warning in ${key}`);
            });
        });
    });

    describe('Filter and Search Algorithm (getFormulas)', () => {
        it('returns all formulas when filter is "all" and no search query', () => {
            const all = getFormulas("all");
            assert.strictEqual(all.length, FORMULAS_DB.length);
        });

        it('returns only Starter (Inicio) stage 1 formulas when filtered by "inicio"', () => {
            const starters = getFormulas("inicio");
            assert.ok(starters.length > 0);
            starters.forEach(f => {
                assert.strictEqual(f.type, "inicio");
            });
            const names = starters.map(f => f.name.toLowerCase());
            assert.ok(names.some(n => n.includes("nan")));
            assert.ok(names.some(n => n.includes("similac")));
            assert.ok(names.some(n => n.includes("enfamil")));
            assert.ok(names.some(n => n.includes("alula")));
        });

        it('returns only Hydrolyzed (APLV) formulas when filtered by "hidrolizadas"', () => {
            const hydrolyzed = getFormulas("hidrolizadas");
            assert.ok(hydrolyzed.length > 0);
            hydrolyzed.forEach(f => {
                assert.strictEqual(f.type, "hidrolizadas");
            });
            const names = hydrolyzed.map(f => f.name.toLowerCase());
            assert.ok(names.includes("alfaré") || names.includes("alfare"));
            assert.ok(names.includes("nutramigen lgg"));
            assert.ok(names.includes("similac alimentum"));
        });

        it('filters correctly by text search queries', () => {
            const nanList = getFormulas("all", "NAN");
            assert.ok(nanList.length > 0);
            nanList.forEach(f => {
                const matches = f.name.toLowerCase().includes("nan") || 
                                f.brand.toLowerCase().includes("nan") ||
                                f.highlights.some(h => h.toLowerCase().includes("nan"));
                assert.ok(matches);
            });

            const hmoList = getFormulas("all", "HMO");
            assert.ok(hmoList.length > 0);
            hmoList.forEach(f => {
                const matches = f.name.toLowerCase().includes("hmo") || 
                                f.highlights.some(h => h.toLowerCase().includes("hmo"));
                assert.ok(matches);
            });
        });

        it('returns empty list for non-existent search query', () => {
            const list = getFormulas("all", "NonExistentFormulaNameXYZ");
            assert.strictEqual(list.length, 0);
        });
    });

    describe('Prescription Formatter (generatePrescriptionText)', () => {
        it('formats prescription text properly with inputs', () => {
            const formula = FORMULAS_DB[0]; // NAN Optipro 1
            const patientName = "Juan Perez";
            const dose = "3 oz cada 3 horas";
            const text = generatePrescriptionText(formula, patientName, dose);

            assert.ok(text.includes("NEOCALC IESS — PRESCRIPCIÓN DE FÓRMULA LÁCTEA"));
            assert.ok(text.includes(`Paciente: ${patientName}`));
            assert.ok(text.includes(`Producto: ${formula.name}`));
            assert.ok(text.includes(`Indicaciones de Dosificación:\n${dose}`));
            assert.ok(text.includes(formula.dilution));
        });
    });
});
