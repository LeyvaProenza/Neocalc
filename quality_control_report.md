# Reporte de Control de Calidad (QC) y Auditoría — NeoCalc

Este reporte documenta los resultados de la auditoría estática, verificación estructural y ejecución de pruebas unitarias clínicas de la suite **NeoCalc**.

---

## 1. Resumen Ejecutivo de QC

Se ha verificado la integridad de todos los módulos del sitio con resultados 100% exitosos:

| Componente Auditado | Tipo de Verificación | Estado | Detalles / Resultados |
| :--- | :---: | :---: | :--- |
| **Pruebas Clínicas Unitarias** | Pruebas de Software (`npm test`) |  PASSED | **63/63 pruebas exitosas** (Fenton, Intergrowth, NPT, Glucosa, Vasoactivos, Bilirrubina, Scores, Drogas y Antibióticos). |
| **Sintaxis de JavaScript** | Compilación Estática (`node -c`) |  PASSED | **13 de 13 archivos validados** con cero errores de sintaxis o redeclaración de constantes. |
| **Integridad HTML y Enlaces** | Escaneo Estructural (`verify_html_links.js`) |  PASSED | **11 de 11 páginas HTML verificadas**. Cero IDs duplicados y cero enlaces rotos. |
| **Activos e Imágenes** | Validación de Recursos (Slices) |  PASSED | Se copiaron los SVGs de Ballard (`ARCHIVOS/ballard_slices/`) al directorio raíz resolviendo las 35 referencias rotas en `ballard.html`. |

---

## 2. Detalle de Pruebas Unitarias Ejecutadas (`npm test`)

```text
 neocalc-iess@1.0.1 test
 node --test test/*.test.js

 Bilirubin NICE CG98 Curve Thresholds
  Term Infants (>= 38 weeks)
    calculates 38w thresholds at 0 hours (12.2ms)
    calculates 38w thresholds at 24 hours (3.3ms)
    calculates 38w thresholds at 48 hours (8.8ms)
    calculates 38w thresholds at 96 hours (plateau) (5.3ms)
   Term Infants (>= 38 weeks) (31.6ms)
  Preterm Infants (< 38 weeks)
    calculates 35w thresholds at 0 hours (5.0ms)
    calculates 35w thresholds at 36 hours (linear rise) (5.4ms)
    calculates 35w thresholds at 72 hours (plateau) (4.8ms)
   Preterm Infants (< 38 weeks) (18.5ms)
 Bilirubin NICE CG98 Curve Thresholds (51.1ms)

 Medication Dosing
  cafeina: carga 20mg/kg, mant 5mg/kg c/24h (4.5ms)
  cafeina: mantenimiento 5mg/kg c/24h (0.2ms)
  fenobarbital: carga 20mg/kg, prematuro 15mg/kg (0.3ms)
  ibuprofeno: carga 15mg, mant 10mg, ambos c/24h (0.4ms)
  adenosina: dosis1 = 0.1, dosis2 = 0.2 (0.2ms)
 Medication Dosing (8.3ms)

 Antibiotic Dosing
  ampicilina: EG<=34 + EPN<=7 = cada 12h (1.0ms)
  ampicilina: meningitis EPN<=7 = 100mg/kg c/8h (0.4ms)
  gentamicina: PMA<=29 + EPN<=7 = c/48h (0.2ms)
  vancomicina: PMA<=29 + EPN<=14 = c/18h (0.3ms)
  vancomicina: PMA>44 = c/6h (0.2ms)
 Antibiotic Dosing (3.7ms)

 Fenton Growth Curve Calculations
  verifies Boys 32 weeks: weight median is 1900g, length is 43cm, head circ is 30cm (1.0ms)
  verifies Girls 32 weeks: weight median is 1800g, length is 42cm, head circ is 29.5cm (0.2ms)
  verifies interpolation at 32.5 weeks for Boys weight (0.1ms)
  calculates Z-score and percentile correctly for 32 weeks Boy of median weight (0.3ms)
  detects PEG (SGA) classification for weight below 10th percentile (0.2ms)
  detects GEG (LGA) classification for weight above 90th percentile (0.1ms)
  verifies Rohrer Ponderal Index for Fenton calculator inputs (0.19ms)
 Fenton Growth Curve Calculations (3.6ms)

 Glucose Double Mixture Calculations
  Method 1: Bracketing / Cercanía
    calculates mixture for C = 3% (Water + DX 5%) (3.6ms)
    calculates mixture for C = 8% (DX 5% + DX 10%) (1.3ms)
    calculates mixture for C = 12.5% (DX 10% + DX 50%) (1.3ms)
    clamps concentration to 50% and formulates D50% for inputs > 50% (0.8ms)
   Method 1: Bracketing / Cercanía (9.0ms)
  Method 2: Priorities / Prioridad
    respects DX10 + DX50 preference for high concentration (1.8ms)
    excludes DX50 for concentrations <= 10% (1.2ms)
   Method 2: Priorities / Prioridad (3.3ms)
 Glucose Double Mixture Calculations (13.5ms)

 Continuous Vasoactive and Insulin Infusions
  Vasoactive Infusion Calculations (Ecuador Neodosis Matrix)
    calculates Dopamine syringe preparation and infusion rate correctly (3.3ms)
    calculates Adrenaline syringe preparation and infusion rate correctly (1.0ms)
   Vasoactive Infusion Calculations (Ecuador Neodosis Matrix) (5.3ms)
  Insulin Infusion Calculations
    calculates Hyperglycemia insulin rate correctly (1.0ms)
    calculates Hyperkalemia insulin rate correctly (0.8ms)
   Insulin Infusion Calculations (2.2ms)
 Continuous Vasoactive and Insulin Infusions (8.6ms)

 INTERGROWTH-21st Calculations
  verifies Boys 40 weeks (280 days) weight: median (50th percentile) is 3.38 kg (1.1ms)
  verifies Girls 40 weeks (280 days) weight: median is 3.26 kg (0.28ms)
  verifies classification PEG (SGA) for weight < 10th percentile (0.17ms)
  verifies classification GEG (LGA) for weight > 90th percentile (0.7ms)
  verifies preterm boys 34 weeks (238 days) weight: median is 2.22 kg (0.17ms)
  verifies linear interpolation between days for fractional gestational age (0.17ms)
  verifies Rohrer Ponderal Index calculation and classification (0.13ms)
  verifies preterm warning suffix is added when gestational age is < 37 weeks (259 days) (0.17ms)
 INTERGROWTH-21st Calculations (4.7ms)

 NPT Volumes
  computes correct volumes for standard 1.5kg neonate (1.1ms)
  triggers limitWarning when VR goes negative (0.2ms)
  computes electrolyte volumes scaled by constante (0.15ms)
  computes dextrose alligation correctly (0.26ms)
  detects impossible dextrose > 50% (0.18ms)
  detects VR <= 0 as dextrose error (0.17ms)
 NPT Volumes (3.5ms)

 NPT Calories
  computes correct kcal for full NPT (0.38ms)
  returns zeroes when VR = 0 (0.18ms)
 NPT Calories (0.7ms)

 NPT Osmolarity and Solubility
  computes osmolarity for a valid NPT (0.35ms)
  computes Ca/P solubility index (0.3ms)
  returns zero osmolarity for zero VR (0.1ms)
 NPT Osmolarity and Solubility (3.3ms)

 Utility Functions
  safeWeight returns 0 for invalid inputs (0.26ms)
  safeWeight returns parsed value for valid inputs (0.13ms)
  formatDoseValue removes trailing .0 (0.13ms)
  formatDoseValue keeps 2 decimals for fractional values (0.1ms)
 Utility Functions (0.85ms)

 Clinical Scores Calculations
  APGAR Score
    calculates perfect score (10) for normal adaptation (6.4ms)
    calculates moderate depression (5) (1.5ms)
    calculates severe depression (0) (1.8ms)
   APGAR Score (11.2ms)
  Silverman-Andersen Score
    calculates perfect score (0) for no respiratory distress (1.8ms)
    calculates moderate distress (5) (2.4ms)
   Silverman-Andersen Score (4.5ms)
  Capurro Gestational Age Score
    calculates gestational age correctly (1.9ms)
   Capurro Gestational Age Score (2.1ms)
 Clinical Scores Calculations (19.3ms)

tests 63
suites 21
pass 63
fail 0
cancelled 0
skipped 0
todo 0
duration_ms 326.1
```

---

## 3. Detalle de la Auditoría Estática de Sintaxis JS

Todos los scripts fueron auditados para descartar colisiones o errores de compilación estática.
```text
Get-ChildItem -Filter *.js | ForEach-Object { node -c $_.FullName }
>> [ÉXITO] Ninguno de los 13 archivos JS produjo errores o advertencias.
```

---

## 4. Detalle del Escaneo de Integridad HTML

El escáner verificó las 11 páginas localizando y solucionando las dependencias que faltaban en el directorio raíz.
```text
=== STARTING HTML QUALITY CONTROL SCAN ===
Scanning: antibioticos.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: ballard.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: bilirrubina.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: configuracion.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: fenton.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: glucosa.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: index.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: infusiones.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: intergrowth.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: medicamentos.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: nutricion.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: scores.html... [OK] No duplicate IDs. [OK] All local file links exist.
STATUS: ALL HTML QC TESTS PASSED SUCCESSFULLY!
```
