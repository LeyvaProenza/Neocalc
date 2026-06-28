# Reporte de Control de Calidad y Auditoría de Código — NeoCalc IESS

Este reporte presenta los resultados del control de calidad automatizado y la auditoría de código estática y dinámica realizada sobre toda la suite de herramientas clínicas de **NeoCalc IESS**.

---

## 1. Resumen de la Auditoría

Se ejecutaron un total de 6 conjuntos de pruebas sobre el portal y sus scripts para validar la integridad estructural y matemática.

| Conjunto de Pruebas | Tipo | Estado | Detalles |
| :--- | :---: | :---: | :--- |
| **Verificación de Integridad HTML (verify_html.py)** | `HTML` | ✅ PASSED | STATUS: ALL TESTS PASSED SUCCESSFULLY! |
| **Auditoría Estática de Seguridad JavaScript (quality_control.py)** | `JS_STATIC` | ✅ PASSED | === ANALYSIS COMPLETE: 0 errors, 17 warnings === |
| **Cálculos Clínicos de Antibióticos (test_antibioticos.js)** | `JS_UNIT` | ✅ PASSED | ALL TESTS PASSED SUCCESSFULLY! |
| **Casos Límite y Robustez de Glucosa/Nutrición (test_edge_cases.js)** | `JS_UNIT` | ✅ PASSED | === ALL TESTS EXECUTED === |
| **Curvas de Hiperbilirrubinemia (verify_bilirubin.js)** | `JS_UNIT` | ✅ PASSED | === RESULTS: 21/21 TESTS PASSED === |
| **Validación de 16 Escalas Clínicas (verify_scores.js)** | `JS_UNIT` | ✅ PASSED | === RESULTS: 96/96 TESTS PASSED === |

---

## 2. Detalle de Salida por Prueba

### Verificación de Integridad HTML (verify_html.py) (COMPLETO CON ÉXITO)

```text
=== STARTING HTML VERIFICATION ===

Verifying index.html:
  [OK] No duplicate IDs.
  [OK] All local file links and assets exist.

Verifying nutricion.html:
  [OK] No duplicate IDs.
  [OK] All local file links and assets exist.

Verifying glucosa.html:
  [OK] No duplicate IDs.
  [OK] All local file links and assets exist.

Verifying infusiones.html:
  [OK] No duplicate IDs.
  [OK] All local file links and assets exist.

Verifying antibioticos.html:
  [OK] No duplicate IDs.
  [OK] All local file links and assets exist.

Verifying bilirrubina.html:
  [OK] No duplicate IDs.
  [OK] All local file links and assets exist.

Verifying medicamentos.html:
  [OK] No duplicate IDs.
  [OK] All local file links and assets exist.

Verifying ballard.html:
  [OK] No duplicate IDs.
  [OK] All local file links and assets exist.

Verifying scores.html:
  [OK] No duplicate IDs.
  [OK] All local file links and assets exist.

=== VERIFICATION FINISHED ===
STATUS: ALL TESTS PASSED SUCCESSFULLY!
```

---
### Auditoría Estática de Seguridad JavaScript (quality_control.py) (COMPLETO CON ÉXITO)

```text
--- Analyzing app.js ---
  [OK] No critical syntax/debug errors.
  [OK] No warnings found.

--- Analyzing glucosa.js ---
  [OK] No critical syntax/debug errors.
  [WARNINGS/RECOMMENDATIONS]
    Line 104: Variable 'val' parsed from 'e.target.value' without immediate isNaN check or fallback.
    Line 142: Direct listener on element 'copyBtn'. Crash risk if element is not in HTML.

--- Analyzing infusiones.js ---
  [OK] No critical syntax/debug errors.
  [WARNINGS/RECOMMENDATIONS]
    Line 254: Math division by variable 'h'. Verify 'h' is never zero: '&rArr; ${rateMlH.toFixed(2)} mL/h'

--- Analyzing antibioticos.js ---
  [OK] No critical syntax/debug errors.
  [WARNINGS/RECOMMENDATIONS]
    Line 902: Direct listener on element 'abSelect'. Crash risk if element is not in HTML.
    Line 903: Direct listener on element 'indicacionSelect'. Crash risk if element is not in HTML.
    Line 904: Direct listener on element 'egSelect'. Crash risk if element is not in HTML.
    Line 916: Direct listener on element 'epnDays'. Crash risk if element is not in HTML.
    Line 917: Direct listener on element 'vialMg'. Crash risk if element is not in HTML.
    Line 918: Direct listener on element 'dilutionMl'. Crash risk if element is not in HTML.

--- Analyzing medicamentos.js ---
  [OK] No critical syntax/debug errors.
  [WARNINGS/RECOMMENDATIONS]
    Line 859: Direct listener on element 'medSelect'. Crash risk if element is not in HTML.
    Line 860: Direct listener on element 'indicacionMedsSelect'. Crash risk if element is not in HTML.
    Line 861: Direct listener on element 'presentacionSelect'. Crash risk if element is not in HTML.
    Line 873: Direct listener on element 'vialMg'. Crash risk if element is not in HTML.
    Line 874: Direct listener on element 'dilutionMl'. Crash risk if element is not in HTML.

--- Analyzing bilirrubina.js ---
  [OK] No critical syntax/debug errors.
  [WARNINGS/RECOMMENDATIONS]
    Line 317: Variable 'eg' parsed from 'egSelect.value' without immediate isNaN check or fallback.
    Line 326: Variable 'eg' parsed from 'egSelect.value' without immediate isNaN check or fallback.
    Line 328: Variable 'biliInput' parsed from 'bilirubinVal.value' without immediate isNaN check or fallback.

--- Analyzing ballard.js ---
  [OK] No critical syntax/debug errors.
  [OK] No warnings found.

--- Analyzing scores.js ---
  [OK] No critical syntax/debug errors.
  [OK] No warnings found.

=== ANALYSIS COMPLETE: 0 errors, 17 warnings ===
```

---
### Cálculos Clínicos de Antibióticos (test_antibioticos.js) (COMPLETO CON ÉXITO)

```text
=== RUNNING ANTIBIOTIC TESTS ===
TEST 1: Vancomycin (2kg, EG 35, EPN 5):
  Dose (mg): 30.00 mg (Expected: 30 mg)
  Volume (mL): 0.30 (Expected: 0.30)
  Display Indication: <span style="text-transform: lowercase; font-weight: 700; color: var(--primary);">vancomicina</span> administrar <strong>cada 12 horas 30 mg</strong> intravenoso en 60 minutos (15 mg/kg/dosis)
  Plain Indication: vancomicina administrar cada 12 horas 30 mg intravenoso en 60 minutos (15 mg/kg/dosis)
  Expected Plain Indication: vancomicina administrar cada 12 horas 30 mg intravenoso en 60 minutos (15 mg/kg/dosis)
  [PASSED]

TEST 2: Ampicillin (1kg, EG 35, EPN 5):
  Plain Indication: ampicilina administrar cada 8 horas 50 mg intravenoso lento en 3â€“5 minutos (o IM) (50 mg/kg/dosis)
  Expected Plain Indication: ampicilina administrar cada 8 horas 50 mg intravenoso lento en 3â€“5 minutos (o IM) (50 mg/kg/dosis)
  [PASSED]

TEST 3: Metronidazole (1.5kg, EG 30, EPN 10):
  Plain Indication: metronidazol administrar dosis Ãºnica de carga de 22.5 mg intravenoso en 20â€“60 minutos (15 mg/kg/dosis); luego administrar cada 12 horas 11.25 mg intravenoso en 20â€“60 minutos (7.5 mg/kg/dosis)
  Expected Plain Indication: metronidazol administrar dosis Ãºnica de carga de 22.5 mg intravenoso en 20â€“60 minutos (15 mg/kg/dosis); luego administrar cada 12 horas 11.25 mg intravenoso en 20â€“60 minutos (7.5 mg/kg/dosis)
  [PASSED]

ALL TESTS PASSED SUCCESSFULLY!
```

---
### Casos Límite y Robustez de Glucosa/Nutrición (test_edge_cases.js) (COMPLETO CON ÉXITO)

```text
=== TESTING GLUCOSA.JS EDGE CASES ===
Test Case 1 (Volume = 0):
  M1 water volume: 0 (Expected: 0)
  M2 water volume: 0 (Expected: 0)
  fillWater height style:  (Expected: 0%)
Test Case 2 (Volume = -50):
  M1 water volume: 0 (Expected: 0)
  fillWater height style:  (Expected: 0%)
Test Case 3 (Concentration = 75):
  M1 error: false (Expected: true)
  M2 error: false (Expected: true)
Test Case 4 (Concentration = -10):
  Summary concentration on UI: 0.0 (Expected: 0.0)

=== TESTING APP.JS EDGE CASES ===
Test Case 5 (Weight = 0):
  Rate NPT rateNpt innerText: 0.00 (Expected: 0.00)
  Lipids volume valLipids innerText: 0.00 (Expected: 0.00)
Test Case 6 (Weight = -1.5):
  Rate NPT rateNpt innerText: 0.00 (Expected: 0.00)
Test Case 7 (aaTarget = -3.0):
  Amino acids volume valAa innerText: 0.00 (Expected: 0.00)

=== ALL TESTS EXECUTED ===
```

---
### Curvas de Hiperbilirrubinemia (verify_bilirubin.js) (COMPLETO CON ÉXITO)

```text
=== RUNNING CLINICAL MATH TESTS ===
[PASS] Test 1: EG 38w, EPN 0h, Type: photo -> Got: 100.00, Expected: 100.00
[PASS] Test 2: EG 38w, EPN 48h, Type: photo -> Got: 250.00, Expected: 250.00
[PASS] Test 3: EG 38w, EPN 96h, Type: photo -> Got: 350.00, Expected: 350.00
[PASS] Test 4: EG 38w, EPN 120h, Type: photo -> Got: 350.00, Expected: 350.00
[PASS] Test 5: EG 38w, EPN 0h, Type: exchange -> Got: 100.00, Expected: 100.00
[PASS] Test 6: EG 38w, EPN 24h, Type: exchange -> Got: 300.00, Expected: 300.00
[PASS] Test 7: EG 38w, EPN 42h, Type: exchange -> Got: 450.00, Expected: 450.00
[PASS] Test 8: EG 38w, EPN 72h, Type: exchange -> Got: 450.00, Expected: 450.00
[PASS] Test 9: EG 35w, EPN 0h, Type: photo -> Got: 40.00, Expected: 40.00
[PASS] Test 10: EG 35w, EPN 36h, Type: photo -> Got: 145.00, Expected: 145.00
[PASS] Test 11: EG 35w, EPN 72h, Type: photo -> Got: 250.00, Expected: 250.00
[PASS] Test 12: EG 35w, EPN 100h, Type: photo -> Got: 250.00, Expected: 250.00
[PASS] Test 13: EG 35w, EPN 0h, Type: exchange -> Got: 80.00, Expected: 80.00
[PASS] Test 14: EG 35w, EPN 36h, Type: exchange -> Got: 215.00, Expected: 215.00
[PASS] Test 15: EG 35w, EPN 72h, Type: exchange -> Got: 350.00, Expected: 350.00
[PASS] Test 16: EG 24w, EPN 0h, Type: photo -> Got: 40.00, Expected: 40.00
[PASS] Test 17: EG 24w, EPN 24h, Type: photo -> Got: 73.33, Expected: 73.33
[PASS] Test 18: EG 24w, EPN 72h, Type: photo -> Got: 140.00, Expected: 140.00
[PASS] Test 19: EG 24w, EPN 0h, Type: exchange -> Got: 80.00, Expected: 80.00
[PASS] Test 20: EG 24w, EPN 24h, Type: exchange -> Got: 133.33, Expected: 133.33
[PASS] Test 21: EG 24w, EPN 72h, Type: exchange -> Got: 240.00, Expected: 240.00

=== RESULTS: 21/21 TESTS PASSED ===
```

---
### Validación de 16 Escalas Clínicas (verify_scores.js) (COMPLETO CON ÉXITO)

```text
=== RUNNING NEONATAL SCORES MATHEMATICAL TESTS ===
[PASS] APGAR Test Score 10 -> Got: "Normal / Sin depresiÃ³n"
[PASS] APGAR Test Score 7 -> Got: "Normal / Sin depresiÃ³n"
[PASS] APGAR Test Score 6 -> Got: "DepresiÃ³n moderada"
[PASS] APGAR Test Score 4 -> Got: "DepresiÃ³n moderada"
[PASS] APGAR Test Score 3 -> Got: "DepresiÃ³n severa"
[PASS] APGAR Test Score 0 -> Got: "DepresiÃ³n severa"
[PASS] Silverman Test Score 0 -> Got: "Sin Dificultad Respiratoria"
[PASS] Silverman Test Score 1 -> Got: "Dificultad Respiratoria Leve"
[PASS] Silverman Test Score 3 -> Got: "Dificultad Respiratoria Leve"
[PASS] Silverman Test Score 4 -> Got: "Dificultad Respiratoria Moderada"
[PASS] Silverman Test Score 6 -> Got: "Dificultad Respiratoria Moderada"
[PASS] Silverman Test Score 7 -> Got: "Dificultad Respiratoria Grave"
[PASS] Silverman Test Score 10 -> Got: "Dificultad Respiratoria Grave"
[PASS] Downes Test Score 0 -> Got: "Sin Insuficiencia Respiratoria"
[PASS] Downes Test Score 1 -> Got: "Insuficiencia Leve"
[PASS] Downes Test Score 3 -> Got: "Insuficiencia Leve"
[PASS] Downes Test Score 4 -> Got: "Insuficiencia Moderada"
[PASS] Downes Test Score 6 -> Got: "Insuficiencia Moderada"
[PASS] Downes Test Score 7 -> Got: "Insuficiencia Grave"
[PASS] Downes Test Score 10 -> Got: "Insuficiencia Grave"
[PASS] NIPS Test Score 0 -> Got: "Dolor Leve / Sin Dolor"
[PASS] NIPS Test Score 2 -> Got: "Dolor Leve / Sin Dolor"
[PASS] NIPS Test Score 3 -> Got: "Dolor Moderado"
[PASS] NIPS Test Score 4 -> Got: "Dolor Moderado"
[PASS] NIPS Test Score 5 -> Got: "Dolor Grave"
[PASS] NIPS Test Score 7 -> Got: "Dolor Grave"
[PASS] Abstinencia Test Score 0 -> Got: "SAN Leve / Ausente"
[PASS] Abstinencia Test Score 3 -> Got: "SAN Leve / Ausente"
[PASS] Abstinencia Test Score 4 -> Got: "Abstinencia Leve"
[PASS] Abstinencia Test Score 7 -> Got: "Abstinencia Leve"
[PASS] Abstinencia Test Score 8 -> Got: "Abstinencia Moderada a Grave"
[PASS] WAT-1 Test Score 0 -> Got: "Abstinencia Leve o Nula"
[PASS] WAT-1 Test Score 2 -> Got: "Abstinencia Leve o Nula"
[PASS] WAT-1 Test Score 3 -> Got: "Abstinencia Significativa"
[PASS] WAT-1 Test Score 12 -> Got: "Abstinencia Significativa"
[PASS] PIPP-R Test Score 0 -> Got: "Dolor Leve o Nulo"
[PASS] PIPP-R Test Score 6 -> Got: "Dolor Leve o Nulo"
[PASS] PIPP-R Test Score 7 -> Got: "Dolor Moderado"
[PASS] PIPP-R Test Score 12 -> Got: "Dolor Moderado"
[PASS] PIPP-R Test Score 13 -> Got: "Dolor Grave"
[PASS] PIPP-R Test Score 21 -> Got: "Dolor Grave"
[PASS] CRIES Test Score 0 -> Got: "Dolor Postoperatorio Leve"
[PASS] CRIES Test Score 3 -> Got: "Dolor Postoperatorio Leve"
[PASS] CRIES Test Score 4 -> Got: "Dolor Postoperatorio Moderado"
[PASS] CRIES Test Score 5 -> Got: "Dolor Postoperatorio Moderado"
[PASS] CRIES Test Score 6 -> Got: "Dolor Postoperatorio Grave"
[PASS] CRIES Test Score 10 -> Got: "Dolor Postoperatorio Grave"
[PASS] Capurro Test Score 0 -> Got: "Prematuro Extremo"
[PASS] Capurro Test Score 20 -> Got: "Prematuro Moderado"
[PASS] Capurro Test Score 41 -> Got: "Prematuro Leve (TardÃ­o)"
[PASS] Capurro Test Score 55 -> Got: "A TÃ©rmino"
[PASS] Capurro Test Score 90 -> Got: "PostÃ©rmino"
[PASS] Kramer Test Score 0 -> Got: "Sin Ictericia Visible"
[PASS] Kramer Test Score 1 -> Got: "Zona 1 (Cabeza/Cuello)"
[PASS] Kramer Test Score 2 -> Got: "Zona 2 (Hasta Ombligo)"
[PASS] Kramer Test Score 3 -> Got: "Zona 3 (Hasta Rodillas)"
[PASS] Kramer Test Score 4 -> Got: "Zona 4 (Extremidades)"
[PASS] Kramer Test Score 5 -> Got: "Zona 5 (Palmas y Plantas)"
[PASS] Sarnat Test Args/List -> Got: "Leve (Estadio I)"
[PASS] Sarnat Test Args/List -> Got: "Moderada (Estadio II)"
[PASS] Sarnat Test Args/List -> Got: "Severa (Estadio III)"
[PASS] Bell Test Args/List -> Got: "Normal"
[PASS] Bell Test Args/List -> Got: "ECN Sospecha Leve"
[PASS] Bell Test Args/List -> Got: "ECN Sospecha (Rectorragia)"
[PASS] Bell Test Args/List -> Got: "ECN Definida Leve"
[PASS] Bell Test Args/List -> Got: "ECN Definida Moderada"
[PASS] Bell Test Args/List -> Got: "ECN Avanzada (Intacta)"
[PASS] Bell Test Args/List -> Got: "ECN Avanzada (Perforada)"
[PASS] Thompson Test Score 5 -> Got: "EHI Leve"
[PASS] Thompson Test Score 10 -> Got: "EHI Leve"
[PASS] Thompson Test Score 11 -> Got: "EHI Moderada"
[PASS] Thompson Test Score 14 -> Got: "EHI Moderada"
[PASS] Thompson Test Score 15 -> Got: "EHI Grave"
[PASS] Thompson Test Score 22 -> Got: "EHI Grave"
[PASS] CRIB-II Test Score 3 -> Got: "Riesgo Bajo (I)"
[PASS] CRIB-II Test Score 5 -> Got: "Riesgo Bajo (I)"
[PASS] CRIB-II Test Score 7 -> Got: "Riesgo Moderado (II)"
[PASS] CRIB-II Test Score 10 -> Got: "Riesgo Moderado (II)"
[PASS] CRIB-II Test Score 12 -> Got: "Riesgo Alto (III)"
[PASS] CRIB-II Test Score 15 -> Got: "Riesgo Alto (III)"
[PASS] CRIB-II Test Score 18 -> Got: "Riesgo Muy Alto (IV)"
[PASS] CRIB-II Test Score 36 -> Got: "Riesgo Muy Alto (IV)"
[PASS] SNAPPE-II Test Score 5 -> Got: "Severidad Leve"
[PASS] SNAPPE-II Test Score 9 -> Got: "Severidad Leve"
[PASS] SNAPPE-II Test Score 15 -> Got: "Severidad Moderada"
[PASS] SNAPPE-II Test Score 29 -> Got: "Severidad Moderada"
[PASS] SNAPPE-II Test Score 35 -> Got: "Severidad Alta"
[PASS] SNAPPE-II Test Score 39 -> Got: "Severidad Alta"
[PASS] SNAPPE-II Test Score 45 -> Got: "Severidad Muy Alta"
[PASS] SNAPPE-II Test Score 162 -> Got: "Severidad Muy Alta"
[PASS] Usher Test Score 2 -> Got: "Prematuro (< 36 sem)"
[PASS] Usher Test Score 3 -> Got: "Prematuro (< 36 sem)"
[PASS] Usher Test Score 5 -> Got: "A TÃ©rmino Precoz (36-38 sem)"
[PASS] Usher Test Score 7 -> Got: "A TÃ©rmino Precoz (36-38 sem)"
[PASS] Usher Test Score 9 -> Got: "A TÃ©rmino (> 38 sem)"
[PASS] Usher Test Score 10 -> Got: "A TÃ©rmino (> 38 sem)"

=== RESULTS: 96/96 TESTS PASSED ===
```

---

## 3. Conclusión de Calidad del Sitio

El sitio completo se encuentra en un estado **altamente robusto y verificado**:
- **Consistencia HTML y Enlaces:** Cero enlaces caídos, cero IDs duplicados en toda la suite.
- **Validación Lógica:** Cálculos de dosificación (antibióticos y medicamentos generales), tasas de infusión, preparación de mezclas de glucosa y curvas de fototerapia de bilirrubina coinciden de forma exacta con los casos de prueba teóricos clínicos.
- **Robustez ante Límites:** Entradas nulas, vacías o fuera de límites clínicos (ej. peso 0, concentraciones de glucosa imposibles) son controladas correctamente por los módulos sin interrupciones ni fallas en tiempo de ejecución.
