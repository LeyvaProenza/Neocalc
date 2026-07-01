# Memoria Clínica de Dosificación NeoFax 2026

Este documento detalla todas las constantes, dosis, intervalos y reglas de dosificación de antibióticos y medicamentos del proyecto NeoCalc basadas en **NeoFax 2026**. 
Si necesitas corregir o modificar la dosificación o indicación de algún fármaco, edita este archivo y el asistente recalculará y adaptará el código correspondiente.

---

## 1. Dosificación de Antibióticos y Antimicrobianos

### Ampicilina (`ampicilina`)

*   **Vial predeterminado:** 500 mg
*   **Dilución predeterminada:** 5 mL
*   **Método de administración:** intravenoso lento en 3–5 minutos (o IM)
*   **Información clínica:** **Reconstitución:** Disolver vial de 500 mg en 5 mL de agua bidestilada o solución salina para obtener 100 mg/mL.
    *   **Administración:** Infundir en 15-30 minutos o por inyección lenta en 3-5 minutos.
    *   **Estabilidad:** Usar dentro de las primeras 8 horas si se conserva a temperatura ambiente, o 24 horas refrigerada.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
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
```

#### Tabla de Referencia:
*   **Título:** Ampicilina — NeoFax 2026
*   **Notas:** **Nota clínica:** Para meningitis, las dosis y la frecuencia cambian según la edad posnatal para asegurar niveles adecuados en LCR (dosis total recomendada de 100–150 mg/kg/día para 0–7 días y 150–200 mg/kg/día para ≥8 días).

---

### Gentamicina (`gentamicina`)

*   **Vial predeterminado:** 80 mg
*   **Dilución predeterminada:** 2 mL
*   **Método de administración:** intravenoso infundir en 30 minutos (o IM)
*   **Información clínica:** **Preparación recomendada:** Diluir 1 mL de ampolla (40 mg) con 9 mL de solución salina para obtener una solución diluida de **4 mg/mL**, lo que permite medir con precisión jeringas de insulina.
    *   **Administración:** Infundir strictly en 30 minutos.
    *   **Seguridad:** Nefrotóxico y ototóxico. Se sugiere monitorear niveles séricos 'valle' antes de la 3ª dosis (objetivo &lt; 1-2 mcg/mL).

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
            const pma = eg + Math.floor(epn / 7);
            let dose = 4.0;
            let interval = 24;

            if (pma < 30) {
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
```

#### Tabla de Referencia:
*   **Título:** Gentamicina — NeoFax 2026
*   **Notas:** **Nota clínica:** * O en caso de asfixia perinatal significativa, conducto arterioso persistente (PDA) o tratamiento concomitante con indometacina (prolongar intervalos). Se sugiere monitorear niveles valle antes de la 3ª dosis (objetivo &lt; 1–2 mcg/mL).

---

### Amikacina (`amikacina`)

*   **Vial predeterminado:** 100 mg
*   **Dilución predeterminada:** 2 mL
*   **Método de administración:** intravenoso infundir en 30 minutos (o IM)
*   **Información clínica:** **Preparación recomendada:** Diluir 1 mL de ampolla (50 mg) con 9 mL de solución salina para obtener una concentración final de **5 mg/mL**.
    *   **Administración:** Infundir en 30 minutos.
    *   **Seguridad:** Ototóxico y nefrotóxico. Tomar niveles séricos si el tratamiento se prolonga más de 5 días o en prematuros extremos.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
            const pma = eg + Math.floor(epn / 7);
            let dose = 12.0;
            let interval = 24;

            if (pma < 30) {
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
```

#### Tabla de Referencia:
*   **Título:** Amikacina — NeoFax 2026
*   **Notas:** **Nota clínica:** Existe también un esquema alternativo basado en peso y edad posnatal (≤800g, 801–1200g, 1201–2000g, etc.) para optimizar picos (>24 mg/L) y valles (<3 mg/L).

---

### Cefotaxime (`cefotaxima`)

*   **Vial predeterminado:** 500 mg
*   **Dilución predeterminada:** 5 mL
*   **Método de administración:** intravenoso infundir en 15–30 minutos (o IM)
*   **Información clínica:** **Reconstitución:** Diluir vial de 500 mg en 5 mL de agua para inyección para obtener 100 mg/mL.
    *   **Administración:** Infundir en 15-30 minutos.
    *   **Clínica:** Cefalosporina segura en insuficiencia renal. Excelente penetración al sistema nervioso central (LCR).

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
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
                if (epn <= 7) {
                    dose = 50.0;
                    interval = 12;
                } else {
                    dose = 50.0;
                    interval = eg < 32 ? 8 : 6;
                }
            }
            return { dose: dose, interval: interval };
        }
```

#### Tabla de Referencia:
*   **Título:** Cefotaxima — NeoFax 2026
*   **Notas:** **Nota clínica:** En meningitis neonatal, la excelente penetración al sistema nervioso central requiere las dosis aumentadas especificadas en la tabla.

---

### Meropenem (`meropenem`)

*   **Vial predeterminado:** 500 mg
*   **Dilución predeterminada:** 10 mL
*   **Método de administración:** intravenoso infundir en 30 minutos
*   **Información clínica:** **Reconstitución:** Disolver vial de 500 mg en 10 mL de solución salina para obtener 50 mg/mL.
    *   **Administración:** Infundir en 30 minutos.
    *   **Clínica:** Carbapenem de amplio espectro reservado para sospecha de gérmenes multirresistentes o sepsis grave.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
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
```

#### Tabla de Referencia:
*   **Título:** Meropenem — NeoFax 2026
*   **Notas:** **Nota clínica:** Reservado para infecciones graves por Gram-negativos resistentes (por ejemplo, Pseudomonas, ESBL). Para organismos altamente resistentes, se puede utilizar 40 mg/kg cada 8 horas administrada en infusión prolongada de 4 horas.

---

### Vancomicina (`vancomicina`)

*   **Vial predeterminado:** 500 mg
*   **Dilución predeterminada:** 5 mL
*   **Método de administración:** intravenoso en 60 minutos
*   **Información clínica:** **Reconstitución inicial:** Disolver vial de 500 mg en 5 mL de agua para inyección (100 mg/mL).
    *   **Dilución para infusión:** Diluir la dosis extraída hasta una concentración final &le; 5 mg/mL (ej: dilución 1:20) para evitar tromboflebitis.
    *   **Administración:** INFUNDIR LENTAMENTE en 60 minutos. La infusión rápida causa 'Síndrome del Hombre Rojo' (liberación de histamina).
    *   **Niveles Valle:** Tomar nivel sérico valle antes de la 3ª o 4ª dosis (objetivo: 10-15 mcg/mL).

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
            let dose = 15.0;
            const pma = eg + Math.floor(epn / 7);
            let interval = 12;

            if (pma < 30) {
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
```

#### Tabla de Referencia:
*   **Título:** Vancomicina — NeoFax 2026
*   **Notas:** **Nota clínica:** Infundir lentamente en 60 minutos para prevenir el 'Síndrome del Hombre Rojo'. Monitorear niveles séricos valle antes de la 3ª o 4ª dosis (objetivo: 10–15 mcg/mL; 15–20 mcg/mL para infecciones graves como meningitis o bacteremia por MRSA).

---

### Penicilina G Sódica (`penicilina_g`)

*   **Vial predeterminado:** 1000000 mg
*   **Dilución predeterminada:** 10 mL
*   **Método de administración:** intravenoso en 15–30 minutos
*   **Información clínica:** **Reconstitución:** Disolver vial de 1'000.000 UI en 9.6 mL de agua bidestilada o SS 0.9% para obtener una concentración final de **100.000 UI/mL** (el polvo aporta 0.4 mL).
    *   **Administración:** Infundir por vía IV en 15-30 minutos.
    *   **Estabilidad:** 24 horas a temperatura ambiente, 7 días refrigerado.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
            let dose = 50000.0; // UI/kg
            if (indication === "meningitis") {
                dose = 100000.0;
            }
            
            const pma = eg + Math.floor(epn / 7);
            let interval = 12;

            if (pma < 30) {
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
```

#### Tabla de Referencia:
*   **Título:** Penicilina G Sódica — NeoFax 2026
*   **Notas:** **Nota clínica:** Usar únicamente Penicilina G cristalina acuosa para vía IV. Para sífilis congénita confirmada/altamente probable: 50,000 UI/kg/dosis IV cada 12h (primeros 7 días de vida) y cada 8h posteriormente, por un total de 10 días.

---

### Oxacilina (`oxacilina`)

*   **Vial predeterminado:** 500 mg
*   **Dilución predeterminada:** 5 mL
*   **Método de administración:** intravenoso lento en 10–15 minutos
*   **Información clínica:** **Reconstitución:** Disolver vial de 500 mg en 4.7 mL de agua bidestilada para obtener **100 mg/mL**.
    *   **Administración:** Infundir por vía IV lenta en 10-15 minutos.
    *   **Seguridad:** El uso extravascular puede provocar necrosis tisular. Vigilar sitio de punción.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
            let dose = 25.0;
            if (indication === "meningitis") {
                dose = 50.0;
            }
            
            const pma = eg + Math.floor(epn / 7);
            let interval = 12;

            if (pma < 30) {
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
```

#### Tabla de Referencia:
*   **Título:** Oxacilina — NeoFax 2026
*   **Notas:** **Nota clínica:** Infundir en al menos 10 minutos. Prevenir la administración extravascular ya que puede ocasionar necrosis tisular grave.

---

### Metronidazol (`metronidazol`)

*   **Vial predeterminado:** 500 mg
*   **Dilución predeterminada:** 100 mL
*   **Método de administración:** intravenoso en 20–60 minutos
*   **Información clínica:** **Presentación:** Solución lista para infusión de **5 mg/mL** (no requiere reconstitución).
    *   **Nota clínica:** Dosis de carga recomendada: 15 mg/kg IV única. Continuar dosis de mantenimiento descrita a las 12-24h.
    *   **Administración:** Infundir lentamente en 20-60 minutos.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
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
```

#### Tabla de Referencia:
*   **Título:** Metronidazol — NeoFax 2026
*   **Notas:** **Nota clínica:** La dosis de carga recomendada es de 15 mg/kg IV única. Iniciar la dosis de mantenimiento descrita en la tabla de 12 a 24 horas después. Vías IV y oral son equivalentes.

---

### Piperacilina/Tazobactam (`piperacilina_tazobactam`)

*   **Vial predeterminado:** 4500 mg
*   **Dilución predeterminada:** 45 mL
*   **Método de administración:** intravenoso infundir en 30 minutos
*   **Información clínica:** **Reconstitución:** Disolver vial de 4.5 g en 40 mL de disolvente para completar **100 mg/mL** de la mezcla (90 mg/mL piperacilina + 10 mg/mL tazobactam).
    *   **Dosis del componente Piperacilina:** Calculada a 100 mg/kg.
    *   **Administración:** Infundir en 30 minutos.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
            let dose = 100.0;
            const pma = eg + Math.floor(epn / 7);
            let interval = 12;

            if (pma < 30) {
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
```

#### Tabla de Referencia:
*   **Título:** Piperacilina/Tazobactam — NeoFax 2026
*   **Notas:** **Nota clínica:** Dosis expresada en base al componente de piperacilina. Se recomienda infundir en 30 minutos.

---

### Ceftazidima (`ceftazidima`)

*   **Vial predeterminado:** 500 mg
*   **Dilución predeterminada:** 5 mL
*   **Método de administración:** intravenoso en 15–30 minutos (o IM)
*   **Información clínica:** **Reconstitución:** Disolver vial de 500 mg en 4.8 mL de agua para inyección para obtener **100 mg/mL**.
    *   **Administración:** Infundir por vía IV en 15-30 minutos.
    *   **Clínica:** Cefalosporina de 3ª generación con excelente cobertura frente a Pseudomonas aeruginosa.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
            let dose = 30.0;
            if (indication === "meningitis") {
                dose = 50.0;
            }
            
            const pma = eg + Math.floor(epn / 7);
            let interval = 12;

            if (pma < 30) {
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
```

#### Tabla de Referencia:
*   **Título:** Ceftazidima — NeoFax 2026
*   **Notas:** **Nota clínica:** Dosis de 30 mg/kg es para infecciones usuales. Para sospecha o confirmación de meningitis bacteriana, la dosis recomendada es de 50 mg/kg/dosis cada 8 o 12 horas.

---

### Cefepima (`cefepima`)

*   **Vial predeterminado:** 500 mg
*   **Dilución predeterminada:** 5 mL
*   **Método de administración:** intravenoso lento en 15–30 minutos
*   **Información clínica:** **Reconstitución:** Disolver vial de 500 mg en 5 mL de agua o disolvente para obtener **100 mg/mL**.
    *   **Administración:** Infundir por vía IV lenta en 15-30 minutos.
    *   **Clínica:** Cefalosporina de 4ª generación de amplio espectro, activa frente a Pseudomonas y Gram-positivos.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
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
```

#### Tabla de Referencia:
*   **Título:** Cefepima — NeoFax 2026
*   **Notas:** **Nota clínica:** Para patógenos con una CIM de 4 mcg/mL, se sugiere una dosis de 50 mg/kg cada 12 horas para optimizar el tiempo libre de fármaco sobre la CIM.

---

### Anfotericina B (`anfotericina_b`)

*   **Vial predeterminado:** 50 mg
*   **Dilución predeterminada:** 500 mL
*   **Método de administración:** intravenoso infundir en 2–6 horas
*   **Información clínica:** **Preparación:** Reconstituir vial de 50 mg con 10 mL de agua estéril (5 mg/mL). Diluir en Dx 5% hasta concentración ≤ 0.1 mg/mL. No usar solución salina (precipita).
    *   **Administración:** Infundir en 2–6 horas. Evitar infusión rápida (hipotensión, arritmias).
    *   **Seguridad:** Nefrotóxico. Monitorear función renal, potasio y magnesio séricos.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
            return { dose: 1.0, interval: 24 };
        }
```

#### Tabla de Referencia:
*   **Título:** Anfotericina B Deoxicolato — NeoFax 2026
*   **Notas:** **Nota clínica:** No requiere ajuste por edad gestacional o posnatal a dosis estándar. Infundir la formulación convencional en 2–6 horas (no exceder 0.1 mg/mL de concentración). La formulación liposomal se tolera mejor y puede administrarse en 60–120 minutos. Nefrotóxico: monitorear función renal y electrolitos.

---

### Fluconazol (`fluconazol`)

*   **Vial predeterminado:** 200 mg
*   **Dilución predeterminada:** 100 mL
*   **Método de administración:** intravenoso infundir en 30–60 minutos (o vía oral)
*   **Información clínica:** **Presentación:** Solución lista para infusión de **2 mg/mL** (no requiere reconstitución).
    *   **Administración:** Infundir en 30–60 minutos. Vías IV y oral equivalentes.
    *   **Nota:** Para profilaxis en prematuros de alto riesgo: 3–6 mg/kg 2 veces por semana.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
            if (indication === "profilaxis") {
                return { dose: 6.0, interval: 72 };
            }
            return { dose: 12.0, interval: 24 };
        }
```

#### Tabla de Referencia:
*   **Título:** Fluconazol — NeoFax 2026
*   **Notas:** **Nota clínica:** La dosis de carga recomendada es de 12 mg/kg IV única. Continuar con dosis de mantenimiento 24 horas después. En menores de 30 semanas, considerar intervalo de 36–48 horas en los primeros 14 días de vida por vida media prolongada. Vías IV y oral son equivalentes.

---

### Aciclovir (`aciclovir`)

*   **Vial predeterminado:** 250 mg
*   **Dilución predeterminada:** 10 mL
*   **Método de administración:** intravenoso infundir en 60 minutos
*   **Información clínica:** **Reconstitución:** Disolver vial de 250 mg en 10 mL de agua estéril (25 mg/mL). Diluir en SS 0.9% o Dx 5% hasta 5 mg/mL.
    *   **Administración:** Infundir en 60 minutos a velocidad constante. Mantener buena hidratación.
    *   **Clínica:** Antiviral para infecciones por herpes simple neonatal (HSV). Ajustar intervalo según PMA.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(eg, epn, weight, indication) {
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
```

#### Tabla de Referencia:
*   **Título:** Aciclovir — NeoFax 2026
*   **Notas:** **Nota clínica:** Tratar infección localizada por HSV 14 días; enfermedad diseminada o SNC 21 días. Para supresión crónica oral posterior: 300 mg/m²/dosis c/8h por 6 meses. Mantener hidratación adecuada.

---


## 2. Dosificación de Medicamentos Generales

### Cafeína (Citrato) (`cafeina`)

*   **Vial predeterminado:** 200 mg
*   **Dilución predeterminada:** 10 mL
*   **Método de administración:** intravenoso infundir en 30 minutos (o vía oral)
*   **Información clínica:** **Presentación:** Solución IV/Oral 20 mg/mL (equivalente a 10 mg/mL de cafeína base).
    *   **Administración:** Infundir en 30 minutos o administrar por vía oral.
    *   **Clínica:** Estimulante respiratorio para apnea del prematuro (AOP). Iniciar mantenimiento 24h post-carga.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "carga") return { dose: 20.0, interval: 0 };
            return { dose: 5.0, interval: 24 };
        }
```

#### Tabla de Referencia:
*   **Título:** Cafeína (Citrato) — NeoFax 2026
*   **Notas:** **Nota:** Dosis de carga: 20 mg/kg de citrato de cafeína IV/oral. Iniciar mantenimiento 24h post-carga. Dosis expresada como citrato de cafeína (20 mg/mL = 10 mg/mL cafeína base).

---

### Aminofilina (`aminofilina`)

*   **Vial predeterminado:** 250 mg
*   **Dilución predeterminada:** 10 mL
*   **Método de administración:** intravenoso lento en 15–30 minutos
*   **Información clínica:** **Presentación:** Solución IV 25 mg/mL.
    *   **Administración:** Infundir lentamente en 15–30 minutos.
    *   **Clínica:** Alternativa a cafeína para AOP. Monitorear niveles séricos (rango: 5–15 mcg/mL).

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "carga") return { dose: 6.0, interval: 0 };
            return { dose: 2.5, interval: 12 };
        }
```

#### Tabla de Referencia:
*   **Título:** Aminofilina — NeoFax 2026
*   **Notas:** **Nota:** Alternativa a cafeína. Monitorear niveles de teofilina sérica (rango: 5–15 mcg/mL).

---

### Fenobarbital (`fenobarbital`)

*   **Vial predeterminado:** 120 mg
*   **Dilución predeterminada:** 2 mL
*   **Método de administración:** intravenoso lento en 15–30 minutos (o vía oral)
*   **Información clínica:** **Presentación:** Solución IV 120 mg/2 mL (60 mg/mL) / Solución Oral 4 mg/mL y 2 mg/mL.
    *   **Administración:** Infundir IV lento (no exceder 1 mg/kg/min).
    *   **Clínica:** Anticonvulsivante de primera línea. En < 1500 g, considerar reducir carga.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "carga") return { dose: 20.0, interval: 0 };
            if (indication === "carga_prematuro") return { dose: 15.0, interval: 0 };
            return { dose: 5.0, interval: 12 };
        }
```

#### Tabla de Referencia:
*   **Título:** Fenobarbital — NeoFax 2026
*   **Notas:** **Nota:** Iniciar mantenimiento 12–24h post-carga. Monitoreo de niveles séricos: rango terapéutico 15–40 mcg/mL.

---

### Levetiracetam (`levetiracetam`)

*   **Vial predeterminado:** 500 mg
*   **Dilución predeterminada:** 5 mL
*   **Método de administración:** intravenoso infundir en 15 minutos (o vía oral)
*   **Información clínica:** **Presentación:** Solución IV/Oral 100 mg/mL.
    *   **Administración:** Infundir en 15 minutos. Vías IV y oral equivalentes.
    *   **Clínica:** Anticonvulsivante de segunda línea. Menor perfil de efectos adversos que fenobarbital.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "carga") return { dose: 40.0, interval: 0 };
            return { dose: 20.0, interval: 8 };
        }
```

#### Tabla de Referencia:
*   **Título:** Levetiracetam — NeoFax 2026
*   **Notas:** **Nota:** Segunda línea para crisis neonatales. Menor perfil de efectos adversos vs fenobarbital. Vías IV y oral equivalentes (1:1 conversión).

---

### Fenitoína Sódica (`fenitoina`)

*   **Vial predeterminado:** 250 mg
*   **Dilución predeterminada:** 5 mL
*   **Método de administración:** intravenoso muy lento (máx 1 mg/kg/min)
*   **Información clínica:** **Presentación:** Ampolla IV 250 mg/5 mL (50 mg/mL).
    *   **Administración:** Infundir IV lento (no exceder 1 mg/kg/min). Diluir EXCLUSIVAMENTE en Solución Salina 0.9% (precipita rápidamente en Dextrosa). Usar filtro en línea de 0.22 micras.
    *   **Clínica:** Anticonvulsivante de segunda/tercera línea.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "carga") return { dose: 20.0, interval: 0 };
            return { dose: 5.0, interval: 12 };
        }
```

#### Tabla de Referencia:
*   **Título:** Fenitoína Sódica — NeoFax 2026
*   **Notas:** **Nota:** Fenitoína sódica 1 mg = 1 mg. Infundir a no más de 1 mg/kg/min. Diluir EXCLUSIVAMENTE en Solución Salina 0.9% (precipita en Dextrosa). Usar filtro en línea de 0.22 micras. Monitorizar FC, PA y ECG durante la administración.

---

### Fentanilo (`fentanilo`)

*   **Vial predeterminado:** 500 mcg
*   **Dilución predeterminada:** 10 mL
*   **Método de administración:** intravenoso lento en 3–5 minutos
*   **Información clínica:** **Presentación:** Solución IV 50 mcg/mL.
    *   **Administración:** Administrar IV lento en 3–5 minutos.
    *   **Seguridad:** Riesgo de rigidez torácica con dosis altas rápidas. Monitorear depresión respiratoria.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "intubacion") return { dose: 3.0, interval: 0 };
            return { dose: 1.0, interval: 4 };
        }
```

#### Tabla de Referencia:
*   **Título:** Fentanilo — NeoFax 2026
*   **Notas:** **Nota:** Riesgo de rigidez torácica con dosis altas o administración rápida. Monitorear depresión respiratoria. Tolerancia con uso prolongado.

---

### Morfina (`morfina`)

*   **Vial predeterminado:** 10 mg
*   **Dilución predeterminada:** 10 mL
*   **Método de administración:** intravenoso lento en 3–5 minutos
*   **Información clínica:** **Presentación:** Solución IV 1 mg/mL o 10 mg/mL.
    *   **Administración:** Administrar IV lento en 3–5 minutos.
    *   **Seguridad:** Monitorear depresión respiratoria, hipotensión e íleo.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "carga") return { dose: 0.1, interval: 0 };
            return { dose: 0.05, interval: 4 };
        }
```

#### Tabla de Referencia:
*   **Título:** Morfina — NeoFax 2026
*   **Notas:** **Nota:** Monitorear depresión respiratoria, hipotensión e íleo. Retención urinaria posible. Tolerancia y dependencia con uso prolongado.

---

### Midazolam (`midazolam`)

*   **Vial predeterminado:** 5 mg
*   **Dilución predeterminada:** 5 mL
*   **Método de administración:** intravenoso lento en 2–5 minutos
*   **Información clínica:** **Presentación:** Solución IV 1 mg/mL o 5 mg/mL.
    *   **Administración:** Administrar IV lento en 2–5 minutos.
    *   **Precaución:** En < 1500 g, riesgo de hemorragia intraventricular / leucomalacia periventricular.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "intubacion") return { dose: 0.1, interval: 0 };
            return { dose: 0.1, interval: 6 };
        }
```

#### Tabla de Referencia:
*   **Título:** Midazolam — NeoFax 2026
*   **Notas:** **Nota:** PRECAUCIÓN en < 1500 g por riesgo aumentado de HIV/LPV. No recomendado como sedación de rutina en prematuros por algunos expertos. Evitar bolo/loading si hay labilidad hemodinámica.

---

### Dexametasona (`dexametasona`)

*   **Vial predeterminado:** 8 mg
*   **Dilución predeterminada:** 2 mL
*   **Método de administración:** intravenoso lento en 5–10 minutos (o vía oral)
*   **Información clínica:** **Presentación:** Solución IV 4 mg/mL.
    *   **Administración:** Administrar IV lento en 5–10 minutos.
    *   **Nota:** USO RESTRINGIDO en enfermedad pulmonar crónica según AAP.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "extubacion") return { dose: 0.25, interval: 8 };
            return { dose: 0.15, interval: 12 };
        }
```

#### Tabla de Referencia:
*   **Título:** Dexametasona — NeoFax 2026
*   **Notas:** **Nota:** USO RESTRINGIDO según AAP. El uso rutinario de corticoesteroides postnatales para DBP no está recomendado. Individualizar decisión.

---

### Hidrocortisona (`hidrocortisona`)

*   **Vial predeterminado:** 100 mg
*   **Dilución predeterminada:** 2 mL
*   **Método de administración:** intravenoso lento en 5–10 minutos
*   **Información clínica:** **Presentación:** Polvo IV 50 mg/mL reconstituido.
    *   **Administración:** Administrar IV lento en 5–10 minutos.
    *   **Clínica:** Hipotensión refractaria, insuficiencia suprarrenal.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "hipotension") return { dose: 1.0, interval: 8 };
            return { dose: 0.5, interval: 8 };
        }
```

#### Tabla de Referencia:
*   **Título:** Hidrocortisona — NeoFax 2026
*   **Notas:** **Nota:** En crisis suprarrenal: dosis de estrés IV. Aumentar dosis en episodios de enfermedad aguda, cirugía o trauma.

---

### Furosemida (`furosemida`)

*   **Vial predeterminado:** 20 mg
*   **Dilución predeterminada:** 2 mL
*   **Método de administración:** intravenoso lento en 5–10 minutos (o IM)
*   **Información clínica:** **Presentación:** Solución IV 10 mg/mL.
    *   **Administración:** Administrar IV lento en 5–10 minutos.
    *   **Clínica:** Diurético de asa. Monitorear electrolitos (K⁺, Na⁺, Cl⁻) y función renal.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "alcalosis") return { dose: 5.0, interval: 8 };
            return { dose: 1.0, interval: 12 };
        }
```

#### Tabla de Referencia:
*   **Título:** Furosemida — NeoFax 2026
*   **Notas:** **Nota:** Monitorear electrolitos (K⁺, Na⁺, Cl⁻) y función renal. La administración IV lenta en 5–10 min reduce el riesgo de ototoxicidad.

---

### Espironolactona (`espironolactona`)

*   **Vial predeterminado:** 50 mg
*   **Dilución predeterminada:** 50 mL
*   **Método de administración:** vía oral
*   **Información clínica:** **Presentación:** Suspensión magistral 2–5 mg/mL o tableta 25 mg triturada/dispersa.
    *   **Administración:** Vía oral únicamente. Administrar con alimentos.
    *   **Clínica:** Diurético ahorrador de K+ para DBP. Monitorear K+ sérico.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            return { dose: 1.5, interval: 12 };
        }
```

#### Tabla de Referencia:
*   **Título:** Espironolactona — NeoFax 2026
*   **Notas:** **Nota:** Usualmente combinado con clorotiazida en DBP. Monitorear K⁺ sérico. No administrar IV. Efecto diurético puede tardar 3–5 días.

---

### Ibuprofeno (PCA) (`ibuprofeno`)

*   **Vial predeterminado:** 10 mg
*   **Dilución predeterminada:** 2 mL
*   **Método de administración:** intravenoso infundir en 15 minutos (o vía oral)
*   **Información clínica:** **Presentación:** Solución IV NeoProfen 5 mg/mL.
    *   **Administración:** Infundir en 15 minutos. Vía oral equivalente.
    *   **Contraindicaciones:** Oliguria, trombocitopenia, NEC, hemorragia activa.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "carga") return { dose: 15.0, interval: 24 };
            return { dose: 10.0, interval: 24 };
        }
```

#### Tabla de Referencia:
*   **Título:** Ibuprofeno (PCA) — NeoFax 2026
*   **Notas:** **Nota:** Contraindicado en oliguria (gasto urinario < 0.6 mL/kg/h), trombocitopenia, NEC, sangrado activo o sospecha de infección no tratada.

---

### Gluconato de Calcio (`gluconato_calcio`)

*   **Vial predeterminado:** 1000 mg
*   **Dilución predeterminada:** 10 mL
*   **Método de administración:** intravenoso lento en 10–15 minutos
*   **Información clínica:** **Presentación:** Solución IV 10% = 100 mg/mL.
    *   **Administración:** Infundir IV lento en 10–15 minutos. Monitorear FC (riesgo de bradicardia).
    *   **Seguridad:** Extravasación = necrosis tisular. No administrar IM.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            return { dose: 200.0, interval: 8 };
        }
```

#### Tabla de Referencia:
*   **Título:** Gluconato de Calcio — NeoFax 2026
*   **Notas:** **Nota:** Dosis de calcio elemental: 20–80 mg/kg/día dividido. Monitorear FC durante infusión (riesgo de bradicardia). Extravasación = necrosis tisular grave. NO administrar IM.

---

### Bicarbonato de Sodio (`bicarbonato`)

*   **Vial predeterminado:** 10 mEq
*   **Dilución predeterminada:** 10 mL
*   **Método de administración:** intravenoso lento en 10–15 minutos
*   **Información clínica:** **Presentación:** Ampolla IV 1 mEq/mL (8.4%). La dilución clínica al 4.2% (0.5 mEq/mL) se prepara diluyendo la ampolla 8.4% en proporción 1:1 con agua destilada o Dextrosa 5% para reducir la hiperosmolaridad.
    *   **Administración:** Infundir IV lento en 10–15 minutos. Diluir con agua destilada 1:1 en < 2 kg.
    *   **Nota:** RUTINA NO RECOMENDADA en reanimación neonatal según NRP 2023.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "deficit") return { dose: 2.0, interval: 0 };
            return { dose: 1.0, interval: 0 };
        }
```

#### Tabla de Referencia:
*   **Título:** Bicarbonato de Sodio — NeoFax 2026
*   **Notas:** **Nota:** Usar solución al 4.2% (0.5 mEq/mL) en neonatos. RUTINA NO RECOMENDADA en reanimación. Reevaluar gasometría post-administración.

---

### Adenosina (`adenosina`)

*   **Vial predeterminado:** 6 mg
*   **Dilución predeterminada:** 2 mL
*   **Método de administración:** intravenoso en bolo rápido (1–2 segundos)
*   **Información clínica:** **Presentación:** Solución IV 3 mg/mL.
    *   **Administración:** Administrar en bolo IV rápido (1–2 segundos) seguido de flush con SS 0.9%.
    *   **Clínica:** Antiarrítmico para conversión de TSVP. Dosis inicial: 0.1 mg/kg. Repetir c/1–2 min incrementando hasta 0.3 mg/kg.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "dosis2") return { dose: 0.2, interval: 0 };
            return { dose: 0.1, interval: 0 };
        }
```

#### Tabla de Referencia:
*   **Título:** Adenosina — NeoFax 2026
*   **Notas:** **Nota:** Administrar en bolo IV rápido (1–2 seg) lo más cerca posible del sitio venoso, seguido inmediatamente de flush con SS 0.9%. Monitoreo ECG continuo.

---

### Lidocaína (`lidocaina`)

*   **Vial predeterminado:** 100 mg
*   **Dilución predeterminada:** 5 mL
*   **Método de administración:** intravenoso en bolo lento en 2–5 minutos
*   **Información clínica:** **Presentación:** Solución IV al 2% = 20 mg/mL.
    *   **Administración:** Bolo IV lento en 2–5 minutos. Para infusión continua de mantenimiento ver herramienta de Infusiones.
    *   **Clínica:** Antiarrítmico (arritmias ventriculares) y anticonvulsivante de tercera línea en crisis neonatales refractarias. Monitorear niveles (rango: 2–6 mcg/mL).

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "carga") return { dose: 2.0, interval: 0 };
            return { dose: 1.0, interval: 0 };
        }
```

#### Tabla de Referencia:
*   **Título:** Lidocaína — NeoFax 2026
*   **Notas:** **Nota:** Administrar en bolo IV lento en 2–5 minutos. Para mantenimiento: infusión continua 10–50 mcg/kg/min (ver Infusiones Continuas). Anticonvulsivante de tercera línea. Monitorear niveles (rango terapéutico: 2–6 mcg/mL).

---

### Paracetamol (`paracetamol`)

*   **Vial predeterminado:** 1000 mg
*   **Dilución predeterminada:** 100 mL
*   **Método de administración:** intravenoso infundir en 15 minutos (o vía oral)
*   **Información clínica:** **Presentación:** Solución IV 10 mg/mL (1000 mg/100 mL) / Gotas Orales 100 mg/mL.
    *   **Administración:** Infundir en 15 minutos. Vía oral y rectal equivalentes.
    *   **Clínica:** Analgésico/antipirético de primera línea. También usado para cierre de PCA como alternativa a AINEs.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "pca") return { dose: 15.0, interval: 6 };
            if (indication === "carga") return { dose: 25.0, interval: 0 };
            return { dose: 12.5, interval: 6 };
        }
```

#### Tabla de Referencia:
*   **Título:** Paracetamol — NeoFax 2026
*   **Notas:** **Nota:** IV: 10 mg/kg c/6h en < 32s EG, 12.5 mg/kg c/6h en ≥ 32s EG. No exceder 40–50 mg/kg/día. Para PCA: 15 mg/kg c/6h por 3 días.

---

### Vitamina K (Fitomenadiona) (`vitamina_k`)

*   **Vial predeterminado:** 10 mg
*   **Dilución predeterminada:** 1 mL
*   **Método de administración:** intramuscular (o intravenoso lento en emergencia)
*   **Información clínica:** **Presentación:** Solución IM/IV 10 mg/mL.
    *   **Administración:** IM en cara anterolateral del muslo. IV solo en emergencias (lento, riesgo de reacción anafilactoide).
    *   **Clínica:** Profilaxis universal de enfermedad hemorrágica del RN.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (weight < 1.5) return { dose: 0.5, interval: 0 };
            return { dose: 1.0, interval: 0 };
        }
```

#### Tabla de Referencia:
*   **Título:** Vitamina K (Fitomenadiona) — NeoFax 2026
*   **Notas:** **Nota:** Profilaxis universal de enfermedad hemorrágica del RN. Administrar IM en cara anterolateral del muslo dentro de las primeras 6 horas de vida.

---

### Atropina (`atropina`)

*   **Vial predeterminado:** 1 mg
*   **Dilución predeterminada:** 1 mL
*   **Método de administración:** intravenoso en bolo (o intratraqueal, IM)
*   **Información clínica:** **Presentación:** Solución IV 1 mg/mL.
    *   **Administración:** IV en bolo rápido. Dosis mínima: 0.1 mg. También puede administrarse intratraqueal (seguido de 1 mL SS).
    *   **Clínica:** Bradicardia sintomática, premedicación para intubación.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "intubacion") return { dose: 0.02, interval: 0 };
            return { dose: 0.02, interval: 10 };
        }
```

#### Tabla de Referencia:
*   **Título:** Atropina — NeoFax 2026
*   **Notas:** **Nota:** Dosis mínima: 0.1 mg. Vía ET: 0.01–0.03 mg/kg seguido de 1 mL SS. Para organofosforados: dosis mayores con titulación.

---

### Naloxona (`naloxona`)

*   **Vial predeterminado:** 0.4 mg
*   **Dilución predeterminada:** 1 mL
*   **Método de administración:** intravenoso en bolo (o IM, intranasal)
*   **Información clínica:** **Presentación:** Solución IV 0.4 mg/mL.
    *   **Administración:** IV en bolo. Puede repetirse c/2–3 min si es necesario. También IM o intranasal.
    *   **Clínica:** Reversión de emergencia de depresión respiratoria por opioides. Disponible en UCIN.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            return { dose: 0.1, interval: 0 };
        }
```

#### Tabla de Referencia:
*   **Título:** Naloxona — NeoFax 2026
*   **Notas:** **Nota:** Dosis de emergencia para depresión respiratoria por opioides. Puede repetirse hasta revertir. Considerar infusión si vida media del opioide es prolongada.

---

### Sildenafil (`sildenafil`)

*   **Vial predeterminado:** 10 mg
*   **Dilución predeterminada:** 10 mL
*   **Método de administración:** vía oral (o IV en infusión continua)
*   **Información clínica:** **Presentación:** Suspensión oral (reconstituir tableta) o solución IV 0.8 mg/mL.
    *   **Administración:** Oral c/8h. La vía IV requiere infusión continua con carga inicial.
    *   **Clínica:** Hipertensión pulmonar persistente neonatal (HTPP). Titular según respuesta.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "carga") return { dose: 0.5, interval: 8 };
            return { dose: 1.0, interval: 8 };
        }
```

#### Tabla de Referencia:
*   **Título:** Sildenafil — NeoFax 2026
*   **Notas:** **Nota:** Requiere vascularización retiniana establecida en prematuros extremos. IV: carga 0.4 mg/kg en 3h, luego 1.6 mg/kg/día en infusión. Titular según respuesta y PA.

---

### Indometacina (`indometacina`)

*   **Vial predeterminado:** 1 mg
*   **Dilución predeterminada:** 1 mL
*   **Método de administración:** intravenoso infundir en 30 minutos
*   **Información clínica:** **Presentación:** Polvo IV 1 mg/vial. Reconstituir con 1 mL de agua estéril (1 mg/mL).
    *   **Administración:** Infundir en 30 minutos. Proteger de la luz.
    *   **Contraindicaciones:** Oliguria, trombocitopenia, NEC, hemorragia activa, insuficiencia renal.
    *   **Advertencia:** USO IV NO DISPONIBLE EN ECUADOR. Para el cierre de ductus se prefiere Ibuprofeno oral o Paracetamol IV.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            if (indication === "pca_dosis1") return { dose: 0.2, interval: 12 };
            if (indication === "pca_dosis2") return { dose: 0.1, interval: 24 };
            return { dose: 0.2, interval: 12 };
        }
```

#### Tabla de Referencia:
*   **Título:** Indometacina — NeoFax 2026
*   **Notas:** **Nota:** Mismas contraindicaciones que ibuprofeno: oliguria, trombocitopenia, NEC, hemorragia. Proteger de la luz. Infundir en 30 minutos.

---

### Omeprazol (`omeprazol`)

*   **Vial predeterminado:** 40 mg
*   **Dilución predeterminada:** 10 mL
*   **Método de administración:** intravenoso infundir en 15–30 minutos (o vía oral)
*   **Información clínica:** **Presentación:** Suspensión oral 2 mg/mL o polvo IV 40 mg/vial.
    *   **Administración:** IV: reconstituir y diluir en SS 0.9% o Dx 5%. Oral: administrar en ayunas.
    *   **Clínica:** IBP para RGE y úlceras por estrés.

#### Algoritmo de Cálculo (`calc`):
```javascript
function(weight, indication) {
            return { dose: 1.0, interval: 24 };
        }
```

#### Tabla de Referencia:
*   **Título:** Omeprazol — NeoFax 2026
*   **Notas:** **Nota:** Administrar en ayunas (oral). Los neonatos pueden requerir dosis más altas por metabolismo acelerado del CYP2C19. Reconstituir polvo IV con 10 mL de SS 0.9%.

---

