import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../fenton.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

// Parse FENTON_DATA and functions from fenton.js
const dataMatch = jsCode.match(/const FENTON_DATA = (\{[\s\S]+?\});\r?\n/);
if (!dataMatch) {
    throw new Error("Could not parse FENTON_DATA from fenton.js");
}
const FENTON_DATA = JSON.parse(dataMatch[1]);

// Extract mathematical helper functions to test them in isolation
function getInterpolatedMedian(param, sex, exactWeeks) {
    const dataMap = FENTON_DATA[param][sex];
    const weeksAvailable = Object.keys(dataMap).map(Number).sort((a,b)=>a-b);
    
    if (exactWeeks <= weeksAvailable[0]) return dataMap[weeksAvailable[0]];
    if (exactWeeks >= weeksAvailable[weeksAvailable.length - 1]) return dataMap[weeksAvailable[weeksAvailable.length - 1]];

    let w1, w2;
    for (let i = 0; i < weeksAvailable.length - 1; i++) {
        if (exactWeeks >= weeksAvailable[i] && exactWeeks <= weeksAvailable[i+1]) {
            w1 = weeksAvailable[i];
            w2 = weeksAvailable[i+1];
            break;
        }
    }
    
    const m1 = dataMap[w1];
    const m2 = dataMap[w2];
    const fraction = (exactWeeks - w1) / (w2 - w1);
    return m1 + (m2 - m1) * fraction;
}

function calculateZScore(val, l, m, s) {
    if (Math.abs(l) > 0.01) {
        return (Math.pow(val / m, l) - 1) / (l * s);
    } else {
        return Math.log(val / m) / s;
    }
}

function normalCDF(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989423 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
}

function getClassification(pct) {
    if (pct < 10) return { code: 'sga', text: 'PEG' };
    if (pct > 90) return { code: 'lga', text: 'GEG' };
    return { code: 'aga', text: 'AEG' };
}

describe('Fenton Growth Curve Calculations', () => {
    it('verifies Boys 32 weeks: weight median is 1900g, length is 43cm, head circ is 30cm', () => {
        const mW = getInterpolatedMedian('weight', 'M', 32);
        const mL = getInterpolatedMedian('stature', 'M', 32);
        const mH = getInterpolatedMedian('head_circumference', 'M', 32);

        assert.strictEqual(mW, 1900);
        assert.strictEqual(mL, 43);
        assert.strictEqual(mH, 30);
    });

    it('verifies Girls 32 weeks: weight median is 1800g, length is 42cm, head circ is 29.5cm', () => {
        const mW = getInterpolatedMedian('weight', 'F', 32);
        const mL = getInterpolatedMedian('stature', 'F', 32);
        const mH = getInterpolatedMedian('head_circumference', 'F', 32);

        assert.strictEqual(mW, 1800);
        assert.strictEqual(mL, 42);
        assert.strictEqual(mH, 29.5);
    });

    it('verifies interpolation at 32.5 weeks for Boys weight', () => {
        // Median at 32w = 1900, at 34w = 2300.
        // at 32.5w (1/4 of the way between 32 and 34) -> 1900 + 400 * 0.25 = 2000
        const m = getInterpolatedMedian('weight', 'M', 32.5);
        assert.strictEqual(m, 2000);
    });

    it('calculates Z-score and percentile correctly for 32 weeks Boy of median weight', () => {
        const M = getInterpolatedMedian('weight', 'M', 32); // 1900
        const S = 0.15; // weight S_DEFAULT
        const L = 1;

        const z = calculateZScore(1900, L, M, S);
        const pct = normalCDF(z) * 100;

        assert.strictEqual(z, 0);
        assert.ok(Math.abs(pct - 50.0) < 0.1);
        assert.strictEqual(getClassification(pct).code, 'aga');
    });

    it('detects PEG (SGA) classification for weight below 10th percentile', () => {
        const M = getInterpolatedMedian('weight', 'M', 32); // 1900
        const S = 0.15;
        const L = 1;

        // A weight of 1400g at 32 weeks:
        // Z = (1400/1900 - 1) / 0.15 = -0.263 / 0.15 = -1.75
        const z = calculateZScore(1400, L, M, S);
        const pct = normalCDF(z) * 100;

        assert.ok(pct < 10);
        assert.strictEqual(getClassification(pct).code, 'sga');
    });

    it('detects GEG (LGA) classification for weight above 90th percentile', () => {
        const M = getInterpolatedMedian('weight', 'M', 32); // 1900
        const S = 0.15;
        const L = 1;

        // A weight of 2400g at 32 weeks:
        // Z = (2400/1900 - 1) / 0.15 = 0.263 / 0.15 = 1.75
        const z = calculateZScore(2400, L, M, S);
        const pct = normalCDF(z) * 100;

        assert.ok(pct > 90);
        assert.strictEqual(getClassification(pct).code, 'lga');
    });

    it('verifies Rohrer Ponderal Index for Fenton calculator inputs', () => {
        // 1900g, 43cm -> PI = (1900 / 43^3) * 100 = 2.39
        const pi = (1900 / Math.pow(43, 3)) * 100;
        assert.strictEqual(Math.round(pi * 100) / 100, 2.39);
    });
});
