/**
 * NeoCalc IESS — Módulo de Fórmulas Lácteas (Base de Datos y Lógica)
 * Contiene el catálogo de marcas en Ecuador, composición, diluciones y buscador.
 */

// Base de datos de productos comerciales de fórmulas lácteas en Ecuador
const FORMULAS_DB = [
    // --- NESTLÉ ---
    {
        id: "nan_optipro_1",
        name: "NAN Optipro 1",
        brand: "Nestlé",
        type: "inicio",
        stage: "1 (0-6 meses)",
        presentation: "Lata 400g / 900g",
        highlights: ["HMO (2'-FL)", "Proteína Optipro", "L. reuteri", "DHA/ARA"],
        proteins: "Relación suero/caseína 70/30 (Suero desmineralizado)",
        carbs: "100% Lactosa",
        fats: "Mezcla de aceites vegetales (sin aceite de palma), DHA, ARA",
        dilution: "1 medida rasa (approx. 4.3g) por cada 1 oz (30 mL) de agua hervida tibia. Distribución calórica regular: 20 kcal/oz.",
        image: "ARCHIVOS/formulas/nan_optipro.png"
    },
    {
        id: "nan_optipro_2",
        name: "NAN Optipro 2",
        brand: "Nestlé",
        type: "continuacion",
        stage: "2 (6-12 meses)",
        presentation: "Lata 400g / 900g",
        highlights: ["Proteína Optipro", "L. reuteri", "Inmunonutrientes (Hierro, Zinc)", "DHA/ARA"],
        proteins: "Relación suero/caseína 60/40",
        carbs: "Lactosa y Maltodextrina",
        fats: "Mezcla de aceites vegetales (sin aceite de palma) con DHA y ARA",
        dilution: "1 medida rasa (approx. 4.63g) por cada 1 oz (30 mL) de agua. 20 kcal/oz.",
        image: "ARCHIVOS/formulas/nan_optipro.png"
    },
    {
        id: "nan_optipro_3",
        name: "NAN 3",
        brand: "Nestlé",
        type: "crecimiento",
        stage: "3 (1-3 años)",
        presentation: "Lata 400g / 900g / 1.2kg",
        highlights: ["L. reuteri", "HMO (2'-FL & DFL)", "Hierro, Calcio, Vitamina D"],
        proteins: "Relación suero/caseína 50/50",
        carbs: "Lactosa y Maltodextrina",
        fats: "Aceites vegetales enriquecidos con Omega 3 y 6",
        dilution: "1 medida rasa (approx. 4.6g) por cada 1 oz (30 mL) de agua. Aporte de micronutrientes para el crecimiento.",
        image: "ARCHIVOS/formulas/nan_optipro.png"
    },
    {
        id: "nan_ar",
        name: "NAN A.R.",
        brand: "Nestlé",
        type: "antireflujo",
        stage: "0-12 meses",
        presentation: "Lata 400g",
        highlights: ["Almidón de papa pregelatinizado (espesante)", "L. reuteri", "Proteína OPTIPRO parcialmente hidrolizada"],
        proteins: "100% Proteína de suero parcialmente hidrolizada (fácil digestión)",
        carbs: "Lactosa y Almidón de papa (espesante natural sensible al pH ácido)",
        fats: "Aceites vegetales (girasol, coco, canola), DHA y ARA",
        dilution: "1 medida rasa (4.3g) por cada 1 oz (30 mL) de agua. Requiere preparación con agua tibia para disolver el almidón.",
        image: "ARCHIVOS/formulas/nan_optipro.png"
    },
    {
        id: "nan_confort",
        name: "NAN Confort Total",
        brand: "Nestlé",
        type: "confort",
        stage: "0-12 meses",
        presentation: "Lata 400g / 800g",
        highlights: ["Proteína parcialmente hidrolizada", "Bajo contenido de lactosa", "L. reuteri", "GOS/FOS"],
        proteins: "100% Proteína de suero de leche parcialmente hidrolizada",
        carbs: "Maltodextrina y baja lactosa (~30%) para reducir la fermentación y gases",
        fats: "Mezcla de aceites vegetales sin aceite de palma, DHA/ARA",
        dilution: "1 medida rasa (4.4g) por cada 1 oz (30 mL) de agua. Indicada para cólicos, gases y estreñimiento funcional.",
        image: "ARCHIVOS/formulas/nan_optipro.png"
    },
    {
        id: "nan_sin_lactosa",
        name: "NAN Sin Lactosa",
        brand: "Nestlé",
        type: "sin_lactosa",
        stage: "0-12 meses o más",
        presentation: "Lata 400g",
        highlights: ["100% Libre de Lactosa", "L. reuteri", "DHA/ARA", "Nucleótidos"],
        proteins: "Proteína de suero de leche y caseína soluble",
        carbs: "100% Maltodextrina (fácil absorción intestinal)",
        fats: "Aceites vegetales con DHA y ARA para desarrollo neurológico",
        dilution: "1 medida rasa (4.3g) por cada 1 oz (30 mL) de agua. Indicado para intolerancia primaria/secundaria y diarrea post-enteritis.",
        image: "ARCHIVOS/formulas/nan_optipro.png"
    },
    {
        id: "prenan",
        name: "PreNAN",
        brand: "Nestlé",
        type: "prematuros",
        stage: "Pretérmino / Bajo Peso",
        presentation: "Lata 400g",
        highlights: ["Alta densidad calórica (24 kcal/oz)", "TCM (Triglicéridos de Cadena Media)", "Relación Calcio/Fósforo óptima"],
        proteins: "Proteína de suero y caseína parcialmente hidrolizada",
        carbs: "Lactosa y Maltodextrina (60/40)",
        fats: "30% TCM para rápida absorción energética, aceites vegetales, DHA, ARA",
        dilution: "Dilución estándar: 1 medida rasa (5.37g) por cada 1 oz (30 mL) de agua. Proporciona 80 kcal/100 mL.",
        image: "ARCHIVOS/formulas/pre_can.png"
    },
    {
        id: "alfare",
        name: "Alfaré",
        brand: "Nestlé",
        type: "hidrolizadas",
        stage: "0-12 meses (Fórmula Especial)",
        presentation: "Lata 400g",
        highlights: ["100% Hidrolizado Extenso de Suero", "50% TCM", "Sin Lactosa ni Gluten", "Antiinflamatorio intestinal"],
        proteins: "100% Proteína de suero extensamente hidrolizada (péptidos muy cortos e hipoalergénicos)",
        carbs: "100% Maltodextrina (sin lactosa)",
        fats: "50% TCM, 50% aceites vegetales de fácil absorción",
        dilution: "1 medida rasa (4.5g) por cada 1 oz (30 mL) de agua. Indicado para alergia a la proteína de la leche de vaca (APLV) y malabsorción severa.",
        image: "ARCHIVOS/formulas/alfare_special.png"
    },
    {
        id: "nestogeno_1",
        name: "Nestógeno 1",
        brand: "Nestlé",
        type: "inicio",
        stage: "1 (0-6 meses)",
        presentation: "Lata 400g / 800g",
        highlights: ["L. reuteri", "Fórmula clásica económica", "Minerales y Vitaminas"],
        proteins: "Proteína de suero de leche y caseína soluble",
        carbs: "Lactosa y Maltodextrina",
        fats: "Aceites vegetales de soya y coco",
        dilution: "1 medida rasa (4.4g) por cada 1 oz (30 mL) de agua. Línea tradicional de Nestlé en Ecuador.",
        image: "ARCHIVOS/formulas/nan_optipro.png"
    },
    {
        id: "nestogeno_2",
        name: "Nestógeno 2",
        brand: "Nestlé",
        type: "continuacion",
        stage: "2 (6-12 meses)",
        presentation: "Lata 400g / 800g",
        highlights: ["L. reuteri", "Hierro y Zinc reforzados", "Económica"],
        proteins: "Relación suero/caseína estándar",
        carbs: "Lactosa y Maltodextrina",
        fats: "Aceites vegetales",
        dilution: "1 medida rasa (4.7g) por cada 1 oz (30 mL) de agua.",
        image: "ARCHIVOS/formulas/nan_optipro.png"
    },

    // --- ABBOTT ---
    {
        id: "similac_hmo_1",
        name: "Similac 1 con HMO",
        brand: "Abbott",
        type: "inicio",
        stage: "1 (0-6 meses)",
        presentation: "Lata 400g / 850g",
        highlights: ["2'-FL HMO", "Nucleótidos", "Sin aceite de palma", "Luteína, DHA y ARA"],
        proteins: "Relación suero/caseína 50/50",
        carbs: "100% Lactosa",
        fats: "Mezcla de aceites vegetales (girasol de alto oleico, coco, soya), sin oleína de palma",
        dilution: "1 medida rasa (8.3g de polvo) por cada 2 oz (60 mL) de agua. Equivalente a 1 cucharada por cada 2 onzas.",
        image: "ARCHIVOS/formulas/similac_hmo.png"
    },
    {
        id: "similac_hmo_2",
        name: "Similac 2 con HMO",
        brand: "Abbott",
        type: "continuacion",
        stage: "2 (6-12 meses)",
        presentation: "Lata 400g / 850g",
        highlights: ["HMO 2'-FL", "Nutrientes Eye-Q (Luteína, DHA)", "Sin aceite de palma"],
        proteins: "Proteína de leche intacta",
        carbs: "Lactosa y Maltodextrina",
        fats: "Girasol, coco y soya (fácil absorción de calcio)",
        dilution: "1 medida rasa por cada 2 oz (60 mL) de agua.",
        image: "ARCHIVOS/formulas/similac_hmo.png"
    },
    {
        id: "similac_3",
        name: "Similac 3 (Gain)",
        brand: "Abbott",
        type: "crecimiento",
        stage: "3 (1-3 años)",
        presentation: "Lata 400g / 900g / 1.6kg",
        highlights: ["HMO 2'-FL", "Probióticos y Prebióticos", "Eye-Q Plus"],
        proteins: "Proteínas de leche intacta enriquecida",
        carbs: "Lactosa, Maltodextrina y Sacarosa en baja cantidad",
        fats: "Mezcla de aceites vegetales sin aceite de palma",
        dilution: "1 medida rasa por cada 2 oz (60 mL) de agua.",
        image: "ARCHIVOS/formulas/similac_hmo.png"
    },
    {
        id: "similac_total_comfort",
        name: "Similac Total Comfort",
        brand: "Abbott",
        type: "confort",
        stage: "0-12 meses",
        presentation: "Lata 360g / 820g",
        highlights: ["Proteína de suero parcialmente hidrolizada", "Muy baja lactosa (<2%)", "HMO (2'-FL)", "Fácil digestión"],
        proteins: "100% Proteína de suero parcialmente hidrolizada de leche de vaca",
        carbs: "100% Maltodextrina (ideal para digestión sensible o gases)",
        fats: "Sin aceite de palma, rica en DHA y ARA",
        dilution: "1 medida rasa por cada 2 oz (60 mL) de agua hervida tibia. Reduce cólicos por digestión de lactosa intacta.",
        image: "ARCHIVOS/formulas/similac_hmo.png"
    },
    {
        id: "similac_sensitive",
        name: "Similac Sensitive / LF",
        brand: "Abbott",
        type: "sin_lactosa",
        stage: "0-12 meses",
        presentation: "Lata 400g / 820g",
        highlights: ["100% Libre de Lactosa", "HMO (2'-FL)", "DHA/Luteína", "Salud Digestiva"],
        proteins: "Aislado de proteína de leche intacta desprovista de lactosa",
        carbs: "100% Maltodextrina",
        fats: "Mezcla sin aceite de palma con ácidos grasos esenciales",
        dilution: "1 medida rasa por cada 2 oz (60 mL) de agua tibia.",
        image: "ARCHIVOS/formulas/similac_hmo.png"
    },
    {
        id: "similac_alimentum",
        name: "Similac Alimentum",
        brand: "Abbott",
        type: "hidrolizadas",
        stage: "0-12 meses (Fórmula Especial)",
        presentation: "Lata 400g",
        highlights: ["Caseína Extensamente Hidrolizada", "Contiene TCM", "Sin Lactosa", "Hipoalergénico de acción rápida"],
        proteins: "Proteína de caseína intensamente hidrolizada (péptidos ultra-reducidos e hipoalergénicos)",
        carbs: "Maltodextrina y almidón de maíz modificado",
        fats: "33% TCM para fácil absorción intestinal, aceites de soya y girasol",
        dilution: "1 medida rasa por cada 2 oz (60 mL) de agua tibia. Indicado para APLV severa y síndromes de malabsorción.",
        image: "ARCHIVOS/formulas/alfare_special.png"
    },
    {
        id: "similac_special_care",
        name: "Similac Special Care 24",
        brand: "Abbott",
        type: "prematuros",
        stage: "Pretérmino Hospitalario",
        presentation: "Frasco Líquido Listo para Usar",
        highlights: ["24 kcal/oz", "Listo para usar (estéril)", "Alto Calcio y Fósforo", "TCM elevados"],
        proteins: "Relación suero/caseína 60/40 (proteínas intactas de alta calidad)",
        carbs: "50% Lactosa, 50% Maltodextrina",
        fats: "50% TCM, 50% aceites vegetales con DHA y ARA",
        dilution: "No requiere preparación. Producto líquido estéril de uso hospitalario en UCIN para prematuros extremos.",
        image: "ARCHIVOS/formulas/pre_can.png"
    },

    // --- MEAD JOHNSON (RECKITT) ---
    {
        id: "enfamil_premium_1",
        name: "Enfamil Premium 1",
        brand: "Mead Johnson",
        type: "inicio",
        stage: "1 (0-6 meses)",
        presentation: "Lata 400g / 900g",
        highlights: ["DHA y ARA clínicos", "Prebióticos GOS/FOS", "MFGM (Membrana del Glóbulo de Grasa Láctea)", "Desarrollo cognitivo"],
        proteins: "Relación suero/caseína 60/40",
        carbs: "100% Lactosa",
        fats: "Aceites vegetales enriquecidos con MFGM, DHA y ARA",
        dilution: "1 medida rasa (4.4g) por cada 1 oz (30 mL) de agua tibia. 20 kcal/oz.",
        image: "ARCHIVOS/formulas/enfamil_premium.png"
    },
    {
        id: "enfamil_premium_2",
        name: "Enfamil Premium 2",
        brand: "Mead Johnson",
        type: "continuacion",
        stage: "2 (6-12 meses)",
        presentation: "Lata 400g / 900g",
        highlights: ["MFGM", "DHA/ARA", "Doble fibra prebiótica", "Soporte inmunológico"],
        proteins: "Proteína láctea intacta",
        carbs: "Lactosa y Maltodextrina",
        fats: "Aceites vegetales con DHA y ARA",
        dilution: "1 medida rasa (4.8g) por cada 1 oz (30 mL) de agua.",
        image: "ARCHIVOS/formulas/enfamil_premium.png"
    },
    {
        id: "enfamil_confort",
        name: "Enfamil Confort",
        brand: "Mead Johnson",
        type: "confort",
        stage: "0-12 meses",
        presentation: "Lata 400g / 900g",
        highlights: ["Proteína parcialmente hidrolizada", "Baja lactosa (80% reducida)", "Fácil digestión en 24 horas"],
        proteins: "60% Proteína de suero y 40% caseína parcialmente hidrolizada",
        carbs: "Lactosa (20%) y Maltodextrina (80%)",
        fats: "Mezcla de aceites vegetales con DHA y ARA",
        dilution: "1 medida rasa por cada 1 oz (30 mL) de agua tibia. Clínicamente probado para reducir cólicos y llanto.",
        image: "ARCHIVOS/formulas/enfamil_premium.png"
    },
    {
        id: "nutramigen_lgg",
        name: "Nutramigen LGG",
        brand: "Mead Johnson",
        type: "hidrolizadas",
        stage: "0-12 meses (Especial)",
        presentation: "Lata 357g",
        highlights: ["Probiótico Lactobacillus rhamnosus GG (LGG)", "Caseína Extensamente Hidrolizada", "Acelera adquisición de tolerancia a la leche", "Sin Lactosa"],
        proteins: "100% Proteína de caseína intensamente hidrolizada (hipoalergénica)",
        carbs: "100% Jarabe de glucosa sólido (sin lactosa)",
        fats: "Aceites vegetales de soya, coco y girasol alto oleico, DHA y ARA",
        dilution: "1 medida rasa (4.5g) por cada 1 oz (30 mL) de agua tibia. Indicada para APLV con beneficios inmunológicos del LGG.",
        image: "ARCHIVOS/formulas/alfare_special.png"
    },

    // --- ALULA (ASPEN / WYETH) ---
    {
        id: "alula_gold_1",
        name: "Alula Gold 1",
        brand: "Alula",
        type: "inicio",
        stage: "1 (0-6 meses)",
        presentation: "Lata 400g / 900g",
        highlights: ["Nutri-Absorb", "Alfa-lactoalbúmina", "DHA y ARA", "Prebióticos GOS/FOS"],
        proteins: "Relación suero/caseína modificada con mayor porcentaje de alfa-lactoalbúmina",
        carbs: "100% Lactosa",
        fats: "Grasas vegetales de fácil digestión, DHA, ARA, sin exceso de palmítico",
        dilution: "1 medida rasa por cada 2 oz (60 mL) de agua tibia (medida doble). Consultar tabla de Alula.",
        image: "ARCHIVOS/formulas/alula_gold.png"
    },
    {
        id: "alula_gold_2",
        name: "Alula Gold 2",
        brand: "Alula",
        type: "continuacion",
        stage: "2 (6-12 meses)",
        presentation: "Lata 400g / 900g",
        highlights: ["Nutri-Absorb", "Hierro de alta absorción", "DHA/ARA", "Nucleótidos"],
        proteins: "Proteína modificada adaptada a la etapa 2",
        carbs: "Lactosa y Maltodextrina",
        fats: "Aceites vegetales combinados",
        dilution: "1 medida rasa por cada 2 oz (60 mL) de agua.",
        image: "ARCHIVOS/formulas/alula_gold.png"
    },
    {
        id: "alula_ar",
        name: "Alula A.R.",
        brand: "Alula",
        type: "antireflujo",
        stage: "0-12 meses",
        presentation: "Lata 400g",
        highlights: ["Goma de semilla de algarrobo (espesante)", "Alfa-lactoalbúmina", "Fácil deglución"],
        proteins: "Suero/Caseína láctea adaptada",
        carbs: "Lactosa y Goma de semilla de algarrobo (Carob bean gum), mantiene viscosidad en estómago",
        fats: "Mezcla de aceites vegetales con DHA y ARA",
        dilution: "1 medida rasa por cada 2 oz (60 mL) de agua tibia. Se requiere batido enérgico y dejar reposar 2 minutos.",
        image: "ARCHIVOS/formulas/alula_gold.png"
    },

    // --- PRIMALAC (SUIZA) ---
    {
        id: "primalac_premium_1",
        name: "Primalac Premium 1",
        brand: "Primalac",
        type: "inicio",
        stage: "1 (0-6 meses)",
        presentation: "Lata 400g / 900g",
        highlights: ["Leche Suiza de vacas alimentadas con pasto", "SpoonCap (Tapa higiénica)", "5-Nucleótidos", "Prebióticos GOS/FOS"],
        proteins: "Relación suero/caseína 60/40 de alta calidad suiza",
        carbs: "100% Lactosa",
        fats: "Aceites vegetales enriquecidos con DHA y ARA de origen suizo",
        dilution: "1 medida rasa (4.3g) por cada 1 oz (30 mL) de agua tibia. Excelente solubilidad y tolerancia.",
        image: "ARCHIVOS/formulas/primalac.png"
    },
    {
        id: "primalac_premium_2",
        name: "Primalac Premium 2",
        brand: "Primalac",
        type: "continuacion",
        stage: "2 (6-12 meses)",
        presentation: "Lata 400g / 900g",
        highlights: ["Origen Suiza", "Hierro y Zinc biodisponibles", "HMO-like GOS/FOS", "SpoonCap"],
        proteins: "Relación de proteínas lácteas de continuación",
        carbs: "Lactosa y Maltodextrina purificada",
        fats: "Aceites vegetales y grasas lácteas suizas con DHA/ARA",
        dilution: "1 medida rasa por cada 1 oz (30 mL) de agua.",
        image: "ARCHIVOS/formulas/primalac.png"
    },
    {
        id: "primalac_ar",
        name: "Primalac Premium AR",
        brand: "Primalac",
        type: "antireflujo",
        stage: "0-12 meses",
        presentation: "Lata 400g",
        highlights: ["Espesante de algarrobo", "Calidad Suiza", "Anti-regurgitaciones clínicas"],
        proteins: "Proteínas de leche entera suiza purificadas",
        carbs: "Lactosa y espesantes de semilla de algarrobo",
        fats: "Mezcla de aceites vegetales suizos",
        dilution: "1 medida rasa por cada 1 oz (30 mL) de agua tibia.",
        image: "ARCHIVOS/formulas/primalac.png"
    },

    // --- NOVAMIL ---
    {
        id: "novamil_1",
        name: "Novamil 1",
        brand: "Novamil",
        type: "inicio",
        stage: "1 (0-6 meses)",
        presentation: "Lata 400g / 800g",
        highlights: ["Hierro y Zinc", "DHA y ARA", "Fórmula equilibrada estándar"],
        proteins: "Relación suero/caseína 60/40",
        carbs: "100% Lactosa",
        fats: "Aceites vegetales seleccionados",
        dilution: "1 medida rasa (4.3g) por cada 1 oz (30 mL) de agua.",
        image: "ARCHIVOS/formulas/novamil.png"
    },
    {
        id: "novamil_ac",
        name: "Novamil AC",
        brand: "Novamil",
        type: "confort",
        stage: "0-12 meses (Especial Cólicos)",
        presentation: "Lata 400g",
        highlights: ["Bajo contenido de lactosa", "Previene la distensión y gases", "Fórmula digestiva especializada"],
        proteins: "Proteína de suero desmineralizado y caseína intacta",
        carbs: "Bajo en lactosa (~40%), alta maltodextrina para evitar fermentación gástrica",
        fats: "Aceites vegetales seleccionados de fácil digestión",
        dilution: "1 medida rasa por cada 1 oz (30 mL) de agua. Muy recomendada por pediatras en Ecuador para cólicos severos.",
        image: "ARCHIVOS/formulas/novamil.png"
    },
    {
        id: "novamil_ae",
        name: "Novamil AE",
        brand: "Novamil",
        type: "confort",
        stage: "0-12 meses (Especial Estreñimiento)",
        presentation: "Lata 400g",
        highlights: ["Relación de Calcio/Fósforo adaptada", "100% Lactosa", "Estimula el tránsito intestinal", "Ablanda las heces"],
        proteins: "100% Proteína soluble láctea",
        carbs: "100% Lactosa (actúa como laxante osmótico natural)",
        fats: "Aceites vegetales estructurados de fácil absorción",
        dilution: "1 medida rasa por cada 1 oz (30 mL) de agua. Indicada para estreñimiento funcional.",
        image: "ARCHIVOS/formulas/novamil.png"
    },

    // --- BLEMIL (ORDESA) ---
    {
        id: "blemil_optimum_1",
        name: "Blemil Plus 1 Optimum",
        brand: "Blemil",
        type: "inicio",
        stage: "1 (0-6 meses)",
        presentation: "Lata 400g / 800g",
        highlights: ["HMO (2'-FL)", "Proteína de suero rica en alfa-lactoalbúmina", "MFGM", "Sin aceite de palma"],
        proteins: "Relación suero/caseína 60/40 rica en alfa-lactoalbúmina",
        carbs: "100% Lactosa",
        fats: "Grasa láctea y aceites vegetales sin aceite de palma (rico en beta-palmitato)",
        dilution: "1 medida rasa (4.3g) por cada 1 oz (30 mL) de agua. Línea premium de Ordesa.",
        image: "ARCHIVOS/formulas/blemil_plus.png"
    },
    {
        id: "blemil_plus_ar",
        name: "Blemil Plus AR",
        brand: "Blemil",
        type: "antireflujo",
        stage: "0-12 meses",
        presentation: "Lata 400g",
        highlights: ["Harina de semilla de algarrobo + Almidón de maíz", "Nucleótidos", "Prebióticos"],
        proteins: "Suero/Caseína láctea de fácil digestión",
        carbs: "Lactosa combinada con espesantes duales para máxima estabilidad intragástrica",
        fats: "Aceites vegetales con DHA y ARA",
        dilution: "1 medida rasa por cada 1 oz (30 mL) de agua tibia.",
        image: "ARCHIVOS/formulas/blemil_plus.png"
    },

    // --- NUTRIBY ---
    {
        id: "nutribaby_1",
        name: "Nutribaby 1 Premium",
        brand: "Nutribaby",
        type: "inicio",
        stage: "1 (0-6 meses)",
        presentation: "Lata 400g / 900g",
        highlights: ["Simbióticos (Pre y Probióticos)", "DHA/ARA", "Nucleótidos", "Sin aceite de palma"],
        proteins: "Relación suero/caseína adaptada",
        carbs: "100% Lactosa",
        fats: "Mezcla de aceites vegetales sin aceite de palma",
        dilution: "1 medida rasa por cada 1 oz (30 mL) de agua. Muy vendida en farmacias de Ecuador.",
        image: "ARCHIVOS/formulas/primalac.png"
    }
];

// Comentarios clínicos e indicaciones médicas por cada tipo de fórmula
const CLINICAL_GUIDELINES = {
    inicio: {
        title: "Fórmulas de Inicio (Etapa 1)",
        indication: "Lactantes sanos de 0 a 6 meses de edad en quienes la lactancia materna no es posible o es insuficiente.",
        rationale: "Diseñadas para asemejarse lo más posible a la leche humana. Tienen una relación de proteínas suero/caseína de aproximadamente 60/40 o 70/30 para facilitar el vaciado gástrico, utilizan lactosa como carbohidrato exclusivo y están enriquecidas con DHA, ARA y prebióticos (GOS/FOS/HMO) para el desarrollo neurológico e inmunológico primario.",
        warning: "La leche materna es el mejor alimento para el lactante y debe promoverse de forma prioritaria. Las fórmulas de inicio se deben utilizar bajo recomendación médica."
    },
    continuacion: {
        title: "Fórmulas de Continuación (Etapa 2)",
        indication: "Lactantes sanos de 6 a 12 meses de edad como complemento a una dieta de alimentación complementaria diversificada.",
        rationale: "Contienen mayor concentración de hierro y zinc que las fórmulas de etapa 1 para evitar la anemia ferropénica. La relación suero/caseína se aproxima más a 50/50 y se empiezan a incorporar otros carbohidratos (como maltodextrina) junto con la lactosa para un mayor aporte calórico sostenido.",
        warning: "No deben utilizarse como sustituto de la leche materna antes de los 6 meses de edad."
    },
    crecimiento: {
        title: "Fórmulas de Crecimiento / Etapa 3",
        indication: "Niños de 1 a 3 años de edad en transición hacia la leche entera de vaca.",
        rationale: "Fórmulas lácteas modificadas con menor carga renal de solutos que la leche de vaca entera. Están adicionadas con micronutrientes críticos (Vitamina D, Calcio, Hierro, Zinc) y ácidos grasos esenciales para apoyar el desarrollo cognitivo y el crecimiento óseo acelerado en esta etapa.",
        warning: "Deben consumirse como parte de una alimentación balanceada y no como fuente exclusiva de nutrición."
    },
    prematuros: {
        title: "Fórmulas para Prematuros y Bajo Peso",
        indication: "Recién nacidos pretérmino (< 37 semanas) o con peso al nacer inferior a 2500g, tanto hospitalizados como tras el alta médica.",
        rationale: "Contienen mayor densidad energética (22 a 24 kcal/oz) y una alta concentración de proteínas de alta digestibilidad. Incluyen Triglicéridos de Cadena Media (TCM) para compensar la inmadurez de las enzimas pancreáticas y niveles significativamente mayores de Calcio, Fósforo y Vitamina D para prevenir la osteopenia del prematuro.",
        warning: "Requiere monitoreo estricto de la velocidad de crecimiento, tolerancia enteral y función renal por parte del neonatólogo."
    },
    antireflujo: {
        title: "Fórmulas Anti-Reflujo (A.R.)",
        indication: "Lactantes con regurgitación frecuente y diagnóstico de Reflujo Gastroesofágico (RGE) fisiológico no complicado.",
        rationale: "Adicionadas con espesantes naturales (almidón de papa, maíz o harina de semilla de algarrobo). Estos componentes aumentan la viscosidad de la fórmula al entrar en contacto con el pH ácido del estómago, reduciendo mecánicamente el número y volumen de los episodios de regurgitación. Muchas marcas combinan esto con proteínas parcialmente hidrolizadas para acelerar el vaciado gástrico.",
        warning: "No indicadas en casos de reflujo patológico severo o esofagitis sin antes descartar otras etiologías."
    },
    confort: {
        title: "Fórmulas Confort / Digestión Sensible",
        indication: "Lactantes con trastornos digestivos funcionales leves como cólico del lactante, meteorismo, flatulencia o estreñimiento.",
        rationale: "Se caracterizan por tener proteínas de suero parcialmente hidrolizadas (más fáciles de digerir), un contenido reducido de lactosa (reemplazada por maltodextrina para disminuir la fermentación bacteriana y gases) y adición de probióticos específicos (como Lactobacillus reuteri) que mejoran la motilidad intestinal. En casos de estreñimiento, se modifica el perfil de grasas para evitar jabones de calcio (fórmulas sin aceite de palma).",
        warning: "Si los síntomas persisten de manera severa, se debe evaluar la posibilidad de alergias o intolerancias orgánicas."
    },
    sin_lactosa: {
        title: "Fórmulas Sin Lactosa (S.L. / Sensitive)",
        indication: "Lactantes con intolerancia a la lactosa transitoria (por ejemplo, después de una gastroenteritis infecciosa aguda) o permanente.",
        rationale: "La lactosa se elimina y se sustituye al 100% por maltodextrina o jarabe de glucosa. Esto previene la diarrea osmótica, la distensión abdominal y los cólicos causados por la deficiencia de la enzima lactasa en el borde en cepillo intestinal, permitiendo la regeneración rápida de las vellosidades de la mucosa.",
        warning: "No deben ser administradas a pacientes con galactosemia o con sospecha de Alergia a la Proteína de Leche de Vaca."
    },
    hidrolizadas: {
        title: "Fórmulas Hidrolizadas Extensas (H.E. / Especiales)",
        indication: "Lactantes con Alergia a la Proteína de la Leche de Vaca (APLV), síndromes de malabsorción severa, diarrea crónica intratable o enteropatía sensible al gluten.",
        rationale: "Las proteínas de suero o caseína son sometidas a un proceso de hidrólisis enzimática extrema que rompe las proteínas en péptidos muy pequeños (peso molecular < 3000 Daltons), eliminando su capacidad inmunogénica y alérgena. Generalmente son libres de lactosa y contienen un alto porcentaje de TCM para facilitar la absorción de nutrientes en un intestino inflamado o dañado.",
        warning: "Tienen un olor y sabor particular amargo debido a los péptidos hidrolizados. Deben prescribirse únicamente bajo estricto criterio médico."
    }
};

/**
 * Filtra las fórmulas en base a su tipo de leche (categoría) y/o filtros adicionales.
 * @param {string} type Tipo de fórmula (ej: 'inicio', 'hidrolizadas')
 * @param {string} searchQuery Término de búsqueda de texto
 * @returns {Array} Listado de productos filtrados
 */
function getFormulas(type = "all", searchQuery = "") {
    let result = FORMULAS_DB;

    // Filtrar por categoría clínica
    if (type && type !== "all") {
        result = result.filter(f => f.type === type);
    }

    // Filtrar por texto de búsqueda (nombre, marca o ingredientes/highlights)
    if (searchQuery) {
        const query = searchQuery.toLowerCase().trim();
        result = result.filter(f => 
            f.name.toLowerCase().includes(query) ||
            f.brand.toLowerCase().includes(query) ||
            f.proteins.toLowerCase().includes(query) ||
            f.carbs.toLowerCase().includes(query) ||
            f.highlights.some(h => h.toLowerCase().includes(query))
        );
    }

    return result;
}

/**
 * Genera el texto en formato médico / receta clínica para copiar al portapapeles.
 * @param {Object} formula Objeto de la fórmula láctea
 * @param {string} patientName Nombre del paciente (opcional)
 * @param {string} doseIndications Indicación de tomas al día (opcional)
 * @returns {string} Texto de prescripción formateado
 */
function generatePrescriptionText(formula, patientName = "Paciente Neonatal/Pediátrico", doseIndications = "") {
    const today = new Date().toLocaleDateString('es-EC');
    return `=========================================
NEOCALC IESS — PRESCRIPCIÓN DE FÓRMULA LÁCTEA
Fecha: ${today}
Paciente: ${patientName}
-----------------------------------------
Fórmula Recomendada:
Producto: ${formula.name} (${formula.brand})
Etapa/Indicación: ${formula.stage}
Presentación Comercial: ${formula.presentation}

Preparación Estándar:
${formula.dilution}

Indicaciones de Dosificación:
${doseIndications || "Preparar y administrar según los requerimientos hídricos y calóricos establecidos por el médico tratante."}

Características Clínicas de Soporte:
* Proteínas: ${formula.proteins}
* Carbohidratos: ${formula.carbs}
* Grasas: ${formula.fats}
* Componentes Clave: ${formula.highlights.join(', ')}

-----------------------------------------
Nota: La leche materna es el mejor alimento para los lactantes. Esta prescripción responde a una evaluación clínica específica.
=========================================`;
}

// Export for node tests using typeof exports check to support both environments
if (typeof exports !== 'undefined') {
    exports.FORMULAS_DB = FORMULAS_DB;
    exports.CLINICAL_GUIDELINES = CLINICAL_GUIDELINES;
    exports.getFormulas = getFormulas;
    exports.generatePrescriptionText = generatePrescriptionText;
} else if (typeof window !== 'undefined') {
    window.FORMULAS_DB = FORMULAS_DB;
    window.CLINICAL_GUIDELINES = CLINICAL_GUIDELINES;
    window.getFormulas = getFormulas;
    window.generatePrescriptionText = generatePrescriptionText;
}
