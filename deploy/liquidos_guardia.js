const CONFIG = {
  requerimientos: { 1: 70, 2: 90, 3: 110, 7: 135, 8: 160 },
  electrolitos: {
    termino: { na: 48, k: 48 },
    prematuro: { na: 48, k: 48 },
    vlbw: { na: 48, k: 72 },
    elbw: { na: 24, k: 48 }
  },
  horasPorDia: { 1: 24, 2: 48, 3: 72, 7: 168, 8: 192 },
  rangos: {
    tig: { min: 4, max: 12 },
    peso: { min: 500, max: 5000 },
    liquidos: { min: 60, max: 160 }
  }
};

let estado = { dia: 1 };

const calc = {
  volumenTotal: (pesoKg, liquidos) => pesoKg * liquidos,
  volumenNeto: (total, meds, leche) => Math.max(0, total - meds - leche),
  velocidadHora: (volNeto) => volNeto / 24,
  tig: (glucosa, velHora, pesoKg) => pesoKg > 0 ? (glucosa * velHora) / (pesoKg * 6) : 0,
  electrolito: (pesoKg) => pesoKg * 2,
  puedeIniciarElectrolito: (horasVida, horaInicio) => horasVida >= horaInicio
};

const html = {
  alerta: (tipo, mensaje) => `<div class="alert alert-${tipo}" style="margin-top:8px; padding:10px; border-radius:6px; font-size:0.82rem; font-weight:600; border-left:4px solid var(--${tipo === 'info' ? 'primary' : tipo === 'danger' ? 'danger' : 'warning'}); background-color: var(--card-bg); color: var(--text-primary);">${mensaje}</div>`
};

function copyIndicationToClipboard() {
  const text = document.getElementById('medicalIndicationText')?.textContent;
  if (!text || text === '-') return;

  navigator.clipboard.writeText(text).then(() => {
    const btnText = document.getElementById('copyBtnText');
    if (btnText) {
      btnText.textContent = '¡Copiado!';
      setTimeout(() => {
        btnText.textContent = 'Copiar';
      }, 2000);
    }
  });
}

function sugerirElectrolitos() {
  const tipoRN = document.getElementById('tipo-rn').value;
  const horasVida = CONFIG.horasPorDia[estado.dia];
  const reglas = CONFIG.electrolitos[tipoRN];

  const puedeNa = calc.puedeIniciarElectrolito(horasVida, reglas.na);
  const puedeK = calc.puedeIniciarElectrolito(horasVida, reglas.k);

  const inputNa = document.getElementById('na-aportes');
  const inputK = document.getElementById('k-aportes');

  if (inputNa) inputNa.value = puedeNa ? "2.0" : "0.0";
  if (inputK) inputK.value = puedeK ? "2.0" : "0.0";
}

function saveSharedValues() {
  const peso = parseFloat(document.getElementById('peso').value) || 0;
  const tipoRN = document.getElementById('tipo-rn').value;
  const liquidos = parseFloat(document.getElementById('liquidos-val').value) || parseFloat(document.getElementById('liquidos').value) || 70;

  if (peso > 0) {
    localStorage.setItem("neoCalcShare_weight", peso);
    localStorage.setItem("neoCalcFenton_weight", peso);
    localStorage.setItem("neoCalcIntergrowth_weight", peso);
    localStorage.setItem("neoCalcWeight_nutricion", (peso / 1000).toFixed(3));
  }

  // Estimar semanas a partir del tipo de recién nacido
  let estWeeks = 38;
  if (tipoRN === 'prematuro') estWeeks = 34;
  else if (tipoRN === 'vlbw') estWeeks = 30;
  else if (tipoRN === 'elbw') estWeeks = 26;
  localStorage.setItem("neoCalcShare_weeks", estWeeks);
  localStorage.setItem("neoCalcFenton_weeks", estWeeks);
  localStorage.setItem("neoCalcIntergrowth_weeks", estWeeks);

  localStorage.setItem("neoCalcShare_dol", estado.dia);
}

function calcular() {
  const peso = parseFloat(document.getElementById('peso').value);
  const glucosa = parseFloat(document.getElementById('glucosa').value);
  const tipoRN = document.getElementById('tipo-rn').value;
  const liquidos = parseFloat(document.getElementById('liquidos-val').value) || parseFloat(document.getElementById('liquidos').value) || 70;
  const antibioticos = parseFloat(document.getElementById('antibioticos').value) || 0;
  const calcio = parseFloat(document.getElementById('calcio').value) || 0;
  const naAporte = parseFloat(document.getElementById('na-aportes').value) || 0;
  const kAporte = parseFloat(document.getElementById('k-aportes').value) || 0;
  const lecheMlKg = parseFloat(document.getElementById('leche-val').value) || 0;

  const resVolTotal = document.getElementById('res-vol-total');
  const resVolMeds = document.getElementById('res-vol-meds');
  const resVolLeche = document.getElementById('res-vol-leche');
  const resLechePctLabel = document.getElementById('res-leche-pct-label');
  const resVolNeto = document.getElementById('res-vol-neto');
  const resVelHora = document.getElementById('res-vel-hora');
  const resTig = document.getElementById('res-tig');
  const resTigBadge = document.getElementById('tig-status-badge');
  const resNa = document.getElementById('res-na');
  const resK = document.getElementById('res-k');
  const alertsDiv = document.getElementById('alerts');
  const prescriptionText = document.getElementById('medicalIndicationText');
  const lecheVolumeDisplay = document.getElementById('leche-volume-calc');

  const inputVigDisplay = document.getElementById('input-vig-display');

  // Si los datos no son válidos o faltan las variables globales obligatorias
  if (!validateGlobalPatientData(false) || !peso || peso < CONFIG.rangos.peso.min || peso > CONFIG.rangos.peso.max || !glucosa || glucosa < 5 || glucosa > 25) {
    resVolTotal.textContent = '0.0 mL';
    resVolMeds.textContent = '0.0 mL';
    if (resVolLeche) resVolLeche.textContent = '0.0 mL';
    resVolNeto.textContent = '0.0 mL';
    resVelHora.textContent = '0.0 mL/h';
    resTig.textContent = '0.00 mg/kg/min';
    resNa.textContent = '0.0 mEq/d';
    resK.textContent = '0.0 mEq/d';
    if (resTigBadge) {
      resTigBadge.className = 'tig-badge low';
      resTigBadge.textContent = 'Incompleto';
    }
    if (prescriptionText) {
      prescriptionText.textContent = '-';
    }
    if (lecheVolumeDisplay) {
      lecheVolumeDisplay.textContent = 'Volumen de Leche: 0 mL/día (8 tomas de 0.0 mL)';
    }
    if (inputVigDisplay) {
      inputVigDisplay.textContent = '-';
    }
    alertsDiv.innerHTML = '';
    return;
  }

  const pesoKg = peso / 1000;
  const volTotal = calc.volumenTotal(pesoKg, liquidos);
  const volMeds = antibioticos + calcio;
  
  // Calcular volumen de leche en ml/día y volumen por cada una de las 8 tomas
  const volLeche = lecheMlKg * pesoKg;
  const tomaLeche = volLeche / 8;

  // Actualizar indicador interactivo en el panel de entradas
  if (lecheVolumeDisplay) {
    lecheVolumeDisplay.textContent = `Volumen de Leche: ${volLeche.toFixed(1)} mL/día (8 tomas de ${tomaLeche.toFixed(1)} mL)`;
  }

  const volNeto = calc.volumenNeto(volTotal, volMeds, volLeche);
  const velHora = calc.velocidadHora(volNeto);
  const tig = calc.tig(glucosa, velHora, pesoKg);
  const horasVida = CONFIG.horasPorDia[estado.dia];
  const reglas = CONFIG.electrolitos[tipoRN];

  // Aportes de electrólitos diarios (manuales)
  const naVal = naAporte * pesoKg;
  const kVal = kAporte * pesoKg;

  // Mostrar resultados
  resVolTotal.textContent = volTotal.toFixed(1) + ' mL';
  resVolMeds.textContent = '-' + volMeds.toFixed(1) + ' mL';
  
  if (resVolLeche) {
    resVolLeche.textContent = '-' + volLeche.toFixed(1) + ' mL';
  }
  if (resLechePctLabel) {
    resLechePctLabel.textContent = `${lecheMlKg.toFixed(0)} mL/kg/d (8 tomas de ${tomaLeche.toFixed(1)} mL)`;
  }

  const volSolucionIV = volNeto + calcio;
  const velInfusionHora = volSolucionIV / 24;

  resVolNeto.textContent = volNeto.toFixed(1) + ' mL';
  resVelHora.textContent = velInfusionHora.toFixed(1) + ' mL/h';
  resTig.textContent = tig.toFixed(2) + ' mg/kg/min';

  if (inputVigDisplay) {
    inputVigDisplay.textContent = tig.toFixed(2) + ' mg/kg/min';
  }

  if (resTigBadge) {
    if (tig < CONFIG.rangos.tig.min) {
      resTigBadge.className = 'tig-badge low';
      resTigBadge.textContent = 'Baja';
    } else if (tig > CONFIG.rangos.tig.max) {
      resTigBadge.className = 'tig-badge high';
      resTigBadge.textContent = 'Alta';
    } else {
      resTigBadge.className = 'tig-badge normal';
      resTigBadge.textContent = 'Estable';
    }
  }

  // Generar concentraciones por cada 100 mL sobre el volumen real de la solución IV continua
  const naMeq100 = volSolucionIV > 0 ? (naVal * 100) / volSolucionIV : 0;
  const kMeq100 = volSolucionIV > 0 ? (kVal * 100) / volSolucionIV : 0;
  const calcioMl100 = volSolucionIV > 0 ? (calcio * 100) / volSolucionIV : 0;

  resNa.textContent = naVal.toFixed(2) + ' mEq/d';
  const naDesc = document.getElementById('res-na-desc');
  if (naDesc) {
    naDesc.textContent = `Aporte: ${naAporte.toFixed(1)} mEq/kg/d | Concentración: ${naMeq100.toFixed(2)} mEq/100 mL`;
  }

  resK.textContent = kVal.toFixed(2) + ' mEq/d';
  const kDesc = document.getElementById('res-k-desc');
  if (kDesc) {
    kDesc.textContent = `Aporte: ${kAporte.toFixed(1)} mEq/kg/d | Concentración: ${kMeq100.toFixed(2)} mEq/100 mL`;
  }

  const txtIndicacion = `dextrosa al ${glucosa.toFixed(1)}% 100 ml + cloruro de sodio ${naMeq100.toFixed(2)} meq + cloruro de potasio ${kMeq100.toFixed(2)} meq${calcio > 0 ? ' + gluconato de calcio 10% ' + calcioMl100.toFixed(2) + ' ml' : ''} pasar intravenoso a ${velInfusionHora.toFixed(1)} ml/h en infusion continua (Liquidos totales: ${liquidos.toFixed(0)} ml/kg/dia) (VIG: ${tig.toFixed(2)} mg/kg/min)`;

  if (prescriptionText) {
    prescriptionText.textContent = txtIndicacion;
  }

  // Alertas
  const alertas = [];
  if (tig < CONFIG.rangos.tig.min) {
    alertas.push(html.alerta('warning', '⚠️ TIG baja (<4 mg/kg/min). Riesgo de hipoglucemia.'));
  } else if (tig > CONFIG.rangos.tig.max) {
    alertas.push(html.alerta('danger', '🚨 TIG alta (>12 mg/kg/min). Riesgo de hiperglucemia.'));
  } else {
    alertas.push(html.alerta('success', '✓ TIG en rango adecuado (4-12 mg/kg/min)'));
  }

  // Alertas sobre momento de inicio clínico según guías
  const puedeNaSugerido = calc.puedeIniciarElectrolito(horasVida, reglas.na);
  const puedeKSugerido = calc.puedeIniciarElectrolito(horasVida, reglas.k);

  if (naAporte > 0 && !puedeNaSugerido) {
    alertas.push(html.alerta('warning', `⚠️ WARNING: Sodio ingresado antes del periodo sugerido (esperar a las ${reglas.na}h de vida). Permisible sólo con ionograma de respaldo.`));
  }
  if (kAporte > 0 && !puedeKSugerido) {
    alertas.push(html.alerta('warning', `⚠️ WARNING: Potasio ingresado antes del periodo sugerido (esperar a las ${reglas.k}h de vida). Permisible sólo con ionograma de respaldo.`));
  }

  if (tipoRN === 'termino' && horasVida < 48 && naAporte === 0) {
    alertas.push(html.alerta('info', 'ℹ️ RN a término: esperar 48h para electrolitos (guía ESPGHAN)'));
  }
  if (tipoRN === 'prematuro' && horasVida < 48 && naAporte === 0) {
    alertas.push(html.alerta('info', 'ℹ️ Prematuro: esperar 48h para Na+ y K+'));
  }
  if (tipoRN === 'vlbw' && horasVida < 72 && kAporte === 0) {
    alertas.push(html.alerta('info', 'ℹ️ VLBW: considerar iniciar K+ después de 72h'));
  }
  if (tipoRN === 'elbw' && naAporte === 0) {
    // Info reminder for ELBW
    alertas.push(html.alerta('info', 'ℹ️ ELBW: ESPGHAN 2018 sugiere considerar Na+ desde día 1 si es necesario'));
  }

  if (peso < 1000 && liquidos > 80) {
    alertas.push(html.alerta('warning', '⚠️ RN <1000g: considerar restricción hídrica (60-80 ml/kg/día)'));
  }

  if (volMeds + volLeche > volTotal * 0.5) {
    alertas.push(html.alerta('warning', '⚠️ Los aportes enterales y medicamentos representan >50% del volumen total.'));
  }

  alertsDiv.innerHTML = alertas.join('');
}

function updatePatientInfoDisplay() {
  const rawWeight = localStorage.getItem("neoCalcShare_weight") || localStorage.getItem("neoCalcFenton_weight") || "";
  const weightVal = rawWeight !== "" ? parseFloat(rawWeight) : 0;
  const egWeeks = parseInt(localStorage.getItem("neoCalcShare_weeks") || localStorage.getItem("neoCalcFenton_weeks") || "0");
  const egDays = localStorage.getItem("neoCalcShare_days") || localStorage.getItem("neoCalcFenton_days") || "";
  const epnVal = localStorage.getItem("neoCalcShare_dol") || "";
  
  if (document.getElementById('peso')) {
    document.getElementById('peso').value = weightVal > 0 ? weightVal : "";
  }
  
  const inputTipoRN = document.getElementById('tipo-rn');
  if (inputTipoRN) {
    if (egWeeks >= 37) inputTipoRN.value = "termino";
    else if (egWeeks >= 32) inputTipoRN.value = "prematuro";
    else if (weightVal > 0 && weightVal < 1000) inputTipoRN.value = "elbw";
    else if (weightVal > 0 && weightVal <= 1500) inputTipoRN.value = "vlbw";
    else if (egWeeks > 0) inputTipoRN.value = "prematuro";
    else inputTipoRN.value = "";
  }

  const infoDisplay = document.getElementById("patientInfoDisplay");
  if (infoDisplay) {
    let text = "";
    if (weightVal > 0) {
      text += `Peso: <strong>${Math.round(weightVal)} g</strong>`;
    } else {
      text += `Peso: <strong>—</strong>`;
    }
    
    if (egWeeks > 0) {
      text += ` &nbsp;|&nbsp; EG: <strong>${egWeeks} sem${egDays !== "" ? ' + ' + egDays + ' días' : ''}</strong>`;
    } else {
      text += ` &nbsp;|&nbsp; EG: <strong>—</strong>`;
    }
    
    if (epnVal !== "") {
      text += ` &nbsp;|&nbsp; Edad Posnatal: <strong>Día ${epnVal}</strong>`;
    } else {
      text += ` &nbsp;|&nbsp; Edad Posnatal: <strong>—</strong>`;
    }
    infoDisplay.innerHTML = text;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updatePatientInfoDisplay();

  const savedDolRaw = localStorage.getItem("neoCalcShare_dol");
  const savedDol = (savedDolRaw !== null && savedDolRaw !== "") ? parseInt(savedDolRaw) : 0;

  // Activar botón del día guardado
  let targetDay = savedDol;
  if (![0, 1, 2, 3, 7, 8].includes(targetDay)) {
    if (targetDay >= 4 && targetDay <= 7) targetDay = 7;
    else if (targetDay >= 8) targetDay = 8;
    else targetDay = 0;
  }
  estado.dia = targetDay;

  document.querySelectorAll('.toggle-btn').forEach(btn => {
    const btnDay = parseInt(btn.dataset.day);
    if (btnDay === targetDay) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  const slider = document.getElementById('liquidos');
  const inputLiquidosVal = document.getElementById('liquidos-val');
  const targetVal = CONFIG.requerimientos[targetDay];
  if (slider) slider.value = targetVal;
  if (inputLiquidosVal) inputLiquidosVal.value = targetVal;

  // Rellenar sugerencias iniciales de sodio y potasio basales
  sugerirElectrolitos();

  // Sincronización del slider de Volumen de Leche Enteral (mL/kg/día)
  const milkSlider = document.getElementById('leche-slider');
  const milkInputVal = document.getElementById('leche-val');
  if (milkSlider && milkInputVal) {
    milkSlider.addEventListener('input', function() {
      milkInputVal.value = this.value;
      saveSharedValues();
      calcular();
    });

    milkInputVal.addEventListener('input', function() {
      const val = parseFloat(this.value) || 0;
      if (val >= 0 && val <= 160) {
        milkSlider.value = val;
      }
      saveSharedValues();
      calcular();
    });
  }

  // Vincular eventos de escucha para actualización y guardado
  const inputs = document.querySelectorAll(".calc-input");
  inputs.forEach(input => {
    input.addEventListener("input", () => {
      saveSharedValues();
      calcular();
    });
    input.addEventListener("change", () => {
      saveSharedValues();
      calcular();
    });
  });

  // Sincronización bidireccional Slider <-> Input de líquidos
  if (slider && inputLiquidosVal) {
    slider.addEventListener('input', function() {
      inputLiquidosVal.value = this.value;
      saveSharedValues();
      calcular();
    });

    inputLiquidosVal.addEventListener('input', function() {
      const val = parseFloat(this.value) || 0;
      if (val >= 60 && val <= 160) {
        slider.value = val;
      }
      saveSharedValues();
      calcular();
    });
  }

  document.getElementById('tipo-rn').addEventListener('change', () => {
    sugerirElectrolitos();
    saveSharedValues();
    calcular();
  });

  // Event listeners para botones de días
  document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      estado.dia = parseInt(this.dataset.day);

      const targetVal = CONFIG.requerimientos[estado.dia];
      const slider = document.getElementById('liquidos');
      const inputLiquidosVal = document.getElementById('liquidos-val');
      if (slider) slider.value = targetVal;
      if (inputLiquidosVal) inputLiquidosVal.value = targetVal;

      sugerirElectrolitos();
      saveSharedValues();
      calcular();
    });
  });

  // Manejadores para Navegación de Paneles (Entrada / Resultados)
  const btnShowResults = document.getElementById('btn-show-results');
  const btnBackInputs = document.getElementById('btn-back-inputs');
  const panelInputs = document.getElementById('panel-inputs');
  const panelResultados = document.getElementById('panel-resultados');

  if (btnShowResults && btnBackInputs && panelInputs && panelResultados) {
    btnShowResults.addEventListener('click', () => {
      const peso = parseFloat(document.getElementById('peso').value);
      const glucosa = parseFloat(document.getElementById('glucosa').value);
      
      if (!peso || peso < CONFIG.rangos.peso.min || peso > CONFIG.rangos.peso.max || !glucosa || glucosa < 5 || glucosa > 25) {
        calcular();
        if (typeof showToast === "function") {
          showToast("Ingrese un peso (500–5000 g) y dextrosa (5–25%) válidos.", "error");
        }
        return;
      }

      panelInputs.classList.remove('active');
      panelResultados.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      calcular();
    });

    btnBackInputs.addEventListener('click', () => {
      panelResultados.classList.remove('active');
      panelInputs.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  calcular();
});
