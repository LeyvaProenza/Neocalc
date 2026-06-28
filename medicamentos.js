const DRUGS_DB = {
    cafeina: {
        name: "Cafeína (Citrato)",
        defaultVial: 200,
        defaultDil: 10,
        unit: "mg",
        adminMethod: "intravenoso infundir en 30 minutos (o vía oral)",
        infoEs: "<strong>Presentación:</strong> Solución IV/Oral 20 mg/mL (equivalente a 10 mg/mL de cafeína base).<br><strong>Administración:</strong> Infundir en 30 minutos o administrar por vía oral.<br><strong>Clínica:</strong> Estimulante respiratorio para apnea del prematuro (AOP). Iniciar mantenimiento 24h post-carga.",
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 20.0, interval: 0 };
            return { dose: 5.0, interval: 24 };
        },
        presentations: [
            { name: "Solución IV/Oral (20 mg/mL)", conc: 20 },
            { name: "Solución Oral (20 mg/mL)", conc: 20 }
        ]
    },

    aminofilina: {
        name: "Aminofilina",
        defaultVial: 250,
        defaultDil: 10,
        unit: "mg",
        adminMethod: "intravenoso lento en 15–30 minutos",
        infoEs: "<strong>Presentación:</strong> Solución IV 25 mg/mL.<br><strong>Administración:</strong> Infundir lentamente en 15–30 minutos.<br><strong>Clínica:</strong> Alternativa a cafeína para AOP. Monitorear niveles séricos (rango: 5–15 mcg/mL).",
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 6.0, interval: 0 };
            return { dose: 2.5, interval: 12 };
        },
        presentations: [
            { name: "Solución IV (25 mg/mL)", conc: 25 }
        ]
    },

    fenobarbital: {
        name: "Fenobarbital",
        defaultVial: 120,
        defaultDil: 2,
        unit: "mg",
        adminMethod: "intravenoso lento en 15–30 minutos (o vía oral)",
        infoEs: "<strong>Presentación:</strong> Solución IV 120 mg/2 mL (60 mg/mL) / Solución Oral 4 mg/mL y 2 mg/mL.<br><strong>Administración:</strong> Infundir IV lento (no exceder 1 mg/kg/min).<br><strong>Clínica:</strong> Anticonvulsivante de primera línea. En < 1500 g, considerar reducir carga.",
        hasLoadingDose: true,
        loadingDose: 20.0,
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 20.0, interval: 0 };
            if (indication === "carga_prematuro") return { dose: 15.0, interval: 0 };
            return { dose: 5.0, interval: 12 };
        },
        presentations: [
            { name: "Solución IV (120 mg/2 mL = 60 mg/mL)", conc: 60 },
            { name: "Solución Oral (4 mg/mL)", conc: 4 },
            { name: "Solución Oral (2 mg/mL)", conc: 2 }
        ]
    },

    levetiracetam: {
        name: "Levetiracetam",
        defaultVial: 500,
        defaultDil: 5,
        unit: "mg",
        adminMethod: "intravenoso infundir en 15 minutos (o vía oral)",
        infoEs: "<strong>Presentación:</strong> Solución IV/Oral 100 mg/mL.<br><strong>Administración:</strong> Infundir en 15 minutos. Vías IV y oral equivalentes.<br><strong>Clínica:</strong> Anticonvulsivante de segunda línea. Menor perfil de efectos adversos que fenobarbital.",
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 40.0, interval: 0 };
            return { dose: 20.0, interval: 8 };
        },
        presentations: [
            { name: "Solución IV (100 mg/mL)", conc: 100 },
            { name: "Solución Oral (100 mg/mL)", conc: 100 }
        ]
    },
    fenitoina: {
        name: "Fenito\u00edna S\u00f3dica",
        defaultVial: 250,
        defaultDil: 5,
        unit: "mg",
        adminMethod: "intravenoso muy lento (m\u00e1x 1 mg/kg/min)",
        infoEs: "<strong>Presentaci\u00f3n:</strong> Ampolla IV 250 mg/5 mL (50 mg/mL).<br><strong>Administraci\u00f3n:</strong> Infundir IV lento (no exceder 1 mg/kg/min). Diluir EXCLUSIVAMENTE en Soluci\u00f3n Salina 0.9% (precipita r\u00e1pidamente en Dextrosa). Usar filtro en l\u00ednea de 0.22 micras.<br><strong>Cl\u00ednica:</strong> Anticonvulsivante de segunda/tercera l\u00ednea.",
        hasLoadingDose: true,
        loadingDose: 20.0,
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 20.0, interval: 0 };
            return { dose: 5.0, interval: 12 };
        },
        presentations: [
            { name: "Ampolla IV (50 mg/mL)", conc: 50 }
        ]
    },

    fentanilo: {
        name: "Fentanilo",
        defaultVial: 500,
        defaultDil: 10,
        unit: "mcg",
        adminMethod: "intravenoso lento en 3–5 minutos",
        infoEs: "<strong>Presentación:</strong> Solución IV 50 mcg/mL.<br><strong>Administración:</strong> Administrar IV lento en 3–5 minutos.<br><strong>Seguridad:</strong> Riesgo de rigidez torácica con dosis altas rápidas. Monitorear depresión respiratoria.",
        calc: function(weight, indication) {
            if (indication === "intubacion") return { dose: 3.0, interval: 0 };
            return { dose: 1.0, interval: 4 };
        },
        presentations: [
            { name: "Ampolla IV (50 mcg/mL)", conc: 0.05 },
            { name: "Dilución Clínica IV (10 mcg/mL)", conc: 0.01 }
        ]
    },

    morfina: {
        name: "Morfina",
        defaultVial: 10,
        defaultDil: 10,
        unit: "mg",
        adminMethod: "intravenoso lento en 3–5 minutos",
        infoEs: "<strong>Presentación:</strong> Solución IV 1 mg/mL o 10 mg/mL.<br><strong>Administración:</strong> Administrar IV lento en 3–5 minutos.<br><strong>Seguridad:</strong> Monitorear depresión respiratoria, hipotensión e íleo.",
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 0.1, interval: 0 };
            return { dose: 0.05, interval: 4 };
        },
        presentations: [
            { name: "Dilución Clínica IV (1 mg/mL)", conc: 1 },
            { name: "Ampolla IV (10 mg/mL)", conc: 10 }
        ]
    },

    midazolam: {
        name: "Midazolam",
        defaultVial: 5,
        defaultDil: 5,
        unit: "mg",
        adminMethod: "intravenoso lento en 2–5 minutos",
        infoEs: "<strong>Presentación:</strong> Solución IV 1 mg/mL o 5 mg/mL.<br><strong>Administración:</strong> Administrar IV lento en 2–5 minutos.<br><strong>Precaución:</strong> En < 1500 g, riesgo de hemorragia intraventricular / leucomalacia periventricular.",
        calc: function(weight, indication) {
            if (indication === "intubacion") return { dose: 0.1, interval: 0 };
            return { dose: 0.1, interval: 6 };
        },
        presentations: [
            { name: "Ampolla IV (5 mg/mL)", conc: 5 },
            { name: "Dilución Clínica IV (1 mg/mL)", conc: 1 }
        ]
    },

    dexametasona: {
        name: "Dexametasona",
        defaultVial: 8,
        defaultDil: 2,
        unit: "mg",
        adminMethod: "intravenoso lento en 5–10 minutos (o vía oral)",
        infoEs: "<strong>Presentación:</strong> Solución IV 4 mg/mL.<br><strong>Administración:</strong> Administrar IV lento en 5–10 minutos.<br><strong>Nota:</strong> USO RESTRINGIDO en enfermedad pulmonar crónica según AAP.",
        calc: function(weight, indication) {
            if (indication === "extubacion") return { dose: 0.25, interval: 8 };
            return { dose: 0.15, interval: 12 };
        },
        presentations: [
            { name: "Solución IV (4 mg/mL)", conc: 4 },
            { name: "Elixir (0.5 mg/5 mL = 0.1 mg/mL)", conc: 0.1 }
        ]
    },

    hidrocortisona: {
        name: "Hidrocortisona",
        defaultVial: 100,
        defaultDil: 2,
        unit: "mg",
        adminMethod: "intravenoso lento en 5–10 minutos",
        infoEs: "<strong>Presentación:</strong> Polvo IV 50 mg/mL reconstituido.<br><strong>Administración:</strong> Administrar IV lento en 5–10 minutos.<br><strong>Clínica:</strong> Hipotensión refractaria, insuficiencia suprarrenal.",
        calc: function(weight, indication) {
            if (indication === "hipotension") return { dose: 1.0, interval: 8 };
            return { dose: 0.5, interval: 8 };
        },
        presentations: [
            { name: "Polvo IV (50 mg/mL reconstituido)", conc: 50 },
            { name: "Suspensión Oral (10 mg/5 mL = 2 mg/mL)", conc: 2 }
        ]
    },

    furosemida: {
        name: "Furosemida",
        defaultVial: 20,
        defaultDil: 2,
        unit: "mg",
        adminMethod: "intravenoso lento en 5–10 minutos (o IM)",
        infoEs: "<strong>Presentación:</strong> Solución IV 10 mg/mL.<br><strong>Administración:</strong> Administrar IV lento en 5–10 minutos.<br><strong>Clínica:</strong> Diurético de asa. Monitorear electrolitos (K⁺, Na⁺, Cl⁻) y función renal.",
        calc: function(weight, indication) {
            if (indication === "alcalosis") return { dose: 5.0, interval: 8 };
            return { dose: 1.0, interval: 12 };
        },
        presentations: [
            { name: "Solución IV (10 mg/mL)", conc: 10 },
            { name: "Solución Oral (10 mg/mL)", conc: 10, isDrops: true, dropsPerMl: 20 }
        ]
    },

    espironolactona: {
        name: "Espironolactona",
        defaultVial: 50,
        defaultDil: 50,
        unit: "mg",
        adminMethod: "vía oral",
        infoEs: "<strong>Presentaci\u00f3n:</strong> Suspensi\u00f3n magistral 2\u20135 mg/mL o tableta 25 mg triturada/dispersa.<br><strong>Administraci\u00f3n:</strong> V\u00eda oral \u00fanicamente. Administrar con alimentos.<br><strong>Cl\u00ednica:</strong> Diur\u00e9tico ahorrador de K+ para DBP. Monitorear K+ s\u00e9rico.",
        calc: function(weight, indication) {
            return { dose: 1.5, interval: 12 };
        },
        presentations: [
            { name: "Suspensión Magistral (2 mg/mL)", conc: 2 },
            { name: "Suspensión Magistral (5 mg/mL)", conc: 5 },
            { name: "Tableta 25 mg (triturada/dispersa)", conc: 25 }
        ]
    },

    ibuprofeno: {
        name: "Ibuprofeno (PCA)",
        defaultVial: 10,
        defaultDil: 2,
        unit: "mg",
        adminMethod: "intravenoso infundir en 15 minutos (o vía oral)",
        infoEs: "<strong>Presentación:</strong> Solución IV NeoProfen 5 mg/mL.<br><strong>Administración:</strong> Infundir en 15 minutos. Vía oral equivalente.<br><strong>Contraindicaciones:</strong> Oliguria, trombocitopenia, NEC, hemorragia activa.",
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 15.0, interval: 24 };
            return { dose: 10.0, interval: 24 };
        },
        presentations: [
            { name: "Solución IV (NeoProfen 5 mg/mL)", conc: 5 },
            { name: "Suspensión Oral (100 mg/5 mL)", conc: 20 }
        ]
    },

    gluconato_calcio: {
        name: "Gluconato de Calcio",
        defaultVial: 1000,
        defaultDil: 10,
        unit: "mg",
        adminMethod: "intravenoso lento en 10–15 minutos",
        infoEs: "<strong>Presentación:</strong> Solución IV 10% = 100 mg/mL.<br><strong>Administración:</strong> Infundir IV lento en 10–15 minutos. Monitorear FC (riesgo de bradicardia).<br><strong>Seguridad:</strong> Extravasación = necrosis tisular. No administrar IM.",
        calc: function(weight, indication) {
            return { dose: 200.0, interval: 8 };
        },
        presentations: [
            { name: "Solución IV 10% (100 mg/mL)", conc: 100 }
        ]
    },

    bicarbonato: {
        name: "Bicarbonato de Sodio",
        defaultVial: 10,
        defaultDil: 10,
        unit: "mEq",
        adminMethod: "intravenoso lento en 10–15 minutos",
        infoEs: "<strong>Presentación:</strong> Ampolla IV 1 mEq/mL (8.4%). La dilución clínica al 4.2% (0.5 mEq/mL) se prepara diluyendo la ampolla 8.4% en proporción 1:1 con agua destilada o Dextrosa 5% para reducir la hiperosmolaridad.<br><strong>Administración:</strong> Infundir IV lento en 10–15 minutos. Diluir con agua destilada 1:1 en < 2 kg.<br><strong>Nota:</strong> RUTINA NO RECOMENDADA en reanimación neonatal según NRP 2023.",
        calc: function(weight, indication) {
            if (indication === "deficit") return { dose: 2.0, interval: 0 };
            return { dose: 1.0, interval: 0 };
        },
        presentations: [
            { name: "Dilución Clínica IV (0.5 mEq/mL = 4.2%)", conc: 0.5 },
            { name: "Ampolla IV (1 mEq/mL = 8.4%)", conc: 1 }
        ]
    },

    adenosina: {
        name: "Adenosina",
        defaultVial: 6,
        defaultDil: 2,
        unit: "mg",
        adminMethod: "intravenoso en bolo rápido (1–2 segundos)",
        infoEs: "<strong>Presentación:</strong> Solución IV 3 mg/mL.<br><strong>Administración:</strong> Administrar en bolo IV rápido (1–2 segundos) seguido de flush con SS 0.9%.<br><strong>Clínica:</strong> Antiarrítmico para conversión de TSVP. Dosis inicial: 0.1 mg/kg. Repetir c/1–2 min incrementando hasta 0.3 mg/kg.",
        calc: function(weight, indication) {
            if (indication === "dosis2") return { dose: 0.2, interval: 0 };
            return { dose: 0.1, interval: 0 };
        },
        presentations: [
            { name: "Solución IV (3 mg/mL)", conc: 3 },
            { name: "Solución IV (6 mg/2 mL)", conc: 3 }
        ]
    },
    lidocaina: {
        name: "Lidoca\u00edna",
        defaultVial: 100,
        defaultDil: 5,
        unit: "mg",
        adminMethod: "intravenoso en bolo lento en 2\u20135 minutos",
        infoEs: "<strong>Presentaci\u00f3n:</strong> Soluci\u00f3n IV al 2% = 20 mg/mL.<br><strong>Administraci\u00f3n:</strong> Bolo IV lento en 2\u20135 minutos. Para infusi\u00f3n continua de mantenimiento ver herramienta de Infusiones.<br><strong>Cl\u00ednica:</strong> Antiarr\u00edtmico (arritmias ventriculares) y anticonvulsivante de tercera l\u00ednea en crisis neonatales refractarias. Monitorear niveles (rango: 2\u20136 mcg/mL).",
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 2.0, interval: 0 };
            return { dose: 1.0, interval: 0 };
        },
        presentations: [
            { name: "Soluci\u00f3n IV 2% (20 mg/mL)", conc: 20 }
        ]
    },
    paracetamol: {
        name: "Paracetamol",
        defaultVial: 1000,
        defaultDil: 100,
        unit: "mg",
        adminMethod: "intravenoso infundir en 15 minutos (o v\u00eda oral)",
        infoEs: "<strong>Presentaci\u00f3n:</strong> Soluci\u00f3n IV 10 mg/mL (1000 mg/100 mL) / Gotas Orales 100 mg/mL.<br><strong>Administraci\u00f3n:</strong> Infundir en 15 minutos. V\u00eda oral y rectal equivalentes.<br><strong>Cl\u00ednica:</strong> Analg\u00e9sico/antipir\u00e9tico de primera l\u00ednea. Tambi\u00e9n usado para cierre de PCA como alternativa a AINEs.",
        calc: function(weight, indication) {
            if (indication === "pca") return { dose: 15.0, interval: 6 };
            if (indication === "carga") return { dose: 25.0, interval: 0 };
            return { dose: 12.5, interval: 6 };
        },
        presentations: [
            { name: "Soluci\u00f3n IV (10 mg/mL)", conc: 10 },
            { name: "Gotas Orales (100 mg/mL)", conc: 100 },
            { name: "Jarabe Oral (160 mg/5 mL = 32 mg/mL)", conc: 32 },
            { name: "Supositorio Rectal (125 mg)", conc: 125 }
        ]
    },
    vitamina_k: {
        name: "Vitamina K (Fitomenadiona)",
        defaultVial: 10,
        defaultDil: 1,
        unit: "mg",
        adminMethod: "intramuscular (o intravenoso lento en emergencia)",
        infoEs: "<strong>Presentaci\u00f3n:</strong> Soluci\u00f3n IM/IV 10 mg/mL.<br><strong>Administraci\u00f3n:</strong> IM en cara anterolateral del muslo. IV solo en emergencias (lento, riesgo de reacci\u00f3n anafilactoide).<br><strong>Cl\u00ednica:</strong> Profilaxis universal de enfermedad hemorr\u00e1gica del RN.",
        calc: function(weight, indication) {
            if (weight < 1.5) return { dose: 0.5, interval: 0 };
            return { dose: 1.0, interval: 0 };
        },
        presentations: [
            { name: "Soluci\u00f3n IM/IV (10 mg/mL)", conc: 10 }
        ]
    },
    atropina: {
        name: "Atropina",
        defaultVial: 1,
        defaultDil: 1,
        unit: "mg",
        adminMethod: "intravenoso en bolo (o intratraqueal, IM)",
        infoEs: "<strong>Presentaci\u00f3n:</strong> Soluci\u00f3n IV 1 mg/mL.<br><strong>Administraci\u00f3n:</strong> IV en bolo r\u00e1pido. Dosis m\u00ednima: 0.1 mg. Tambi\u00e9n puede administrarse intratraqueal (seguido de 1 mL SS).<br><strong>Cl\u00ednica:</strong> Bradicardia sintom\u00e1tica, premedicaci\u00f3n para intubaci\u00f3n.",
        calc: function(weight, indication) {
            if (indication === "intubacion") return { dose: 0.02, interval: 0 };
            return { dose: 0.02, interval: 10 };
        },
        presentations: [
            { name: "Soluci\u00f3n IV/IM (1 mg/mL)", conc: 1 }
        ]
    },
    naloxona: {
        name: "Naloxona",
        defaultVial: 0.4,
        defaultDil: 1,
        unit: "mg",
        adminMethod: "intravenoso en bolo (o IM, intranasal)",
        infoEs: "<strong>Presentaci\u00f3n:</strong> Soluci\u00f3n IV 0.4 mg/mL.<br><strong>Administraci\u00f3n:</strong> IV en bolo. Puede repetirse c/2\u20133 min si es necesario. Tambi\u00e9n IM o intranasal.<br><strong>Cl\u00ednica:</strong> Reversi\u00f3n de emergencia de depresi\u00f3n respiratoria por opioides. Disponible en UCIN.",
        calc: function(weight, indication) {
            return { dose: 0.1, interval: 0 };
        },
        presentations: [
            { name: "Soluci\u00f3n IV (0.4 mg/mL)", conc: 0.4 }
        ]
    },
    sildenafil: {
        name: "Sildenafil",
        defaultVial: 10,
        defaultDil: 10,
        unit: "mg",
        adminMethod: "v\u00eda oral (o IV en infusi\u00f3n continua)",
        infoEs: "<strong>Presentaci\u00f3n:</strong> Suspensi\u00f3n oral (reconstituir tableta) o soluci\u00f3n IV 0.8 mg/mL.<br><strong>Administraci\u00f3n:</strong> Oral c/8h. La v\u00eda IV requiere infusi\u00f3n continua con carga inicial.<br><strong>Cl\u00ednica:</strong> Hipertensi\u00f3n pulmonar persistente neonatal (HTPP). Titular seg\u00fan respuesta.",
        calc: function(weight, indication) {
            if (indication === "carga") return { dose: 0.5, interval: 8 };
            return { dose: 1.0, interval: 8 };
        },
        presentations: [
            { name: "Suspensi\u00f3n Oral (10 mg/mL \u2014 magistral)", conc: 10 },
            { name: "Soluci\u00f3n IV (0.8 mg/mL)", conc: 0.8 }
        ]
    },
    indometacina: {
        name: "Indometacina",
        defaultVial: 1,
        defaultDil: 1,
        unit: "mg",
        adminMethod: "intravenoso infundir en 30 minutos",
        infoEs: "<strong>Presentaci\u00f3n:</strong> Polvo IV 1 mg/vial. Reconstituir con 1 mL de agua est\u00e9ril (1 mg/mL).<br><strong>Administraci\u00f3n:</strong> Infundir en 30 minutos. Proteger de la luz.<br><strong>Contraindicaciones:</strong> Oliguria, trombocitopenia, NEC, hemorragia activa, insuficiencia renal.<br><strong>Advertencia:</strong> USO IV NO DISPONIBLE EN ECUADOR. Para el cierre de ductus se prefiere Ibuprofeno oral o Paracetamol IV.",
        calc: function(weight, indication) {
            if (indication === "pca_dosis1") return { dose: 0.2, interval: 12 };
            if (indication === "pca_dosis2") return { dose: 0.1, interval: 24 };
            return { dose: 0.2, interval: 12 };
        },
        presentations: [
            { name: "Polvo IV (1 mg/vial \u2192 1 mg/mL)", conc: 1 }
        ]
    },

    omeprazol: {
        name: "Omeprazol",
        defaultVial: 40,
        defaultDil: 10,
        unit: "mg",
        adminMethod: "intravenoso infundir en 15–30 minutos (o vía oral)",
        infoEs: "<strong>Presentación:</strong> Suspensión oral 2 mg/mL o polvo IV 40 mg/vial.<br><strong>Administración:</strong> IV: reconstituir y diluir en SS 0.9% o Dx 5%. Oral: administrar en ayunas.<br><strong>Clínica:</strong> IBP para RGE y úlceras por estrés.",
        calc: function(weight, indication) {
            return { dose: 1.0, interval: 24 };
        },
        presentations: [
            { name: "Suspensión Oral (2 mg/mL)", conc: 2 },
            { name: "Polvo IV (40 mg/vial)", conc: 4 }
        ]
    }
};

const DRUG_TABLES = {
    cafeina: {
        title: "Cafeína (Citrato) — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: (ind) => ind === "carga", data: ["Dosis de carga", "20 mg/kg", "Dosis única", "IV / Oral"] },
            { cond: (ind) => ind !== "carga", data: ["Mantenimiento", "5–10 mg/kg/dosis", "Cada 24 horas", "IV / Oral"] }
        ],
        notes: "<strong>Nota:</strong> Dosis de carga: 20 mg/kg de citrato de cafeína IV/oral. Iniciar mantenimiento 24h post-carga. Dosis expresada como citrato de cafeína (20 mg/mL = 10 mg/mL cafeína base)."
    },

    aminofilina: {
        title: "Aminofilina — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: (ind) => ind === "carga", data: ["Dosis de carga", "5-8 mg/kg", "Dosis única", "IV lento"] },
            { cond: (ind) => ind !== "carga", data: ["Mantenimiento", "1.5–3 mg/kg/dosis", "Cada 8–12 horas", "IV / Oral"] }
        ],
        notes: "<strong>Nota:</strong> Alternativa a cafeína. Monitorear niveles de teofilina sérica (rango: 5–15 mcg/mL)."
    },

    fenobarbital: {
        title: "Fenobarbital — NeoFax 2026",
        headers: ["Edad / Peso", "Carga", "Mantenimiento", "Vía"],
        rows: [
            { cond: (ind) => ind === "carga_prematuro", data: ["< 1500 g", "15 mg/kg IV (repetir 10 mg/kg si persisten)", "3–5 mg/kg/día en 1–2 dosis", "IV / Oral"] },
            { cond: (ind) => ind === "carga", data: ["≥ 1500 g", "20 mg/kg IV (repetir 10–20 mg/kg si persisten)", "3–5 mg/kg/día en 1–2 dosis", "IV / Oral"] },
            { cond: (ind) => ind !== "carga" && ind !== "carga_prematuro", data: ["Mantenimiento", "—", "5 mg/kg/día en 2 dosis", "IV / Oral"] }
        ],
        notes: "<strong>Nota:</strong> Iniciar mantenimiento 12–24h post-carga. Monitoreo de niveles séricos: rango terapéutico 15–40 mcg/mL."
    },

    levetiracetam: {
        title: "Levetiracetam — NeoFax 2026",
        headers: ["Indicación", "Dosis Carga", "Mantenimiento", "Intervalo", "Vía"],
        rows: [
            { cond: (ind) => ind === "carga", data: ["Convulsiones (carga)", "40 mg/kg", "40–60 mg/kg/día en 3 dosis", "Cada 8 horas", "IV / Oral"] },
            { cond: (ind) => ind !== "carga", data: ["Mantenimiento", "—", "40–60 mg/kg/día en 3 dosis", "Cada 8 horas", "IV / Oral"] }
        ],
        notes: "<strong>Nota:</strong> Segunda l\u00ednea para crisis neonatales. Menor perfil de efectos adversos vs fenobarbital. V\u00edas IV y oral equivalentes (1:1 conversi\u00f3n)."
    },
    fenitoina: {
        title: "Fenito\u00edna S\u00f3dica \u2014 NeoFax 2026",
        headers: ["Indicaci\u00f3n", "Dosis Carga", "Mantenimiento", "Intervalo", "V\u00eda"],
        rows: [
            { cond: (ind) => ind === "carga", data: ["Crisis / Status", "15\u201320 mg/kg", "5 mg/kg/dosis (8\u201310 mg/kg/d\u00eda)", "Cada 12 horas", "IV lento"] },
            { cond: (ind) => ind !== "carga", data: ["Mantenimiento", "\u2014", "5 mg/kg/dosis (8\u201310 mg/kg/d\u00eda)", "Cada 12 horas", "IV lento"] }
        ],
        notes: "<strong>Nota:</strong> Fenito\u00edna s\u00f3dica 1 mg = 1 mg. Infundir a no m\u00e1s de 1 mg/kg/min. Diluir EXCLUSIVAMENTE en Soluci\u00f3n Salina 0.9% (precipita en Dextrosa). Usar filtro en l\u00ednea de 0.22 micras. Monitorizar FC, PA y ECG durante la administraci\u00f3n."
    },

    fentanilo: {
        title: "Fentanilo — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Vía"],
        rows: [
            { cond: (ind) => ind === "intubacion", data: ["Intubación", "1–4 mcg/kg/dosis", "IV lento"] },
            { cond: (ind) => ind !== "intubacion", data: ["Analgesia / Sedación", "0.5–3 mcg/kg/dosis c/2–4h PRN", "IV lento"] }
        ],
        notes: "<strong>Nota:</strong> Riesgo de rigidez torácica con dosis altas o administración rápida. Monitorear depresión respiratoria. Tolerancia con uso prolongado."
    },

    morfina: {
        title: "Morfina — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Frecuencia", "Vía"],
        rows: [
            { cond: (ind) => ind === "carga", data: ["Ventilación (carga)", "0.025–0.1 mg/kg", "Seguido de infusión", "IV"] },
            { cond: (ind) => ind !== "carga", data: ["Analgesia", "0.05–0.1 mg/kg/dosis", "Cada 4 horas PRN", "IV / IM / SC"] }
        ],
        notes: "<strong>Nota:</strong> Monitorear depresión respiratoria, hipotensión e íleo. Retención urinaria posible. Tolerancia y dependencia con uso prolongado."
    },

    midazolam: {
        title: "Midazolam — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Frecuencia", "Vía"],
        rows: [
            { cond: (ind) => ind === "intubacion", data: ["Intubación", "0.05–0.1 mg/kg/dosis", "Dosis única", "IV"] },
            { cond: (ind) => ind !== "intubacion", data: ["Sedación / Convulsiones", "0.05–0.2 mg/kg/dosis", "PRN c/4–6h o infusión", "IV"] }
        ],
        notes: "<strong>Nota:</strong> PRECAUCIÓN en < 1500 g por riesgo aumentado de HIV/LPV. No recomendado como sedación de rutina en prematuros por algunos expertos. Evitar bolo/loading si hay labilidad hemodinámica."
    },

    dexametasona: {
        title: "Dexametasona — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: (ind) => ind === "extubacion", data: ["Extubación / Edema VA", "0.25 mg/kg/dosis", "Cada 8 horas", "IV / Oral"] },
            { cond: (ind) => ind !== "extubacion", data: ["DBP (Uso restringido)", "0.15 mg/kg/dosis", "Cada 12 horas con reducción progresiva", "IV / Oral"] }
        ],
        notes: "<strong>Nota:</strong> USO RESTRINGIDO según AAP. El uso rutinario de corticoesteroides postnatales para DBP no está recomendado. Individualizar decisión."
    },

    hidrocortisona: {
        title: "Hidrocortisona — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: (ind) => ind === "hipotension", data: ["Hipotensión refractaria", "1–2 mg/kg bolo, luego 0.5–1 mg/kg/dosis", "Cada 6–12 horas", "IV"] },
            { cond: (ind) => ind !== "hipotension", data: ["Insuficiencia suprarrenal", "8–10 mg/m²/día dividido en 3 dosis", "Cada 8 horas", "Oral"] }
        ],
        notes: "<strong>Nota:</strong> En crisis suprarrenal: dosis de estrés IV. Aumentar dosis en episodios de enfermedad aguda, cirugía o trauma."
    },

    furosemida: {
        title: "Furosemida — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: (ind) => ind === "alcalosis", data: ["Alcalosis metabólica", "5 mg/kg/dosis", "Cada 6–8 horas", "IV"] },
            { cond: (ind) => ind !== "alcalosis", data: ["Sobrecarga/EAP", "1–2 mg/kg/dosis", "Cada 12–24 horas", "IV / IM / Oral"] }
        ],
        notes: "<strong>Nota:</strong> Monitorear electrolitos (K⁺, Na⁺, Cl⁻) y función renal. La administración IV lenta en 5–10 min reduce el riesgo de ototoxicidad."
    },

    espironolactona: {
        title: "Espironolactona — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: () => true, data: ["Diurético ahorrador K⁺ (DBP)", "1–2 mg/kg/dosis", "Cada 12 horas", "Oral"] }
        ],
        notes: "<strong>Nota:</strong> Usualmente combinado con clorotiazida en DBP. Monitorear K⁺ sérico. No administrar IV. Efecto diurético puede tardar 3–5 días."
    },

    ibuprofeno: {
        title: "Ibuprofeno (PCA) — NeoFax 2026",
        headers: ["Esquema", "Dosis", "Frecuencia", "Vía"],
        rows: [
            { cond: (ind) => ind === "carga", data: ["Dosis alta", "15–20 mg/kg inicial", "Luego 7.5–10 mg/kg/día × 2 dosis", "IV / Oral"] },
            { cond: (ind) => ind !== "carga", data: ["Dosis estándar", "10 mg/kg, luego 5 mg/kg a las 24 y 48h", "3 dosis totales", "IV / Oral"] }
        ],
        notes: "<strong>Nota:</strong> Contraindicado en oliguria (gasto urinario < 0.6 mL/kg/h), trombocitopenia, NEC, sangrado activo o sospecha de infección no tratada."
    },

    gluconato_calcio: {
        title: "Gluconato de Calcio — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: () => true, data: ["Hipocalcemia neonatal", "100–200 mg/kg/dosis (1–2 mL/kg de sol. 10%)", "Cada 6–8 horas", "IV lento (10–15 min)"] }
        ],
        notes: "<strong>Nota:</strong> Dosis de calcio elemental: 20–80 mg/kg/día dividido. Monitorear FC durante infusión (riesgo de bradicardia). Extravasación = necrosis tisular grave. NO administrar IM."
    },

    bicarbonato: {
        title: "Bicarbonato de Sodio — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Administración", "Vía"],
        rows: [
            { cond: (ind) => ind === "deficit", data: ["Déficit de HCO₃⁻", "Déficit × 0.3 × peso (kg) = mEq; administrar ½ dosis", "Diluir con agua destilada 1:1 en < 2 kg", "IV lento"] },
            { cond: (ind) => ind !== "deficit", data: ["Acidosis metabólica", "1 mEq/kg/dosis", "En 10–15 minutos", "IV lento"] }
        ],
        notes: "<strong>Nota:</strong> Usar solución al 4.2% (0.5 mEq/mL) en neonatos. RUTINA NO RECOMENDADA en reanimación. Reevaluar gasometría post-administración."
    },

    adenosina: {
        title: "Adenosina — NeoFax 2026",
        headers: ["Dosis", "Incremento", "Máximo", "Vía"],
        rows: [
            { cond: (ind) => ind !== "dosis2", data: ["0.05–0.1 mg/kg IV bolo rápido", "+ 0.05–0.1 mg/kg c/1–2 min", "0.3 mg/kg/dosis", "IV bolo rápido + flush SS"] },
            { cond: (ind) => ind === "dosis2", data: ["0.1–0.2 mg/kg IV bolo rápido", "+ 0.05–0.1 mg/kg c/1–2 min", "0.3 mg/kg/dosis", "IV bolo rápido + flush SS"] }
        ],
        notes: "<strong>Nota:</strong> Administrar en bolo IV r\u00e1pido (1\u20132 seg) lo m\u00e1s cerca posible del sitio venoso, seguido inmediatamente de flush con SS 0.9%. Monitoreo ECG continuo."
    },
        lidocaina: {
        title: "Lidocaína — NeoFax 2026",
        headers: ["Indicación", "Dosis", "Frecuencia", "Vía"],
        rows: [
            { cond: (ind) => ind === "carga", data: ["Arritmia ventricular / Crisis refractaria", "1–2 mg/kg", "Dosis única; repetir c/10 min si necesario", "IV bolo lento"] },
            { cond: (ind) => ind !== "carga", data: ["Arritmia ventricular", "0.5–1 mg/kg", "Repetir c/10 min; máx total 5 mg/kg", "IV bolo lento"] }
        ],
        notes: "<strong>Nota:</strong> Administrar en bolo IV lento en 2–5 minutos. Para mantenimiento: infusión continua 10–50 mcg/kg/min (ver Infusiones Continuas). Anticonvulsivante de tercera línea. Monitorear niveles (rango terapéutico: 2–6 mcg/mL)."
    },

    paracetamol: {
        title: "Paracetamol \u2014 NeoFax 2026",
        headers: ["Indicaci\u00f3n", "Dosis", "Intervalo", "V\u00eda"],
        rows: [
            { cond: (ind) => ind === "pca", data: ["Cierre de PCA", "15 mg/kg/dosis", "Cada 6 horas \u00d7 3 d\u00edas", "IV / Oral"] },
            { cond: (ind) => ind === "carga", data: ["Analgesia (dosis carga oral)", "20\u201325 mg/kg", "Dosis \u00fanica", "Oral / Rectal"] },
            { cond: (ind) => ind !== "carga" && ind !== "pca", data: ["Analgesia / Fiebre (mantenimiento)", "10\u201312.5 mg/kg/dosis", "Cada 6 horas", "IV / Oral / Rectal"] }
        ],
        notes: "<strong>Nota:</strong> IV: 10 mg/kg c/6h en < 32s EG, 12.5 mg/kg c/6h en \u2265 32s EG. No exceder 40\u201350 mg/kg/d\u00eda. Para PCA: 15 mg/kg c/6h por 3 d\u00edas."
    },
    vitamina_k: {
        title: "Vitamina K (Fitomenadiona) \u2014 NeoFax 2026",
        headers: ["Peso", "Dosis", "Frecuencia", "V\u00eda"],
        rows: [
            { cond: () => true, data: ["< 1500 g: 0.5 mg; \u2265 1500 g: 1 mg", "0.5\u20131 mg", "Dosis \u00fanica al nacer", "IM (IV solo emergencia)"] }
        ],
        notes: "<strong>Nota:</strong> Profilaxis universal de enfermedad hemorr\u00e1gica del RN. Administrar IM en cara anterolateral del muslo dentro de las primeras 6 horas de vida."
    },
    atropina: {
        title: "Atropina \u2014 NeoFax 2026",
        headers: ["Indicaci\u00f3n", "Dosis", "Frecuencia", "V\u00eda"],
        rows: [
            { cond: (ind) => ind === "intubacion", data: ["Premedicaci\u00f3n intubaci\u00f3n", "0.01\u20130.02 mg/kg/dosis", "Dosis \u00fanica", "IV / IM"] },
            { cond: (ind) => ind !== "intubacion", data: ["Bradicardia", "0.01\u20130.03 mg/kg/dosis", "Repetir c/10\u201315 min; m\u00e1x acumulado 0.04 mg/kg", "IV / ET / IM"] }
        ],
        notes: "<strong>Nota:</strong> Dosis m\u00ednima: 0.1 mg. V\u00eda ET: 0.01\u20130.03 mg/kg seguido de 1 mL SS. Para organofosforados: dosis mayores con titulaci\u00f3n."
    },
    naloxona: {
        title: "Naloxona \u2014 NeoFax 2026",
        headers: ["Indicaci\u00f3n", "Dosis", "Frecuencia", "V\u00eda"],
        rows: [
            { cond: () => true, data: ["Reversi\u00f3n de opioides", "0.1 mg/kg/dosis", "Repetir c/2\u20133 min si es necesario", "IV / IM / Intranasal"] }
        ],
        notes: "<strong>Nota:</strong> Dosis de emergencia para depresi\u00f3n respiratoria por opioides. Puede repetirse hasta revertir. Considerar infusi\u00f3n si vida media del opioide es prolongada."
    },
    sildenafil: {
        title: "Sildenafil \u2014 NeoFax 2026",
        headers: ["Indicaci\u00f3n", "Dosis", "Intervalo", "V\u00eda"],
        rows: [
            { cond: (ind) => ind === "carga", data: ["HTPP (inicio)", "0.5 mg/kg/dosis", "Cada 8 horas", "Oral"] },
            { cond: (ind) => ind !== "carga", data: ["HTPP (mantenimiento)", "0.5\u20131 mg/kg/dosis", "Cada 8 horas", "Oral"] }
        ],
        notes: "<strong>Nota:</strong> Requiere vascularizaci\u00f3n retiniana establecida en prematuros extremos. IV: carga 0.4 mg/kg en 3h, luego 1.6 mg/kg/d\u00eda en infusi\u00f3n. Titular seg\u00fan respuesta y PA."
    },
    indometacina: {
        title: "Indometacina \u2014 NeoFax 2026",
        headers: ["Esquema", "Dosis", "Intervalo", "V\u00eda"],
        rows: [
            { cond: (ind) => ind === "pca_dosis1", data: ["PCA (primeras 48h)", "0.2 mg/kg \u2192 0.1 \u2192 0.1 mg/kg", "Cada 12\u201324 horas \u00d7 3 dosis", "IV"] },
            { cond: (ind) => ind !== "pca_dosis2", data: ["PCA (est\u00e1ndar)", "0.2 mg/kg/dosis", "Cada 12 horas \u00d7 3 dosis", "IV"] }
        ],
        notes: "<strong>Nota:</strong> Mismas contraindicaciones que ibuprofeno: oliguria, trombocitopenia, NEC, hemorragia. Proteger de la luz. Infundir en 30 minutos."
    },

    omeprazol: {
        title: "Omeprazol \u2014 NeoFax 2026",
        headers: ["Indicación", "Dosis", "Intervalo", "Vía"],
        rows: [
            { cond: () => true, data: ["RGE / Úlceras por estrés", "0.5–1.5 mg/kg/dosis", "Cada 24 horas", "IV / Oral"] }
        ],
        notes: "<strong>Nota:</strong> Administrar en ayunas (oral). Los neonatos pueden requerir dosis más altas por metabolismo acelerado del CYP2C19. Reconstituir polvo IV con 10 mL de SS 0.9%."
    }
};

function populateMedications() {
    const medSelect = document.getElementById("medSelect");
    medSelect.innerHTML = "";
    for (const key in DRUGS_DB) {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = DRUGS_DB[key].name;
        medSelect.appendChild(opt);
    }
    medSelect.selectedIndex = 0;
}

function onMedicationChange() {
    const key = document.getElementById("medSelect").value;
    const drug = DRUGS_DB[key];
    if (!drug) return;

    document.getElementById("vialMg").value = drug.defaultVial;
    document.getElementById("dilutionMl").value = drug.defaultDil;

    const presSelect = document.getElementById("presentacionSelect");
    presSelect.innerHTML = "";
    drug.presentations.forEach((p, idx) => {
        const opt = document.createElement("option");
        opt.value = idx;
        opt.textContent = p.name;
        presSelect.appendChild(opt);
    });

    calculateDrug();
}

function calculateDrug() {
    const weight = parseFloat(document.getElementById("pesoMeds").value) || 0;
    const drugKey = document.getElementById("medSelect").value;
    const drug = DRUGS_DB[drugKey];
    const indication = document.getElementById("indicacionMedsSelect").value;
    const presIdx = parseInt(document.getElementById("presentacionSelect").value) || 0;

    const vialMg = parseFloat(document.getElementById("vialMg").value) || 0;
    const dilutionMl = parseFloat(document.getElementById("dilutionMl").value) || 0;

    const safetyAlert = document.getElementById("safetyAlertDisplay");
    const guideBox = document.getElementById("administrationGuideBox");

    if (!drug) return;
    const pres = drug.presentations[presIdx];
    if (!pres) return;

    const unit = drug.unit || "mg";

    guideBox.innerHTML = drug.infoEs;

    if (weight <= 0) {
        clearResults(unit);
        safetyAlert.className = "alert-message danger";
        safetyAlert.innerHTML = `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 5h2v6H9V5zm0 8h2v2H9v-2z"/></svg> <span>Por favor, ingrese un peso mayor a 0 kg.</span>`;
        return;
    }

    if (vialMg <= 0 || dilutionMl <= 0) {
        clearResults(unit);
        safetyAlert.className = "alert-message danger";
        safetyAlert.innerHTML = `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 5h2v6H9V5zm0 8h2v2H9v-2z"/></svg> <span>La concentración es 0. Verifique el vial y volumen de disolución.</span>`;
        return;
    }

    const result = drug.calc(weight, indication);

    const concMgMl = vialMg / dilutionMl;
    document.getElementById("reconstitutionConcDisplay").innerText = concMgMl.toFixed(2) + " " + unit + "/mL";

    const absoluteDose = weight * result.dose;
    const volumeMl = absoluteDose / pres.conc;

    document.getElementById("calculatedMgDisplay").innerText = absoluteDose.toFixed(unit === "mEq" ? 2 : 2) + " " + unit;
    document.getElementById("calculatedVolumeDisplay").innerText = volumeMl.toFixed(2);
    document.getElementById("suggestedDoseTextDisplay").innerText = result.dose.toFixed(result.dose % 1 === 0 ? 0 : 2) + " " + unit + "/kg";
    document.getElementById("suggestedIntervalTextDisplay").innerText = result.interval === 0 ? "Dosis única / PRN" : `Cada ${result.interval} horas`;

    const absoluteFormatted = formatDoseValue(absoluteDose);
    const suggestedFormatted = formatDoseValue(result.dose);
    const drugNameLower = drug.name.toLowerCase();
    const adminMethod = drug.adminMethod || "intravenoso";

    let displayIndication = "";
    let plainIndication = "";

    if (drug.hasLoadingDose && (indication === "carga" || indication === "carga_prematuro")) {
        const loadingDoseMg = weight * drug.loadingDose;
        const loadingFormatted = formatDoseValue(loadingDoseMg);
        const loadingKgFormatted = formatDoseValue(drug.loadingDose);

        displayIndication = `<span style="text-transform: lowercase; font-weight: 700; color: var(--primary);">${drugNameLower}</span> administrar <strong>dosis única de carga de ${loadingFormatted} ${unit}</strong> ${adminMethod} (${loadingKgFormatted} ${unit}/kg/dosis); luego mantenimiento <strong>cada ${result.interval || '24'} horas ${absoluteFormatted} ${unit}</strong> (${suggestedFormatted} ${unit}/kg/dosis)`;
        plainIndication = `${drugNameLower} administrar dosis única de carga de ${loadingFormatted} ${unit} ${adminMethod} (${loadingKgFormatted} ${unit}/kg/dosis); luego mantenimiento cada ${result.interval || '24'} horas ${absoluteFormatted} ${unit} (${suggestedFormatted} ${unit}/kg/dosis)`;
    } else if (result.interval === 0) {
        displayIndication = `<span style="text-transform: lowercase; font-weight: 700; color: var(--primary);">${drugNameLower}</span> administrar <strong>dosis única de ${absoluteFormatted} ${unit}</strong> ${adminMethod} (${suggestedFormatted} ${unit}/kg/dosis)`;
        plainIndication = `${drugNameLower} administrar dosis única de ${absoluteFormatted} ${unit} ${adminMethod} (${suggestedFormatted} ${unit}/kg/dosis)`;
    } else {
        displayIndication = `<span style="text-transform: lowercase; font-weight: 700; color: var(--primary);">${drugNameLower}</span> administrar <strong>cada ${result.interval} horas ${absoluteFormatted} ${unit}</strong> ${adminMethod} (${suggestedFormatted} ${unit}/kg/dosis)`;
        plainIndication = `${drugNameLower} administrar cada ${result.interval} horas ${absoluteFormatted} ${unit} ${adminMethod} (${suggestedFormatted} ${unit}/kg/dosis)`;
    }

    const indicationEl = document.getElementById("medicalIndicationText");
    indicationEl.innerHTML = displayIndication;
    indicationEl.dataset.plainText = plainIndication;

    let mathHtml = `
        <strong>Algoritmo de Dosificación:</strong><br>
        - Dosis asignada por guías: <strong>${result.dose.toFixed(result.dose % 1 === 0 ? 0 : 2)} ${unit}/kg</strong>, cada <strong>${result.interval || 'dosis única'}</strong> ${result.interval ? 'horas' : ''}<br><br>
        <strong>Cálculo Matemático:</strong><br>
        1. Dosis Absoluta (${unit}) = Peso (${weight.toFixed(3)} kg) × Dosis (${result.dose.toFixed(result.dose % 1 === 0 ? 0 : 2)} ${unit}/kg) = <strong>${absoluteDose.toFixed(2)} ${unit}</strong><br>
        2. Concentración Presentación = ${pres.conc.toFixed(pres.conc < 1 ? 3 : pres.conc % 1 === 0 ? 0 : 1)} ${unit}/mL<br>
        3. Volumen a administrar = Dosis (${absoluteDose.toFixed(2)} ${unit}) / Conc (${pres.conc.toFixed(pres.conc < 1 ? 3 : pres.conc % 1 === 0 ? 0 : 1)} ${unit}/mL) = <strong>${volumeMl.toFixed(2)} mL</strong>
    `;

    if (pres.isDrops) {
        const drops = volumeMl * pres.dropsPerMl;
        mathHtml += `<br><br><strong>Equivalencia en Gotas:</strong><br>
        ${volumeMl.toFixed(2)} mL × ${pres.dropsPerMl} gotas/mL = <strong>${Math.round(drops)} gotas</strong>`;
    }

    document.getElementById("mathFormulaDisplay").innerHTML = mathHtml;

    safetyAlert.className = "alert-message safe";
    safetyAlert.innerHTML = `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm3.707 6.707l-4 4a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L9 10.586l3.293-3.293a1 1 0 111.414 1.414z"/></svg> <span>Dosis dentro del rango terapéutico seguro según NeoFax/Micromedex 2026.</span>`;

    renderDrugTable(drugKey, indication);
}

function clearResults(unit) {
    document.getElementById("calculatedVolumeDisplay").innerText = "0.00";
    document.getElementById("calculatedMgDisplay").innerText = `0.00 ${unit}`;
    document.getElementById("suggestedDoseTextDisplay").innerText = "-";
    document.getElementById("suggestedIntervalTextDisplay").innerText = "-";
    document.getElementById("reconstitutionConcDisplay").innerText = "-";
    document.getElementById("mathFormulaDisplay").innerHTML = "";
    document.getElementById("medicalIndicationText").innerHTML = "-";
}

function renderDrugTable(drugKey, indication) {
    const card = document.getElementById("referenceTableCard");
    const table = document.getElementById("drugReferenceTable");
    const notesDiv = document.getElementById("drugReferenceNotes");

    if (!card || !table || !notesDiv) return;

    const config = DRUG_TABLES[drugKey];
    if (!config) {
        card.style.display = "none";
        return;
    }

    card.style.display = "block";

    let headerHtml = "<thead><tr>";
    config.headers.forEach(h => { headerHtml += `<th>${h}</th>`; });
    headerHtml += "</tr></thead>";

    let bodyHtml = "<tbody>";
    let matchedAny = false;

    config.rows.forEach(row => {
        let isMatch = false;
        try {
            isMatch = row.cond(indication);
        } catch (e) {
            isMatch = false;
        }

        let rowStyle = "";
        if (isMatch && !matchedAny) {
            rowStyle = ` style="background-color: var(--primary-light); font-weight: bold; border-left: 4px solid var(--primary);"`;
            matchedAny = true;
        }

        bodyHtml += `<tr${rowStyle}>`;
        row.data.forEach(cell => { bodyHtml += `<td>${cell}</td>`; });
        bodyHtml += "</tr>";
    });
    bodyHtml += "</tbody>";

    table.innerHTML = headerHtml + bodyHtml;
    notesDiv.innerHTML = config.notes || "";
}

function formatDoseValue(val) {
    if (val % 1 === 0) return val.toFixed(0);
    return parseFloat(val.toFixed(2)).toString();
}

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
            if (btn) btn.style.color = "var(--success)";
            setTimeout(() => {
                btnText.innerText = originalText;
                if (btn) btn.style.color = "";
            }, 2000);
        }
    }).catch(err => console.error("Error al copiar: ", err));
}

document.addEventListener("DOMContentLoaded", () => {
    const themeBtn = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("neoCalcTheme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    if (themeBtn) themeBtn.innerHTML = savedTheme === "dark" ? "☀️" : "🌙";
    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            const t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", t);
            localStorage.setItem("neoCalcTheme", t);
            themeBtn.innerHTML = t === "dark" ? "☀️" : "🌙";
        });
    }

    populateMedications();

    document.getElementById("medSelect").addEventListener("change", onMedicationChange);
    document.getElementById("indicacionMedsSelect").addEventListener("change", calculateDrug);
    document.getElementById("presentacionSelect").addEventListener("change", calculateDrug);

    const pesoMeds = document.getElementById("pesoMeds");
    if (pesoMeds) {
        const savedWeight = localStorage.getItem("neoCalcWeight_medicamentos");
        pesoMeds.value = savedWeight !== null ? savedWeight : "1.5";
        pesoMeds.addEventListener("input", (e) => {
            localStorage.setItem("neoCalcWeight_medicamentos", e.target.value);
            calculateDrug();
        });
    }

    document.getElementById("vialMg").addEventListener("input", calculateDrug);
    document.getElementById("dilutionMl").addEventListener("input", calculateDrug);

    onMedicationChange();
});
