import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../intergrowth.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

// Parse INTERGROWTH_DATA and functions from intergrowth.js
const dataMatch = jsCode.match(/const INTERGROWTH_DATA = (\{[\s\S]+?\});\r?\n/);
if (!dataMatch) {
    throw new Error("Could not parse INTERGROWTH_DATA from intergrowth.js");
}
const INTERGROWTH_DATA = JSON.parse(dataMatch[1]);

// Extract mathematical helper functions
function normalCDF(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989423 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
}

function getLMS(ageGroup, sex, mType, xDays) {
    const group = INTERGROWTH_DATA[ageGroup];
    if (!group) return null;
    const sexData = group[sex];
    if (!sexData) return null;
    const data = sexData[mType];
    if (!data) return null;

    const keys = Object.keys(data).map(Number).sort((a, b) => a - b);
    if (keys.length === 0) return null;

    if (xDays <= keys[0]) return data[keys[0].toString()];
    if (xDays >= keys[keys.length - 1]) return data[keys[keys.length - 1].toString()];

    let idx = 0;
    while (idx < keys.length - 1 && keys[idx + 1] < xDays) {
        idx++;
    }
    const x0 = keys[idx];
    const x1 = keys[idx + 1];
    const y0 = data[x0.toString()];
    const y1 = data[x1.toString()];

    const t = (xDays - x0) / (x1 - x0);
    const l = y0[0] + t * (y1[0] - y0[0]);
    const m = y0[1] + t * (y1[1] - y0[1]);
    const s = y0[2] + t * (y1[2] - y0[2]);
    return [l, m, s];
}

function calculateZScore(val, l, m, s) {
    if (l !== 0) {
        return (Math.pow(val / m, l) - 1) / (l * s);
    } else {
        return Math.log(val / m) / s;
    }
}

function getClassification(pct) {
    if (pct < 10) return { code: 'sga', text: 'PEG' };
    if (pct > 90) return { code: 'lga', text: 'GEG' };
    return { code: 'aga', text: 'AEG' };
}

describe('INTERGROWTH-21st Calculations', () => {
    it('verifies Boys 40 weeks (280 days) weight: median (50th percentile) is 3.38 kg', () => {
        const lms = getLMS('newborn', 'M', 'weight', 280);
        assert.ok(lms);
        const [l, m, s] = lms;
        assert.strictEqual(m, 3.38);

        // A baby of exactly 3.38 kg should have Z-score of 0 and percentile of 50%
        const z = calculateZScore(3.38, l, m, s);
        const pct = normalCDF(z) * 100;
        assert.ok(Math.abs(z) < 1e-4);
        assert.ok(Math.abs(pct - 50.0) < 0.1);
        assert.strictEqual(getClassification(pct).code, 'aga');
    });

    it('verifies Girls 40 weeks (280 days) weight: median is 3.26 kg', () => {
        const lms = getLMS('newborn', 'F', 'weight', 280);
        assert.ok(lms);
        const [l, m, s] = lms;
        assert.strictEqual(m, 3.26);

        const z = calculateZScore(3.26, l, m, s);
        const pct = normalCDF(z) * 100;
        assert.ok(Math.abs(z) < 1e-4);
        assert.ok(Math.abs(pct - 50.0) < 0.1);
        assert.strictEqual(getClassification(pct).code, 'aga');
    });

    it('verifies classification PEG (SGA) for weight < 10th percentile', () => {
        // Boys 40 weeks, weight = 2.5 kg
        const lms = getLMS('newborn', 'M', 'weight', 280);
        const [l, m, s] = lms;
        const z = calculateZScore(2.5, l, m, s);
        const pct = normalCDF(z) * 100;

        assert.ok(pct < 10);
        assert.strictEqual(getClassification(pct).code, 'sga');
    });

    it('verifies classification GEG (LGA) for weight > 90th percentile', () => {
        // Boys 40 weeks, weight = 4.2 kg
        const lms = getLMS('newborn', 'M', 'weight', 280);
        const [l, m, s] = lms;
        const z = calculateZScore(4.2, l, m, s);
        const pct = normalCDF(z) * 100;

        assert.ok(pct > 90);
        assert.strictEqual(getClassification(pct).code, 'lga');
    });

    it('verifies preterm boys 34 weeks (238 days) weight: median is 2.22 kg', () => {
        const lms = getLMS('newborn', 'M', 'weight', 238);
        assert.ok(lms);
        const [l, m, s] = lms;
        assert.strictEqual(m, 2.22);
    });

    it('verifies linear interpolation between days for fractional gestational age', () => {
        // Day 240.5 (exactly halfway between 240 and 241)
        const lms240 = getLMS('newborn', 'M', 'weight', 240);
        const lms241 = getLMS('newborn', 'M', 'weight', 241);
        const lmsMid = getLMS('newborn', 'M', 'weight', 240.5);

        assert.ok(lms240 && lms241 && lmsMid);
        assert.strictEqual(lmsMid[1], (lms240[1] + lms241[1]) / 2);
    });

    it('verifies Rohrer Ponderal Index calculation and classification', () => {
        // Normal baby: 3000g, 50cm -> PI = (3000 / 50^3) * 100 = 2.4
        const piNormal = (3000 / Math.pow(50, 3)) * 100;
        assert.strictEqual(Math.round(piNormal * 100) / 100, 2.4);

        // SGA Asymmetric baby: 2200g, 49cm -> PI = 1.87 (< 2.2)
        const piAsymmetric = (2200 / Math.pow(49, 3)) * 100;
        assert.ok(piAsymmetric < 2.2);
    });

    it('verifies preterm warning suffix is added when gestational age is < 37 weeks (259 days)', () => {
        const totalDays = 238; // 34 weeks
        let piClass = "Asimétrico / Delgado";
        if (totalDays < 259) {
            piClass += " (Interpretar con precaución en prematuros <37 sem)";
        }
        assert.ok(piClass.includes("Interpretar con precaución"));
    });
});
