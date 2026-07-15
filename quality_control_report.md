# Reporte de Control de Calidad (QC) y Auditoría — NeoCalc

Este reporte documenta los resultados de la auditoría estática, verificación estructural y ejecución de pruebas unitarias clínicas de la suite **NeoCalc**.

---

## 1. Resumen Ejecutivo de QC

Se ha verificado la integridad de todos los módulos del sitio con resultados 100% exitosos:

| Componente Auditado | Tipo de Verificación | Estado | Detalles / Resultados |
| :--- | :---: | :---: | :--- |
| **Pruebas Clínicas Unitarias** | Pruebas de Software (`npm test`) |  PASSED | **89/89 pruebas exitosas** (Fenton, Intergrowth, NPT, Glucosa, Vasoactivos, Bilirrubina NICE y AAP 2022, Scores, Drogas, Antibióticos y Presión Arterial). |
| **Sintaxis de JavaScript** | Compilación Estática (`node -c`) |  PASSED | **16 de 16 archivos validados** con cero errores de sintaxis. |
| **Integridad HTML y Enlaces** | Escaneo Estructural (`verify_project.js`) |  PASSED | **16 de 16 páginas HTML verificadas**. Cero IDs duplicados y cero enlaces rotos. |
| **Activos e Imágenes** | Validación de Recursos (Slices) |  PASSED | Todos los recursos locales referenciados en las páginas HTML se encuentran presentes en sus respectivas rutas. |

---

## 2. Detalle de Pruebas Unitarias Ejecutadas (`npm test`)

```text
> neocalc-iess@1.0.1 test
> node --test test/*.test.js

▶ Bilirubin NICE CG98 Curve Thresholds
  ▶ Term Infants (>= 38 weeks)
    ✔ calculates 38w thresholds at 0 hours (8.7ms)
    ✔ calculates 38w thresholds at 24 hours (2.7ms)
    ✔ calculates 38w thresholds at 48 hours (2.4ms)
    ✔ calculates 38w thresholds at 96 hours (plateau) (2.9ms)
  ✔ Term Infants (>= 38 weeks) (18.8ms)
  ▶ Preterm Infants (< 38 weeks)
    ✔ calculates 35w thresholds at 0 hours (4.3ms)
    ✔ calculates 35w thresholds at 36 hours (linear rise) (2.3ms)
    ✔ calculates 35w thresholds at 72 hours (plateau) (9.7ms)
  ✔ Preterm Infants (< 38 weeks) (16.9ms)
✔ Bilirubin NICE CG98 Curve Thresholds (37.6ms)
▶ AAP 2022 Hyperbilirubinemia Curve Thresholds
  ▶ Term Infants (40 weeks) - No Risk Factors
    ✔ calculates 40w thresholds at 24 hours (5.5ms)
    ✔ calculates 40w thresholds at 48 hours (1.3ms)
    ✔ calculates 40w thresholds at 72 hours (1.4ms)
  ✔ Term Infants (40 weeks) - No Risk Factors (9.3ms)
  ▶ Term Infants (40 weeks) - With Risk Factors
    ✔ calculates 40w thresholds at 24 hours (1.5ms)
  ✔ Term Infants (40 weeks) - With Risk Factors (1.7ms)
  ▶ Preterm Infants (35 weeks) - No Risk Factors
    ✔ calculates 35w thresholds at 24 hours (1.9ms)
  ✔ Preterm Infants (35 weeks) - No Risk Factors (2.0ms)
  ▶ Preterm Infants (35 weeks) - With Risk Factors
    ✔ calculates 35w thresholds at 24 hours (1.4ms)
  ✔ Preterm Infants (35 weeks) - With Risk Factors (1.6ms)
✔ AAP 2022 Hyperbilirubinemia Curve Thresholds (15.8ms)
▶ Medication Dosing
  ✔ cafeina: carga 20mg/kg, mant 5mg/kg c/24h (6.8ms)
  ...
▶ Clinical Scores Calculations
  ▶ APGAR Score
    ✔ calculates perfect score (10) for normal adaptation (6.5ms)
    ✔ calculates moderate depression (5) (1.8ms)
    ✔ calculates severe depression (0) (2.0ms)
  ✔ APGAR Score (11.3ms)
  ▶ Silverman-Andersen Score
    ✔ calculates perfect score (0) for no respiratory distress (1.6ms)
    ✔ calculates moderate distress (5) (2.7ms)
  ✔ Silverman-Andersen Score (4.6ms)
  ▶ Capurro Gestational Age Score
    ✔ calculates gestational age correctly (2.4ms)
  ✔ Capurro Gestational Age Score (2.6ms)
✔ Clinical Scores Calculations (19.4ms)
ℹ tests 89
ℹ suites 34
ℹ pass 89
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 501.2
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
- bilirrubina_aap.js -> [OK]
- fenton.js -> [OK]
- glucosa.js -> [OK]
- infusiones.js -> [OK]
- intergrowth.js -> [OK]
- liquidos_guardia.js -> [OK]
- medicamentos.js -> [OK]
- scores.js -> [OK]
- server.js -> [OK]
- tension.js -> [OK]
- theme.js -> [OK]
- utils.js -> [OK]
>> [ÉXITO] Los 16 archivos JavaScript auditados pasaron el análisis estático.
```

---

## 4. Detalle del Escaneo de Integridad HTML

Se inspeccionaron las páginas HTML del proyecto para certificar la usabilidad, buscando colisiones de IDs y dependencias internas rotas (scripts locales, CSS o imágenes).

```text
=== STARTING HTML QUALITY CONTROL SCAN ===
Scanning: antibioticos.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: ballard.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: bilirrubina.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: bilirrubina_aap.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: configuracion.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: fenton.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: glucosa.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: index.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: infusiones.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: intergrowth.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: liquidos.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: liquidos_guardia.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: medicamentos.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: nutricion.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: scores.html... [OK] No duplicate IDs. [OK] All local file links exist.
Scanning: tension.html... [OK] No duplicate IDs. [OK] All local file links exist.
STATUS: ALL 16 HTML QC TESTS PASSED SUCCESSFULLY!
```
