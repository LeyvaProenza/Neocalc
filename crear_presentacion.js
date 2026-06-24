const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");

const { FaBaby, FaPrescriptionBottle, FaChartLine, FaFlask, FaClipboardList, FaPills, FaRulerCombined, FaLightbulb, FaUsers, FaCheckCircle, FaExclamationTriangle, FaHeartbeat, FaSyringe, FaLungs, FaProcedures } = require("react-icons/fa");

function renderIconSvg(IconComponent, color = "#000000", size = 256) {
  return ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComponent, { color, size: String(size) })
  );
}

async function iconToBase64Png(IconComponent, color, size = 256) {
  const svg = renderIconSvg(IconComponent, color, size);
  const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + pngBuffer.toString("base64");
}

// --- Color palette ---
const C = {
  navy: "0D3B66",
  teal: "1B998B",
  coral: "F46036",
  lightTeal: "E8F5F4",
  lightCoral: "FEF0EA",
  lightNavy: "E8EDF1",
  bg: "F5F8FA",
  white: "FFFFFF",
  darkText: "1A1A2E",
  grayText: "5A6A7A",
  lightGray: "E2E8F0",
  warning: "E8A838",
};

const makeShadow = () => ({ type: "outer", color: "000000", blur: 8, offset: 3, angle: 135, opacity: 0.12 });

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.author = "NeoCalc IESS";
  pres.title = "NeoCalc IESS - Presentación";
  pres.subject = "Herramientas Clínicas de Precisión en Neonatología";

  // Pre-render icons
  const icons = {};
  const iconList = [
    ["baby", FaBaby, `#${C.teal}`],
    ["bottle", FaPrescriptionBottle, `#${C.coral}`],
    ["chart", FaChartLine, `#${C.navy}`],
    ["flask", FaFlask, `#${C.teal}`],
    ["clipboard", FaClipboardList, `#${C.navy}`],
    ["pills", FaPills, `#${C.coral}`],
    ["ruler", FaRulerCombined, `#${C.teal}`],
    ["bulb", FaLightbulb, `#${C.warning}`],
    ["users", FaUsers, `#${C.navy}`],
    ["check", FaCheckCircle, `#${C.teal}`],
    ["warning", FaExclamationTriangle, `#${C.warning}`],
    ["heart", FaHeartbeat, `#${C.coral}`],
    ["syringe", FaSyringe, `#${C.navy}`],
    ["lungs", FaLungs, `#${C.teal}`],
    ["procedure", FaProcedures, `#${C.coral}`],
  ];
  for (const [key, comp, color] of iconList) {
    icons[key] = await iconToBase64Png(comp, color);
  }

  // ========== SLIDE 1: TITLE ==========
  {
    const s = pres.addSlide();
    s.background = { color: C.navy };
    // Decorative top-right shape
    s.addShape(pres.shapes.RECTANGLE, { x: 7.5, y: -0.5, w: 3.5, h: 3.5, fill: { color: C.teal, transparency: 85 }, rotate: 15 });
    s.addShape(pres.shapes.RECTANGLE, { x: -1, y: 3.8, w: 4, h: 3, fill: { color: C.coral, transparency: 90 }, rotate: -10 });
    // Icon
    s.addImage({ data: icons.baby, x: 0.8, y: 0.6, w: 0.7, h: 0.7 });
    // Title
    s.addText("NeoCalc IESS", { x: 0.8, y: 1.5, w: 8.4, h: 1, fontSize: 44, fontFace: "Georgia", color: C.white, bold: true, margin: 0 });
    s.addText("Portal de Herramientas Clínicas de Precisión en Neonatología", { x: 0.8, y: 2.6, w: 7, h: 0.6, fontSize: 18, fontFace: "Calibri", color: C.lightGray, margin: 0 });
    // Divider
    s.addShape(pres.shapes.RECTANGLE, { x: 0.8, y: 3.4, w: 2, h: 0.04, fill: { color: C.teal } });
    // Presenter info
    s.addText([
      { text: "Presentación al Servicio de Neonatología", options: { breakLine: true, fontSize: 14, color: C.lightGray } },
      { text: "Revisión y Validación Colectiva", options: { fontSize: 14, color: C.lightGray } },
    ], { x: 0.8, y: 3.7, w: 5, h: 0.8, fontFace: "Calibri", margin: 0 });
    // Date
    s.addText("Junio 2026", { x: 7.5, y: 4.9, w: 2, h: 0.4, fontSize: 12, fontFace: "Calibri", color: C.grayText, align: "right", margin: 0 });
  }

  // ========== SLIDE 2: EL PROBLEMA ==========
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    // Side accent
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.08, h: 5.625, fill: { color: C.teal } });
    // Header
    s.addText("¿Por qué NeoCalc?", { x: 0.6, y: 0.5, w: 8, h: 0.7, fontSize: 32, fontFace: "Georgia", color: C.navy, bold: true, margin: 0 });

    // Problem cards
    const problems = [
      { icon: icons.warning, title: "Error Humano", desc: "Cálculos manuales de dosis, infusiones y mezclas son propensos a errores que comprometen la seguridad del paciente neonatal." },
      { icon: icons.chart, title: "Tiempo Clínico Valioso", desc: "Cada minuto dedicado a cálculos repetitivos es tiempo que no se invierte en la evaluación directa del paciente crítico." },
      { icon: icons.bulb, title: "Fragmentación", desc: "Las referencias están dispersas en múltiples guías, calculadoras externas y documentos sin estandarizar." },
    ];

    const cardW = 2.7;
    const cardH = 2.6;
    const startX = 0.6;
    const gap = 0.35;
    const y = 1.3;

    for (let i = 0; i < problems.length; i++) {
      const x = startX + i * (cardW + gap);
      const p = problems[i];
      // Card bg
      s.addShape(pres.shapes.RECTANGLE, { x, y, w: cardW, h: cardH, fill: { color: C.white }, shadow: makeShadow() });
      // Top accent
      s.addShape(pres.shapes.RECTANGLE, { x, y, w: cardW, h: 0.06, fill: { color: C.teal } });
      // Icon
      s.addImage({ data: p.icon, x: x + 0.25, y: y + 0.25, w: 0.45, h: 0.45 });
      // Title
      s.addText(p.title, { x: x + 0.25, y: y + 0.8, w: cardW - 0.5, h: 0.35, fontSize: 16, fontFace: "Calibri", color: C.navy, bold: true, margin: 0 });
      // Desc
      s.addText(p.desc, { x: x + 0.25, y: y + 1.2, w: cardW - 0.5, h: 1.2, fontSize: 11, fontFace: "Calibri", color: C.grayText, margin: 0 });
    }

    // Bottom CTA
    s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 4.3, w: 8.8, h: 0.7, fill: { color: C.lightTeal } });
    s.addText([
      { text: "NeoCalc IESS ", options: { bold: true, color: C.navy } },
      { text: "nace para resolver estos tres problemas en una plataforma unificada, offline y adaptada a nuestra práctica clínica.", options: { color: C.grayText } },
    ], { x: 0.9, y: 4.3, w: 8.2, h: 0.7, fontSize: 13, fontFace: "Calibri", valign: "middle", margin: 0 });
  }

  // ========== SLIDE 3: QUÉ ES ==========
  {
    const s = pres.addSlide();
    s.background = { color: C.navy };
    // Decorative elements
    s.addShape(pres.shapes.RECTANGLE, { x: 8.5, y: -0.5, w: 2.5, h: 2.5, fill: { color: C.teal, transparency: 88 }, rotate: 25 });
    // Header
    s.addText("¿Qué es NeoCalc IESS?", { x: 0.8, y: 0.3, w: 8, h: 0.7, fontSize: 32, fontFace: "Georgia", color: C.white, bold: true, margin: 0 });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.8, y: 1.0, w: 1.5, h: 0.04, fill: { color: C.teal } });
    // Description
    s.addText("Una suite integrada de herramientas de precisión para el soporte y dosificación en pacientes neonatales y pediátricos críticos, basada en guías internacionales actualizadas (ASPEN, ESPGHAN, NeoFax, NICE).", { x: 0.8, y: 1.3, w: 8.4, h: 0.8, fontSize: 14, fontFace: "Calibri", color: C.lightGray, margin: 0 });

    // Key features - 2x2 grid
    const features = [
      { icon: icons.check, title: "Cálculos Precisos", desc: "Algoritmos validados contra referencias bibliográficas." },
      { icon: icons.heart, title: "Seguridad Neonatal", desc: "Alertas integradas para dosis fuera de rango y contraindicaciones." },
      { icon: icons.flask, title: "Offline First", desc: "Funciona sin conexión a internet. Sin dependencia de servidores externos." },
      { icon: icons.bulb, title: "Adaptado a Ecuador", desc: "Guías y estándares locales incorporados en cada herramienta." },
    ];

    const fw = 4.0;
    const fh = 1.0;
    const fx = [0.8, 5.2];
    const fy = [2.4, 3.6];

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const idx = row * 2 + col;
        const f = features[idx];
        const x = fx[col];
        const y = fy[row];
        s.addShape(pres.shapes.RECTANGLE, { x, y, w: fw, h: fh, fill: { color: C.white, transparency: 92 } });
        s.addImage({ data: f.icon, x: x + 0.2, y: y + 0.2, w: 0.4, h: 0.4 });
        s.addText(f.title, { x: x + 0.75, y: y + 0.12, w: fw - 1, h: 0.35, fontSize: 15, fontFace: "Calibri", color: C.white, bold: true, margin: 0 });
        s.addText(f.desc, { x: x + 0.75, y: y + 0.5, w: fw - 1, h: 0.4, fontSize: 11, fontFace: "Calibri", color: C.lightGray, margin: 0 });
      }
    }
  }

  // ========== SLIDE 4: HERRAMIENTAS DISPONIBLES ==========
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.08, h: 5.625, fill: { color: C.coral } });
    s.addText("Herramientas Disponibles", { x: 0.6, y: 0.3, w: 8, h: 0.7, fontSize: 32, fontFace: "Georgia", color: C.navy, bold: true, margin: 0 });
    s.addText("8 calculadoras clínicas activas", { x: 0.6, y: 0.85, w: 5, h: 0.35, fontSize: 13, fontFace: "Calibri", color: C.grayText, margin: 0 });

    const tools = [
      { icon: icons.flask, title: "Nutrición Parenteral", desc: "NPT neonatal, balance, macronutrientes, osmolaridad, Ca/P" },
      { icon: icons.chart, title: "Mezclas de Glucosa", desc: "Doble mezcla con bracketing o prioridad de stock" },
      { icon: icons.syringe, title: "Infusiones Continuas", desc: "Sedación, vasoactivos, anticonvulsivantes" },
      { icon: icons.bulb, title: "Hiperbilirrubinemia", desc: "Fototerapia y exanguinotransfusión según NICE" },
      { icon: icons.clipboard, title: "Scores Neonatales", desc: "APGAR, Silverman, Downes, NIPS, abstinencia" },
      { icon: icons.pills, title: "Antibióticos", desc: "Dosis por EG, edad postnatal y peso" },
      { icon: icons.ruler, title: "Edad Gestacional", desc: "Test de Ballard con apoyo visual" },
      { icon: icons.bottle, title: "Medicamentos", desc: "Dosificación por peso con ajuste de presentación" },
    ];

    const cols = 4;
    const cardW = 2.05;
    const cardH = 1.9;
    const startX = 0.6;
    const startY = 1.5;
    const gapX = 0.25;
    const gapY = 0.25;

    for (let i = 0; i < tools.length; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);
      const t = tools[i];

      s.addShape(pres.shapes.RECTANGLE, { x, y, w: cardW, h: cardH, fill: { color: C.white }, shadow: makeShadow() });
      s.addShape(pres.shapes.RECTANGLE, { x, y, w: cardW, h: 0.05, fill: { color: row === 0 ? C.teal : C.coral } });
      s.addImage({ data: t.icon, x: x + 0.2, y: y + 0.25, w: 0.35, h: 0.35 });
      s.addText(t.title, { x: x + 0.15, y: y + 0.7, w: cardW - 0.3, h: 0.35, fontSize: 12, fontFace: "Calibri", color: C.navy, bold: true, margin: 0 });
      s.addText(t.desc, { x: x + 0.15, y: y + 1.05, w: cardW - 0.3, h: 0.7, fontSize: 9.5, fontFace: "Calibri", color: C.grayText, margin: 0 });
    }
  }

  // ========== SLIDE 5: IMPORTANCIA ==========
  {
    const s = pres.addSlide();
    s.background = { color: C.white };
    // Full-width teal band at top
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 2.4, fill: { color: C.navy } });
    s.addText("¿Por qué es Importante?", { x: 0.8, y: 0.4, w: 8, h: 0.7, fontSize: 32, fontFace: "Georgia", color: C.white, bold: true, margin: 0 });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.8, y: 1.1, w: 1.5, h: 0.04, fill: { color: C.teal } });
    s.addText("Tres pilares fundamentales para nuestra práctica diaria", { x: 0.8, y: 1.3, w: 7, h: 0.5, fontSize: 14, fontFace: "Calibri", color: C.lightGray, margin: 0 });

    // Three pillars as overlapping cards
    const pillars = [
      {
        icon: icons.heart, title: "Seguridad Clínica",
        items: [
          "Alertas de dosis fuera de rango",
          "Cálculos estandarizados sin error de tipeo",
          "Validación contra guías internacionales",
          "Trazabilidad de cada cálculo",
        ],
        accent: C.teal, bgColor: C.lightTeal,
      },
      {
        icon: icons.chart, title: "Eficiencia Asistencial",
        items: [
          "Resultados inmediatos, sin cálculo manual",
          "Flujo de trabajo integrado en un solo portal",
          "Reduce tiempo en prescripción",
          "Curva de aprendizaje mínima",
        ],
        accent: C.coral, bgColor: C.lightCoral,
      },
      {
        icon: icons.users, title: "Trabajo en Equipo",
        items: [
          "Lenguaje común estandarizado",
          "Reduce variabilidad entre profesionales",
          "Base para discusión clínica objetiva",
          "Herramienta de enseñanza para residentes",
        ],
        accent: C.navy, bgColor: C.lightNavy,
      },
    ];

    const pw = 2.7;
    const ph = 3.0;
    const startX = 0.6;
    const py = 2.8;
    const pgap = 0.35;

    for (let i = 0; i < pillars.length; i++) {
      const x = startX + i * (pw + pgap);
      const p = pillars[i];
      s.addShape(pres.shapes.RECTANGLE, { x, y: py, w: pw, h: ph, fill: { color: p.bgColor }, shadow: makeShadow() });
      s.addShape(pres.shapes.RECTANGLE, { x, y: py, w: pw, h: 0.06, fill: { color: p.accent } });
      s.addImage({ data: p.icon, x: x + 0.2, y: py + 0.25, w: 0.4, h: 0.4 });
      s.addText(p.title, { x: x + 0.2, y: py + 0.7, w: pw - 0.4, h: 0.35, fontSize: 16, fontFace: "Calibri", color: C.navy, bold: true, margin: 0 });

      const bulletText = p.items.map((item, idx) => ({
        text: item,
        options: { bullet: true, breakLine: idx < p.items.length - 1, fontSize: 10.5, color: C.darkText },
      }));
      s.addText(bulletText, { x: x + 0.2, y: py + 1.1, w: pw - 0.4, h: 1.7, fontFace: "Calibri", margin: 0, paraSpaceAfter: 4, valign: "top" });
    }
  }

  // ========== SLIDE 6: CONTRIBUYE A LA SEGURIDAD ==========
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.08, h: 5.625, fill: { color: C.teal } });
    s.addText("Contribución a la Seguridad del Paciente", { x: 0.6, y: 0.3, w: 8.4, h: 0.7, fontSize: 30, fontFace: "Georgia", color: C.navy, bold: true, margin: 0 });

    // Safety points
    const safetyPoints = [
      { icon: icons.check, title: "Estandarización de dosis", desc: "Todos usamos las mismas referencias y fórmulas. Se elimina la variabilidad intra e inter-profesional en el cálculo de dosis neonatales." },
      { icon: icons.warning, title: "Alertas de seguridad integradas", desc: "El sistema detecta dosis fuera de rango, contraindicaciones por peso/edad y concentraciones no recomendadas antes de que lleguen al paciente." },
      { icon: icons.clipboard, title: "Reducción de errores de tipeo", desc: "Los cálculos manuales y el uso de calculadoras genéricas introducen errores de transposición y redondeo. NeoCalc elimina esta fuente de error." },
      { icon: icons.bulb, title: "Validación colegiada pendiente", desc: "El paso final —y el más importante— es la revisión por el servicio completo para asegurar que cada fórmula refleje nuestra práctica y consenso local." },
    ];

    const sy = 1.3;
    for (let i = 0; i < safetyPoints.length; i++) {
      const sp = safetyPoints[i];
      const y = sy + i * 1.0;
      s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y, w: 8.8, h: 0.85, fill: { color: C.white }, shadow: makeShadow() });
      const accentColor = i < 3 ? C.teal : C.coral;
      s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y, w: 0.06, h: 0.85, fill: { color: accentColor } });
      s.addImage({ data: sp.icon, x: 0.9, y: y + 0.18, w: 0.4, h: 0.4 });
      s.addText(sp.title, { x: 1.5, y: y + 0.08, w: 7.5, h: 0.3, fontSize: 14, fontFace: "Calibri", color: C.navy, bold: true, margin: 0 });
      s.addText(sp.desc, { x: 1.5, y: y + 0.38, w: 7.5, h: 0.4, fontSize: 10.5, fontFace: "Calibri", color: C.grayText, margin: 0 });
    }
  }

  // ========== SLIDE 7: ESTADO DEL PROYECTO ==========
  {
    const s = pres.addSlide();
    s.background = { color: C.navy };
    s.addShape(pres.shapes.RECTANGLE, { x: 8, y: -0.5, w: 3, h: 3, fill: { color: C.coral, transparency: 88 }, rotate: 20 });
    s.addText("Estado del Proyecto", { x: 0.8, y: 0.3, w: 8, h: 0.7, fontSize: 32, fontFace: "Georgia", color: C.white, bold: true, margin: 0 });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.8, y: 1.0, w: 1.5, h: 0.04, fill: { color: C.teal } });

    // Left: Completed tools
    s.addText("Disponibles (8)", { x: 0.8, y: 1.4, w: 4, h: 0.4, fontSize: 16, fontFace: "Calibri", color: C.teal, bold: true, margin: 0 });
    const doneTools = [
      "Nutrición Parenteral", "Mezclas de Glucosa", "Infusiones Continuas",
      "Hiperbilirrubinemia (NICE)", "Scores Neonatales", "Antibióticos",
      "Test de Ballard", "Cálculo de Medicamentos",
    ];
    const doneText = doneTools.map((t, i) => ({
      text: t,
      options: { bullet: true, breakLine: i < doneTools.length - 1, fontSize: 12, color: C.lightGray },
    }));
    s.addText(doneText, { x: 0.8, y: 1.85, w: 4.2, h: 2.5, fontFace: "Calibri", margin: 0, paraSpaceAfter: 3 });

    // Right: In development
    s.addText("En Desarrollo (6)", { x: 5.3, y: 1.4, w: 4, h: 0.4, fontSize: 16, fontFace: "Calibri", color: C.coral, bold: true, margin: 0 });
    const devTools = [
      "Hoja de Paro (RCP pediátrico)", "Manejo de Shock", "Manejo de Sepsis",
      "Hoja de Tensión Arterial", "Manejo Dinámico de Vasoactivos", "Manejo Ventilatorio",
    ];
    const devText = devTools.map((t, i) => ({
      text: t,
      options: { bullet: true, breakLine: i < devTools.length - 1, fontSize: 12, color: C.lightGray },
    }));
    s.addText(devText, { x: 5.3, y: 1.85, w: 4.2, h: 2.5, fontFace: "Calibri", margin: 0, paraSpaceAfter: 3 });

    // Bottom note
    s.addShape(pres.shapes.RECTANGLE, { x: 0.8, y: 4.5, w: 8.4, h: 0.6, fill: { color: C.white, transparency: 90 } });
    s.addImage({ data: icons.bulb, x: 1.0, y: 4.6, w: 0.35, h: 0.35 });
    s.addText("La versión desplegada incluye las 8 herramientas disponibles. Las 6 restantes están en desarrollo activo.", { x: 1.5, y: 4.5, w: 7.4, h: 0.6, fontSize: 12, fontFace: "Calibri", color: C.lightGray, valign: "middle", margin: 0 });
  }

  // ========== SLIDE 8: NECESITAMOS REVISIÓN ==========
  {
    const s = pres.addSlide();
    s.background = { color: C.white };
    // Full-width coral band
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 2.6, fill: { color: C.coral } });
    s.addText("Necesitamos tu Revisión", { x: 0.8, y: 0.3, w: 8, h: 0.8, fontSize: 34, fontFace: "Georgia", color: C.white, bold: true, margin: 0 });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.8, y: 1.1, w: 1.5, h: 0.04, fill: { color: C.white, transparency: 40 } });
    s.addText("La seguridad del paciente depende de la validación por todo el equipo", { x: 0.8, y: 1.3, w: 8, h: 0.6, fontSize: 15, fontFace: "Calibri", color: C.white, margin: 0 });

    // Call to action cards
    const actions = [
      { icon: icons.users, title: "Revise las Calculadoras", desc: "Cada miembro del servicio debe explorar cada herramienta, probar escenarios clínicos reales y verificar los resultados." },
      { icon: icons.clipboard, title: "Reporte Incidencias", desc: "Si encuentra errores, inconsistencias o mejoras potenciales, repórtelas para corrección antes de la implementación oficial." },
      { icon: icons.check, title: "Apruebe Colectivamente", desc: "Una vez validadas, establecemos un consenso de servicio: estas son nuestras herramientas oficiales de cálculo clínico." },
    ];

    const acw = 2.7;
    const ach = 2.2;
    const ax = 0.6;
    const ay = 3.0;
    const agap = 0.35;

    for (let i = 0; i < actions.length; i++) {
      const x = ax + i * (acw + agap);
      const a = actions[i];
      s.addShape(pres.shapes.RECTANGLE, { x, y: ay, w: acw, h: ach, fill: { color: C.bg }, shadow: makeShadow() });
      s.addShape(pres.shapes.RECTANGLE, { x, y: ay, w: acw, h: 0.05, fill: { color: C.navy } });
      s.addImage({ data: a.icon, x: x + 0.2, y: ay + 0.2, w: 0.4, h: 0.4 });
      s.addText(a.title, { x: x + 0.2, y: ay + 0.65, w: acw - 0.4, h: 0.35, fontSize: 14, fontFace: "Calibri", color: C.navy, bold: true, margin: 0 });
      s.addText(a.desc, { x: x + 0.2, y: ay + 1.05, w: acw - 0.4, h: 1.0, fontSize: 10.5, fontFace: "Calibri", color: C.grayText, margin: 0 });
    }

    // Bottom highlight
    s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 5.0, w: 8.8, h: 0.4, fill: { color: C.lightNavy } });
    s.addText("Pueden revisar el sitio en su propia computadora — funciona 100% offline, sin necesidad de internet.", { x: 0.9, y: 5.0, w: 8.2, h: 0.4, fontSize: 11, fontFace: "Calibri", color: C.navy, valign: "middle", margin: 0 });
  }

  // ========== SLIDE 9: CIERRE ==========
  {
    const s = pres.addSlide();
    s.background = { color: C.navy };
    // Decorative shapes
    s.addShape(pres.shapes.RECTANGLE, { x: -1, y: -0.5, w: 3.5, h: 3.5, fill: { color: C.teal, transparency: 85 }, rotate: -15 });
    s.addShape(pres.shapes.RECTANGLE, { x: 7.5, y: 3.5, w: 4, h: 3.5, fill: { color: C.coral, transparency: 88 }, rotate: 20 });
    // Icon
    s.addImage({ data: icons.heart, x: 4.5, y: 0.8, w: 1, h: 1 });
    // Main text
    s.addText("Gracias", { x: 0.5, y: 1.9, w: 9, h: 1, fontSize: 48, fontFace: "Georgia", color: C.white, bold: true, align: "center", margin: 0 });
    s.addText("Por su compromiso con la seguridad neonatal y la excelencia clínica", { x: 0.5, y: 2.7, w: 9, h: 0.6, fontSize: 16, fontFace: "Calibri", color: C.lightGray, align: "center", margin: 0 });
    s.addShape(pres.shapes.RECTANGLE, { x: 4, y: 3.5, w: 2, h: 0.04, fill: { color: C.teal } });
    s.addText([
      { text: "NeoCalc IESS v1.0.0", options: { breakLine: true, fontSize: 14, color: C.grayText } },
      { text: "Herramientas Clínicas de Precisión — Neonatología IESS", options: { fontSize: 12, color: C.grayText } },
    ], { x: 0.5, y: 3.8, w: 9, h: 0.8, fontFace: "Calibri", align: "center", margin: 0 });
  }

  await pres.writeFile({ fileName: "C:\\Users\\leyva\\MIMO-projects\\revisiones\\lactancia\\NeoCalc_IESS_Presentacion.pptx" });
  console.log("✅ Presentación creada: NeoCalc_IESS_Presentacion.pptx");
}

main().catch(console.error);
