import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const jsPath = join(__dirname, '../fenton.js');
const jsCode = fs.readFileSync(jsPath, 'utf8');

// Parse FENTON_DATA from fenton.js
const dataMatch = jsCode.match(/const FENTON_DATA = (\{[\s\S]+?\});\r?\n/);
if (!dataMatch) {
    throw new Error("Could not parse FENTON_DATA from fenton.js");
}
const FENTON_DATA = JSON.parse(dataMatch[1]);

function getInterpolatedLMS(param, sex, exactWeeks) {
    const normSex = (sex || 'M').toUpperCase();
    const dataMap = FENTON_DATA[param][normSex];
    const daysAvailable = Object.keys(dataMap).map(Number).sort((a, b) => a - b);
    const exactDays = exactWeeks * 7;

    if (exactDays <= daysAvailable[0]) return dataMap[daysAvailable[0]];
    if (exactDays >= daysAvailable[daysAvailable.length - 1]) return dataMap[daysAvailable[daysAvailable.length - 1]];

    let d1 = daysAvailable[0], d2 = daysAvailable[daysAvailable.length - 1];
    for (let i = 0; i < daysAvailable.length - 1; i++) {
        if (exactDays >= daysAvailable[i] && exactDays <= daysAvailable[i + 1]) {
            d1 = daysAvailable[i];
            d2 = daysAvailable[i + 1];
            break;
        }
    }

    if (d1 === d2) return dataMap[d1];
    const [l1, m1, s1] = dataMap[d1];
    const [l2, m2, s2] = dataMap[d2];
    const fraction = (exactDays - d1) / (d2 - d1);
    return [
        l1 + (l2 - l1) * fraction,
        m1 + (m2 - m1) * fraction,
        s1 + (s2 - s1) * fraction
    ];
}

function getLMSValue(m, s, l, z) {
    if (Math.abs(l) > 0.01) {
        return m * Math.pow(1 + l * s * z, 1 / l);
    } else {
        return m * Math.exp(s * z);
    }
}

function calculateZScore(val, l, m, s) {
    let z;
    if (Math.abs(l) > 0.01) {
        z = (Math.pow(val / m, l) - 1) / (l * s);
    } else {
        z = Math.log(val / m) / s;
    }

    if (z > 3) {
        const sd3pos = getLMSValue(m, s, l, 3);
        const sd2pos = getLMSValue(m, s, l, 2);
        z = 3 + (val - sd3pos) / (sd3pos - sd2pos);
    } else if (z < -3) {
        const sd3neg = getLMSValue(m, s, l, -3);
        const sd2neg = getLMSValue(m, s, l, -2);
        z = -3 + (val - sd3neg) / (sd2neg - sd3neg);
    }
    return z;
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

describe('Fenton 2013 Growth Curve Calculations (Official LMS)', () => {
    it('verifies Boys 32 weeks (224d) official Fenton 2013 LMS parameters', () => {
        const [lW, mW, sW] = getInterpolatedLMS('weight', 'M', 32);
        const [, mL] = getInterpolatedLMS('stature', 'M', 32);
        const [, mH] = getInterpolatedLMS('head_circumference', 'M', 32);

        assert.ok(Math.abs(mW - 1790.1843) < 0.1);
        assert.ok(Math.abs(lW - 1.2988) < 0.001);
        assert.ok(Math.abs(sW - 0.2008) < 0.001);
        assert.ok(Math.abs(mL - 42.0) < 0.05);
        assert.ok(Math.abs(mH - 29.39) < 0.05);
    });

    it('verifies Girls 40 weeks (280d) official Fenton 2013 LMS parameters', () => {
        const [lW, mW, sW] = getInterpolatedLMS('weight', 'F', 40);
        const [, mL] = getInterpolatedLMS('stature', 'F', 40);
        const [, mH] = getInterpolatedLMS('head_circumference', 'F', 40);

        assert.ok(Math.abs(mW - 3415.27) < 0.1);
        assert.ok(Math.abs(lW - 0.1704) < 0.001);
        assert.ok(Math.abs(sW - 0.1465) < 0.001);
        assert.ok(Math.abs(mL - 50.44) < 0.05);
        assert.ok(Math.abs(mH - 34.70) < 0.05);
    });

    it('verifies daily interpolation at 32w + 3d for Boys weight', () => {
        const [, m32] = getInterpolatedLMS('weight', 'M', 32);
        const [, m32_3] = getInterpolatedLMS('weight', 'M', 32 + 3 / 7);
        const [, m33] = getInterpolatedLMS('weight', 'M', 33);
        assert.ok(m32_3 > m32 && m32_3 < m33);
    });

    it('calculates Z-score = 0 and 50th percentile at exact median', () => {
        const [L, M, S] = getInterpolatedLMS('weight', 'M', 32);
        const z = calculateZScore(M, L, M, S);
        const pct = normalCDF(z) * 100;

        assert.ok(Math.abs(z) < 1e-9);
        assert.ok(Math.abs(pct - 50.0) < 0.1);
        assert.strictEqual(getClassification(pct).code, 'aga');
    });

    it('detects PEG (SGA) and GEG (LGA) accurately using Fenton 2013 LMS', () => {
        const [L, M, S] = getInterpolatedLMS('weight', 'M', 32);

        const zSga = calculateZScore(1200, L, M, S);
        const pctSga = normalCDF(zSga) * 100;
        assert.ok(pctSga < 10);
        assert.strictEqual(getClassification(pctSga).code, 'sga');

        const zLga = calculateZScore(2400, L, M, S);
        const pctLga = normalCDF(zLga) * 100;
        assert.ok(pctLga > 90);
        assert.strictEqual(getClassification(pctLga).code, 'lga');
    });

    it('applies WHO restricted LMS (SD23) for extreme outliers beyond ±3 SD', () => {
        const [L, M, S] = getInterpolatedLMS('weight', 'F', 40);
        const sd3pos = getLMSValue(M, S, L, 3);
        const sd2pos = getLMSValue(M, S, L, 2);
        const extremeVal = sd3pos + (sd3pos - sd2pos); // Expected Z = 4.0

        const z = calculateZScore(extremeVal, L, M, S);
        assert.ok(Math.abs(z - 4.0) < 1e-6);
    });
});
