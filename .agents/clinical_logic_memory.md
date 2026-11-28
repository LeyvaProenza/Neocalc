# Memoria de Lógica Clínica y Matemática del Proyecto NeoCalc

Este documento establece la **Fuente Única de Verdad (Single Source of Truth)** para los algoritmos, fórmulas, constantes y flujos de cálculo clínicos de NeoCalc. Su objetivo es servir como memoria persistente para el agente de IA para evitar regresiones o alteraciones accidentales de la lógica matemática en futuras ediciones.

---

## 1. Curvas de Crecimiento de Fenton (2013)
*   **Ámbito clínico:** Evaluación del crecimiento en recién nacidos prematuros desde la semana **22** hasta la semana **50** de edad gestacional.
*   **Parámetros evaluados:** Peso (g), Talla (cm) y Perímetro Cefálico (cm).

### Fórmulas Matemáticas
1.  **Interpolación Diaria de Parámetros LMS ($L, M, S$):**
    Para una edad gestacional exacta en días ($D_{exacto} = (Semanas + Días / 7) \times 7$), los valores oficiales diarios de $L$, $M$ y $S$ de Fenton 2013 (CPEG / PediTools) se interpolan linealmente entre los días tabulados $d_1$ y $d_2$:
    $$P(D_{exacto}) = P(d_1) + [P(d_2) - P(d_1)] \times \frac{D_{exacto} - d_1}{d_2 - d_1}$$

2.  **Cálculo del Z-Score (Método LMS completo con restricción OMS "SD23"):**
    $$Z_{bruto} = \begin{cases} \frac{\left(\frac{val}{M}\right)^L - 1}{L \times S} & \text{si } |L| > 0.01 \\ \frac{\ln\left(\frac{val}{M}\right)}{S} & \text{si } |L| \le 0.01 \end{cases}$$
    Para valores extremos ($|Z_{bruto}| > 3$), se aplica la restricción SD23 de la OMS (Fenton 2013):
    *   Si $Z_{bruto} > 3$: $Z = 3 + \frac{val - SD3_{pos}}{SD3_{pos} - SD2_{pos}}$
    *   Si $Z_{bruto} < -3$: $Z = -3 + \frac{val - SD3_{neg}}{SD2_{neg} - SD3_{neg}}$

3.  **Cálculo del Percentil:**
    A partir de la función de distribución acumulada (CDF) de una distribución normal estándar $\Phi(Z)$:
    $$Percentil = \Phi(Z) \times 100$$
    *Implementación de aproximación racional de $\Phi(Z)$:*
    $$\Phi(Z) = 1 - p(Z) \quad \text{si } Z > 0, \text{ sino } p(Z)$$
    $$p(Z) = \phi(Z) \times t \times (0.3193815 + t \times (-0.3565638 + t \times (1.781478 + t \times (-1.821256 + t \times 1.330274))))$$
    $$t = \frac{1}{1 + 0.2316419 \times |Z|}, \quad \phi(Z) = 0.3989423 \times e^{-\frac{Z^2}{2}}$$

### Clasificaciones Clínicas
*   **PEG (Pequeño para la Edad Gestacional):** $Percentil < 10$
*   **GEG (Grande para la Edad Gestacional):** $Percentil > 90$
*   **AEG (Adecuado para la Edad Gestacional):** $10 \le Percentil \le 90$

---

## 2. Curvas de Crecimiento de INTERGROWTH-21st
*   **Ámbito clínico:** Recién nacidos desde la semana **24** hasta la semana **42 + 6 días** de edad gestacional.
*   **Estructura de Base de Datos:** Dividida en dos cohortes secuenciales:
    1.  **Very Preterm Newborn (`very_preterm_newborn`):** Días 168 (24w 0d) a 230 (32w 6d).
    2.  **Newborn (`newborn`):** Días 231 (33w 0d) a 300 (42w 6d).

### Fórmulas Matemáticas
1.  **Interpolación de Parámetros LMS:**
    Los valores de $L$, $M$, $S$ se tabulan diariamente. Si se ingresa una edad gestacional que produce un día fraccionario (ej. 238.4 días), los valores $L$, $M$, $S$ se interpolan linealmente entre los días enteros más cercanos:
    $$P(d_{exacto}) = P(d_0) + [P(d_1) - P(d_0)] \times (d_{exacto} - d_0)$$
    *(donde $P$ representa $L$, $M$ o $S$, y $d_0, d_1$ son los días enteros límite).*

2.  **Conversión de Unidades de Peso:**
    El peso ingresado por el usuario está en gramos ($g$). La base de datos de INTERGROWTH almacena la mediana $M$ en kilogramos ($kg$). Para el cálculo, el valor del paciente se convierte a kg: $val_{kg} = val_g / 1000$.

3.  **Cálculo de Z-Score Completo:**
    $$Z = \begin{cases} \frac{\left(\frac{val}{M}\right)^L - 1}{L \times S} & \text{si } |L| > 0.01 \\ \frac{\ln\left(\frac{val}{M}\right)}{S} & \text{si } |L| \le 0.01 \end{cases}$$

4.  **Índice Ponderal de Rohrer (PI) — Común para Fenton e Intergrowth:**
    $$PI = \frac{Peso(g)}{[Talla(cm)]^3} \times 100$$
    *   **Clasificación de asimetría (si el peso es PEG):**
        *   $PI < 2.2$: PEG Asimétrico (afectación placentaria/tardía).
        *   $PI \ge 2.2$: PEG Simétrico (afectación precoz/genética).

---

## 3. Nutrición Parenteral Total (NPT)
Este módulo calcula los volúmenes de preparación de la bolsa parenteral a partir de requerimientos de ingesta diaria por kilogramo de peso del paciente.

### Fórmulas Hídricas y Flujos de Infusión
1.  **Líquidos Totales del Paciente ($Vol_{liq}$):**
    $$Vol_{liq\_tot} = Peso(kg) \times LiqTot(mL/kg/d)$$
2.  **Volumen de Lípidos ($Vol_{lipidos}$):**
    $$Vol_{lipidos} = Peso(kg) \times LipidsTarget(g/kg/d) \times Factor_{lipidos}$$
    *Donde:*
    *   $Factor_{lipidos} = 5$ si la concentración de la emulsión es del 20% ($200\text{ mg/mL}$).
    *   $Factor_{lipidos} = 10$ si la concentración es del 10% ($100\text{ mg/mL}$).
3.  **Volumen Total No Parenteral ($Vol_{no\_npt}$):**
    $$Vol_{no\_npt} = Otros(mL) + Formula(mL) + LecheMaterna(mL) + Vol_{lipidos}(mL)$$
4.  **Volumen Remanente para Solución de NPT ($V_R$):**
    $$V_R = Vol_{liq\_tot} - Vol_{no\_npt}$$
    *Si $V_R < 0$, se fuerza $V_R = 0$ y se activa la alerta `limitWarning`.*
5.  **Flujos de Infusión:**
    $$Rate_{NPT} = V_R / 24 \text{ mL/h}, \quad Rate_{Lipidos} = Vol_{lipidos} / 24 \text{ mL/h}$$
    $$Rate_{Total} = Rate_{NPT} + Rate_{Lipidos}$$

### Factor de Excedente (Surplus Constant)
Para asegurar que se prepare suficiente volumen para purgar las líneas sin alterar la concentración prescrita:
$$constante = \frac{V_R + Surplus}{V_R} \quad \text{si } V_R > 0, \text{ sino } 0$$

### Preparación de Macronutrientes y Electrólitos (Bolsa de NPT)
Cada volumen se multiplica por la `constante` de excedente:
1.  **Aminoácidos (Proteínas):**
    $$Vol_{AA} = Peso(kg) \times AATarget(g/kg/d) \times Factor_{AA} \times constante$$
    *Donde $Factor_{AA} = 6.666$ para Aminoplasmal 15%, y $10.0$ para Aminoplasmal 10%.*
2.  **Sodio (NaCl al 20% = 3.42 mEq/mL):**
    $$Vol_{Na} = \frac{Peso(kg) \times NaTarget(mEq/kg/d)}{3.42} \times constante$$
3.  **Acetato de Sodio (2 mEq/mL):**
    $$Vol_{acNa} = \frac{Peso(kg) \times AcNaTarget(mEq/kg/d)}{2} \times constante$$
4.  **Fósforo (Fosfato Potásico = 3.0 mmol/mL de P, aporta 4.4 mEq/mL de K+):**
    $$Vol_{KPO4} = \frac{Peso(kg) \times KPO4Target(mmol/kg/d)}{3.0} \times constante$$
    *La ampolla de Fosfato de Potasio aporta $4.4\text{ mEq}$ de Potasio ($K^+$) por cada $3.0\text{ mmol}$ de Fósforo ($P$). La relación molar/peso es de $1.4667\text{ mEq K / mmol P}$.*
5.  **Potasio Neto (KCl al 15% = 2 mEq/mL, deduciendo el aporte de K+ del KPO4):**
    $$Vol_{KCl} = \frac{Peso(kg) \times \max(0, KclTarget - (KPO4Target \times 1.4667))}{2} \times constante$$
    *Se resta el Potasio ya aportado por el KPO4 de la meta total de Potasio (`KclTarget`) del paciente para evitar sobredosificación. El volumen resultante se calcula en base a la ampolla de KCl al 15% (que contiene $2\text{ mEq/mL}$ de Potasio). Si el aporte de KPO4 iguala o supera la meta total, no se dosifica KCl ($Vol_{KCl} = 0$).*
6.  **Calcio (Gluconato de Calcio 10% = 0.465 mEq/mL de Ca++):**
    $$Vol_{Ca} = \frac{Peso(kg) \times CaTarget(mg/kg/d)}{100} \times constante$$
7.  **Magnesio (Sulfato de Magnesio 20% = 1.62 mEq/mL de Mg++):**
    $$Vol_{Mg} = \frac{Peso(kg) \times MgTarget(mg/kg/d)}{200} \times constante$$
8.  **Multivitaminas Pediátricas (MVC):**
    $$Vol_{MVC} = \frac{MVCTarget(UI/d)}{3300} \times (V_R + Surplus)$$
9.  **Oligoelementos (MTE-4):**
    $$Vol_{MTE4} = \frac{Peso(kg) \times MTE4Target(mL/kg/d)}{1000} \times constante$$
10. **Heparina:**
    $$Vol_{Heparin} = V_R \times 0.5 \text{ unidades (Dosis fija de 0.5 UI/mL)}$$

### Balance y Mezcla de Dextrosa (Método Alligation)
El volumen disponible para el agua y la glucosa en la bolsa preparada es:
$$V_{restante} = (V_R + Surplus) - \sum Vol_{Agregados}$$
*   **Concentración de Dextrosa requerida ($C_{requerida}$):**
    $$C_{requerida} = \frac{(V_R + Surplus) \times PctDa}{V_{restante}}$$
    *Donde $PctDa$ es el porcentaje de dextrosa prescrito en los líquidos totales.*

*   **Lógica de Bracketing (Doble Mezcla):**
    *   Si $C_{requerida} < 5\%$: Mezcla Agua Destilada (0%) y Dextrosa al 10%.
        $$Vol_{Agua} = \frac{10 - C_{requerida}}{10} \times V_{restante}, \quad Vol_{D10} = V_{restante} - Vol_{Agua}$$
    *   Si $5\% \le C_{requerida} < 10\%$: Mezcla Dextrosa al 5% y Dextrosa al 10%.
        $$Vol_{D5} = \frac{10 - C_{requerida}}{5} \times V_{restante}, \quad Vol_{D10} = V_{restante} - Vol_{D5}$$
    *   Si $10\% \le C_{requerida} \le 50\%$: Mezcla Dextrosa al 10% y Dextrosa al 50%.
        $$Vol_{D10} = \frac{50 - C_{requerida}}{40} \times V_{restante}, \quad Vol_{D50} = V_{restante} - Vol_{D10}$$
    *   Si $C_{requerida} > 50\%$: Activa alerta de error (Exceso de Dextrosa, imposible de formular).

### Monitoreo Clínico de Seguridad (Estabilidad de NPT)
1.  **GIR (Tasa de Infusión de Glucosa / VIG):**
    $$VIG = \frac{V_R \times PctDa}{144 \times Peso(kg)} \text{ mg/kg/min}$$
2.  **Calorías Totales e Ingesta (ESPGHAN / ASPEN 2018):**
    *   Calorías Dextrosa (monohidratada IV): $Cal_{dex} = V_R \times (PctDa / 100) \times 3.4 \text{ kcal}$
    *   Calorías Lípidos: $Cal_{lip} = Peso(kg) \times LipidsTarget \times (10\text{ kcal si 20\%}, 11\text{ kcal si 10\%})$
    *   Calorías Proteínas: $Cal_{prot} = Peso(kg) \times AATarget \times 4 \text{ kcal}$
    *   Calorías Leche/Fórmula: $Cal_{enteral} = (LM \times 0.666) + \frac{Formula \times CalOz}{30} \text{ kcal}$
    $$Cal_{tot} = \frac{Cal_{dex} + Cal_{lip} + Cal_{prot} + Cal_{enteral}}{Peso(kg)} \text{ kcal/kg/d}$$
3.  **Relación Calorías No Proteicas a Nitrógeno ($CNP:N$):**
    $$CNP = Cal_{dex} + Cal_{lip}, \quad Nitrógeno = \frac{Proteínas_{tot}(g)}{6.25}$$
    $$Relación = CNP / Nitrógeno$$
4.  **Estimación de Osmolaridad en Bolsa:**
    *   $Osm_{dex} = PctDa \times 50$
    *   $Osm_{AA} = (gAA_{tot} / V_R) \times 100 \times 100$
    *   $Osm_{Na} = \frac{NaMeq_{tot}}{V_R / 1000} \times 2$
    *   $Osm_{K} = \frac{KMeq_{tot}}{V_R / 1000} \times 2$
    *   $Osm_{Ca} = \frac{Vol_{Ca} \times 700}{V_R + Surplus}$
    *   $Osm_{Mg} = \frac{Vol_{Mg} \times 1620}{V_R + Surplus}$
    $$Osm_{total} = Osm_{dex} + Osm_{AA} + Osm_{Na} + Osm_{K} + Osm_{Ca} + Osm_{Mg}$$
    *Criterio de vía:* Vía periférica permitida si $Osm_{total} < 900 \text{ mOsm/L}$, de lo contrario requiere vía central.
5.  **Índice de Solubilidad Fosfocálcica (Ca/P):**
    *   $Concentración_{Ca} = \frac{Vol_{Ca} \times 0.465}{(V_R + Surplus)/1000} \text{ mEq/L}$
    *   $Concentración_{P} = \frac{Vol_{KPO4} \times 3.0}{(V_R + Surplus)/1000} \text{ mmol/L}$
    $$Índice_{solubilidad} = Concentración_{Ca} + Concentración_{P}$$
    *Criterio:* Seguro si $< 25$, riesgo de precipitación si es $\ge 25$.

---

## 4. Mezclas de Dextrosa y Glucosa Doble
Módulo enfocado en formular un volumen final $V_{total}$ con concentración de glucosa $C$ combinando dos stocks.

### Métodos de Solución
1.  **Método de Cercanía / Bracketing (M1):**
    Usa el intervalo más estrecho que encierra a la concentración objetivo $C$:
    *   Si $C \le 5\%$: Mezcla Agua (0%) y D5%
    *   Si $5\% < C \le 10\%$: Mezcla D5% y D10%
    *   Si $10\% < C \le 50\%$: Mezcla D10% y D50%
    *   Las proporciones se calculan por cruzamiento algebraico estándar.

2.  **Método de Prioridad (M2):**
    Usa la lista de prioridades ordenada por el usuario (ej. D50, D10, D5, Agua).
    *   Si $C \le 10\%$, se **excluye** D50% por seguridad para evitar errores de dilución.
    *   Genera todas las parejas factibles de stocks activos $(s_1, s_2)$ donde $s_1 \le C \le s_2$.
    *   Para cada pareja, calcula el volumen exacto:
        $$v_1 = V_{total} \times \frac{C - s_2}{s_1 - s_2}, \quad v_2 = V_{total} - v_1$$
    *   Ordena las soluciones factibles según el orden de prioridad de los stocks que utiliza y selecciona la mejor.

---

## 5. Infusiones Continuas (Ecuador Neodosis Matrix)
Cálculo de velocidades de infusión continua de soporte vasoactivo y sedación basándose en el peso del recién nacido.

### Fórmulas del Bloque Cardiovascular y Sedación
*   **Dopamina:**
    *   Preparación Jeringa ($mg$): $Prep_{mg} = 60 \times Peso(kg)$
    *   Velocidad de Infusión ($mL/h$): $Rate = Dosis(\mu g/kg/min) / 20$
*   **Dobutamina:**
    *   Preparación Jeringa ($mg$): $Prep_{mg} = 60 \times Peso(kg)$
    *   Velocidad de Infusión ($mL/h$): $Rate = Dosis(\mu g/kg/min) / 20$
*   **Adrenalina:**
    *   Preparación Jeringa ($mg$): $Prep_{mg} = 1.5 \times Peso(kg)$
    *   Velocidad de Infusión ($mL/h$): $Rate = Dosis(\mu g/kg/min) / 1.0$
*   **Noradrenalina:**
    *   Preparación Jeringa ($mg$): $Prep_{mg} = 0.3 \times Peso(kg)$
    *   Velocidad de Infusión ($mL/h$): $Rate = Dosis(\mu g/kg/min) / 0.1$
*   **Milrinona:**
    *   Preparación Jeringa ($mg$): $Prep_{mg} = 2.25 \times Peso(kg)$
    *   Velocidad de Infusión ($mL/h$): $Rate = Dosis(\mu g/kg/min) / 0.75$
*   **Fentanyl INF:**
    *   Preparación Jeringa: $500\text{ }\mu g$ fijos en jeringa de $50\text{ }mL$ ($10\text{ }\mu g/mL$).
    *   Velocidad de Infusión ($mL/h$): $Rate = \frac{Dosis(\mu g/kg/h) \times Peso(kg)}{10}$
*   **Midazolam INF (Sedación):**
    *   Preparación Jeringa ($mg$): $Prep_{mg} = 3 \times Peso(kg)$
    *   Velocidad de Infusión ($mL/h$): $Rate = Dosis(\mu g/kg/h) / 60$
*   **Dexmedetomidina:**
    *   Preparación Jeringa ($\mu g$): $Prep_{\mu g} = 25 \times Peso(kg)$
    *   Velocidad de Infusión ($mL/h$): $Rate = Dosis(\mu g/kg/h) / 0.5$
*   **Prostaglandina E1:**
    *   Preparación Jeringa: $500\text{ }\mu g$ fijos en jeringa de $50\text{ }mL$ ($10\text{ }\mu g/mL$).
    *   Velocidad de Infusión ($mL/h$): $Rate = Dosis(\mu g/kg/min) \times Peso(kg) \times 6$

### Infusión Dinámica de Insulina
1.  **Hiperglucemia:**
    *   Concentración jeringa: $5.4\text{ UI}$ de insulina rápida en $50\text{ mL}$ total ($0.108\text{ UI/mL}$).
    *   Velocidad de Infusión ($mL/h$): $Rate = \frac{Dosis(UI/kg/h) \times Peso(kg)}{0.108}$
2.  **Hiperpotasemia (Hiperkalemia):**
    *   Concentración jeringa: $5.4\text{ UI}$ de insulina rápida en $40\text{ mL}$ total ($0.135\text{ UI/mL}$).
    *   Velocidad de Infusión ($mL/h$): $Rate = \frac{Dosis(UI/kg/h) \times Peso(kg)}{0.135}$

---

## 6. Curvas de Bilirrubina (Guía NICE CG98)
Determina los umbrales de fototerapia y exanguinotransfusión según la edad posnatal en horas y la edad gestacional del paciente.

### Fórmulas de Umbral
1.  **Pacientes a Término ($\ge 38$ semanas):**
    Interpola linealmente los puntos de la curva NICE CG98:
    *   **Fototerapia:** Va desde $100\text{ }\mu mol/L$ a las 0h hasta $350\text{ }\mu mol/L$ a las 96h (donde se estabiliza).
    *   **Exanguinotransfusión:** Va desde $100\text{ }\mu mol/L$ a las 0h, sube a $450\text{ }\mu mol/L$ a las 36h y se estabiliza.

2.  **Pacientes Prematuros ($< 38$ semanas):**
    Calcula los límites máximos (mesetas) que se alcanzan a las 72 horas de vida:
    $$Meseta_{photo} = (EG \times 10) - 100 \text{ }\mu mol/L$$
    $$Meseta_{exchange} = EG \times 10 \text{ }\mu mol/L$$
    *   **Fototerapia:**
        *   Si $horas < 72$: $Umbral = 40 + \frac{horas}{72} \times (Meseta_{photo} - 40) \text{ }\mu mol/L$
        *   Si $horas \ge 72$: $Umbral = Meseta_{photo}$
    *   **Exanguinotransfusión:**
        *   Si $horas < 72$: $Umbral = 80 + \frac{horas}{72} \times (Meseta_{exchange} - 80) \text{ }\mu mol/L$
        *   Si $horas \ge 72$: $Umbral = Meseta_{exchange}$

### Criterios de Control
*   Si la bilirrubina medida está a menos de $50\text{ }\mu mol/L$ del umbral de fototerapia:
    *   Si tiene factores de riesgo (hermano con fototerapia o lactancia exclusiva): control en 18 horas.
    *   Sin factores de riesgo: control en 24 horas.
*   Si la bilirrubina es &ge; 340&mu;mol/L en &ge; 37 semanas: alerta roja de riesgo elevado de **Kernicterus**.

---

## 7. Contexto de Práctica y Disponibilidad en Ecuador

### Micronutrientes y Complejo B (Ajustes Futuros Planificados)
*   **Disponibilidad en Ecuador:** Debido a quiebres de stock habituales de preparados multivitamínicos completos específicos para NPT neonatal (como *M.V.I. Pediatric*), es sumamente común el uso alternativo de **ampollas de Complejo B** (hidrosolubles) y **viales plásticos de oligoelementos** (como *Peditrace* o *Infutraze*) por separado en las farmacias de los hospitales.
*   **Ajustes Futuros en NPT (Dejar Guardado para Próxima Implementación):**
    *   **Vitaminas:** Cambiar el input actual de `Vitamina (MVC Pediatric) (UI/d)` a **`Complejo B (mL/d)`** (volumen directo a sumar en la bolsa, escalado por la constante de excedente).
    *   **Oligoelementos:** Cambiar el input actual de `Oligoelementos (MTE-4) (ug/kg/d)` a **`Oligoelementos (mL/kg/d)`** (calculando el volumen en la receta final como `Dosis * Peso * Constante`).
*   **Criterio Actual:** Para conservar la fidelidad matemática con el Excel validado original de tu hospital, en esta versión no se modifican estas dos fórmulas de micronutrientes y se mantiene el cálculo tradicional, pero queda registrado este detalle clínico para la siguiente fase.

### Aportes Enterales (LM / Fórmula)
*   **Unidad actual:** Se registra en volumen total diario de mililitros (**mL/día**).
*   **Futura implementación:** Se planea unificar a **mL/kg/día** (lo cual calcula dinámicamente el volumen en mL según el peso del neonato) para alinearse completamente con el pensamiento habitual de los neonatólogos en el punto de atención.

---

## 8. Curvas de Bilirrubina (Guía AAP 2022)
Establece los umbrales de intervención para recién nacidos de 35 o más semanas de gestación.

### Factores de Riesgo de Neurotoxicidad (AAP 2022)
Su presencia disminuye los umbrales de tratamiento (se pasa de la curva estándar `none` a la curva de riesgo `any`):
*   Enfermedad hemolítica isoinmune (Coombs/DAT +).
*   Deficiencia de G6PD u otros defectos enzimáticos de eritrocitos.
*   Sepsis neonatal confirmada o sospechada.
*   Inestabilidad clínica significativa en las últimas 24 horas.
*   Albúmina sérica < 3.0 g/dL.

### Estructura de Curvas (mg/dL)
*   **Edad Gestacional (EG):** Curvas específicas por semana desde las 35 hasta las 40 semanas o más.
*   **Capping de Horas posnatales ($h_{capped}$):** Para estabilizar la meseta (plateau) de las curvas y suprimir las fluctuaciones por redondeo decimal del set de datos original, la edad posnatal se trunca a un rango de 0 a 96 horas para los cálculos de umbrales:
    $$h_{capped} = \max(0, \min(96, horas))$$
*   **Umbral de Fototerapia ($T_{photo}$):** Obtenido por interpolación lineal piecewise para la edad $h_{capped}$ en base a los datos tabulados.
*   **Umbral de Exanguinotransfusión ($T_{exchange}$):** Obtenido por interpolación lineal piecewise para la edad $h_{capped}$ en base a los datos tabulados.
*   **Umbral de Escalación de Cuidados ($T_{escalation}$):** Definido exactamente como:
    $$T_{escalation} = T_{exchange} - 2.0 \text{ mg/dL}$$

### Algoritmo de Recomendación Post-Alta (Bajo el Umbral de Fototerapia)
Determinado por la diferencia: $Diff = T_{photo} - Bilirrubina_{paciente}$ (en mg/dL):
1.  **$0.1 \le Diff \le 1.9$:**
    *   Si $horas < 24$: Retrasar alta, considerar fototerapia, repetir TSB en 4-8 horas.
    *   Si $horas \ge 24$: Repetir TSB en 4-24 horas. Iniciar fototerapia (incluyendo domiciliaria si aplica) o alta con control muy estrecho.
2.  **$2.0 \le Diff \le 3.4$:** Control de TSB o TcB en 4 a 24 horas.
3.  **$3.5 \le Diff \le 5.4$:** Control de TSB o TcB en 1 a 2 días.
4.  **$5.5 \le Diff \le 6.9$:**
    *   Alta < 72h: Control en 2 días.
    *   Alta ≥ 72h: Criterio clínico habitual.
5.  **$Diff \ge 7.0$:**
    *   Alta < 72h: Control en 3 días.
    *   Alta ≥ 72h: Criterio clínico habitual.

### Tablas de Referencia de Umbrales Clínicos (mg/dL)
Para calibración, validación y control de regresión matemática. Los datos completos de las curvas se encuentran en [bilirrubina_aap.js](file:///C:/Users/leyva/Documents/antigravity/bold-chandrasekhar/bilirrubina_aap.js) en la constante `AAP_2022_CURVES`.

#### 1. Neonatos a Término (EG $\ge 40$ semanas)

*   **Sin factores de riesgo de neurotoxicidad (`risk=none`):**
    *   **24 Horas:** Fototerapia = $13.3$ | Exanguino = $21.4$
    *   **48 Horas:** Fototerapia = $17.0$ | Exanguino = $24.0$
    *   **72 Horas:** Fototerapia = $19.8$ | Exanguino = $25.9$
    *   **96 Horas:** Fototerapia = $21.8$ | Exanguino = $27.0$

*   **Con factores de riesgo de neurotoxicidad (`risk=any`):**
    *   **24 Horas:** Fototerapia = $10.5$ | Exanguino = $17.7$
    *   **48 Horas:** Fototerapia = $14.0$ | Exanguino = $20.1$
    *   **72 Horas:** Fototerapia = $16.6$ | Exanguino = $22.1$
    *   **96 Horas:** Fototerapia = $18.2$ | Exanguino = $23.5$

#### 2. Neonatos Prematuros Límites (EG = $35$ semanas)

*   **Sin factores de riesgo adicionales (`risk=none`):**
    *   **24 Horas:** Fototerapia = $10.6$ | Exanguino = $17.9$
    *   **48 Horas:** Fototerapia = $14.2$ | Exanguino = $20.7$
    *   **72 Horas:** Fototerapia = $16.8$ | Exanguino = $22.9$
    *   **96 Horas:** Fototerapia = $18.6$ | Exanguino = $24.5$

*   **Con factores de riesgo adicionales (`risk=any`):**
    *   **24 Horas:** Fototerapia = $8.9$ | Exanguino = $16.1$
    *   **48 Horas:** Fototerapia = $12.2$ | Exanguino = $18.5$
    *   **72 Horas:** Fototerapia = $14.6$ | Exanguino = $20.1$
    *   **96 Horas:** Fototerapia = $16.1$ | Exanguino = $21.1$

---

## 9. Manejo de Líquidos e Infusión de Glucosa (VIG)
Este módulo calcula los líquidos totales y tasas de infusión de glucosa, sodio, potasio y calcio para recién nacidos críticos.

### Fórmulas Clínicas y Matemáticas
1.  **Peso de Control ($Wt$):**
    $$Wt = \begin{cases} Peso_{actual}(kg) & \text{si } Peso_{actual} > 0 \\ Peso_{nacimiento}(kg) & \text{si } Peso_{actual} \le 0 \end{cases}$$
    *Donde:* $Peso_{actual}(kg) = Peso_{actual}(g) / 1000$.
2.  **Volumen Total Diario ($Vol_{tot}$):**
    $$Vol_{tot} = Wt \times Líquidos_{metas}(mL/kg/día)$$
3.  **Tasa de Infusión Horaria ($Rate_{hora}$):**
    $$Rate_{hora} = \frac{Vol_{tot}}{24} \text{ mL/h}$$
4.  **Concentración de Dextrosa requerida ($D\%$):**
    $$D\% = \frac{VIG(mg/kg/min) \times 144}{Líquidos_{metas}(mL/kg/día)}$$
5.  **Carga de Glucosa Diaria ($Carga_{glucosa}$):**
    $$Carga_{glucosa} = VIG \times 1.44 \text{ g/kg/día}$$
6.  **Glucosa Total Diaria ($Glucosa_{tot}$):**
    $$Glucosa_{tot} = Carga_{glucosa} \times Wt \text{ g/día}$$
7.  **Requerimientos de Electrólitos Diarios:**
    *   Sodio Absoluto: $Na_{tot} = Wt \times Na_{meta} \text{ mEq/día}$
    *   Potasio Absoluto: $K_{tot} = Wt \times K_{meta} \text{ mEq/día}$
    *   Calcio Gluconato 10% Absoluto: $Ca_{tot} = Wt \times Ca_{meta} \text{ mg/día}$

### Formatos de Preparación (Orden Médica US-Style)
*   **Formato por cada 100 mL:**
    *   Sodio: $Na_{100} = \frac{Na_{meta}}{Líquidos_{metas}} \times 100 \text{ mEq/100mL}$
    *   Potasio: $K_{100} = \frac{K_{meta}}{Líquidos_{metas}} \times 100 \text{ mEq/100mL}$
    *   Calcio Gluconato: $Ca_{100} = \frac{Ca_{meta}}{Líquidos_{metas}} \times 100 \text{ mg/100mL}$
*   **Formato por Litro (L):**
    *   Sodio: $Na_{L} = \frac{Na_{meta}}{Líquidos_{metas}} \times 1000 \text{ mEq/L}$
    *   Potasio: $K_{L} = \frac{K_{meta}}{Líquidos_{metas}} \times 1000 \text{ mEq/L}$
    *   Calcio Gluconato (g/L): $Ca_{L} = \frac{Ca_{meta}}{Líquidos_{metas}} \text{ g/L}$

### Límites de Seguridad Clínicos (Gomella)
1.  **Vía de Acceso Venoso (Osmolaridad):**
    *   Si $D\% > 12.5\%$, requiere acceso central obligatorio (UVC / PICC) debido al alto riesgo de tromboflebitis periférica.
2.  **Regla de las 48 Horas (Electrolitos):**
    *   En los primeros 2 días de vida extracorpórea ($DOL \le 2$), se recomienda no dosificar Sodio ($Na$) ni Potasio ($K$) en los líquidos de mantenimiento para permitir la pérdida transepidérmica fisiológica de agua libre.
    *   **Excepción:** Si un tratante decide prescribir Sodio temprano (ej. a las 36 horas) bajo el respaldo de un ionograma, el sistema debe permitirlo, pero debe mostrar un **Warning** clínico en la interfaz.
3.  **Restricción de Potasio en Oliguria:**
    *   Si el gasto urinario es $< 1.0 \text{ mL/kg/h}$, está contraindicado el uso de potasio para evitar hiperpotasemia iatrogénica.

---

## 10. Tensión Arterial Neonatal (Zubrow y Dionne / Harriet Lane)
Establece los rangos de normalidad y desvíos tensionales según edad gestacional y posnatal.

### Fórmulas Clínicas y Matemáticas
1.  **Estimación de PAM Automática:**
    $$\text{PAM} = \text{TAD} + \frac{\text{TAS} - \text{TAD}}{3}$$
2.  **Cálculo de Percentiles 10 ($P10$) y 90 ($P90$):**
    A partir de la mediana ($P50$) y percentil 95 ($P95$), asumiendo distribución normal ($\sigma = (P95 - P50)/1.645$ y $z_{90} = 1.282$):
    $$P10 = P50 - 0.778 \times (P95 - P50)$$
    $$P90 = P50 + 0.778 \times (P95 - P50)$$

### Criterios Diagnósticos y Alertas
*   **Hipotensión:** 
    *   **Transicional ($\le 14$ días de vida):** Se define si $\text{PAM} < \text{Edad Gestacional}$ o si cualquier medida medida está por debajo de su correspondiente $P10$.
    *   **Post-transicional ($> 14$ días de vida):** Cualquier medida por debajo de su correspondiente $P10$.
*   **Hipertensión:** Cualquier medida $\ge P95$ (Dionne 2012).
*   **Hipertensión Severa:** Cualquier medida $\ge P99$ (disponible para cohorte post-transicional).

---

## 11. Variables Clínicas Globales Obligatorias
Para garantizar la seguridad de los cálculos en todos los módulos de NeoCalc, rigen las siguientes reglas absolutas sobre el ingreso de datos del paciente:
1. **Obligatoriedad:** Las variables clínicas base (**Peso, Edad Gestacional, Sexo y Edad Posnatal**) DEBEN ser globales y NO debe permitirse ningún cálculo en el sistema que las use si el usuario no las ha introducido previamente. Si faltan, el módulo debe bloquear el cálculo y exigir los datos.
2. **Estandarización de Memoria:** Todas las calculadoras consumirán estas variables de una misma fuente (ej. `localStorage`) usando claves estandarizadas.
3. **Unidad Estricta de Peso:** El peso global siempre debe almacenarse y transmitirse en **gramos ($g$)**. La conversión a kilogramos ($kg$) se debe hacer única e internamente dentro de la función de cálculo cuando la fórmula lo exija. Esto previene desfases de $1000\times$.

---

## 12. Estandarización de Edad Posnatal / Cronológica (Días de Vida - DOL)

Conforme a las recomendaciones oficiales de la **Academia Americana de Pediatría (AAP)** (*Standardized Terminology for Ages and Chronological Age in Neonatal Care*):

### Definiciones Formales
1. **Día 0 de Vida ($\text{DOL } 0$):**
   * El día del nacimiento ($0\text{ h}$ a $23\text{ h } 59\text{ min}$) corresponde a **Día 0** ($0$ días de vida cumplidos).
   * Un recién nacido con $12\text{ horas}$ de vida tiene $\text{DOL } 0$.
2. **Día 1 de Vida ($\text{DOL } 1$):**
   * Comienza exactamente al cumplir las primeras **$24\text{ horas}$ de vida** ($24\text{ h}$ a $47\text{ h } 59\text{ min}$, $1$ día de vida cumplido).
3. **Día 2 de Vida ($\text{DOL } 2$):**
   * Comienza a las **$48\text{ horas}$ de vida** ($48\text{ h}$ a $71\text{ h } 59\text{ min}$, $2$ días de vida cumplidos).
4. **Día $n$ de Vida ($\text{DOL } n$):**
   * Horas cumplidas mínimas $= n \times 24\text{ horas}$.

### Reglas de Conversión y Aplicación por Calculadora
1. **Hiperbilirrubinemia (AAP 2022 y NICE CG98):**
   * Las curvas y tablas de decisión se basan estrictamente en **Horas Posnatales de Vida ($h$)**.
   * La conversión automática/sugerida desde el DOL ingresado en el Hub sigue la regla:
     $$\text{Horas Sugeridas} = \begin{cases} 12\text{ h} & \text{si } \text{DOL} = 0 \text{ (Día del nacimiento)} \\ \text{DOL} \times 24\text{ h} & \text{si } \text{DOL} \ge 1 \\ 24\text{ h} & \text{si no se especifica DOL (predeterminado seguro)} \end{cases}$$
2. **Manejo de Líquidos y VIG:**
   * En la fase de transición inicial ($0\text{ a } 24\text{ horas}$), los neonatos en $\text{DOL } 0$ y $\text{DOL } 1$ deben recibir los volúmenes de transición ($60\text{--}80\text{ mL/kg/d}$ según peso al nacer y humedad) evaluados como `dol <= 1`, y nunca caer en los requerimientos de día 3 o posterior ($100\text{--}140\text{ mL/kg/d}$).
   * Electrolitos: Regla de las 48 horas ($DOL \le 2$ sin $Na$ ni $K$ basales).
3. **Antibióticos y Medicamentos NeoFax:**
   * Los intervalos que citan $\le 7\text{ días}$ abarcan desde $\text{DOL } 0$ hasta $\text{DOL } 7$ (primeros 8 días de vida calendario).
   * Los intervalos que citan $> 7\text{ días}$ o $8\text{--}28\text{ días}$ aplican a partir de $\text{DOL } 8$.
4. **Tensión Arterial Neonatal (Zubrow):**
   * La cohorte transicional inicial ("Días 1-3" de Zubrow) agrupa a pacientes con $\text{DOL } 0$, $1$, $2$ y $3$ ($\text{DOL} \le 3$).

