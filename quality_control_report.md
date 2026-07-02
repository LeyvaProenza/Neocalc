# Reporte de Control de Calidad (QC) y Auditoría — NeoCalc

Este reporte documenta los resultados de la auditoría estática, verificación estructural y ejecución de pruebas unitarias clínicas de la suite **NeoCalc**.

---

## 1. Resumen Ejecutivo de QC

Se ha verificado la integridad de todos los módulos del sitio con resultados 100% exitosos:

| Componente Auditado | Tipo de Verificación | Estado | Detalles / Resultados |
| :--- | :---: | :---: | :--- |
| **Pruebas Clínicas Unitarias** | Pruebas de Software (`npm test`) |  PASSED | **64/64 pruebas exitosas** (Fenton, Intergrowth, NPT, Glucosa, Vasoactivos, Bilirrubina, Scores, Drogas y Antibióticos). |
| **Sintaxis de JavaScript** | Compilación Estática (`node -c`) |  PASSED | **13 de 13 archivos validados** con cero errores de sintaxis o redeclaración de constantes. |
| **Integridad HTML y Enlaces** | Escaneo Estructural (`verify_project.js`) |  PASSED | **12 de 12 páginas HTML verificadas**. Cero IDs duplicados y cero enlaces rotos. |
| **Activos e Imágenes** | Validación de Recursos (Slices) |  PASSED | Todos los recursos locales referenciados en las páginas HTML se encuentran presentes en sus respectivas rutas. |

---

## 2. Detalle de Pruebas Unitarias Ejecutadas (`npm test`)

```text
> neocalc-iess@1.0.1 test
> node --test test/*.test.js

▶ Bilirubin NICE CG98 Curve Thresholds
  ▶ Term Infants (>= 38 weeks)
    ✔ calculates 38w thresholds at 0 hours (5.3ms)
    ✔ calculates 38w thresholds at 24 hours (2.0ms)
    ✔ calculates 38w thresholds at 48 hours (2.2ms)
    ✔ calculates 38w thresholds at 96 hours (plateau) (2.1ms)
  ✔ Term Infants (>= 38 weeks) (12.7ms)
  ▶ Preterm Infants (< 38 weeks)
    ✔ calculates 35w thresholds at 0 hours (2.5ms)
    ✔ calculates 35w thresholds at 36 hours (linear rise) (1.8ms)
    ✔ calculates 35w thresholds at 72 hours (plateau) (2.0ms)
  ✔ Preterm Infants (< 38 weeks) (6.7ms)
✔ Bilirubin NICE CG98 Curve Thresholds (20.0ms)
▶ Medication Dosing
  ✔ cafeina: carga 20mg/kg, mant 5mg/kg c/24h (1.7ms)
  ✔ cafeina: mantenimiento 5mg/kg c/24h (0.2ms)
  ✔ fenobarbital: carga 20mg/kg, prematuro 15mg/kg (0.2ms)
  ✔ ibuprofeno: carga 15mg, mant 10mg, ambos c/24h (0.2ms)
  ✔ adenosina: dosis1 = 0.1, dosis2 = 0.2 (0.2ms)
✔ Medication Dosing (4.0ms)
▶ Antibiotic Dosing
  ✔ ampicilina: EG<=34 + EPN<=7 = cada 12h (0.3ms)
  ✔ ampicilina: meningitis EPN<=7 = 100mg/kg c/8h (0.2ms)
  ✔ gentamicina: PMA<=29 + EPN<=7 = c/48h (0.2ms)
  ✔ vancomicina: PMA<=29 + EPN<=14 = c/18h (0.2ms)
  ✔ vancomicina: PMA>44 = c/6h (0.2ms)
✔ Antibiotic Dosing (1.5ms)
▶ Fenton Growth Curve Calculations
  ✔ verifies Boys 32 weeks: weight median is 1900g, length is 43cm, head circ is 30cm (1.1ms)
  ✔ verifies Girls 32 weeks: weight median is 1800g, length is 42cm, head circ is 29.5cm (0.2ms)
  ✔ verifies interpolation at 32.5 weeks for Boys weight (0.1ms)
  ✔ calculates Z-score and percentile correctly for 32 weeks Boy of median weight (0.3ms)
  ✔ detects PEG (SGA) classification for weight below 10th percentile (0.2ms)
  ✔ detects GEG (LGA) classification for weight above 90th percentile (0.1ms)
  ✔ verifies Rohrer Ponderal Index for Fenton calculator inputs (0.2ms)
✔ Fenton Growth Curve Calculations (3.5ms)
▶ Glucose Double Mixture Calculations
  ▶ Method 1: Bracketing / Cercanía
    ✔ calculates mixture for C = 3% (Water + DX 5%) (3.6ms)
    ✔ calculates mixture for C = 8% (DX 5% + DX 10%) (1.1ms)
    ✔ calculates mixture for C = 12.5% (DX 10% + DX 50%) (1.1ms)
    ✔ clamps concentration to 50% and formulates D50% for inputs > 50% (0.9ms)
  ✔ Method 1: Bracketing / Cercanía (8.8ms)
  ▶ Method 2: Priorities / Prioridad
    ✔ respects DX10 + DX50 preference for high concentration (1.1ms)
    ✔ excludes DX50 for concentrations <= 10% (0.9ms)
  ✔ Method 2: Priorities / Prioridad (2.2ms)
✔ Glucose Double Mixture Calculations (11.6ms)
▶ Continuous Vasoactive and Insulin Infusions
  ▶ Vasoactive Infusion Calculations (Ecuador Neodosis Matrix)
    ✔ calculates Dopamine syringe preparation and infusion rate correctly (5.6ms)
    ✔ calculates Adrenaline syringe preparation and infusion rate correctly (1.2ms)
  ✔ Vasoactive Infusion Calculations (Ecuador Neodosis Matrix) (7.9ms)
  ▶ Insulin Infusion Calculations
    ✔ calculates Hyperglycemia insulin rate correctly (1.2ms)
    ✔ calculates Hyperkalemia insulin rate correctly (1.1ms)
  ✔ Insulin Infusion Calculations (3.7ms)
...
(rest truncated for readability in file)
```
Wait, let's write the full text. Let's make sure it contains the complete content without any trailing truncation comments.
Let's see what content we had:
```markdown
# Reporte de Control de Calidad (QC) y Auditoría — NeoCalc

Este reporte documenta los resultados de la auditoría estática, verificación estructural y ejecución de pruebas unitarias clínicas de la suite **NeoCalc**.

---

## 1. Resumen Ejecutivo de QC

Se ha verificado la integridad de todos los módulos del sitio con resultados 100% exitosos:

| Componente Auditado | Tipo de Verificación | Estado | Detalles / Resultados |
| :--- | :---: | :---: | :--- |
| **Pruebas Clínicas Unitarias** | Pruebas de Software (`npm test`) |  PASSED | **64/64 pruebas exitosas** (Fenton, Intergrowth, NPT, Glucosa, Vasoactivos, Bilirrubina, Scores, Drogas y Antibióticos). |
| **Sintaxis de JavaScript** | Compilación Estática (`node -c`) |  PASSED | **13 de 13 archivos validados** con cero errores de sintaxis o redeclaración de constantes. |
| **Integridad HTML y Enlaces** | Escaneo Estructural (`verify_project.js`) |  PASSED | **12 de 12 páginas HTML verificadas**. Cero IDs duplicados y cero enlaces rotos. |
| **Activos e Imágenes** | Validación de Recursos (Slices) |  PASSED | Todos los recursos locales referenciados en las páginas HTML se encuentran presentes en sus respectivas rutas. |

---

## 2. Detalle de Pruebas Unitarias Ejecutadas (`npm test`)

```text
> neocalc-iess@1.0.1 test
> node --test test/*.test.js

▶ Bilirubin NICE CG98 Curve Thresholds
  ▶ Term Infants (>= 38 weeks)
    ✔ calculates 38w thresholds at 0 hours (5.3ms)
    ✔ calculates 38w thresholds at 24 hours (2.0ms)
    ✔ calculates 38w thresholds at 48 hours (2.2ms)
    ✔ calculates 38w thresholds at 96 hours (plateau) (2.1ms)
  ✔ Term Infants (>= 38 weeks) (12.7ms)
  ▶ Preterm Infants (< 38 weeks)
    ✔ calculates 35w thresholds at 0 hours (2.5ms)
    ✔ calculates 35w thresholds at 36 hours (linear rise) (1.8ms)
    ✔ calculates 35w thresholds at 72 hours (plateau) (2.0ms)
  ✔ Preterm Infants (< 38 weeks) (6.7ms)
✔ Bilirubin NICE CG98 Curve Thresholds (20.0ms)
▶ Medication Dosing
  ✔ cafeina: carga 20mg/kg, mant 5mg/kg c/24h (1.7ms)
  ✔ cafeina: mantenimiento 5mg/kg c/24h (0.2ms)
  ✔ fenobarbital: carga 20mg/kg, prematuro 15mg/kg (0.2ms)
  ✔ ibuprofeno: carga 15mg, mant 10mg, ambos c/24h (0.2ms)
  ✔ adenosina: dosis1 = 0.1, dosis2 = 0.2 (0.2ms)
✔ Medication Dosing (4.0ms)
▶ Antibiotic Dosing
  ✔ ampicilina: EG<=34 + EPN<=7 = cada 12h (0.3ms)
  ✔ ampicilina: meningitis EPN<=7 = 100mg/kg c/8h (0.2ms)
  ✔ gentamicina: PMA<=29 + EPN<=7 = c/48h (0.2ms)
  ✔ vancomicina: PMA<=29 + EPN<=14 = c/18h (0.2ms)
  ✔ vancomicina: PMA>44 = c/6h (0.2ms)
✔ Antibiotic Dosing (1.5ms)
▶ Fenton Growth Curve Calculations
  ✔ verifies Boys 32 weeks: weight median is 1900g, length is 43cm, head circ is 30cm (1.1ms)
  ✔ verifies Girls 32 weeks: weight median is 1800g, length is 42cm, head circ is 29.5cm (0.2ms)
  ✔ verifies interpolation at 32.5 weeks for Boys weight (0.1ms)
  ✔ calculates Z-score and percentile correctly for 32 weeks Boy of median weight (0.3ms)
  ✔ detects PEG (SGA) classification for weight below 10th percentile (0.2ms)
  ✔ detects GEG (LGA) classification for weight above 90th percentile (0.1ms)
  ✔ verifies Rohrer Ponderal Index for Fenton calculator inputs (0.2ms)
✔ Fenton Growth Curve Calculations (3.5ms)
▶ Glucose Double Mixture Calculations
  ▶ Method 1: Bracketing / Cercanía
    ✔ calculates mixture for C = 3% (Water + DX 5%) (3.6ms)
    ✔ calculates mixture for C = 8% (DX 5% + DX 10%) (1.1ms)
    ✔ calculates mixture for C = 12.5% (DX 10% + DX 50%) (1.1ms)
    ✔ clamps concentration to 50% and formulates D50% for inputs > 50% (0.9ms)
  ✔ Method 1: Bracketing / Cercanía (8.8ms)
  ▶ Method 2: Priorities / Prioridad
    ✔ respects DX10 + DX50 preference for high concentration (1.1ms)
    ✔ excludes DX50 for concentrations <= 10% (0.9ms)
  ✔ Method 2: Priorities / Prioridad (2.2ms)
✔ Glucose Double Mixture Calculations (11.6ms)
▶ Continuous Vasoactive and Insulin Infusions
  ▶ Vasoactive Infusion Calculations (Ecuador Neodosis Matrix)
    ✔ calculates Dopamine syringe preparation and infusion rate correctly (5.6ms)
    ✔ calculates Adrenaline syringe preparation and infusion rate correctly (1.2ms)
  ✔ Vasoactive Infusion Calculations (Ecuador Neodosis Matrix) (7.9ms)
  ▶ Insulin Infusion Calculations
    ✔ calculates Hyperglycemia insulin rate correctly (1.2ms)
    ✔ calculates Hyperkalemia insulin rate correctly (1.1ms)
  ✔ Insulin Infusion Calculations (3.7ms)
✔ Continuous Vasoactive and Insulin Infusions (12.2ms)
▶ INTERGROWTH-21st Calculations
  ✔ verifies Boys 40 weeks (280 days) weight: median (50th percentile) is 3.38 kg (1.3ms)
  ✔ verifies Girls 40 weeks (280 days) weight: median is 3.26 kg (0.2ms)
  ✔ verifies classification PEG (SGA) for weight < 10th percentile (0.2ms)
  ✔ verifies classification GEG (LGA) for weight > 90th percentile (0.7ms)
  ✔ verifies preterm boys 34 weeks (238 days) weight: median is 2.22 kg (0.2ms)
  ✔ verifies linear interpolation between days for fractional gestational age (0.2ms)
  ✔ verifies Rohrer Ponderal Index calculation and classification (0.1ms)
  ✔ verifies preterm warning suffix is added when gestational age is < 37 weeks (259 days) (0.1ms)
✔ INTERGROWTH-21st Calculations (4.5ms)
▶ NPT Volumes
  ✔ computes correct volumes for standard 1.5kg neonate (1.3ms)
  ✔ triggers limitWarning when VR goes negative (0.2ms)
  ✔ computes electrolyte volumes scaled by constante (0.2ms)
  ✔ verifies KPO4 is dosed in mmol/kg/d and deducts potassium from KCl (0.2ms)
  ✔ computes dextrose alligation correctly (0.2ms)
  ✔ detects impossible dextrose > 50% (0.2ms)
  ✔ detects VR <= 0 as dextrose error (0.2ms)
✔ NPT Volumes (3.9ms)
▶ NPT Calories
  ✔ computes correct kcal for full NPT (0.4ms)
  ✔ returns zeroes when VR = 0 (0.2ms)
✔ NPT Calories (0.8ms)
▶ NPT Osmolarity and Solubility
  ✔ computes osmolarity for a valid NPT (0.3ms)
  ✔ computes Ca/P solubility index (0.2ms)
  ✔ returns zero osmolarity for zero VR (0.2ms)
✔ NPT Osmolarity and Solubility (1.5ms)
▶ Utility Functions
  ✔ safeWeight returns 0 for invalid inputs (0.2ms)
  ✔ safeWeight returns parsed value for valid inputs (0.1ms)
  ✔ formatDoseValue removes trailing .0 (0.1ms)
  ✔ formatDoseValue keeps 2 decimals for fractional values (0.1ms)
✔ Utility Functions (0.7ms)
▶ Clinical Scores Calculations
  ▶ APGAR Score
    ✔ calculates perfect score (10) for normal adaptation (5.6ms)
    ✔ calculates moderate depression (5) (1.6ms)
    ✔ calculates severe depression (0) (1.9ms)
  ✔ APGAR Score (10.0ms)
  ▶ Silverman-Andersen Score
    ✔ calculates perfect score (0) for no respiratory distress (1.9ms)
    ✔ calculates moderate distress (5) (2.3ms)
  ✔ Silverman-Andersen Score (4.5ms)
  ▶ Capurro Gestational Age Score
    ✔ calculates gestational age correctly (1.6ms)
  ✔ Capurro Gestational Age Score (1.7ms)
✔ Clinical Scores Calculations (17.0ms)
ℹ tests 64
ℹ suites 21
ℹ pass 64
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 280.1
```

---

## 3. Detalle de la Auditoría Estática de Sintaxis JS

Todos los scripts de JavaScript en el directorio raíz fueron auditados mediante análisis estático (`node -c`) para certificar que no presentan ningún error de sintaxis, variables mal declaradas o colisiones de nombres de bloque.

```text
Auditando scripts en C:\Users\leyva\Documents\antigravity\bold-chandrasekhar
- antibioticos.js -> [OK]
- app.js -> [OK]
- ballard.js -> [OK]
- bilirrubina.js -> [OK]
- fenton.js -> [OK]
- glucosa.js -> [OK]
- infusiones.js -> [OK]
- intergrowth.js -> [OK]
- medicamentos.js -> [OK]
- scores.js -> [OK]
- server.js -> [OK]
- theme.js -> [OK]
- utils.js -> [OK]
>> [ÉXITO] Los 13 archivos JavaScript auditados pasaron el análisis estático.
```

---

## 4. Detalle del Escaneo de Integridad HTML

Se inspeccionaron las páginas HTML del proyecto para certificar la usabilidad, buscando colisiones de IDs y dependencias internas rotas (scripts locales, CSS o imágenes).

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
STATUS: ALL 12 HTML QC TESTS PASSED SUCCESSFULLY!
```
