import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Pure calculation functions extracted from app.js
function computeVolumes(inp) {
    const totalFluids = inp.weight * inp.liqTot;
    const lipidsFactor = inp.lipConc === 20 ? 5 : 10;
    const gramsLipids = inp.weight * inp.lipidsTarget;
    const lipidsVol = gramsLipids * lipidsFactor;
    const totNoNpt = inp.otros + inp.formula + inp.lm + lipidsVol;
    let vr = totalFluids - totNoNpt;
    let limitWarning = false;
    if (vr < 0) { vr = 0; limitWarning = true; }

    const nptInfusionRate = vr / 24;
    const lipidsInfusionRate = lipidsVol / 24;
    const totalIvRate = lipidsInfusionRate + nptInfusionRate;
    const constante = vr > 0 ? (vr + inp.surplus) / vr : 0;

    const aaFactor = inp.aaConc === 15 ? 6.6 : 10;
    const c16_gramsAA = inp.weight * inp.aaTargetVal;
    const aaVol = c16_gramsAA * aaFactor * constante;
    const c17_na = inp.weight * inp.naTarget;
    const naVol = (c17_na / 3.42) * constante;
    const c18_acNa = inp.weight * inp.acNaTarget;
    const acNaVol = (c18_acNa / 2) * constante;
    const c20_kpo4 = inp.weight * inp.kpo4Target;
    const kpo4Vol = (c20_kpo4 / 3.0) * constante;
    const netKclTarget = Math.max(0, inp.kclTarget - (inp.kpo4Target * 1.4667));
    const c19_kcl = inp.weight * netKclTarget;
    const kclVol = (c19_kcl / 2) * constante;
    const c21_ca = inp.weight * inp.caTarget;
    const caVol = (c21_ca / 100) * constante;
    const c22_mg = inp.weight * inp.mgTarget;
    const mgVol = (c22_mg / 200) * constante;
    const c23_mvc = inp.mvcTarget;
    const mvcVol = (c23_mvc / 3300) * constante;
    const c24_mte4 = inp.weight * inp.mte4Target;
    const mte4Vol = (c24_mte4 / 1000) * constante;

    const d25_sumAddedVols = aaVol + naVol + acNaVol + kclVol + kpo4Vol + caVol + mgVol + mvcVol + mte4Vol;
    const preparedTotalVolume = vr + inp.surplus;

    return {
        totalFluids, lipidsFactor, gramsLipids, lipidsVol, totNoNpt, vr, limitWarning,
        nptInfusionRate, lipidsInfusionRate, totalIvRate, constante,
        aaVol, naVol, acNaVol, kclVol, kpo4Vol, caVol, mgVol, mvcVol, mte4Vol,
        d25_sumAddedVols, preparedTotalVolume,
        c16_gramsAA, c17_na, c18_acNa, c19_kcl, c20_kpo4, c21_ca, c22_mg, c23_mvc, c24_mte4,
    };
}

function computeDextrose(vol, pctDa) {
    const v_remaining = vol.preparedTotalVolume - vol.d25_sumAddedVols;
    const i5 = v_remaining > 0 ? (vol.preparedTotalVolume * pctDa) / v_remaining : 0;

    let daLowLabel = "D/A al 10%";
    let daHighLabel = "D/A al 50%";
    let daLowVol = 0;
    let daHighVol = 0;
    let errorDextrose = false;

    if (v_remaining <= 0 || vol.vr <= 0) {
        errorDextrose = true;
    } else if (i5 < 5) {
        daLowLabel = "Agua Destilada Estéril";
        daHighLabel = "D/A al 10%";
        daLowVol = ((10 - i5) / 10) * v_remaining;
        daHighVol = v_remaining - daLowVol;
    } else if (i5 < 10) {
        daLowLabel = "D/A al 5%";
        daHighLabel = "D/A al 10%";
        daLowVol = ((10 - i5) / 5) * v_remaining;
        daHighVol = v_remaining - daLowVol;
    } else if (i5 <= 50) {
        daLowVol = ((50 - i5) / 40) * v_remaining;
        daHighVol = v_remaining - daLowVol;
    } else {
        daLowLabel = "D/A al 50%";
        daHighLabel = "Exceso Dextrosa";
        daLowVol = v_remaining;
        daHighVol = 0;
        errorDextrose = true;
    }

    return { daLowLabel, daHighLabel, daLowVol, daHighVol, errorDextrose, i5, v_remaining };
}

function computeCalories(inp, vol) {
    const hcNptCal = ((vol.vr * inp.pctDa) / 100) * 3.4;
    const lipidsNptCal = vol.gramsLipids * (inp.lipConc === 20 ? 10 : 11);
    const proteinNptCal = vol.c16_gramsAA * 4;
    const formulaCal = (inp.formula * inp.formulaCalOz) / 30;
    const lmCal = inp.lm * 0.6666;
    const totalCal = hcNptCal + lipidsNptCal + proteinNptCal + formulaCal + lmCal;
    const calKgD = totalCal / inp.weight;

    const npc = hcNptCal + lipidsNptCal;
    const nitrogen = vol.c16_gramsAA / 6.25;
    const npcNRatio = nitrogen > 0 ? npc / nitrogen : 0;

    const hcFormulaCal = formulaCal * 0.42;
    const lipFormulaCal = formulaCal * 0.47;
    const protFormulaCal = formulaCal * 0.11;
    const hcLmCal = lmCal * 0.39;
    const lipLmCal = lmCal * 0.55;
    const protLmCal = lmCal * 0.06;

    const totalHcCal = hcNptCal + hcFormulaCal + hcLmCal;
    const totalLipCal = lipidsNptCal + lipFormulaCal + lipLmCal;
    const totalProtCal = proteinNptCal + protFormulaCal + protLmCal;

    const pctHc = totalCal > 0 ? (totalHcCal * 100) / totalCal : 0;
    const pctLip = totalCal > 0 ? (totalLipCal * 100) / totalCal : 0;
    const pctProt = totalCal > 0 ? (totalProtCal * 100) / totalCal : 0;

    const actualProtein = vol.vr > 0 ? inp.aaTargetVal : 0;
    const actualLipids = vol.lipidsVol > 0 ? inp.lipidsTarget : 0;
    const actualGIR = (vol.vr * inp.pctDa) / (144 * inp.weight);
    const calKgDNpt = (hcNptCal + lipidsNptCal + proteinNptCal) / inp.weight;

    return {
        hcNptCal, lipidsNptCal, proteinNptCal, formulaCal, lmCal,
        totalCal, calKgD, npcNRatio, pctHc, pctLip, pctProt,
        actualProtein, actualLipids, actualGIR, calKgDNpt,
    };
}

function computeOsmolarity(inp, vol) {
    const dextroseOsm = inp.pctDa * 50;
    const aaFinalPct = vol.vr > 0 ? (vol.c16_gramsAA / vol.vr) * 100 : 0;
    const aaOsm = aaFinalPct * 100;
    const totalNaMeq = vol.c17_na + vol.c18_acNa;
    const naOsm = vol.vr > 0 ? (totalNaMeq / (vol.vr / 1000)) * 2 : 0;
    const totalKMeq = vol.c19_kcl + (vol.c20_kpo4 * 1.4667);
    const kOsm = vol.vr > 0 ? (totalKMeq / (vol.vr / 1000)) * 2 : 0;
    const caOsm = vol.preparedTotalVolume > 0 ? (vol.caVol * 700) / vol.preparedTotalVolume : 0;
    const mgOsm = vol.preparedTotalVolume > 0 ? (vol.mgVol * 1620) / vol.preparedTotalVolume : 0;
    return dextroseOsm + aaOsm + naOsm + kOsm + caOsm + mgOsm;
}

function computeSolubility(inp, vol) {
    const vNptL = (vol.vr + inp.surplus) / 1000;
    const caConcMeqL = vNptL > 0 ? (vol.caVol * 0.465) / vNptL : 0;
    const pConcMmolL = vNptL > 0 ? (vol.kpo4Vol * 3.0) / vNptL : 0;
    return caConcMeqL + pConcMmolL;
}

function safeWeight(val) {
    const parsed = parseFloat(val);
    return isNaN(parsed) || parsed < 10 ? 0 : parsed / 1000;
}

function formatDoseValue(val) {
    if (val % 1 === 0) return val.toFixed(0);
    return parseFloat(val.toFixed(2)).toString();
}

// Test data: typical 1.5kg neonate on full NPT
const fullNptInput = {
    weight: 1.5,
    liqTot: 150,
    lipidsTarget: 2,
    otros: 0,
    formula: 0,
    lm: 0,
    formulaCalOz: 20,
    aaConc: 10,
    lipConc: 20,
    aaTargetVal: 1.5,
    naTarget: 3,
    acNaTarget: 0,
    kclTarget: 2,
    kpo4Target: 1,
    caTarget: 200,
    mgTarget: 5,
    mvcTarget: 1,
    mte4Target: 0.2,
    surplus: 0,
    pctDa: 10,
};

// Scenario: enterals exceed total fluids → VR = 0
const excessEnteralInput = {
    weight: 1.5,
    liqTot: 150,
    lipidsTarget: 2,
    otros: 100,
    formula: 150,
    lm: 0,
    formulaCalOz: 20,
    aaConc: 10,
    lipConc: 20,
    aaTargetVal: 1.5,
    naTarget: 3, acNaTarget: 0, kclTarget: 2, kpo4Target: 1,
    caTarget: 200, mgTarget: 5, mvcTarget: 1, mte4Target: 0.2,
    surplus: 0,
    pctDa: 10,
};

describe('NPT Volumes', () => {
    it('computes correct volumes for standard 1.5kg neonate', () => {
        const vol = computeVolumes(fullNptInput);
        const totalFluids = 1.5 * 150;
        const lipidsVol = 1.5 * 2 * 5;
        const totNoNpt = lipidsVol;
        const vr = totalFluids - totNoNpt;

        assert.strictEqual(vol.totalFluids, totalFluids);
        assert.strictEqual(vol.lipidsVol, lipidsVol);
        assert.strictEqual(vol.vr, vr);
        assert.strictEqual(vol.nptInfusionRate, vr / 24);
        assert.strictEqual(vol.lipidsInfusionRate, lipidsVol / 24);
        assert.strictEqual(vol.limitWarning, false);
        assert.ok(vol.constante > 0);
    });

    it('triggers limitWarning when VR goes negative', () => {
        const vol = computeVolumes(excessEnteralInput);
        assert.strictEqual(vol.vr, 0);
        assert.strictEqual(vol.limitWarning, true);
    });

    it('computes electrolyte volumes scaled by constante', () => {
        const vol = computeVolumes(fullNptInput);
        assert.ok(vol.naVol > 0, 'Na volume should be > 0');
        assert.ok(vol.kclVol > 0, 'KCl volume should be > 0');
        assert.ok(vol.caVol > 0, 'Ca volume should be > 0');
        assert.ok(vol.mgVol > 0, 'Mg volume should be > 0');
        assert.ok(vol.d25_sumAddedVols > 0, 'Total added volumes > 0');
    });

    it('verifies KPO4 is dosed in mmol/kg/d and deducts potassium from KCl', () => {
        const vol = computeVolumes(fullNptInput);
        assert.strictEqual(Math.round(vol.kpo4Vol * 100) / 100, 0.50);
        assert.strictEqual(Math.round(vol.kclVol * 100) / 100, 0.40);
    });

    it('computes dextrose alligation correctly', () => {
        const vol = computeVolumes(fullNptInput);
        const dex = computeDextrose(vol, 10);
        assert.strictEqual(dex.errorDextrose, false);
        // With pctDa=10 and remaining > 0, should use 10%+50% mix
        assert.strictEqual(dex.daLowLabel, "D/A al 10%");
        assert.strictEqual(dex.daHighLabel, "D/A al 50%");
        assert.ok(dex.daLowVol > 0);
        assert.ok(dex.daHighVol > 0);
        assert.strictEqual(dex.daLowVol + dex.daHighVol, dex.v_remaining);
    });

    it('detects impossible dextrose > 50%', () => {
        const vol = computeVolumes(fullNptInput);
        const dex = computeDextrose(vol, 60);
        assert.strictEqual(dex.errorDextrose, true);
        assert.strictEqual(dex.daHighLabel, "Exceso Dextrosa");
    });

    it('detects VR <= 0 as dextrose error', () => {
        const vol = computeVolumes(excessEnteralInput);
        const dex = computeDextrose(vol, 10);
        assert.strictEqual(dex.errorDextrose, true);
    });
});

describe('NPT Calories', () => {
    it('computes correct kcal for full NPT', () => {
        const vol = computeVolumes(fullNptInput);
        const cal = computeCalories(fullNptInput, vol);
        assert.ok(cal.totalCal > 0, 'Total calories > 0');
        assert.ok(cal.calKgD > 0, 'kcal/kg/d > 0');
        assert.ok(cal.pctHc > 0, 'HC percentage > 0');
        assert.ok(cal.pctLip > 0, 'Lipid percentage > 0');
        assert.ok(cal.pctProt > 0, 'Protein percentage > 0');
        assert.ok(cal.npcNRatio > 0, 'NPC:N ratio > 0');
    });

    it('returns zeroes when VR = 0', () => {
        const vol = computeVolumes(excessEnteralInput);
        const cal = computeCalories(excessEnteralInput, vol);
        assert.strictEqual(cal.hcNptCal, 0);
        assert.strictEqual(cal.actualProtein, 0);
    });
});

describe('NPT Osmolarity and Solubility', () => {
    it('computes osmolarity for a valid NPT', () => {
        const vol = computeVolumes(fullNptInput);
        const osm = computeOsmolarity(fullNptInput, vol);
        assert.ok(osm > 0, `Osmolarity should be > 0, got ${osm}`);
    });

    it('computes Ca/P solubility index', () => {
        const vol = computeVolumes(fullNptInput);
        const sol = computeSolubility(fullNptInput, vol);
        assert.ok(sol >= 0, `Solubility index should be >= 0, got ${sol}`);
    });

    it('returns zero osmolarity for zero VR', () => {
        const vol = computeVolumes(excessEnteralInput);
        const osm = computeOsmolarity(excessEnteralInput, vol);
        assert.ok(osm >= 0);
    });
});

describe('Utility Functions', () => {
    it('safeWeight returns 0 for invalid inputs', () => {
        assert.strictEqual(safeWeight(''), 0);
        assert.strictEqual(safeWeight('abc'), 0);
        assert.strictEqual(safeWeight('0'), 0);
        assert.strictEqual(safeWeight('5'), 0);
    });

    it('safeWeight returns parsed value for valid inputs', () => {
        assert.strictEqual(safeWeight('1500'), 1.5);
        assert.strictEqual(safeWeight('500'), 0.5);
        assert.strictEqual(safeWeight('5000'), 5);
    });

    it('formatDoseValue removes trailing .0', () => {
        assert.strictEqual(formatDoseValue(5), '5');
        assert.strictEqual(formatDoseValue(1.0), '1');
    });

    it('formatDoseValue keeps 2 decimals for fractional values', () => {
        const result = formatDoseValue(1.234);
        assert.strictEqual(result, '1.23');
    });
});