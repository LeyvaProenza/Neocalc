const ANTIBIOTICS_DB = {
    ampicilina: {
        name: "Ampicilina",
        defaultVial: 500,
        defaultDil: 5,
        adminMethod: "intravenoso lento en 3–5 minutos (o IM)",
        infoEs: "<strong>Reconstitución:</strong> Disolver vial de 500 mg en 5 mL de agua bidestilada o solución salina para obtener 100 mg/mL.<br><strong>Administración:</strong> Infundir en 15-30 minutos o por inyección lenta en 3-5 minutos.<br><strong>Estabilidad:</strong> Usar dentro de las primeras 8 horas si se conserva a temperatura ambiente, o 24 horas refrigerada.",
        calc: function(eg, epn, weight, indication) {
            let dose = 50.0;
            let interval = 8;
            
            if (indication === "meningitis") {
                if (epn <= 7) {
                    dose = 100.0;
                    interval = 8;
                } else {
                    dose = 75.0;
                    interval = 6;
                }
            } else {
                if (eg <= 34) {
                    if (epn <= 7) {
                        dose = 50.0;
                        interval = 12;
                    } else {
                        dose = 75.0;
                        interval = 12;
                    }
                } else {
                    dose = 50.0;
                    interval = 8;
                }
            }
            return { dose: dose, interval: interval };
        }
    },
    gentamicina: {
        name: "Gentamicina",
        defaultVial: 80,
        defaultDil: 2,
        adminMethod: "intravenoso infundir en 30 minutos (o IM)",
        infoEs: "<strong>Preparación recomendada:</strong> Diluir 1 mL de ampolla (40 mg) con 9 mL de solución salina para obtener una solución diluida de <strong>4 mg/mL</strong>, lo que permite medir con precisión jeringas de insulina.<br><strong>Administración:</strong> Infundir strictly en 30 minutos.<br><strong>Seguridad:</strong> Nefrotóxico y ototóxico. Se sugiere monitorear niveles séricos 'valle' antes de la 3ª dosis (objetivo &lt; 1-2 mcg/mL).",
        calc: function(eg, epn, weight, indication) {
            const pma = eg + Math.floor(epn / 7);
            let dose = 4.0;
            let interval = 24;

            if (pma <= 29) {
                if (epn <= 7) {
                    dose = 5.0;
                    interval = 48;
                } else if (epn <= 28) {
                    dose = 4.0;
                    interval = 36;
                } else {
                    dose = 4.0;
                    interval = 24;
                }
            } else if (pma <= 34) {
                if (epn <= 7) {
                    dose = 4.5;
                    interval = 36;
                } else {
                    dose = 4.0;
                    interval = 24;
                }
            } else {
                dose = 4.0;
                interval = 24;
            }

            return { dose: dose, interval: interval };
        }
    },
    amikacina: {
        name: "Amikacina",
        defaultVial: 100,
        defaultDil: 2,
        adminMethod: "intravenoso infundir en 30 minutos (o IM)",
        infoEs: "<strong>Preparación recomendada:</strong> Diluir 1 mL de ampolla (50 mg) con 9 mL de solución salina para obtener una concentración final de <strong>5 mg/mL</strong>.<br><strong>Administración:</strong> Infundir en 30 minutos.<br><strong>Seguridad:</strong> Ototóxico y nefrotóxico. Tomar niveles séricos si el tratamiento se prolonga más de 5 días o en prematuros extremos.",
        calc: function(eg, epn, weight, indication) {
            const pma = eg + Math.floor(epn / 7);
            let dose = 12.0;
            let interval = 24;

            if (pma <= 29) {
                if (epn <= 7) {
                    dose = 14.0;
                    interval = 48;
                } else if (epn <= 28) {
                    dose = 12.0;
                    interval = 36;
                } else {
                    dose = 12.0;
                    interval = 24;
                }
            } else if (pma <= 34) {
                if (epn <= 7) {
                    dose = 12.0;
                    interval = 36;
                } else if (epn <= 28) {
                    dose = 12.0;
                    interval = 36;
                } else {
                    dose = 12.0;
                    interval = 24;
                }
            } else {
                dose = 12.0;
                interval = 24;
            }

            return { dose: dose, interval: interval };
        }
    },
    cefotaxima: {
        name: "Cefotaxime",
        defaultVial: 500,
        defaultDil: 5,
        adminMethod: "intravenoso infundir en 15–30 minutos (o IM)",
        infoEs: "<strong>Reconstitución:</strong> Diluir vial de 500 mg en 5 mL de agua para inyección para obtener 100 mg/mL.<br><strong>Administración:</strong> Infundir en 15-30 minutos.<br><strong>Clínica:</strong> Cefalosporina segura en insuficiencia renal. Excelente penetración al sistema nervioso central (LCR).",
        calc: function(eg, epn, weight, indication) {
            let dose = 50.0;
            let interval = 12;

            if (indication === "meningitis") {
                if (epn <= 7) {
                    dose = 50.0;
                    interval = eg < 32 ? 12 : 8;
                } else {
                    dose = 50.0;
                    interval = eg < 32 ? 8 : 6;
                }
            } else {
                if (epn < 7) {
                    dose = 50.0;
                    interval = 12;
                } else {
                    dose = 50.0;
                    interval = eg < 32 ? 8 : 6;
                }
            }
            return { dose: dose, interval: interval };
        }
    },
    meropenem: {
        name: "Meropenem",
        defaultVial: 500,
        defaultDil: 10,
        adminMethod: "intravenoso infundir en 30 minutos",
        infoEs: "<strong>Reconstitución:</strong> Disolver vial de 500 mg en 10 mL de solución salina para obtener 50 mg/mL.<br><strong>Administración:</strong> Infundir en 30 minutos.<br><strong>Clínica:</strong> Carbapenem de amplio espectro reservado para sospecha de gérmenes multirresistentes o sepsis grave.",
        calc: function(eg, epn, weight, indication) {
            let dose = 20.0;
            let interval = 12;

            if (indication === "meningitis") {
                dose = 40.0;
                if (eg < 32) {
                    interval = epn < 14 ? 12 : 8;
                } else {
                    interval = 8;
                }
            } else {
                if (eg < 32) {
                    dose = 20.0;
                    interval = epn < 14 ? 12 : 8;
                } else {
                    dose = epn < 14 ? 20.0 : 30.0;
                    interval = 8;
                }
            }

            return { dose: dose, interval: interval };
        }
    },
    vancomicina: {
        name: "Vancomicina",
        defaultVial: 500,
        defaultDil: 5,
        adminMethod: "intravenoso en 60 minutos",
        infoEs: "<strong>Reconstitución inicial:</strong> Disolver vial de 500 mg en 5 mL de agua para inyección (100 mg/mL).<br><strong>Dilución para infusión:</strong> Diluir la dosis extraída hasta una concentración final &le; 5 mg/mL (ej: dilución 1:20) para evitar tromboflebitis.<br><strong>Administración:</strong> INFUNDIR LENTAMENTE en 60 minutos. La infusión rápida causa 'Síndrome del Hombre Rojo' (liberación de histamina).<br><strong>Niveles Valle:</strong> Tomar nivel sérico valle antes de la 3ª o 4ª dosis (objetivo: 10-15 mcg/mL).",
        calc: function(eg, epn, weight, indication) {
            let dose = 15.0;
            const pma = eg + Math.floor(epn / 7);
            let interval = 12;

            if (pma <= 29) {
                interval = epn <= 14 ? 18 : 12;
            } else if (pma <= 36) {
                interval = epn <= 14 ? 12 : 8;
            } else if (pma <= 44) {
                interval = epn <= 7 ? 12 : 8;
            } else {
                interval = 6;
            }

            return { dose: dose, interval: interval };
        }
    },
    penicilina_g: {
        name: "Penicilina G Sódica",
        defaultVial: 1000000,
        defaultDil: 10,
        unit: "UI",
        adminMethod: "intravenoso en 15–30 minutos",
        infoEs: "<strong>Reconstitución:</strong> Disolver vial de 1'000.000 UI en 9.6 mL de agua bidestilada o SS 0.9% para obtener una concentración final de <strong>100.000 UI/mL</strong> (el polvo aporta 0.4 mL).<br><strong>Administración:</strong> Infundir por vía IV en 15-30 minutos.<br><strong>Estabilidad:</strong> 24 horas a temperatura ambiente, 7 días refrigerado.",
        calc: function(eg, epn, weight, indication) {
            let dose = 50000.0; // UI/kg
            if (indication === "meningitis") {
                dose = 100000.0;
            }
            
            const pma = eg + Math.floor(epn / 7);
            let interval = 12;

            if (pma <= 29) {
                interval = epn <= 28 ? 12 : 8;
            } else if (pma <= 36) {
                interval = epn <= 14 ? 12 : 8;
            } else if (pma <= 44) {
                interval = epn <= 7 ? 12 : 8;
            } else {
                interval = 6;
            }

            return { dose: dose, interval: interval };
        }
    },
    oxacilina: {
        name: "Oxacilina",
        defaultVial: 500,
        defaultDil: 5,
        adminMethod: "intravenoso lento en 10–15 minutos",
        infoEs: "<strong>Reconstitución:</strong> Disolver vial de 500 mg en 4.7 mL de agua bidestilada para obtener <strong>100 mg/mL</strong>.<br><strong>Administración:</strong> Infundir por vía IV lenta en 10-15 minutos.<br><strong>Seguridad:</strong> El uso extravascular puede provocar necrosis tisular. Vigilar sitio de punción.",
        calc: function(eg, epn, weight, indication) {
            let dose = 25.0;
            if (indication === "meningitis") {
                dose = 50.0;
            }
            
            const pma = eg + Math.floor(epn / 7);
            let interval = 12;

            if (pma <= 29) {
                interval = epn <= 28 ? 12 : 8;
            } else if (pma <= 36) {
                interval = epn <= 14 ? 12 : 8;
            } else if (pma <= 44) {
                interval = epn <= 7 ? 12 : 8;
            } else {
                interval = 6;
            }

            return { dose: dose, interval: interval };
        }
    },
    metronidazol: {
        name: "Metronidazol",
        defaultVial: 500,
        defaultDil: 100,
        hasLoadingDose: true,
        loadingDose: 15.0,
        adminMethod: "intravenoso en 20–60 minutos",
        infoEs: "<strong>Presentación:</strong> Solución lista para infusión de <strong>5 mg/mL</strong> (no requiere reconstitución).<br><strong>Nota clínica:</strong> Dosis de carga recomendada: 15 mg/kg IV única. Continuar dosis de mantenimiento descrita a las 12-24h.<br><strong>Administración:</strong> Infundir lentamente en 20-60 minutos.",
        calc: function(eg, epn, weight, indication) {
            const pma = eg + Math.floor(epn / 7);
            let dose = 7.5;
            let interval = 12;

            if (pma <= 25) {
                dose = 7.5;
                interval = 24;
            } else if (pma <= 27) {
                dose = 10.0;
                interval = 24;
            } else if (pma <= 33) {
                dose = 7.5;
                interval = 12;
            } else if (pma <= 40) {
                dose = 7.5;
                interval = 8;
            } else {
                dose = 7.5;
                interval = 6;
            }

            return { dose: dose, interval: interval };
        }
    },
    piperacilina_tazobactam: {
        name: "Piperacilina/Tazobactam",
        defaultVial: 4500,
        defaultDil: 45,
        adminMethod: "intravenoso infundir en 30 minutos",
        infoEs: "<strong>Reconstitución:</strong> Disolver vial de 4.5 g en 40 mL de disolvente para completar <strong>100 mg/mL</strong> de la mezcla (90 mg/mL piperacilina + 10 mg/mL tazobactam).<br><strong>Dosis del componente Piperacilina:</strong> Calculada a 100 mg/kg.<br><strong>Administración:</strong> Infundir en 30 minutos.",
        calc: function(eg, epn, weight, indication) {
            let dose = 100.0;
            const pma = eg + Math.floor(epn / 7);
            let interval = 12;

            if (pma <= 29) {
                interval = epn <= 28 ? 12 : 8;
            } else if (pma <= 36) {
                interval = epn <= 14 ? 12 : 8;
            } else if (pma <= 44) {
                interval = epn <= 7 ? 12 : 8;
            } else {
                interval = 8;
            }

            return { dose: dose, interval: interval };
        }
    },
    ceftazidima: {
        name: "Ceftazidima",
        defaultVial: 500,
        defaultDil: 5,
        adminMethod: "intravenoso en 15–30 minutos (o IM)",
        infoEs: "<strong>Reconstitución:</strong> Disolver vial de 500 mg en 4.8 mL de agua para inyección para obtener <strong>100 mg/mL</strong>.<br><strong>Administración:</strong> Infundir por vía IV en 15-30 minutos.<br><strong>Clínica:</strong> Cefalosporina de 3ª generación con excelente cobertura frente a Pseudomonas aeruginosa.",
        calc: function(eg, epn, weight, indication) {
            let dose = 30.0;
            if (indication === "meningitis") {
                dose = 50.0;
            }
            
            const pma = eg + Math.floor(epn / 7);
            let interval = 12;

            if (pma <= 29) {
                interval = epn <= 28 ? 12 : 8;
            } else if (pma <= 36) {
                interval = epn <= 14 ? 12 : 8;
            } else if (pma <= 44) {
                interval = epn <= 7 ? 12 : 8;
            } else {
                interval = 8;
            }

            return { dose: dose, interval: interval };
        }
    },
    cefepima: {
        name: "Cefepima",
        defaultVial: 500,
        defaultDil: 5,
        adminMethod: "intravenoso lento en 15–30 minutos",
        infoEs: "<strong>Reconstitución:</strong> Disolver vial de 500 mg en 5 mL de agua o disolvente para obtener <strong>100 mg/mL</strong>.<br><strong>Administración:</strong> Infundir por vía IV lenta en 15-30 minutos.<br><strong>Clínica:</strong> Cefalosporina de 4ª generación de amplio espectro, activa frente a Pseudomonas y Gram-positivos.",
        calc: function(eg, epn, weight, indication) {
            let dose = 30.0;
            let interval = 12;

            if (indication === "meningitis") {
                dose = 50.0;
                interval = epn <= 28 ? 12 : 8;
            } else {
                if (epn <= 28) {
                    dose = epn < 14 ? 30.0 : 50.0;
                    interval = 12;
                } else {
                    dose = 50.0;
                    interval = 12;
                }
            }

            return { dose: dose, interval: interval };
        }
    },
    anfotericina_b: {
        name: "Anfotericina B",
        defaultVial: 50,
        defaultDil: 500,
        adminMethod: "intravenoso infundir en 2\u20136 horas",
        infoEs: "<strong>Preparaci\u00f3n:</strong> Reconstituir vial de 50 mg con 10 mL de agua est\u00e9ril (5 mg/mL). Diluir en Dx 5% hasta concentraci\u00f3n \u2264 0.1 mg/mL. No usar soluci\u00f3n salina (precipita).<br><strong>Administraci\u00f3n:</strong> Infundir en 2\u20136 horas. Evitar infusi\u00f3n r\u00e1pida (hipotensi\u00f3n, arritmias).<br><strong>Seguridad:</strong> Nefrot\u00f3xico. Monitorear funci\u00f3n renal, potasio y magnesio s\u00e9ricos.",
        calc: function(eg, epn, weight, indication) {
            return { dose: 1.0, interval: 24 };
        }
    },
    fluconazol: {
        name: "Fluconazol",
        defaultVial: 200,
        defaultDil: 100,
        hasLoadingDose: true,
        loadingDose: 12.0,
        adminMethod: "intravenoso infundir en 30\u201360 minutos (o v\u00eda oral)",
        infoEs: "<strong>Presentaci\u00f3n:</strong> Soluci\u00f3n lista para infusi\u00f3n de <strong>2 mg/mL</strong> (no requiere reconstituci\u00f3n).<br><strong>Administraci\u00f3n:</strong> Infundir en 30\u201360 minutos. V\u00edas IV y oral equivalentes.<br><strong>Nota:</strong> Para profilaxis en prematuros de alto riesgo: 3\u20136 mg/kg 2 veces por semana.",
        calc: function(eg, epn, weight, indication) {
            if (indication === "profilaxis") {
                return { dose: 6.0, interval: 72 };
            }
            return { dose: 12.0, interval: 24 };
        },
        supportsProfilaxis: true
    },
    aciclovir: {
        name: "Aciclovir",
        defaultVial: 250,
        defaultDil: 10,
        adminMethod: "intravenoso infundir en 60 minutos",
        infoEs: "<strong>Reconstituci\u00f3n:</strong> Disolver vial de 250 mg en 10 mL de agua est\u00e9ril (25 mg/mL). Diluir en SS 0.9% o Dx 5% hasta 5 mg/mL.<br><strong>Administraci\u00f3n:</strong> Infundir en 60 minutos a velocidad constante. Mantener buena hidrataci\u00f3n.<br><strong>Cl\u00ednica:</strong> Antiviral para infecciones por herpes simple neonatal (HSV). Ajustar intervalo seg\u00fan PMA.",
        calc: function(eg, epn, weight, indication) {
            const pma = eg + Math.floor(epn / 7);
            let dose = 20.0;
            let interval = 8;
            if (pma < 30) {
                interval = 12;
            } else if (pma < 34) {
                interval = 12;
            } else {
                interval = 8;
            }
            return { dose: dose, interval: interval };
        }
    }
};

const NEOFAX_TABLES = {
    ampicilina: {
        title: "Ampicilina — NeoFax 2026",
        headers: ["Edad Gestacional (EG)", "Edad Posnatal (EPN)", "Dosis (mg/kg)", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn) => eg <= 34 && epn <= 7, data: ["≤ 34 semanas", "0 a 7 días", "50 mg/kg", "Cada 12 horas", "IV / IM"] },
            { cond: (eg, epn) => eg <= 34 && epn > 7 && epn <= 28, data: ["≤ 34 semanas", "8 a 28 días", "75 mg/kg", "Cada 12 horas", "IV / IM"] },
            { cond: (eg, epn) => eg > 34 && epn <= 28, data: ["> 34 semanas", "≤ 28 días", "50 mg/kg", "Cada 8 horas", "IV / IM"] },
            { cond: (eg, epn, ind) => ind === "meningitis" && epn <= 7, data: ["Cualquier edad (Meningitis)", "0 a 7 días", "100 mg/kg", "Cada 8 horas", "IV"] },
            { cond: (eg, epn, ind) => ind === "meningitis" && epn > 7, data: ["Cualquier edad (Meningitis)", "≥ 8 días", "75 mg/kg", "Cada 6 horas", "IV"] }
        ],
        notes: "<strong>Nota clínica:</strong> Para meningitis, las dosis y la frecuencia cambian según la edad posnatal para asegurar niveles adecuados en LCR (dosis total recomendada de 100–150 mg/kg/día para 0–7 días y 150–200 mg/kg/día para ≥8 días)."
    },
    gentamicina: {
        title: "Gentamicina — NeoFax 2026",
        headers: ["Edad Posmenstrual (EPM)", "Edad Posnatal (EPN)", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn <= 7, data: ["≤ 29 semanas*", "0 a 7 días", "5 mg/kg", "Cada 48 horas", "IV / IM"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn > 7 && epn <= 28, data: ["≤ 29 semanas*", "8 a 28 días", "4 mg/kg", "Cada 36 horas", "IV / IM"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn >= 29, data: ["≤ 29 semanas*", "≥ 29 días", "4 mg/kg", "Cada 24 horas", "IV / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 34 && epn <= 7; }, data: ["30 a 34 semanas", "0 a 7 días", "4.5 mg/kg", "Cada 36 horas", "IV / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 34 && epn > 7; }, data: ["30 a 34 semanas", "≥ 8 días", "4 mg/kg", "Cada 24 horas", "IV / IM"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) >= 35, data: ["≥ 35 semanas", "Cualquier edad", "4 mg/kg", "Cada 24 horas", "IV / IM"] }
        ],
        notes: "<strong>Nota clínica:</strong> * O en caso de asfixia perinatal significativa, conducto arterioso persistente (PDA) o tratamiento concomitante con indometacina (prolongar intervalos). Se sugiere monitorear niveles valle antes de la 3ª dosis (objetivo &lt; 1–2 mcg/mL)."
    },
    amikacina: {
        title: "Amikacina — NeoFax 2026",
        headers: ["Edad Posmenstrual (EPM)", "Edad Posnatal (EPN)", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn <= 7, data: ["≤ 29 semanas", "0 a 7 días", "14 mg/kg", "Cada 48 horas", "IV / IM"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn > 7 && epn <= 28, data: ["≤ 29 semanas", "8 a 28 días", "12 mg/kg", "Cada 36 horas", "IV / IM"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn >= 29, data: ["≤ 29 semanas", "≥ 29 días", "12 mg/kg", "Cada 24 horas", "IV / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 34 && epn <= 7; }, data: ["30 a 34 semanas", "0 a 7 días", "12 mg/kg", "Cada 36 horas", "IV / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 34 && epn > 7 && epn <= 28; }, data: ["30 a 34 semanas", "8 a 28 días", "12 mg/kg", "Cada 36 horas", "IV / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 34 && epn >= 29; }, data: ["30 a 34 semanas", "≥ 29 días", "12 mg/kg", "Cada 24 horas", "IV / IM"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) >= 35, data: ["≥ 35 semanas", "Cualquier edad", "12 mg/kg", "Cada 24 horas", "IV / IM"] }
        ],
        notes: "<strong>Nota clínica:</strong> Existe también un esquema alternativo basado en peso y edad posnatal (≤800g, 801–1200g, 1201–2000g, etc.) para optimizar picos (>24 mg/L) y valles (<3 mg/L)."
    },
    cefotaxima: {
        title: "Cefotaxima — NeoFax 2026",
        headers: ["Edad Gestacional (EG)", "Edad Posnatal (EPN)", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn, ind) => ind !== "meningitis" && epn < 7, data: ["Cualquier EG", "< 7 días", "50 mg/kg", "Cada 12 horas", "IV / IM"] },
            { cond: (eg, epn, ind) => ind !== "meningitis" && eg < 32 && epn >= 7, data: ["< 32 semanas", "≥ 7 días", "50 mg/kg", "Cada 8 horas", "IV / IM"] },
            { cond: (eg, epn, ind) => ind !== "meningitis" && eg >= 32 && epn >= 7, data: ["≥ 32 semanas", "≥ 7 días", "50 mg/kg", "Cada 6 horas", "IV / IM"] },
            { cond: (eg, epn, ind) => ind === "meningitis" && epn <= 7, data: ["Cualquier EG (Meningitis)", "0 a 7 días", "100–150 mg/kg/día", "Dividido c/ 8–12h", "IV"] },
            { cond: (eg, epn, ind) => ind === "meningitis" && epn >= 8, data: ["Cualquier EG (Meningitis)", "≥ 8 días", "150–200 mg/kg/día", "Dividido c/ 6–8h", "IV"] }
        ],
        notes: "<strong>Nota clínica:</strong> En meningitis neonatal, la excelente penetración al sistema nervioso central requiere las dosis aumentadas especificadas en la tabla."
    },
    meropenem: {
        title: "Meropenem — NeoFax 2026",
        headers: ["Edad Gestacional (EG)", "Edad Posnatal (EPN)", "Dosis Usual", "Dosis Meningitis", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn) => eg < 32 && epn < 14, data: ["< 32 semanas", "< 14 días", "20 mg/kg", "40 mg/kg", "Cada 12 horas", "IV"] },
            { cond: (eg, epn) => eg < 32 && epn >= 14, data: ["< 32 semanas", "≥ 14 días", "20 mg/kg", "40 mg/kg", "Cada 8 horas", "IV"] },
            { cond: (eg, epn) => eg >= 32 && epn < 14, data: ["≥ 32 semanas", "< 14 días", "20 mg/kg", "40 mg/kg", "Cada 8 horas", "IV"] },
            { cond: (eg, epn) => eg >= 32 && epn >= 14, data: ["≥ 32 semanas", "≥ 14 días", "30 mg/kg", "40 mg/kg", "Cada 8 horas", "IV"] }
        ],
        notes: "<strong>Nota clínica:</strong> Reservado para infecciones graves por Gram-negativos resistentes (por ejemplo, Pseudomonas, ESBL). Para organismos altamente resistentes, se puede utilizar 40 mg/kg cada 8 horas administrada en infusión prolongada de 4 horas."
    },
    vancomicina: {
        title: "Vancomicina — NeoFax 2026",
        headers: ["Edad Posmenstrual (EPM)", "Edad Posnatal (EPN)", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn <= 14, data: ["≤ 29 semanas", "0 a 14 días", "10–15 mg/kg", "Cada 18 horas", "IV lenta"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn > 14, data: ["≤ 29 semanas", "> 14 días", "10–15 mg/kg", "Cada 12 horas", "IV lenta"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 36 && epn <= 14; }, data: ["30 a 36 semanas", "0 a 14 días", "10–15 mg/kg", "Cada 12 horas", "IV lenta"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 36 && epn > 14; }, data: ["30 a 36 semanas", "> 14 días", "10–15 mg/kg", "Cada 8 horas", "IV lenta"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 37 && pma <= 44 && epn <= 7; }, data: ["37 a 44 semanas", "0 a 7 días", "10–15 mg/kg", "Cada 12 horas", "IV lenta"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 37 && pma <= 44 && epn > 7; }, data: ["37 a 44 semanas", "> 7 días", "10–15 mg/kg", "Cada 8 horas", "IV lenta"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) >= 45, data: ["≥ 45 semanas", "Cualquier edad", "10–15 mg/kg", "Cada 6 horas", "IV lenta"] }
        ],
        notes: "<strong>Nota clínica:</strong> Infundir lentamente en 60 minutos para prevenir el 'Síndrome del Hombre Rojo'. Monitorear niveles séricos valle antes de la 3ª o 4ª dosis (objetivo: 10–15 mcg/mL; 15–20 mcg/mL para infecciones graves como meningitis o bacteremia por MRSA)."
    },
    penicilina_g: {
        title: "Penicilina G Sódica — NeoFax 2026",
        headers: ["Edad Posmenstrual (EPM)", "Edad Posnatal (EPN)", "Dosis (Bacteremia / Meningitis)", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn <= 28, data: ["≤ 29 semanas", "0 a 28 días", "25k–50k / 75k–100k UI/kg", "Cada 12 horas", "IV lenta"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn > 28, data: ["≤ 29 semanas", "> 28 días", "25k–50k / 75k–100k UI/kg", "Cada 8 horas", "IV lenta"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 36 && epn <= 14; }, data: ["30 a 36 semanas", "0 a 14 días", "25k–50k / 75k–100k UI/kg", "Cada 12 horas", "IV lenta"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 36 && epn > 14; }, data: ["30 a 36 semanas", "> 14 días", "25k–50k / 75k–100k UI/kg", "Cada 8 horas", "IV lenta"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 37 && pma <= 44 && epn <= 7; }, data: ["37 a 44 semanas", "0 a 7 días", "25k–50k / 75k–100k UI/kg", "Cada 12 horas", "IV lenta"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 37 && pma <= 44 && epn > 7; }, data: ["37 a 44 semanas", "> 7 días", "25k–50k / 75k–100k UI/kg", "Cada 8 horas", "IV lenta"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) >= 45, data: ["≥ 45 semanas", "Cualquier edad", "25k–50k / 75k–100k UI/kg", "Cada 6 horas", "IV lenta"] }
        ],
        notes: "<strong>Nota clínica:</strong> Usar únicamente Penicilina G cristalina acuosa para vía IV. Para sífilis congénita confirmada/altamente probable: 50,000 UI/kg/dosis IV cada 12h (primeros 7 días de vida) y cada 8h posteriormente, por un total de 10 días."
    },
    oxacilina: {
        title: "Oxacilina — NeoFax 2026",
        headers: ["Edad Posmenstrual (EPM)", "Edad Posnatal (EPN)", "Dosis (Sepsis / Meningitis)", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn <= 28, data: ["≤ 29 semanas", "0 a 28 días", "25 / 50 mg/kg", "Cada 12 horas", "IV lenta / IM"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn > 28, data: ["≤ 29 semanas", "> 28 días", "25 / 50 mg/kg", "Cada 8 horas", "IV lenta / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 36 && epn <= 14; }, data: ["30 a 36 semanas", "0 a 14 días", "25 / 50 mg/kg", "Cada 12 horas", "IV lenta / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 36 && epn > 14; }, data: ["30 a 36 semanas", "> 14 días", "25 / 50 mg/kg", "Cada 8 horas", "IV lenta / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 37 && pma <= 44 && epn <= 7; }, data: ["37 a 44 semanas", "0 a 7 días", "25 / 50 mg/kg", "Cada 12 horas", "IV lenta / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 37 && pma <= 44 && epn > 7; }, data: ["37 a 44 semanas", "> 7 días", "25 / 50 mg/kg", "Cada 8 horas", "IV lenta / IM"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) >= 45, data: ["≥ 45 semanas", "Cualquier edad", "25 / 50 mg/kg", "Cada 6 horas", "IV lenta / IM"] }
        ],
        notes: "<strong>Nota clínica:</strong> Infundir en al menos 10 minutos. Prevenir la administración extravascular ya que puede ocasionar necrosis tisular grave."
    },
    metronidazol: {
        title: "Metronidazol — NeoFax 2026",
        headers: ["Edad Posmenstrual (EPM)", "Dosis Carga", "Dosis Mantenimiento", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) >= 24 && (eg + Math.floor(epn / 7)) <= 25, data: ["24 a 25 semanas", "15 mg/kg", "7.5 mg/kg", "Cada 24 horas", "IV / Oral"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) >= 26 && (eg + Math.floor(epn / 7)) <= 27, data: ["26 a 27 semanas", "15 mg/kg", "10 mg/kg", "Cada 24 horas", "IV / Oral"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 28 && pma <= 33; }, data: ["28 a 33 semanas", "15 mg/kg", "7.5 mg/kg", "Cada 12 horas", "IV / Oral"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 34 && pma <= 40; }, data: ["34 a 40 semanas", "15 mg/kg", "7.5 mg/kg", "Cada 8 horas", "IV / Oral"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) > 40, data: ["> 40 semanas", "15 mg/kg", "7.5 mg/kg", "Cada 6 horas", "IV / Oral"] }
        ],
        notes: "<strong>Nota clínica:</strong> La dosis de carga recomendada es de 15 mg/kg IV única. Iniciar la dosis de mantenimiento descrita en la tabla de 12 a 24 horas después. Vías IV y oral son equivalentes."
    },
    piperacilina_tazobactam: {
        title: "Piperacilina/Tazobactam — NeoFax 2026",
        headers: ["Edad Posmenstrual (EPM)", "Edad Posnatal (EPN)", "Dosis (Piperacilina)", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn <= 28, data: ["≤ 29 semanas", "0 a 28 días", "100 mg/kg", "Cada 12 horas", "IV"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn > 28, data: ["≤ 29 semanas", "> 28 días", "100 mg/kg", "Cada 8 horas", "IV"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 36 && epn <= 14; }, data: ["30 a 36 semanas", "0 a 14 días", "100 mg/kg", "Cada 12 horas", "IV"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 36 && epn > 14; }, data: ["30 a 36 semanas", "> 14 días", "100 mg/kg", "Cada 8 horas", "IV"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 37 && pma <= 44 && epn <= 7; }, data: ["37 a 44 semanas", "0 a 7 días", "100 mg/kg", "Cada 12 horas", "IV"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 37 && pma <= 44 && epn > 7; }, data: ["37 a 44 semanas", "> 7 días", "100 mg/kg", "Cada 8 horas", "IV"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) >= 45, data: ["≥ 45 semanas", "Cualquier edad", "100 mg/kg", "Cada 8 horas", "IV"] }
        ],
        notes: "<strong>Nota clínica:</strong> Dosis expresada en base al componente de piperacilina. Se recomienda infundir en 30 minutos."
    },
    ceftazidima: {
        title: "Ceftazidima — NeoFax 2026",
        headers: ["Edad Posmenstrual (EPM)", "Edad Posnatal (EPN)", "Dosis (Sepsis / Meningitis)", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn <= 28, data: ["≤ 29 semanas", "0 a 28 días", "30 / 50 mg/kg", "Cada 12 horas", "IV / IM"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) <= 29 && epn > 28, data: ["≤ 29 semanas", "> 28 días", "30 / 50 mg/kg", "Cada 8 horas", "IV / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 36 && epn <= 14; }, data: ["30 a 36 semanas", "0 a 14 días", "30 / 50 mg/kg", "Cada 12 horas", "IV / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma <= 36 && epn > 14; }, data: ["30 a 36 semanas", "> 14 días", "30 / 50 mg/kg", "Cada 8 horas", "IV / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 37 && pma <= 44 && epn <= 7; }, data: ["37 a 44 semanas", "0 a 7 días", "30 / 50 mg/kg", "Cada 12 horas", "IV / IM"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 37 && pma <= 44 && epn > 7; }, data: ["37 a 44 semanas", "> 7 días", "30 / 50 mg/kg", "Cada 8 horas", "IV / IM"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) >= 45, data: ["≥ 45 semanas", "Cualquier edad", "30 / 50 mg/kg", "Cada 8 horas", "IV / IM"] }
        ],
        notes: "<strong>Nota clínica:</strong> Dosis de 30 mg/kg es para infecciones usuales. Para sospecha o confirmación de meningitis bacteriana, la dosis recomendada es de 50 mg/kg/dosis cada 8 o 12 horas."
    },
    cefepima: {
        title: "Cefepima — NeoFax 2026",
        headers: ["Edad Posnatal (EPN)", "Dosis Usual", "Dosis Grave / Invasiva", "Intervalo", "Vía"],
        rows: [
            { cond: (eg, epn) => epn <= 28 && epn < 14, data: ["≤ 28 días (EPN < 14d)", "30 mg/kg", "50 mg/kg", "Cada 12 horas", "IV"] },
            { cond: (eg, epn) => epn <= 28 && epn >= 14, data: ["≤ 28 días (EPN 14-28d)", "30 a 50 mg/kg", "50 mg/kg", "Cada 12 horas", "IV"] },
            { cond: (eg, epn) => epn > 28, data: ["> 28 días", "50 mg/kg", "50 mg/kg", "Cada 8 a 12 horas", "IV"] }
        ],
        notes: "<strong>Nota clínica:</strong> Para patógenos con una CIM de 4 mcg/mL, se sugiere una dosis de 50 mg/kg cada 12 horas para optimizar el tiempo libre de fármaco sobre la CIM."
    },
    anfotericina_b: {
        title: "Anfotericina B Deoxicolato \u2014 NeoFax 2026",
        headers: ["Presentaci\u00f3n", "Dosis", "Intervalo", "V\u00eda"],
        rows: [
            { cond: (eg, epn) => true, data: ["Anfotericina B convencional", "1 mg/kg", "Cada 24 horas", "IV (2\u20136 h)"] },
            { cond: (eg, epn) => true, data: ["Anfotericina B liposomal", "2.5 a 5 mg/kg", "Cada 24 horas", "IV (60\u2013120 min)"] }
        ],
        notes: "<strong>Nota cl\u00ednica:</strong> No requiere ajuste por edad gestacional o posnatal a dosis est\u00e1ndar. Infundir la formulaci\u00f3n convencional en 2\u20136 horas (no exceder 0.1 mg/mL de concentraci\u00f3n). La formulaci\u00f3n liposomal se tolera mejor y puede administrarse en 60\u2013120 minutos. Nefrot\u00f3xico: monitorear funci\u00f3n renal y electrolitos."
    },
    fluconazol: {
        title: "Fluconazol \u2014 NeoFax 2026",
        headers: ["Indicaci\u00f3n", "Dosis Carga", "Dosis Mantenimiento", "Intervalo", "V\u00eda"],
        rows: [
            { cond: (eg, epn, ind) => ind !== "profilaxis", data: ["Tratamiento", "12 mg/kg", "6 a 12 mg/kg", "Cada 24 horas", "IV / Oral"] },
            { cond: (eg, epn, ind) => ind === "profilaxis", data: ["Profilaxis (prematuros)", "\u2014", "3 a 6 mg/kg", "2 veces por semana", "IV / Oral"] }
        ],
        notes: "<strong>Nota cl\u00ednica:</strong> La dosis de carga recomendada es de 12 mg/kg IV \u00fanica. Continuar con dosis de mantenimiento 24 horas despu\u00e9s. En menores de 30 semanas, considerar intervalo de 36\u201348 horas en los primeros 14 d\u00edas de vida por vida media prolongada. V\u00edas IV y oral son equivalentes."
    },
    aciclovir: {
        title: "Aciclovir \u2014 NeoFax 2026",
        headers: ["Edad Posmenstrual (PMA)", "Dosis", "Intervalo", "V\u00eda"],
        rows: [
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) < 30, data: ["< 30 semanas", "20 mg/kg", "Cada 12 horas", "IV (60 min)"] },
            { cond: (eg, epn) => { const pma = eg + Math.floor(epn / 7); return pma >= 30 && pma < 34; }, data: ["30 a 33 semanas", "20 mg/kg", "Cada 12 horas", "IV (60 min)"] },
            { cond: (eg, epn) => (eg + Math.floor(epn / 7)) >= 34, data: ["\u2265 34 semanas", "20 mg/kg", "Cada 8 horas", "IV (60 min)"] }
        ],
        notes: "<strong>Nota cl\u00ednica:</strong> Tratar infecci\u00f3n localizada por HSV 14 d\u00edas; enfermedad diseminada o SNC 21 d\u00edas. Para supresi\u00f3n cr\u00f3nica oral posterior: 300 mg/m\u00b2/dosis c/8h por 6 meses. Mantener hidrataci\u00f3n adecuada."
    }
};

function renderNeoFaxTable(abKey, eg, epn, indication) {
    const card = document.getElementById("neofaxTableCard");
    const table = document.getElementById("neofaxReferenceTable");
    const notesDiv = document.getElementById("neofaxReferenceNotes");
    
    if (!card || !table || !notesDiv) return;
    
    const config = NEOFAX_TABLES[abKey];
    if (!config) {
        card.style.display = "none";
        return;
    }
    
    card.style.display = "block";
    
    // Build Headers
    let headerHtml = "<thead><tr>";
    config.headers.forEach(h => {
        headerHtml += `<th>${h}</th>`;
    });
    headerHtml += "</tr></thead>";
    
    // Build Rows and Check Match
    let bodyHtml = "<tbody>";
    let matchedAny = false;
    
    config.rows.forEach(row => {
        let isMatch = false;
        try {
            isMatch = row.cond(eg, epn, indication);
        } catch (e) {
            isMatch = false;
        }
        
        let rowStyle = "";
        if (isMatch && !matchedAny) {
            // Premium highlight using CSS variables for light/dark mode support and clean left border
            rowStyle = ` style="background-color: var(--primary-light); font-weight: bold; border-left: 4px solid var(--primary);"`;
            matchedAny = true;
        }
        
        bodyHtml += `<tr${rowStyle}>`;
        row.data.forEach(cell => {
            bodyHtml += `<td>${cell}</td>`;
        });
        bodyHtml += "</tr>";
    });
    bodyHtml += "</tbody>";
    
    table.innerHTML = headerHtml + bodyHtml;
    notesDiv.innerHTML = config.notes || "";
}

function updateLanguageUI() {
    // Populate gestational age select options (Spanish only)
    const egSelect = document.getElementById("egSelect");
    const egVal = egSelect.value;
    egSelect.innerHTML = "";
    const egOpts = [
        { val: "28", textEs: "EG < 30 semanas" },
        { val: "32", textEs: "EG 30 - 34 semanas" },
        { val: "37", textEs: "EG \u2265 35 semanas" }
    ];
    egOpts.forEach(o => {
        const opt = document.createElement("option");
        opt.value = o.val;
        opt.textContent = o.textEs;
        egSelect.appendChild(opt);
    });
    egSelect.value = egVal;

    // Populate antibiotic selector options
    const abSelect = document.getElementById("abSelect");
    const abVal = abSelect.value;
    abSelect.innerHTML = "";
    for (const key in ANTIBIOTICS_DB) {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = ANTIBIOTICS_DB[key].name;
        abSelect.appendChild(opt);
    }
    abSelect.value = abVal;

    calculateAntibiotic();
}

function populateAntibiotics() {
    const abSelect = document.getElementById("abSelect");
    abSelect.innerHTML = "";
    for (const key in ANTIBIOTICS_DB) {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = ANTIBIOTICS_DB[key].name;
        abSelect.appendChild(opt);
    }
    abSelect.selectedIndex = 0;
}

function onAntibioticChange() {
    const key = document.getElementById("abSelect").value;
    const ab = ANTIBIOTICS_DB[key];
    if (!ab) return;

    // Show/hide profilaxis option based on drug
    const profilaxisOpt = document.querySelector("#indicacionSelect option[value=\"profilaxis\"]");
    if (profilaxisOpt) {
        profilaxisOpt.style.display = ab.supportsProfilaxis ? "" : "none";
    }
    // Reset indication if profilaxis is selected for a non-profilaxis drug
    const indicacionSelect = document.getElementById("indicacionSelect");
    if (indicacionSelect.value === "profilaxis" && !ab.supportsProfilaxis) {
        indicacionSelect.value = "sepsis";
    }

    // Populate presentation defaults
    document.getElementById("vialMg").value = ab.defaultVial;
    document.getElementById("dilutionMl").value = ab.defaultDil;

    calculateAntibiotic();
}

function calculateAntibiotic() {
    const weight = parseFloat(document.getElementById("pesoAb").value) || 0;
    const eg = parseInt(document.getElementById("egSelect").value) || 37;
    const epn = parseFloat(document.getElementById("epnDays").value) || 0;
    
    const abKey = document.getElementById("abSelect").value;
    const ab = ANTIBIOTICS_DB[abKey];
    const indication = document.getElementById("indicacionSelect").value;

    const vialMg = parseFloat(document.getElementById("vialMg").value) || 0;
    const dilutionMl = parseFloat(document.getElementById("dilutionMl").value) || 0;

    const safetyAlert = document.getElementById("abSafetyAlertBox");
    const guideBox = document.getElementById("administrationGuideBox");

    if (!ab) return;

    // Determine unit (mg or UI)
    const unit = ab.unit || "mg";
    
    // Update labels in HTML for dynamic unit
    const vialUnitSpan = document.getElementById("vialUnitSpan");
    if (vialUnitSpan) vialUnitSpan.innerText = unit;

    const recipeMgLabel = document.getElementById("recipeMgLabel");
    if (recipeMgLabel) {
        recipeMgLabel.innerText = `Dosis Absoluta (${unit}):`;
    }

    // Load static clinical guide
    guideBox.innerHTML = ab.infoEs;

    if (weight <= 0) {
        document.getElementById("calculatedAbVolume").innerText = "0.00";
        document.getElementById("calculatedAbMgDisplay").innerText = `0.00 ${unit}`;
        document.getElementById("suggestedDoseTextDisplay").innerText = "-";
        document.getElementById("suggestedIntervalTextDisplay").innerText = "-";
        document.getElementById("reconstitutionConcDisplay").innerText = "-";
        document.getElementById("abMathFormulaDisplay").innerHTML = "";
        document.getElementById("medicalIndicationText").innerHTML = "-";

        safetyAlert.className = "alert-message danger";
        safetyAlert.innerHTML = `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 5h2v6H9V5zm0 8h2v2H9v-2z"/></svg> <span>Por favor, ingrese un peso mayor a 0 kg.</span>`;
        return;
    }

    if (vialMg <= 0 || dilutionMl <= 0) {
        document.getElementById("calculatedAbVolume").innerText = "0.00";
        document.getElementById("calculatedAbMgDisplay").innerText = `0.00 ${unit}`;
        document.getElementById("abMathFormulaDisplay").innerHTML = "";
        document.getElementById("medicalIndicationText").innerHTML = "-";

        safetyAlert.className = "alert-message danger";
        safetyAlert.innerHTML = `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 5h2v6H9V5zm0 8h2v2H9v-2z"/></svg> <span>La concentración es 0. Verifique el vial y volumen de disolución.</span>`;
        return;
    }

    // 1. Run clinical guidelines rules
    const result = ab.calc(eg, epn, weight, indication);

    // 2. Concentration of reconstituted mix
    const concMgMl = vialMg / dilutionMl;
    document.getElementById("reconstitutionConcDisplay").innerText = concMgMl.toFixed(2) + " " + unit + "/mL";

    // 3. Absolute dose (mg or UI)
    const absoluteDoseMg = weight * result.dose;

    // 4. Injectable volume (mL)
    const volumeMl = absoluteDoseMg / concMgMl;

    // Display basic results
    document.getElementById("calculatedAbMgDisplay").innerText = absoluteDoseMg.toFixed(unit === "UI" ? 0 : 2) + " " + unit;
    document.getElementById("calculatedAbVolume").innerText = volumeMl.toFixed(2);
    document.getElementById("suggestedDoseTextDisplay").innerText = result.dose.toFixed(unit === "UI" ? 0 : 1) + " " + unit + "/kg";
    document.getElementById("suggestedIntervalTextDisplay").innerText = `Cada ${result.interval} horas`;

    // Generate copy-pasteable medical indication text (e.g. "vancomicina administrar 30 mg intravenoso en 60 minutos (15 mg/kg/dosis)")
    const drugNameLower = ab.name.toLowerCase();
    const formattedRoundedDose = formatDoseValue(absoluteDoseMg);
    const formattedSuggestedDose = formatDoseValue(result.dose);
    const adminMethod = ab.adminMethod || "intravenoso";
    
    let displayIndication = "";
    let plainIndication = "";

    if (ab.hasLoadingDose) {
        const loadingDoseMg = weight * ab.loadingDose;
        const formattedLoadingDose = formatDoseValue(loadingDoseMg);
        const formattedLoadingDoseKg = formatDoseValue(ab.loadingDose);

        displayIndication = `<span style="text-transform: lowercase; font-weight: 700; color: var(--primary);">${drugNameLower}</span> administrar <strong>dosis única de carga de ${formattedLoadingDose} ${unit}</strong> ${adminMethod} (${formattedLoadingDoseKg} ${unit}/kg/dosis); luego administrar <strong>cada ${result.interval} horas ${formattedRoundedDose} ${unit}</strong> ${adminMethod} (${formattedSuggestedDose} ${unit}/kg/dosis)`;
        
        plainIndication = `${drugNameLower} administrar dosis única de carga de ${formattedLoadingDose} ${unit} ${adminMethod} (${formattedLoadingDoseKg} ${unit}/kg/dosis); luego administrar cada ${result.interval} horas ${formattedRoundedDose} ${unit} ${adminMethod} (${formattedSuggestedDose} ${unit}/kg/dosis)`;
    } else {
        displayIndication = `<span style="text-transform: lowercase; font-weight: 700; color: var(--primary);">${drugNameLower}</span> administrar <strong>cada ${result.interval} horas ${formattedRoundedDose} ${unit}</strong> ${adminMethod} (${formattedSuggestedDose} ${unit}/kg/dosis)`;
        
        plainIndication = `${drugNameLower} administrar cada ${result.interval} horas ${formattedRoundedDose} ${unit} ${adminMethod} (${formattedSuggestedDose} ${unit}/kg/dosis)`;
    }
    
    const indicationEl = document.getElementById("medicalIndicationText");
    indicationEl.innerHTML = displayIndication;
    indicationEl.dataset.plainText = plainIndication;

    // Render Math Steps
    let mathHtml = `
        <strong>Algoritmo de Dosificación (Edad Gestacional / Posnatal):</strong><br>
        - Dosis asignada por guías: <strong>${result.dose.toFixed(unit === "UI" ? 0 : 1)} ${unit}/kg</strong>, cada <strong>${result.interval} horas</strong>.<br><br>
        <strong>Cálculo Matemático:</strong><br>
        1. Dosis Absoluta (${unit}) = Peso (${weight.toFixed(3)} kg) × Dosis (${result.dose.toFixed(unit === "UI" ? 0 : 1)} ${unit}/kg) = <strong>${absoluteDoseMg.toFixed(unit === "UI" ? 0 : 2)} ${unit}</strong><br>
        2. Concentración Vial = ${vialMg.toFixed(0)} ${unit} / ${dilutionMl.toFixed(0)} mL = <strong>${concMgMl.toFixed(2)} ${unit}/mL</strong><br>
        3. Volumen a inyectar = Dosis (${absoluteDoseMg.toFixed(unit === "UI" ? 0 : 2)} ${unit}) / Conc (${concMgMl.toFixed(2)} ${unit}/mL) = <strong>${volumeMl.toFixed(2)} mL</strong>
    `;
    document.getElementById("abMathFormulaDisplay").innerHTML = mathHtml;

    // Safe confirmation
    safetyAlert.className = "alert-message safe";
    safetyAlert.innerHTML = `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm3.707 6.707l-4 4a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L9 10.586l3.293-3.293a1 1 0 111.414 1.414z"/></svg> <span>Dosis e intervalo adecuados para la edad gestacional y posnatal del neonato.</span>`;

    // Render NeoFax reference table
    renderNeoFaxTable(abKey, eg, epn, indication);
}

// Helper to format doses neatly (removes trailing .0, keeps max 2 decimals)
function formatDoseValue(val) {
    if (val % 1 === 0) {
        return val.toFixed(0);
    }
    return parseFloat(val.toFixed(2)).toString();
}

// Copy medical indication text to clipboard
function copyIndicationToClipboard() {
    const textEl = document.getElementById("medicalIndicationText");
    const plainText = textEl ? textEl.dataset.plainText : "";
    if (!plainText) return;

    navigator.clipboard.writeText(plainText).then(() => {
        const btnText = document.getElementById("copyBtnText");
        const btn = document.getElementById("copyIndicationBtn");
        if (btnText) {
            const originalText = btnText.innerText;
            btnText.innerText = "¡Copiado!";
            if (btn) {
                btn.style.color = "var(--success)";
            }
            setTimeout(() => {
                btnText.innerText = originalText;
                if (btn) {
                    btn.style.color = "";
                }
            }, 2000);
        }
    }).catch(err => {
        console.error("Error al copiar al portapapeles: ", err);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    // Theme initialization and toggle
    const themeBtn = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("neoCalcTheme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    if (themeBtn) {
        themeBtn.innerHTML = savedTheme === "dark" ? "☀️" : "🌙";
    }
    
    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            const currentTheme = document.documentElement.getAttribute("data-theme");
            const newTheme = currentTheme === "dark" ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", newTheme);
            localStorage.setItem("neoCalcTheme", newTheme);
            themeBtn.innerHTML = newTheme === "dark" ? "☀️" : "🌙";
        });
    }

    // Populate dropdowns
    populateAntibiotics();

    // Listeners
    document.getElementById("abSelect").addEventListener("change", onAntibioticChange);
    document.getElementById("indicacionSelect").addEventListener("change", calculateAntibiotic);
    document.getElementById("egSelect").addEventListener("change", calculateAntibiotic);
    
    const pesoAb = document.getElementById("pesoAb");
    if (pesoAb) {
        const savedWeight = localStorage.getItem("neoCalcWeight_antibioticos");
        pesoAb.value = savedWeight !== null ? savedWeight : "1.5";
        
        pesoAb.addEventListener("input", (e) => {
            localStorage.setItem("neoCalcWeight_antibioticos", e.target.value);
            calculateAntibiotic();
        });
    }
    document.getElementById("epnDays").addEventListener("input", calculateAntibiotic);
    document.getElementById("vialMg").addEventListener("input", calculateAntibiotic);
    document.getElementById("dilutionMl").addEventListener("input", calculateAntibiotic);

    // Init UI
    updateLanguageUI();
    onAntibioticChange(); // Populates defaults and triggers first calculation
});
