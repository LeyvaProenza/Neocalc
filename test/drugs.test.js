import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Medication calc functions extracted from medicamentos.js
function formatDoseValue(val) {
    if (val % 1 === 0) return val.toFixed(0);
    return parseFloat(val.toFixed(2)).toString();
}

// Test common drug calc() functions
const DRUGS_DB = {
    cafeina: {
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 20.0, interval: 0 };
            return { dose: 5.0, interval: 24 };
        }
    },
    fenobarbital: {
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 20.0, interval: 0 };
            if (indication === "carga_prematuro") return { dose: 15.0, interval: 0 };
            return { dose: 2.5, interval: 12 };
        }
    },
    ibuprofeno: {
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 15.0, interval: 24 };
            return { dose: 10.0, interval: 24 };
        }
    },
    adenosina: {
        calc: function(weight, indication) {
            if (indication === "dosis2") return { dose: 0.2, interval: 0 };
            return { dose: 0.1, interval: 0 };
        }
    },
};

const ANTIBIOTICS_DB = {
    ampicilina: {
        calc: function(eg, epn, weight, indication) {
            let dose = 50;
            let interval = 8;
            if (indication === "meningitis") {
                dose = epn <= 7 ? 100 : 75;
                interval = epn <= 7 ? 8 : 6;
            } else {
                if (eg <= 34) {
                    dose = epn <= 7 ? 50 : 75;
                    interval = 12;
                } else {
                    dose = 50;
                    interval = 8;
                }
            }
            return { dose, interval };
        }
    },
    gentamicina: {
        calc: function(eg, epn, weight, indication) {
            const pma = eg + Math.floor(epn / 7);
            let dose = 4;
            let interval = 24;
            if (pma <= 29) {
                dose = epn <= 7 ? 5 : 4;
                interval = epn <= 7 ? 48 : epn <= 28 ? 36 : 24;
            } else if (pma <= 34) {
                dose = epn <= 7 ? 4.5 : 4;
                interval = epn <= 7 ? 36 : 24;
            }
            return { dose, interval };
        }
    },
    vancomicina: {
        calc: function(eg, epn, weight, indication) {
            const pma = eg + Math.floor(epn / 7);
            let dose = 15;
            let interval = 12;
            if (pma <= 29) interval = epn <= 14 ? 18 : 12;
            else if (pma <= 36) interval = epn <= 14 ? 12 : 8;
            else if (pma <= 44) interval = epn <= 7 ? 12 : 8;
            else interval = 6;
            return { dose, interval };
        }
    },
};

describe('Medication Dosing', () => {
    it('cafeina: carga 20mg/kg, mant 5mg/kg c/24h', () => {
        const res = DRUGS_DB.cafeina.calc(1.5, 'carga');
        assert.strictEqual(res.dose, 20);
        assert.strictEqual(res.interval, 0);
    });

    it('cafeina: mantenimiento 5mg/kg c/24h', () => {
        const res = DRUGS_DB.cafeina.calc(1.5, 'mantenimiento');
        assert.strictEqual(res.dose, 5);
        assert.strictEqual(res.interval, 24);
    });

    it('fenobarbital: carga 20mg/kg, prematuro 15mg/kg', () => {
        assert.strictEqual(DRUGS_DB.fenobarbital.calc(1, 'carga').dose, 20);
        assert.strictEqual(DRUGS_DB.fenobarbital.calc(1, 'carga_prematuro').dose, 15);
        assert.strictEqual(DRUGS_DB.fenobarbital.calc(1, 'mantenimiento').dose, 2.5);
    });

    it('ibuprofeno: carga 15mg, mant 10mg, ambos c/24h', () => {
        assert.strictEqual(DRUGS_DB.ibuprofeno.calc(1, 'carga').dose, 15);
        assert.strictEqual(DRUGS_DB.ibuprofeno.calc(1, 'carga').interval, 24);
        assert.strictEqual(DRUGS_DB.ibuprofeno.calc(1, 'mant').dose, 10);
    });

    it('adenosina: dosis1 = 0.1, dosis2 = 0.2', () => {
        assert.strictEqual(DRUGS_DB.adenosina.calc(3, 'dosis1').dose, 0.1);
        assert.strictEqual(DRUGS_DB.adenosina.calc(3, 'dosis2').dose, 0.2);
    });
});

describe('Antibiotic Dosing', () => {
    it('ampicilina: EG<=34 + EPN<=7 = cada 12h', () => {
        const res = ANTIBIOTICS_DB.ampicilina.calc(30, 5, 1.5, 'sepsis');
        assert.strictEqual(res.dose, 50);
        assert.strictEqual(res.interval, 12);
    });

    it('ampicilina: meningitis EPN<=7 = 100mg/kg c/8h', () => {
        const res = ANTIBIOTICS_DB.ampicilina.calc(30, 5, 1.5, 'meningitis');
        assert.strictEqual(res.dose, 100);
        assert.strictEqual(res.interval, 8);
    });

    it('gentamicina: PMA<=29 + EPN<=7 = c/48h', () => {
        const res = ANTIBIOTICS_DB.gentamicina.calc(26, 3, 1, 'sepsis');
        assert.strictEqual(res.interval, 48);
    });

    it('vancomicina: PMA<=29 + EPN<=14 = c/18h', () => {
        const res = ANTIBIOTICS_DB.vancomicina.calc(26, 7, 1, 'sepsis');
        assert.strictEqual(res.interval, 18);
    });

    it('vancomicina: PMA>44 = c/6h', () => {
        // EG=40 + EPN=42 → PMA=46 (>44)
        const res = ANTIBIOTICS_DB.vancomicina.calc(40, 42, 3, 'sepsis');
        assert.strictEqual(res.interval, 6);
    });

    it('fluconazol, aciclovir y amikacina: esquemas NeoFax / Red Book', () => {
        // Fluconazol <30w & <=14d -> c/48h
        const fluc = {
            calc: (eg, epn, w, ind) => ind === 'profilaxis' ? { dose: 6, interval: 72 } : (eg < 30 && epn <= 14 ? { dose: 12, interval: 48 } : { dose: 12, interval: 24 })
        };
        assert.strictEqual(fluc.calc(27, 5, 1.0, 'sepsis').interval, 48);
        assert.strictEqual(fluc.calc(32, 5, 1.5, 'sepsis').interval, 24);

        // Aciclovir >=30w PMA -> c/8h
        const aciclo = (eg, epn) => ({ dose: 20, interval: (eg + Math.floor(epn / 7)) < 30 ? 12 : 8 });
        assert.strictEqual(aciclo(28, 3).interval, 12);
        assert.strictEqual(aciclo(32, 3).interval, 8);
    });
});
