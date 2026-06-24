document.addEventListener("DOMContentLoaded", () => {
    // Theme initialization and toggle
    const themeBtn = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("neoCalcTheme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    if (themeBtn) {
        themeBtn.innerHTML = savedTheme === "dark" ? "☀️" : "🌙";
    }

    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            const currentTheme = document.documentElement.getAttribute("data-theme");
            const newTheme = currentTheme === "dark" ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", newTheme);
            localStorage.setItem("neoCalcTheme", newTheme);
            themeBtn.innerHTML = newTheme === "dark" ? "☀️" : "🌙";
        });
    }

    // --- State Management ---
    let activeTab = "apgar"; // apgar, silverman, downes, nips, abstinencia, wat1, pippr, cries, capurro, kramer, sarnat, bell

    const state = {
        // APGAR defaults (Normal baby)
        "apgar-apariencia": 2,
        "apgar-pulso": 2,
        "apgar-gesto": 2,
        "apgar-actividad": 2,
        "apgar-respiracion": 2,

        // Silverman defaults (No distress)
        "silverman-toracoabdominal": 0,
        "silverman-tiraje": 0,
        "silverman-retraccion": 0,
        "silverman-aleteo": 0,
        "silverman-quejido": 0,

        // Downes defaults (No distress)
        "downes-fr": 0,
        "downes-cianosis": 0,
        "downes-aire": 0,
        "downes-quejido": 0,
        "downes-tiraje": 0,

        // NIPS defaults (No pain)
        "nips-expresion": 0,
        "nips-llanto": 0,
        "nips-respiracion": 0,
        "nips-brazos": 0,
        "nips-piernas": 0,
        "nips-alerta": 0,

        // Abstinencia defaults (No abstinence)
        "abs-llanto": 0,
        "abs-tono": 0,
        "abs-alimentacion": 0,
        "abs-reflejos": 0,
        "abs-respiracion": 0,

        // WAT-1 defaults (No withdrawal)
        "wat1-deposiciones": 0,
        "wat1-vomitos": 0,
        "wat1-temperatura": 0,
        "wat1-estado": 0,
        "wat1-temblor": 0,
        "wat1-sudoracion": 0,
        "wat1-movimientos": 0,
        "wat1-bostezos": 0,
        "wat1-sobresalto": 0,
        "wat1-tono": 0,
        "wat1-recuperacion": 0,

        // PIPP-R defaults (No pain)
        "pippr-eg": 0,
        "pippr-estado": 0,
        "pippr-fc": 0,
        "pippr-saturacion": 0,
        "pippr-cejas": 0,
        "pippr-ojos": 0,
        "pippr-surco": 0,

        // CRIES defaults (No pain)
        "cries-llanto": 0,
        "cries-oxigeno": 0,
        "cries-vitales": 0,
        "cries-expresion": 0,
        "cries-sueño": 0,

        // Capurro defaults (Normal full term baby)
        "capurro-oreja": 24,
        "capurro-glandula": 15,
        "capurro-pezon": 15,
        "capurro-piel": 15,
        "capurro-pliegues": 15,

        // Kramer defaults (No jaundice)
        "kramer-zonas": 0,

        // Sarnat defaults (Normal)
        "sarnat-conciencia": 0,
        "sarnat-tono": 0,
        "sarnat-reflejos": 0,
        "sarnat-pupilas": 0,
        "sarnat-respiracion": 0,
        "sarnat-convulsiones": 0,

        // Bell defaults (Normal)
        "bell-sistemicos": 0,
        "bell-abdominales": 0,
        "bell-radiológicos": 0,

        // Thompson defaults (Normal)
        "thompson-tono": 0,
        "thompson-conciencia": 0,
        "thompson-convulsiones": 0,
        "thompson-postura": 0,
        "thompson-moro": 0,
        "thompson-prension": 0,
        "thompson-succion": 0,
        "thompson-respiracion": 0,
        "thompson-fontanela": 0,

        // CRIB-II defaults (Normal)
        "crib2-eg": 0,
        "crib2-peso": 0,
        "crib2-sexo": 0,
        "crib2-temperatura": 0,
        "crib2-bases": 0,

        // SNAPPE-II defaults (Normal)
        "snappe2-pam": 0,
        "snappe2-temp": 0,
        "snappe2-o2": 0,
        "snappe2-ph": 0,
        "snappe2-convulsiones": 0,
        "snappe2-diuresis": 0,
        "snappe2-peso": 0,
        "snappe2-apgar": 0,
        "snappe2-peg": 0,

        // Usher defaults (Normal a término)
        "usher-cabello": 2,
        "usher-oreja": 2,
        "usher-nodulo": 2,
        "usher-genitales": 2,
        "usher-pliegues": 2
    };

    // --- Clinical Descriptions Database ---
    const descriptions = {
        "apgar-apariencia": {
            "0": "0 — Pálido o cianosis generalizada: El neonato se observa completamente azul o blanquecino.",
            "1": "1 — Acrocianosis: Cuerpo rosado pero extremidades (manos y pies) con tinte azulado.",
            "2": "2 — Completamente rosado: Coloración normal y saludable en todo el cuerpo."
        },
        "apgar-pulso": {
            "0": "0 — Ausente: No hay latidos cardíacos detectables clínicamente.",
            "1": "1 — Menor a 100 lpm: Bradicardia neonatal, requiere estimulación o soporte.",
            "2": "2 — Mayor o igual a 100 lpm: Frecuencia cardíaca normal y vigorosa."
        },
        "apgar-gesto": {
            "0": "0 — Sin respuesta: No hay respuesta refleja ante la estimulación plantar o aspiración.",
            "1": "1 — Muecas: Gesticulación leve o llanto débil al estimular.",
            "2": "2 — Respuesta vigorosa: Llanto fuerte, estornudo, tos o retiro activo del pie."
        },
        "apgar-actividad": {
            "0": "0 — Flácido: Tono muscular nulo, extremidades caídas sin resistencia.",
            "1": "1 — Flexión ligera: Cierta flexión parcial en brazos y piernas al manipular.",
            "2": "2 — Activo: Buena flexión, resistencia activa y movimientos vigorosos."
        },
        "apgar-respiracion": {
            "0": "0 — Ausente: Esfuerzo respiratorio nulo (apnea).",
            "1": "1 — Débil o irregular: Esfuerzo respiratorio lento, superficial o irregular.",
            "2": "2 — Fuerte: Esfuerzo respiratorio vigoroso, llanto fuerte al nacer."
        },
        "silverman-toracoabdominal": {
            "0": "0 — Rítmicos y regulares: Sincronía normal y coordinada entre tórax y abdomen al respirar.",
            "1": "1 — Tórax inmóvil: El pecho no se expande; la respiración es netamente abdominal.",
            "2": "2 — Disociación (Subibaja): El tórax se hunde profundamente mientras el abdomen sobresale y viceversa."
        },
        "silverman-tiraje": {
            "0": "0 — Ausente: Sin hundimiento de los espacios intercostales.",
            "1": "1 — Leve: Hundimiento intercostal suave o apenas perceptible durante la inspiración.",
            "2": "2 — Marcado: Hundimiento intercostal profundo, constante y severo."
        },
        "silverman-retraccion": {
            "0": "0 — Ausente: Sin hundimiento a nivel de la apófisis xifoides.",
            "1": "1 — Leve: Depresión xifoidea sutil durante la inspiración.",
            "2": "2 — Marcada: Hundimiento profundo y acentuado en la base del esternón."
        },
        "silverman-aleteo": {
            "0": "0 — Ausente: Las alas nasales no muestran movimientos inusuales.",
            "1": "1 — Leve: Apertura sutil de las fosas nasales con cada ciclo inspiratorio.",
            "2": "2 — Marcado: Dilatación amplia, evidente y ruidosa del ala nasal."
        },
        "silverman-quejido": {
            "0": "0 — Ausente: Respiración silenciosa.",
            "1": "1 — Audible con fonendoscopio: Ruido quejoso suave, audible solo mediante auscultación.",
            "2": "2 — Audible a distancia: Quejido espiratorio audible a simple oído sin estetoscopio."
        },
        "downes-fr": {
            "0": "0 — Menor a 60 rpm: Frecuencia respiratoria dentro de límites normales.",
            "1": "1 — 60 a 80 rpm: Taquipnea leve o moderada.",
            "2": "2 — Mayor a 80 rpm o apnea: Taquipnea severa o pausas de cese respiratorio de alarma."
        },
        "downes-cianosis": {
            "0": "0 — Ausente: Sin coloración azulada, oxigenación adecuada.",
            "1": "1 — Perioral o distal con aire ambiente: Cianosis localizada que mejora al administrar oxígeno suplementario.",
            "2": "2 — Generalizada persistente: Cianosis en todo el cuerpo, persistente incluso con aporte de oxígeno."
        },
        "downes-aire": {
            "0": "0 — Buena y simétrica: Entrada de aire bilateral fisiológica.",
            "1": "1 — Disminución leve: Murmullo vesicular levemente atenuado de forma uni o bilateral.",
            "2": "2 — Muy disminuida o ausente: Ventilación pulmonar gravemente comprometida de manera bilateral."
        },
        "downes-quejido": {
            "0": "0 — Ausente: Sin ruidos espiratorios.",
            "1": "1 — Audible con fonendoscopio: Ruido espiratorio atenuado audible mediante auscultación.",
            "2": "2 — Audible a distancia: Quejido constante perceptible a simple oído (colapso alveolar grave)."
        },
        "downes-tiraje": {
            "0": "0 — Ausente: Sin uso apreciable de músculos accesorios.",
            "1": "1 — Leve: Tiraje subcostal o intercostal de poca intensidad.",
            "2": "2 — Marcado: Tiraje profundo supraesternal, supraclavicular y aleteo nasal."
        },
        "nips-expresion": {
            "0": "0 — Relajada: Músculos faciales tranquilos, expresión neutral.",
            "1": "1 — Mueca: Ceño fruncido, ojos apretados, mueca facial de dolor."
        },
        "nips-llanto": {
            "0": "0 — Tranquilo: Neonato en calma, sin llanto audible.",
            "1": "1 — Quejido: Llanto suave intermitente, quejas o gemidos leves.",
            "2": "2 — Vigoroso: Llanto continuo, fuerte y estridente (si está intubado, se valora por gesticulación equivalente)."
        },
        "nips-respiracion": {
            "0": "0 — Relajado: Patrón respiratorio fisiológico en su ritmo basal.",
            "1": "1 — Irregular: Taquipnea, pausas o respiración desorganizada diferente a su basal."
        },
        "nips-brazos": {
            "0": "0 — Relajados: Extremidades superiores en reposo o con movimientos libres sin rigidez.",
            "1": "1 — Tensos / Rígidos: Brazos flexionados con tensión activa de resistencia."
        },
        "nips-piernas": {
            "0": "0 — Relajadas: Extremidades inferiores sueltas o con pataleo libre sin rigidez.",
            "1": "1 — Tensas / Pataleo: Piernas contraídas rígidamente o con pataleo tenso continuo."
        },
        "nips-alerta": {
            "0": "0 — Relajado: Dormido plácidamente o despierto tranquilo.",
            "1": "1 — Irritable: Estado de hiperalerta, inconsolable o hiperactivo al estímulo."
        },
        "abs-llanto": {
            "0": "0 — Normal: Llanto y ciclos de sueño fisiológicos.",
            "1": "1 — Llanto excesivo / Sueño acortado: Llanto agudo y el neonato duerme menos de 3h tras alimentarse.",
            "2": "2 — Inconsolable / Sueño muy corto: Llanto agudo persistente, inconsolable y duerme menos de 1h tras la toma."
        },
        "abs-tono": {
            "0": "0 — Normal: Tono muscular y reflejos normales.",
            "1": "1 — Hipertonía / Temblores inducidos: Tono aumentado o temblores al estimular.",
            "2": "2 — Temblores espontáneos: Temblores gruesos involuntarios en reposo o mioclonías."
        },
        "abs-alimentacion": {
            "0": "0 — Succión coordinada: Succión adecuada, deglución normal y buena tolerancia.",
            "1": "1 — Succión ineficaz / Regurgitaciones: Succión ansiosa ineficaz o regurgitaciones frecuentes.",
            "2": "2 — Vómitos / Diarrea: Vómitos explosivos recurrentes o evacuaciones diarreicas líquidas abundantes."
        },
        "abs-reflejos": {
            "0": "0 — Normal: Parámetros autonómicos y reflejos normales.",
            "1": "1 — Salvas de estornudos/bostezos: Estornudos o bostezos frecuentes (>3 seguidos) o sudoración inexplicada."
        },
        "abs-respiracion": {
            "0": "0 — Normal: Frecuencia menor a 60 rpm sin tiraje.",
            "1": "1 — Taquipnea / Tiraje: Frecuencia mayor a 60 rpm o presencia de dificultad respiratoria."
        },
        "wat1-deposiciones": {
            "0": "0 — Sin deposiciones líquidas o acuosas en las últimas 12 horas.",
            "1": "1 — Presenta deposiciones líquidas o acuosas en las últimas 12 horas."
        },
        "wat1-vomitos": {
            "0": "0 — Sin vómitos, arcadas o náuseas en las últimas 12 horas.",
            "1": "1 — Presenta vómitos, arcadas o náuseas en las últimas 12 horas."
        },
        "wat1-temperatura": {
            "0": "0 — Temperatura corporal normal (≤ 37.8°C).",
            "1": "1 — Temperatura elevada (> 37.8°C)."
        },
        "wat1-estado": {
            "0": "0 — Dormido o despierto en calma y colaborador (SBS ≤ 0) durante la observación.",
            "1": "1 — Despierto con distrés (agitación, llanto, inconsolable, SBS ≥ +1)."
        },
        "wat1-temblor": {
            "0": "0 — Sin temblores, o temblor muy leve/pasajero durante la observación.",
            "1": "1 — Temblor moderado a grave espontáneo o ante estímulos menores."
        },
        "wat1-sudoracion": {
            "0": "0 — Piel seca o transpiración fisiológica normal.",
            "1": "1 — Sudoración excesiva inexplicada durante el período de observación."
        },
        "wat1-movimientos": {
            "0": "0 — Movimientos normales o ausentes durante la observación.",
            "1": "1 — Movimientos descoordinados, repetitivos o inquietud motora."
        },
        "wat1-bostezos": {
            "0": "0 — Bostezos o estornudos ausentes u ocasionales (0 a 1 vez).",
            "1": "1 — Bostezos o estornudos frecuentes (más de 1 vez)."
        },
        "wat1-sobresalto": {
            "0": "0 — Respuesta normal o sobresalto leve ante el tacto del estímulo.",
            "1": "1 — Respuesta de sobresalto exagerada o violenta al tacto."
        },
        "wat1-tono": {
            "0": "0 — Tono muscular normal y flexión pasiva adecuada.",
            "1": "1 — Tono muscular incrementado, rigidez o resistencia al movimiento pasivo."
        },
        "wat1-recuperacion": {
            "0": "0 — Rápida recuperación: se calma en menos de 2 minutos tras el estímulo.",
            "1": "1 — Recuperación demorada: requiere de 2 a 5 minutos para calmarse.",
            "2": "2 — Recuperación muy prolongada o fallida: tarda más de 5 minutos en calmarse."
        },
        "pippr-eg": {
            "0": "0 — Edad gestacional ≥ 36 semanas al nacer (sin penalización por inmadurez).",
            "1": "1 — Edad gestacional de 32 semanas a 35 semanas + 6 días al nacer.",
            "2": "2 — Edad gestacional de 28 semanas a 31 semanas + 6 días al nacer.",
            "3": "3 — Edad gestacional extremadamente prematura < 28 semanas al nacer."
        },
        "pippr-estado": {
            "0": "0 — Despierto y activo (ojos abiertos con movimientos faciales/corporales basales).",
            "1": "1 — Despierto y tranquilo (ojos abiertos pero inmóvil/relajado).",
            "2": "2 — Dormido y activo (ojos cerrados con gesticulaciones o movimientos basales).",
            "3": "3 — Dormido y tranquilo (ojos cerrados sin movimientos, respiración regular)."
        },
        "pippr-fc": {
            "0": "0 — Frecuencia cardíaca estable (aumento máximo < 5 lpm respecto al basal).",
            "1": "1 — Aumento máximo de frecuencia cardíaca entre 5 y 14 lpm.",
            "2": "2 — Aumento máximo de frecuencia cardíaca entre 15 y 24 lpm.",
            "3": "3 — Incremento cardíaco grave ≥ 25 lpm respecto al basal (taquicardia de dolor)."
        },
        "pippr-saturacion": {
            "0": "0 — Saturación de oxígeno estable (descenso máximo < 2.5% respecto al basal).",
            "1": "1 — Descenso máximo de saturación entre 2.5% y 4.9%.",
            "2": "2 — Descenso máximo de saturación entre 5.0% y 7.4%.",
            "3": "3 — Caída de saturación grave ≥ 7.5% respecto al basal (desaturación de dolor)."
        },
        "pippr-cejas": {
            "0": "0 — Ceño fruncido o gesto de cejas ausente (≤ 9% del tiempo de observación).",
            "1": "1 — Gesto de cejas mínimo (10 a 39% del tiempo de observación).",
            "2": "2 — Gesto de cejas moderado (40 a 69% del tiempo de observación).",
            "3": "3 — Ceño fruncido constante y severo (≥ 70% del tiempo de observación)."
        },
        "pippr-ojos": {
            "0": "0 — Ojos apretados ausente (≤ 9% del tiempo de observación).",
            "1": "1 — Ojos apretados de forma mínima (10 a 39% del tiempo de observación).",
            "2": "2 — Ojos apretados de forma moderada (40 a 69% del tiempo de observación).",
            "3": "3 — Ojos apretados de forma constante y severa (≥ 70% del tiempo de observación)."
        },
        "pippr-surco": {
            "0": "0 — Surco nasolabial normal/ausente (≤ 9% del tiempo de observación).",
            "1": "1 — Surco nasolabial acentuado de forma mínima (10 a 39% del tiempo de observación).",
            "2": "2 — Surco nasolabial acentuado de forma moderada (40 a 69% del tiempo de observación).",
            "3": "3 — Surco nasolabial acentuado de forma severa y continua (≥ 70% del tiempo)."
        },
        "cries-llanto": {
            "0": "0 — Sin llanto de dolor (silencioso o llanto habitual no agudo).",
            "1": "1 — Llanto agudo que se calma/consola con medidas habituales.",
            "2": "2 — Llanto agudo, continuo, persistente e inconsolable."
        },
        "cries-oxigeno": {
            "0": "0 — No requiere aporte de oxígeno para mantener SatO2 > 95%.",
            "1": "1 — Requiere aporte de oxígeno suplementario menor al 30% de FiO2.",
            "2": "2 — Requiere aporte de oxígeno suplementario mayor o igual al 30% de FiO2."
        },
        "cries-vitales": {
            "0": "0 — Constantes vitales (FC y PA) estables, en o por debajo del basal prequirúrgico.",
            "1": "1 — Frecuencia cardíaca o presión arterial media aumentadas < 20% del basal.",
            "2": "2 — Frecuencia cardíaca o presión arterial media aumentadas ≥ 20% del basal (respuesta simpática al dolor)."
        },
        "cries-expresion": {
            "0": "0 — Rostro relajado y tranquilo.",
            "1": "1 — Mueca facial de dolor evidente (ojo apretado, ceño, boca abierta).",
            "2": "2 — Mueca facial de dolor severo acompañada de quejidos audibles (grunting)."
        },
        "cries-sueño": {
            "0": "0 — Durmió continuamente durante la hora previa.",
            "1": "1 — Se despierta a intervalos frecuentes, sueño inestable o interrumpido.",
            "2": "2 — Despierto constantemente o llorando de forma persistente."
        },
        "capurro-oreja": {
            "0": "0 — Aplanada, sin curvatura en el borde.",
            "8": "8 — Borde superior parcialmente curvado.",
            "16": "16 — Borde superior totalmente curvado.",
            "24": "24 — Pabellón totalmente curvado (forma ovalada o redonda perfecta)."
        },
        "capurro-glandula": {
            "0": "0 — No palpable (glándula mamaria imperceptible).",
            "5": "5 — Palpable, menor de 5 mm de diámetro.",
            "10": "10 — Palpable, de 5 a 10 mm de diámetro.",
            "15": "15 — Palpable, mayor de 10 mm de diámetro."
        },
        "capurro-pezon": {
            "0": "0 — Apenas visible, sin aréola visible.",
            "5": "5 — Diámetro menor de 7.5 mm, aréola lisa y chata.",
            "10": "10 — Diámetro ≥ 7.5 mm, aréola punteada con borde no levantado.",
            "15": "15 — Diámetro ≥ 7.5 mm, aréola punteada con borde levantado."
        },
        "capurro-piel": {
            "0": "0 — Muy fina, gelatinosa al tacto.",
            "5": "5 — Fina y lisa.",
            "10": "10 — Más gruesa, descamación superficial discreta.",
            "15": "15 — Gruesa, grietas superficiales, descamación notable en manos y pies.",
            "20": "20 — Gruesa, grietas profundas, aspecto apergaminado."
        },
        "capurro-pliegues": {
            "0": "0 — Sin pliegues plantares (lisos).",
            "5": "5 — Marcas rojas mal definidas en la mitad anterior del pie.",
            "10": "10 — Marcas rojas definidas con surcos poco profundos en el tercio anterior.",
            "15": "15 — Surcos bien marcados en la mitad anterior del pie.",
            "20": "20 — Surcos profundos que cubren más de la mitad anterior del pie."
        },
        "kramer-zonas": {
            "0": "0 — Sin ictericia clínica visible (bilirrubina estimada < 4-5 mg/dL).",
            "1": "1 — Ictericia limitada a cabeza y cuello (bilirrubina estimada: 4 a 8 mg/dL / 68 a 136 µmol/L).",
            "2": "2 — Ictericia hasta el ombligo (tronco superior, bilirrubina estimada: 5 a 12 mg/dL / 85 a 204 µmol/L).",
            "3": "3 — Ictericia hasta las rodillas (tronco inferior y muslos, bilirrubina estimada: 8 a 16 mg/dL / 136 a 272 µmol/L).",
            "4": "4 — Ictericia en extremidades, excepto palmas y plantas (bilirrubina estimada: 11 a 18 mg/dL / 187 a 306 µmol/L).",
            "5": "5 — Ictericia generalizada que afecta palmas y plantas (bilirrubina estimada: > 15-18 mg/dL / > 256 a 306 µmol/L)."
        },
        "sarnat-conciencia": {
            "0": "0 — Estadio I: Hiperalerta (irritable, despierto con ciclos de sueño/vigilia alterados).",
            "1": "1 — Estadio II: Letárgico u obtundido (somnoliento, responde débilmente a estímulos).",
            "2": "2 — Estadio III: Estuporoso o en coma (sin respuesta a estímulos táctiles/dolorosos)."
        },
        "sarnat-tono": {
            "0": "0 — Estadio I: Normal o ligeramente hipertónico.",
            "1": "1 — Estadio II: Hipotónico (tono muscular disminuido).",
            "2": "2 — Estadio III: Flácido absoluto (nulo tono muscular)."
        },
        "sarnat-reflejos": {
            "0": "0 — Estadio I: Reflejos normales o hiperactivos/exaltados.",
            "1": "1 — Estadio II: Reflejos primitivos débiles (Moro incompleto, succión débil).",
            "2": "2 — Estadio III: Reflejos primitivos completamente ausentes."
        },
        "sarnat-pupilas": {
            "0": "0 — Estadio I: Dilatadas (midriasis), reactivas a la luz.",
            "1": "1 — Estadio II: Pequeñas (miosis), reactivas a la luz.",
            "2": "2 — Estadio III: Desiguales, midriasis fijas, asimétricas o reflejo pupilar nulo."
        },
        "sarnat-respiracion": {
            "0": "0 — Estadio I: Respiración normal y regular.",
            "1": "1 — Estadio II: Respiración periódica o con pausas breves.",
            "2": "2 — Estadio III: Apneas recurrentes o requiere ventilación mecánica asistida constante."
        },
        "sarnat-convulsiones": {
            "0": "0 — Estadio I: Ausentes.",
            "1": "1 — Estadio II: Convulsiones clínicas comunes o frecuentes (multifocales, mioclonías).",
            "2": "2 — Estadio III: Infrecuentes o ausentes (por coma profundo y supresión cortical)."
        },
        "bell-sistemicos": {
            "0": "0 — Sin signos sistémicos relevantes.",
            "1": "1 — Estadio I/II: Leves (inestabilidad térmica, letargia leve, apneas ocasionales).",
            "2": "2 — Estadio IIB: Moderados (acidosis metabólica leve, trombocitopenia leve).",
            "3": "3 — Estadio III: Graves (shock refractario, hipotensión sistémica, acidosis metabólica grave, oliguria)."
        },
        "bell-abdominales": {
            "0": "0 — Abdomen blando, depresible, ruidos normales, sin distensión.",
            "1": "1 — Estadio IA: Leves (retención gástrica, distensión leve, sangre oculta en heces).",
            "2": "2 — Estadio IB: Sangre macroscópica (rectorragia evidente en heces, distensión leve).",
            "3": "3 — Estadio IIA: Moderados (distensión marcada, dolor leve, ruidos intestinales ausentes).",
            "4": "4 — Estadio IIB: Dolor abdominal definido, celulitis/eritema de pared o masa palpable.",
            "5": "5 — Estadio III: Graves (abdomen muy tenso, eritema difuso, peritonitis o ascitis clínica)."
        },
        "bell-radiológicos": {
            "0": "0 — Radiografía normal o con leve dilatación de asas / íleo inespecífico.",
            "1": "1 — Estadio IIA: Neumatosis intestinal (gas en pared intestinal) aislada o difusa.",
            "2": "2 — Estadio IIB: Neumatosis intestinal + gas en la vena porta.",
            "3": "3 — Estadio IIIA: Neumatosis + ascitis definida (líquido libre, sin perforación).",
            "4": "4 — Estadio IIIB: Neumoperitoneo (aire libre peritoneal, perforación intestinal)."
        },
        
        // Thompson Descriptions
        "thompson-tono": {
            "0": "0 — Normal: Tono muscular fisiológico.",
            "1": "1 — Hipotonía: Disminución difusa del tono muscular (flacidez de extremidades).",
            "2": "2 — Hipertonía: Aumento del tono muscular, rigidez o espasticidad activa."
        },
        "thompson-conciencia": {
            "0": "0 — Normal: Recién nacido alerta y reactivo.",
            "1": "1 — Hiperalerta: Ojos muy abiertos, mirada fija, hiperexcitable al tacto o luz.",
            "2": "2 — Letárgico / Comatoso: Depresión del sensorio, somnolencia profunda o coma."
        },
        "thompson-convulsiones": {
            "0": "0 — Ausentes: Sin actividad convulsiva clínica.",
            "1": "1 — Infrecuentes: Crisis focales o mioclónicas aisladas de corta duración.",
            "2": "2 — Frecuentes: Convulsiones generalizadas repetitivas o estatus convulsivo."
        },
        "thompson-postura": {
            "0": "0 — Normal: Postura de flexión fisiológica de las 4 extremidades.",
            "1": "1 — Flexión distal: Manos empuñadas, flexión excesiva y rígida de muñecas o tobillos.",
            "2": "2 — Descerebración / Opistótonos: Extensión rígida de extremidades, arqueamiento de espalda."
        },
        "thompson-moro": {
            "0": "0 — Normal: Respuesta simétrica completa, extensión y flexión posterior.",
            "1": "1 — Parcial / Débil: Extensión incompleta, o respuesta visiblemente asimétrica.",
            "2": "2 — Ausente: Sin respuesta alguna al estímulo de Moro."
        },
        "thompson-prension": {
            "0": "0 — Normal: Prensión palmar fuerte, simétrica y sostenida.",
            "1": "1 — Débil: Prensión de corta duración o de muy baja intensidad.",
            "2": "2 — Ausente: Sin reflejo de prensión detectable."
        },
        "thompson-succion": {
            "0": "0 — Normal: Succión vigorosa, rítmica y bien coordinada con la deglución.",
            "1": "1 — Débil: Succión lenta, ineficaz o que se fatiga rápidamente.",
            "2": "2 — Ausente / Mordida: Sin succión o presencia de mordida patológica refleja."
        },
        "thompson-respiracion": {
            "0": "0 — Normal: Patrón respiratorio regular, autónomo y adecuado.",
            "1": "1 — Hiperventilación / Irregular: Taquipnea central sostenida o patrón de respiración periódica.",
            "2": "2 — Apnea / Ventilación: Apneas frecuentes o dependencia de ventilación asistida."
        },
        "thompson-fontanela": {
            "0": "0 — Normal o deprimida: Fontanela normotensa o deprimida.",
            "1": "1 — Plana: Fontanela plana, sin abombamiento ni depresión al reposo.",
            "2": "2 — Tensa / Abombada: Fontanela tensa, abombada (sugiere hipertensión endocraneana por edema)."
        },

        // CRIB-II Descriptions
        "crib2-eg": {
            "0": "0 — EG ≥ 29 semanas (menor riesgo relativo).",
            "3": "3 — EG de 28 semanas.",
            "6": "6 — EG de 27 semanas.",
            "9": "9 — EG de 26 semanas.",
            "12": "12 — EG de 25 semanas.",
            "15": "15 — EG ≤ 24 semanas (inmadurez extrema)."
        },
        "crib2-peso": {
            "0": "0 — Peso al nacer > 1100 g.",
            "1": "1 — Peso al nacer de 900 a 1100 g.",
            "4": "4 — Peso al nacer de 700 a 899 g.",
            "7": "7 — Peso al nacer de 500 a 699 g.",
            "10": "10 — Peso al nacer extremadamente bajo: ≤ 499 g."
        },
        "crib2-sexo": {
            "0": "0 — Sexo Femenino: Factor protector protector relativo en la prematurez.",
            "1": "1 — Sexo Masculino: Mayor riesgo relativo de mortalidad."
        },
        "crib2-temperatura": {
            "0": "0 — 36.0 - 37.5 °C: Normotermia adecuada al ingreso.",
            "1": "1 — > 37.5 °C: Hipertermia rectal al ingreso.",
            "3": "3 — 34.0 - 35.9 °C: Hipotermia leve al ingreso.",
            "4": "4 — 32.0 - 33.9 °C: Hipotermia moderada al ingreso.",
            "5": "5 — < 32.0 °C: Hipotermia grave al ingreso."
        },
        "crib2-bases": {
            "0": "0 — Exceso de bases ≥ -7.0 mmol/L (fisiológico o sin acidosis marcada).",
            "1": "1 — Exceso de bases de -7.0 a -9.9 mmol/L (acidosis metabólica leve).",
            "3": "3 — Exceso de bases de -10.0 a -14.9 mmol/L (acidosis metabólica moderada).",
            "5": "5 — Exceso de bases ≤ -15.0 mmol/L (acidosis metabólica grave)."
        },

        // SNAPPE-II Descriptions
        "snappe2-pam": {
            "0": "0 — Presión Arterial Media (PAM) mínima ≥ 30 mmHg.",
            "9": "9 — PAM mínima entre 20 y 29 mmHg.",
            "19": "19 — PAM mínima < 20 mmHg (hipotensión severa o shock)."
        },
        "snappe2-temp": {
            "0": "0 — Temperatura corporal mínima ≥ 35.6 °C.",
            "8": "8 — Temperatura corporal mínima de 35.0 a 35.5 °C.",
            "15": "15 — Temperatura corporal mínima < 35.0 °C (hipotermia grave)."
        },
        "snappe2-o2": {
            "0": "0 — Relación PaO2/FiO2 ≥ 250 (fisiológico o con bajo aporte de O2).",
            "5": "5 — Relación PaO2/FiO2 entre 100 y 249 (compromiso respiratorio leve-moderado).",
            "16": "16 — Relación PaO2/FiO2 entre 30 y 99 (compromiso respiratorio grave).",
            "28": "28 — Relación PaO2/FiO2 < 30 (compromiso respiratorio extremo / distress grave)."
        },
        "snappe2-ph": {
            "0": "0 — pH sérico mínimo ≥ 7.20.",
            "7": "7 — pH sérico mínimo de 7.10 a 7.19.",
            "16": "16 — pH sérico mínimo < 7.10 (acidemia grave)."
        },
        "snappe2-convulsiones": {
            "0": "0 — Sin convulsiones múltiples clínicamente evidentes.",
            "19": "19 — Convulsiones múltiples (≥ 2 crisis motoras/eeg documentadas en 24h)."
        },
        "snappe2-diuresis": {
            "0": "0 — Diuresis ≥ 1.0 ml/kg/h (gasto urinario normal).",
            "5": "5 — Diuresis de 0.1 a 0.9 ml/kg/h (oliguria leve a moderada).",
            "18": "18 — Diuresis < 0.1 ml/kg/h (anuria u oliguria severa)."
        },
        "snappe2-peso": {
            "0": "0 — Peso al nacer ≥ 1000 g.",
            "10": "10 — Peso al nacer de 750 a 999 g.",
            "17": "17 — Peso al nacer extremadamente bajo: < 750 g."
        },
        "snappe2-apgar": {
            "0": "0 — Puntaje de APGAR a los 5 minutos ≥ 7.",
            "18": "18 — Puntaje de APGAR a los 5 minutos < 7 (sugiere depresión adaptativa al nacer)."
        },
        "snappe2-peg": {
            "0": "0 — Adecuado para edad gestacional (peso ≥ percentil 10).",
            "12": "12 — Pequeño para la edad gestacional (PEG, peso < percentil 10)."
        },

        // Usher Descriptions
        "usher-cabello": {
            "0": "0 — Fino, aglutinado, difícil de separar (generalmente asocia a EG < 36 semanas).",
            "1": "1 — Pelo sedoso, hebras individuales definibles (EG entre 36 y 38 semanas).",
            "2": "2 — Cabello grueso, abundante, hebras separadas y fácil de peinar (EG > 38 semanas)."
        },
        "usher-oreja": {
            "0": "0 — Pabellón blando y plano, no vuelve a su posición al plegarlo (EG < 36 semanas).",
            "1": "1 — Pabellón con cartílago regular, vuelve lentamente al soltarlo (EG 36 - 38 semanas).",
            "2": "2 — Pabellón rígido, cartílago firme, vuelve de inmediato al soltarlo (EG > 38 semanas)."
        },
        "usher-nodulo": {
            "0": "0 — Nódulo mamario no palpable o menor de 5 mm de diámetro (EG < 36 semanas).",
            "1": "1 — Nódulo palpable de 5 a 10 mm de diámetro (EG 36 - 38 semanas).",
            "2": "2 — Nódulo palpable mayor a 10 mm de diámetro o tejido mamario muy firme (EG > 38 semanas)."
        },
        "usher-genitales": {
            "0": "0 — Masc: Testículos altos, escroto liso/pequeño. Fem: Labios mayores no cubren menores (< 36 sem).",
            "1": "1 — Masc: Testículos en escroto con pocas arrugas. Fem: Labios mayores cubren parcialmente menores (36-38 sem).",
            "2": "2 — Masc: Escroto péndulo, arrugado, testículos abajo. Fem: Labios mayores cubren totalmente menores (> 38 sem)."
        },
        "usher-pliegues": {
            "0": "0 — Uno o dos surcos transversales anteriores solamente (EG < 36 semanas).",
            "1": "1 — Surcos en el tercio anterior y medio de la planta (EG 36 - 38 semanas).",
            "2": "2 — Surcos profundos, bien marcados y abundantes en toda la planta (EG > 38 semanas)."
        }
    };

    // --- Tabs & Category Navigation ---
    const tabButtons = document.querySelectorAll(".tab-nav-btn");
    const tabPanels = document.querySelectorAll(".tab-panel");
    const categoryButtons = document.querySelectorAll(".category-nav-btn");
    let activeCategory = "neuro";

    function switchTab(tabName) {
        // Update active state of tab buttons
        tabButtons.forEach(b => {
            if (b.getAttribute("data-tab") === tabName) {
                b.classList.add("active");
            } else {
                b.classList.remove("active");
            }
        });

        // Update active state of tab panels
        tabPanels.forEach(p => p.classList.remove("active"));
        const targetPanel = document.getElementById(`panel-${tabName}`);
        if (targetPanel) {
            targetPanel.classList.add("active");
        }

        activeTab = tabName;
        calculateActiveTab();
    }

    function switchCategory(catName) {
        activeCategory = catName;

        // Update active category buttons
        categoryButtons.forEach(btn => {
            if (btn.getAttribute("data-category") === catName) {
                btn.classList.add("active");
            } else {
                btn.classList.remove("active");
            }
        });

        // Filter scale buttons
        tabButtons.forEach(btn => {
            const btnCat = btn.getAttribute("data-category");
            if (btnCat === catName) {
                btn.classList.remove("hidden");
            } else {
                btn.classList.add("hidden");
            }
        });

        // Select first visible tab in this category
        const firstVisibleTab = document.querySelector(`.tab-nav-btn[data-category="${catName}"]`);
        if (firstVisibleTab) {
            const tabName = firstVisibleTab.getAttribute("data-tab");
            switchTab(tabName);
        }
    }

    categoryButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const catName = btn.getAttribute("data-category");
            if (catName) {
                switchCategory(catName);
            }
        });
    });

    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const tabName = btn.getAttribute("data-tab");
            if (tabName) {
                switchTab(tabName);
            }
        });
    });

    // --- Select option click handler ---
    function selectOption(criterion, value) {
        state[criterion] = parseInt(value);

        // Find grid and toggle .selected classes
        const grid = document.querySelector(`.options-grid-score[data-criterion="${criterion}"]`);
        if (grid) {
            const buttons = grid.querySelectorAll(".score-btn");
            buttons.forEach(btn => {
                if (parseInt(btn.getAttribute("data-value")) === state[criterion]) {
                    btn.classList.add("selected");
                } else {
                    btn.classList.remove("selected");
                }
            });

            // Set parent card answered class & dynamic color border
            const card = grid.closest(".parameter-card");
            if (card) {
                card.classList.add("answered");
                
                // Color formatting based on selected button score severity
                card.classList.remove("ans-safe", "ans-monitor", "ans-danger");
                const selectedBtn = grid.querySelector(".score-btn.selected");
                if (selectedBtn) {
                    if (selectedBtn.classList.contains("btn-safe")) card.classList.add("ans-safe");
                    if (selectedBtn.classList.contains("btn-monitor")) card.classList.add("ans-monitor");
                    if (selectedBtn.classList.contains("btn-danger")) card.classList.add("ans-danger");
                }
            }
        }

        // Update the description text box
        const descBox = document.getElementById(`${criterion}-desc`);
        if (descBox && descriptions[criterion]) {
            descBox.textContent = " — " + (descriptions[criterion][value] || "Opción seleccionada.");
        }

        // Update selected value pill in the label
        const labelEl = descBox ? descBox.closest(".parameter-label") : null;
        if (labelEl) {
            let valPill = labelEl.querySelector(".selected-val");
            if (!valPill) {
                valPill = document.createElement("span");
                valPill.className = "selected-val";
                labelEl.appendChild(valPill);
            }
            valPill.textContent = value;
            valPill.style.display = "inline";
        }

        calculateActiveTab();
    }

    // Attach click listeners to all score buttons inside grids
    const scoreGrids = document.querySelectorAll(".options-grid-score");
    scoreGrids.forEach(grid => {
        const criterion = grid.getAttribute("data-criterion");
        if (criterion) {
            const buttons = grid.querySelectorAll(".score-btn");
            buttons.forEach(btn => {
                btn.addEventListener("click", () => {
                    const val = btn.getAttribute("data-value");
                    selectOption(criterion, val);
                });
            });
        }
    });

    // Initialize all selections on first load
    function initSelections() {
        Object.keys(state).forEach(criterion => {
            const val = state[criterion];
            selectOption(criterion, String(val));
        });
    }

    // --- Main Tab Score Calculation and Classification Mapping ---
    function calculateActiveTab() {
        let totalScore = 0;
        let maxScore = 10;
        let severityClass = "safe"; // safe, monitor, danger
        let badgeText = "Normal";
        let recDesc = "";
        let panelTitleText = "Resultado";
        let scoreLabelText = "Puntaje Total";
        let maximumLabelText = "Escala de 10 Puntos";

        const breakdownList = [];

        if (activeTab === "apgar") {
            totalScore = 
                state["apgar-apariencia"] +
                state["apgar-pulso"] +
                state["apgar-gesto"] +
                state["apgar-actividad"] +
                state["apgar-respiracion"];
            
            maxScore = 10;
            panelTitleText = "Resultado APGAR";
            scoreLabelText = "Puntaje APGAR";
            maximumLabelText = "Rango: 0 a 10 puntos";

            // Classifications for APGAR (Higher is better)
            if (totalScore >= 7) {
                severityClass = "safe";
                badgeText = "Normal / Sin depresión";
                recDesc = "El recién nacido muestra una adecuada adaptación cardiorrespiratoria extrauterina. Monitoreo clínico rutinario.";
            } else if (totalScore >= 4) {
                severityClass = "monitor";
                badgeText = "Depresión moderada";
                recDesc = "Adaptación deprimida moderada. Requiere estimulación táctil, aspiración de vías aéreas, aporte de oxígeno libre y valoración médica inmediata.";
            } else {
                severityClass = "danger";
                badgeText = "Depresión severa";
                recDesc = "URGENCIA NEONATAL. Depresión cardiopulmonar grave. Iniciar protocolo de Reanimación Cardiopulmonar (RCP) neonatal avanzada e intubación de inmediato.";
            }

            breakdownList.push({ name: "1. Color (Apariencia)", val: state["apgar-apariencia"] });
            breakdownList.push({ name: "2. Frecuencia Cardíaca (Pulso)", val: state["apgar-pulso"] });
            breakdownList.push({ name: "3. Irritabilidad Refleja (Gesto)", val: state["apgar-gesto"] });
            breakdownList.push({ name: "4. Tono Muscular (Actividad)", val: state["apgar-actividad"] });
            breakdownList.push({ name: "5. Esfuerzo Respiratorio", val: state["apgar-respiracion"] });

        } else if (activeTab === "silverman") {
            totalScore = 
                state["silverman-toracoabdominal"] +
                state["silverman-tiraje"] +
                state["silverman-retraccion"] +
                state["silverman-aleteo"] +
                state["silverman-quejido"];
            
            maxScore = 10;
            panelTitleText = "Resultado Silverman";
            scoreLabelText = "Puntaje Silverman";
            maximumLabelText = "Rango: 0 a 10 puntos (Menor es mejor)";

            // Classifications for Silverman (Lower is better)
            if (totalScore === 0) {
                severityClass = "safe";
                badgeText = "Sin Dificultad Respiratoria";
                recDesc = "El neonato ventila de forma cómoda y fisiológica. No se requiere soporte respiratorio.";
            } else if (totalScore <= 3) {
                severityClass = "monitor";
                badgeText = "Dificultad Respiratoria Leve";
                recDesc = "Dificultad respiratoria leve. Monitorizar saturación de oxígeno (SpO2). Considerar oxígeno por campana / casco cefálico.";
            } else if (totalScore <= 6) {
                severityClass = "monitor";
                badgeText = "Dificultad Respiratoria Moderada";
                recDesc = "Dificultad respiratoria moderada. Frecuente indicación de ventilación no invasiva (CPAP nasal). Mantener monitorización continua.";
            } else {
                severityClass = "danger";
                badgeText = "Dificultad Respiratoria Grave";
                recDesc = "Insuficiencia respiratoria grave. Alta probabilidad de requerir intubación endotraqueal y ventilación mecánica invasiva con surfactante exógeno.";
            }

            breakdownList.push({ name: "1. Movimiento Toracoabdominal", val: state["silverman-toracoabdominal"] });
            breakdownList.push({ name: "2. Tiraje Intercostal", val: state["silverman-tiraje"] });
            breakdownList.push({ name: "3. Retracción Xifoidea", val: state["silverman-retraccion"] });
            breakdownList.push({ name: "4. Aleteo Nasal", val: state["silverman-aleteo"] });
            breakdownList.push({ name: "5. Quejido Espiratorio", val: state["silverman-quejido"] });

        } else if (activeTab === "downes") {
            totalScore = 
                state["downes-fr"] +
                state["downes-cianosis"] +
                state["downes-aire"] +
                state["downes-quejido"] +
                state["downes-tiraje"];
            
            maxScore = 10;
            panelTitleText = "Resultado Downes";
            scoreLabelText = "Puntaje Downes";
            maximumLabelText = "Rango: 0 a 10 puntos (Menor es mejor)";

            // Classifications for Downes (Lower is better)
            if (totalScore === 0) {
                severityClass = "safe";
                badgeText = "Sin Insuficiencia Respiratoria";
                recDesc = "Ventilación simétrica y frecuencia dentro de límites fisiológicos.";
            } else if (totalScore <= 3) {
                severityClass = "monitor";
                badgeText = "Insuficiencia Leve";
                recDesc = "Dificultad respiratoria leve. Monitorizar frecuencia y esfuerzo. Aporte de oxígeno suplementario de bajo flujo según metas de saturación.";
            } else if (totalScore <= 6) {
                severityClass = "monitor";
                badgeText = "Insuficiencia Moderada";
                recDesc = "Dificultad respiratoria moderada. Frecuente requerimiento de CPAP nasal o soporte de flujo alto. Monitoreo estricto.";
            } else {
                severityClass = "danger";
                badgeText = "Insuficiencia Grave";
                recDesc = "Insuficiencia respiratoria grave. Preparar equipo para intubación y ventilación invasiva de urgencia. Transferencia a la UCIN.";
            }

            breakdownList.push({ name: "1. Frecuencia Respiratoria", val: state["downes-fr"] });
            breakdownList.push({ name: "2. Cianosis", val: state["downes-cianosis"] });
            breakdownList.push({ name: "3. Entrada de Aire (Murmullo)", val: state["downes-aire"] });
            breakdownList.push({ name: "4. Quejido Espiratorio", val: state["downes-quejido"] });
            breakdownList.push({ name: "5. Tiraje (Músculos accesorios)", val: state["downes-tiraje"] });

        } else if (activeTab === "nips") {
            totalScore = 
                state["nips-expresion"] +
                state["nips-llanto"] +
                state["nips-respiracion"] +
                state["nips-brazos"] +
                state["nips-piernas"] +
                state["nips-alerta"];
            
            maxScore = 7;
            panelTitleText = "Resultado NIPS";
            scoreLabelText = "Puntaje de Dolor";
            maximumLabelText = "Rango: 0 a 7 puntos";

            // Classifications for NIPS (Lower is better)
            if (totalScore <= 2) {
                severityClass = "safe";
                badgeText = "Dolor Leve / Sin Dolor";
                recDesc = "El recién nacido está confortable. Continuar con medidas habituales de confort, lactancia materna y contención física.";
            } else if (totalScore <= 4) {
                severityClass = "monitor";
                badgeText = "Dolor Moderado";
                recDesc = "Presencia de dolor moderado. Iniciar medidas de analgesia no farmacológica (reducción de estímulos, succión no nutritiva, sacarosa oral al 20%). Reevaluar en 30 minutos.";
            } else {
                severityClass = "danger";
                badgeText = "Dolor Grave";
                recDesc = "El neonato experimenta dolor grave. Indicar analgesia farmacológica activa inmediata según protocolos de la unidad (UCIN) y evaluar efectos terapéuticos.";
            }

            breakdownList.push({ name: "1. Expresión Facial", val: state["nips-expresion"] });
            breakdownList.push({ name: "2. Calidad del Llanto", val: state["nips-llanto"] });
            breakdownList.push({ name: "3. Patrón Respiratorio", val: state["nips-respiracion"] });
            breakdownList.push({ name: "4. Posición de Brazos", val: state["nips-brazos"] });
            breakdownList.push({ name: "5. Posición de Piernas", val: state["nips-piernas"] });
            breakdownList.push({ name: "6. Estado de Alerta", val: state["nips-alerta"] });

        } else if (activeTab === "abstinencia") {
            totalScore = 
                state["abs-llanto"] +
                state["abs-tono"] +
                state["abs-alimentacion"] +
                state["abs-reflejos"] +
                state["abs-respiracion"];
            
            maxScore = 8;
            panelTitleText = "Resultado Abstinencia";
            scoreLabelText = "Puntaje SAN";
            maximumLabelText = "Rango: 0 a 8 puntos (SAN Simplificado)";

            // Classifications for Simplified Finnegan (Lower is better)
            if (totalScore < 4) {
                severityClass = "safe";
                badgeText = "SAN Leve / Ausente";
                recDesc = "Sin signos de abstinencia relevantes. Manejo conservador de soporte: contención estrecha, alojamiento conjunto, lactancia a demanda y ambiente de bajo estímulo.";
            } else if (totalScore < 8) {
                severityClass = "monitor";
                badgeText = "Abstinencia Leve";
                recDesc = "Síndrome de abstinencia leve. Continuar con medidas de confort no farmacológico (contacto piel a piel continuo, fraccionamiento de tomas) y monitorización cada 3-4 horas.";
            } else {
                severityClass = "danger";
                badgeText = "Abstinencia Moderada a Grave";
                recDesc = "Síndrome de abstinencia moderado a grave. Requiere valoración inmediata para el inicio de tratamiento farmacológico de rescate (ej: morfina o fenobarbital oral en UCIN).";
            }

            breakdownList.push({ name: "1. Llanto y Sueño", val: state["abs-llanto"] });
            breakdownList.push({ name: "2. Tono y Temblores", val: state["abs-tono"] });
            breakdownList.push({ name: "3. Alimentación y Vómitos", val: state["abs-alimentacion"] });
            breakdownList.push({ name: "4. Bostezos y Estornudos", val: state["abs-reflejos"] });
            breakdownList.push({ name: "5. Patrón Respiratorio", val: state["abs-respiracion"] });
        } else if (activeTab === "wat1") {
            totalScore = 
                state["wat1-deposiciones"] +
                state["wat1-vomitos"] +
                state["wat1-temperatura"] +
                state["wat1-estado"] +
                state["wat1-temblor"] +
                state["wat1-sudoracion"] +
                state["wat1-movimientos"] +
                state["wat1-bostezos"] +
                state["wat1-sobresalto"] +
                state["wat1-tono"] +
                state["wat1-recuperacion"];
            
            maxScore = 12;
            panelTitleText = "Resultado WAT-1";
            scoreLabelText = "Puntaje WAT-1";
            maximumLabelText = "Rango: 0 a 12 puntos";

            // Classifications for WAT-1 (Lower is better)
            if (totalScore < 3) {
                severityClass = "safe";
                badgeText = "Abstinencia Leve o Nula";
                recDesc = "Sintomatología de abstinencia ausente o clínicamente no significativa. Continuar con el plan de descenso gradual de sedación.";
            } else {
                severityClass = "danger";
                badgeText = "Abstinencia Significativa";
                recDesc = "Abstinencia iatrogénica moderada a grave. Se sugiere revisar el protocolo de descenso de sedación/analgesia (destete más lento) o considerar dosis de rescate según la guía institucional.";
            }

            breakdownList.push({ name: "1. Deposiciones líquidas", val: state["wat1-deposiciones"] });
            breakdownList.push({ name: "2. Vómitos/arcadas", val: state["wat1-vomitos"] });
            breakdownList.push({ name: "3. Fiebre (>37.8°C)", val: state["wat1-temperatura"] });
            breakdownList.push({ name: "4. Estado / Distrés (SBS)", val: state["wat1-estado"] });
            breakdownList.push({ name: "5. Temblor", val: state["wat1-temblor"] });
            breakdownList.push({ name: "6. Sudoración", val: state["wat1-sudoracion"] });
            breakdownList.push({ name: "7. Movimientos desc.", val: state["wat1-movimientos"] });
            breakdownList.push({ name: "8. Bostezos/estornudos", val: state["wat1-bostezos"] });
            breakdownList.push({ name: "9. Sobresalto al tacto", val: state["wat1-sobresalto"] });
            breakdownList.push({ name: "10. Tono muscular", val: state["wat1-tono"] });
            breakdownList.push({ name: "11. Recuperación post-est.", val: state["wat1-recuperacion"] });
        } else if (activeTab === "pippr") {
            totalScore = 
                state["pippr-eg"] +
                state["pippr-estado"] +
                state["pippr-fc"] +
                state["pippr-saturacion"] +
                state["pippr-cejas"] +
                state["pippr-ojos"] +
                state["pippr-surco"];
            
            maxScore = 21;
            panelTitleText = "Resultado PIPP-R";
            scoreLabelText = "Puntaje PIPP-R";
            maximumLabelText = "Rango: 0 a 21 puntos";

            // Classifications for PIPP-R (Lower is better)
            if (totalScore <= 6) {
                severityClass = "safe";
                badgeText = "Dolor Leve o Nulo";
                recDesc = "Sin dolor o dolor mínimo. Continuar con medidas de confort general y monitoreo rutinario.";
            } else if (totalScore <= 12) {
                severityClass = "monitor";
                badgeText = "Dolor Moderado";
                recDesc = "Presencia de dolor moderado. Indicar medidas no farmacológicas de confort (contacto piel a piel, succión no nutritiva, sacarosa oral al 20%). Reevaluar tras el procedimiento.";
            } else {
                severityClass = "danger";
                badgeText = "Dolor Grave";
                recDesc = "Dolor agudo severo. Requiere intervención analgésica farmacológica activa inmediata y reevaluación clínica continua.";
            }

            breakdownList.push({ name: "1. Edad Gestacional (Modifier)", val: state["pippr-eg"] });
            breakdownList.push({ name: "2. Estado Basal (Modifier)", val: state["pippr-estado"] });
            breakdownList.push({ name: "3. Frecuencia Cardíaca", val: state["pippr-fc"] });
            breakdownList.push({ name: "4. Saturación de Oxígeno", val: state["pippr-saturacion"] });
            breakdownList.push({ name: "5. Ceño Fruncido (Brow bulge)", val: state["pippr-cejas"] });
            breakdownList.push({ name: "6. Ojos Apretados", val: state["pippr-ojos"] });
            breakdownList.push({ name: "7. Surco Nasolabial", val: state["pippr-surco"] });

        } else if (activeTab === "cries") {
            totalScore = 
                state["cries-llanto"] +
                state["cries-oxigeno"] +
                state["cries-vitales"] +
                state["cries-expresion"] +
                state["cries-sueño"];
            
            maxScore = 10;
            panelTitleText = "Resultado CRIES";
            scoreLabelText = "Puntaje CRIES";
            maximumLabelText = "Rango: 0 a 10 puntos";

            // Classifications for CRIES (Lower is better)
            if (totalScore <= 3) {
                severityClass = "safe";
                badgeText = "Dolor Postoperatorio Leve";
                recDesc = "Dolor postoperatorio controlado o leve. Continuar con el esquema analgésico de base y monitoreo regular.";
            } else if (totalScore <= 5) {
                severityClass = "monitor";
                badgeText = "Dolor Postoperatorio Moderado";
                recDesc = "Dolor postoperatorio moderado (umbral de alarma). Considerar optimizar analgesia de base, medidas no farmacológicas de contención y reevaluar en 30 minutos.";
            } else {
                severityClass = "danger";
                badgeText = "Dolor Postoperatorio Grave";
                recDesc = "Dolor postoperatorio severo no controlado. Requiere administración de analgesia farmacológica de rescate (ej: bolo de opioide) y ajuste de dosis de mantenimiento en UCIN.";
            }

            breakdownList.push({ name: "1. Crying (Llanto)", val: state["cries-llanto"] });
            breakdownList.push({ name: "2. Requires O2 (Aporte O2)", val: state["cries-oxigeno"] });
            breakdownList.push({ name: "3. Increased Vitals (Signos vit.)", val: state["cries-vitales"] });
            breakdownList.push({ name: "4. Expression (Gesto facial)", val: state["cries-expresion"] });
            breakdownList.push({ name: "5. Sleeplessness (Pérdida sueño)", val: state["cries-sueño"] });
        } else if (activeTab === "capurro") {
            totalScore = 
                state["capurro-oreja"] +
                state["capurro-glandula"] +
                state["capurro-pezon"] +
                state["capurro-piel"] +
                state["capurro-pliegues"];
            
            // Formula: EG = 204 + totalScore
            const totalDays = 204 + totalScore;
            const weeks = Math.floor(totalDays / 7);
            const days = totalDays % 7;
            
            maxScore = 94; 
            panelTitleText = "Resultado Capurro";
            scoreLabelText = "Edad Gestacional";
            maximumLabelText = `Suma: ${totalScore} puntos (Fórmula: 204 + Puntos)`;

            // Classifications for Capurro (EG)
            if (weeks >= 42) {
                severityClass = "monitor";
                badgeText = "Postérmino";
                recDesc = "Recién nacido postérmino (≥ 42 semanas). Riesgo de insuficiencia placentaria y síndrome de aspiración de meconio.";
            } else if (weeks >= 37) {
                severityClass = "safe";
                badgeText = "A Término";
                recDesc = "Recién nacido a término (37 a 41 semanas y 6 días). Adaptación y madurez fisiológica normal.";
            } else if (weeks >= 35) {
                severityClass = "monitor";
                badgeText = "Prematuro Leve (Tardío)";
                recDesc = "Prematuro leve o tardío (35 a 36 semanas y 6 días). Vigilar alimentación, reflejo de succión y termorregulación.";
            } else if (weeks >= 32) {
                severityClass = "danger";
                badgeText = "Prematuro Moderado";
                recDesc = "Prematuro moderado (32 a 34 semanas y 6 días). Requiere hospitalización en cuidados intermedios/UCIN por inmadurez pulmonar y alimentaria.";
            } else {
                severityClass = "danger";
                badgeText = "Prematuro Extremo";
                recDesc = "URGENCIA NEONATAL. Prematuro extremo (< 32 semanas). Elevado riesgo de distress respiratorio, hemorragia intraventricular y sepsis. Manejo inmediato en UCIN.";
            }

            breakdownList.push({ name: "1. Forma de Oreja (Pabellón)", val: state["capurro-oreja"] });
            breakdownList.push({ name: "2. Glándula Mamaria", val: state["capurro-glandula"] });
            breakdownList.push({ name: "3. Formación de Pezón", val: state["capurro-pezon"] });
            breakdownList.push({ name: "4. Textura de la Piel", val: state["capurro-piel"] });
            breakdownList.push({ name: "5. Pliegues Plantares", val: state["capurro-pliegues"] });

        } else if (activeTab === "kramer") {
            totalScore = state["kramer-zonas"];
            maxScore = 5;
            panelTitleText = "Resultado Kramer";
            scoreLabelText = "Zona Kramer";
            maximumLabelText = "Rango: Zona 0 a Zona 5";

            // Classifications for Kramer
            if (totalScore === 0) {
                severityClass = "safe";
                badgeText = "Sin Ictericia Visible";
                recDesc = "Bilirrubina estimada < 4-5 mg/dL. Neonato clínicamente sin ictericia visible en piel.";
            } else if (totalScore === 1) {
                severityClass = "safe";
                badgeText = "Zona 1 (Cabeza/Cuello)";
                recDesc = "Bilirrubina estimada: 4 a 8 mg/dL (68 a 136 µmol/L). Monitoreo visual de la progresión.";
            } else if (totalScore === 2) {
                severityClass = "monitor";
                badgeText = "Zona 2 (Hasta Ombligo)";
                recDesc = "Bilirrubina estimada: 5 a 12 mg/dL (85 a 204 µmol/L). Considerar medición objetiva con transcutánea (TcB) si tiene factores de riesgo.";
            } else if (totalScore === 3) {
                severityClass = "monitor";
                badgeText = "Zona 3 (Hasta Rodillas)";
                recDesc = "Bilirrubina estimada: 8 a 16 mg/dL (136 a 272 µmol/L). Se aconseja medición de bilirrubina total sérica (TSB) o TcB. Evaluar factores de riesgo.";
            } else if (totalScore === 4) {
                severityClass = "danger";
                badgeText = "Zona 4 (Extremidades)";
                recDesc = "Bilirrubina estimada: 11 a 18 mg/dL (187 a 306 µmol/L). ALERTA: Ictericia generalizada significativa. Realizar examen sérico de TSB urgente y valorar inicio de fototerapia.";
            } else {
                severityClass = "danger";
                badgeText = "Zona 5 (Palmas y Plantas)";
                recDesc = "Bilirrubina estimada: > 15-18 mg/dL (> 256 a 306 µmol/L). URGENCIA: Riesgo de ictericia grave e hiperbilirrubinemia peligrosa (encefalopatía). Confirmar con TSB urgente e iniciar fototerapia activa de inmediato.";
            }

            breakdownList.push({ name: "Extensión máxima de ictericia", val: `Zona ${totalScore}` });

        } else if (activeTab === "sarnat") {
            const list = [
                state["sarnat-conciencia"],
                state["sarnat-tono"],
                state["sarnat-reflejos"],
                state["sarnat-pupilas"],
                state["sarnat-respiracion"],
                state["sarnat-convulsiones"]
            ];
            let cI = 0, cII = 0, cIII = 0;
            list.forEach(v => {
                if (v === 0) cI++;
                if (v === 1) cII++;
                if (v === 2) cIII++;
            });

            let finalStage = 1; // 1 = Leve, 2 = Moderada, 3 = Severa
            if (cII >= cI && cII >= cIII) {
                finalStage = 2;
            } else if (cIII >= cI && cIII > cII) {
                finalStage = 3;
            }

            totalScore = finalStage;
            maxScore = 3;
            panelTitleText = "Resultado Sarnat";
            scoreLabelText = "Estadio Sarnat";
            maximumLabelText = "Rango: Estadio I a III";

            if (finalStage === 1) {
                severityClass = "safe";
                badgeText = "Leve (Estadio I)";
                recDesc = "Encefalopatía hipóxico-isquémica leve. Signos de hiperalerta y pupilas dilatadas reactivas. Pronóstico favorable; generalmente no cumple criterios para hipotermia terapéutica activa.";
            } else if (finalStage === 2) {
                severityClass = "monitor";
                badgeText = "Moderada (Estadio II)";
                recDesc = "Encefalopatía hipóxico-isquémica moderada. Marcado por letargia, hipotonía y convulsiones frecuentes. Evaluar criterios de elegibilidad para inicio inmediato de hipotermia terapéutica activa (dentro de las 6h de vida).";
            } else {
                severityClass = "danger";
                badgeText = "Severa (Estadio III)";
                recDesc = "Encefalopatía hipóxico-isquémica grave. Caracterizado por estupor/coma, flacidez y apneas graves. Candidato inmediato a hipotermia terapéutica (según guías clínicas) y monitorización continua en UCIN.";
            }

            breakdownList.push({ name: "Signos Estadio I (Leve)", val: cI });
            breakdownList.push({ name: "Signos Estadio II (Moderado)", val: cII });
            breakdownList.push({ name: "Signos Estadio III (Grave)", val: cIII });

        } else if (activeTab === "bell") {
            const sis = state["bell-sistemicos"];
            const abd = state["bell-abdominales"];
            const rad = state["bell-radiológicos"];

            let stageText = "Normal";
            severityClass = "safe";
            recDesc = "Sin sospecha ni signos de Enterocolitis Necrosante (ECN). Alimentación y manejo estándar.";

            if (rad === 4) {
                stageText = "Estadio IIIB";
                severityClass = "danger";
                badgeText = "ECN Avanzada (Perforada)";
                recDesc = "URGENCIA QUIRÚRGICA NEONATAL. Enterocolitis Necrosante Avanzada con Neumoperitoneo (perforación intestinal). Indicar nada por vía oral (NPO), antibióticos de amplio espectro, descompresión gástrica, reposición de volumen y interconsulta quirúrgica de emergencia.";
            } else if (sis === 3 || abd === 5 || rad === 3) {
                stageText = "Estadio IIIA";
                severityClass = "danger";
                badgeText = "ECN Avanzada (Intacta)";
                recDesc = "Enterocolitis Necrosante Avanzada Grave. Paciente críticamente enfermo con inestabilidad hemodinámica y ascitis. Requiere soporte intensivo, antibióticos, NPO estricto y valoración estrecha por cirugía pediátrica.";
            } else if (rad === 2 || sis === 2 || abd === 4) {
                stageText = "Estadio IIB";
                severityClass = "monitor";
                badgeText = "ECN Definida Moderada";
                recDesc = "Enterocolitis Necrosante Definitiva Moderada. Evidencia de neumatosis + gas portal o acidosis/trombocitopenia moderada. Mantener NPO, sonda orogástrica abierta, antibióticos de amplio espectro y monitoreo radiográfico cada 6-8 horas.";
            } else if (rad === 1 || abd === 3) {
                stageText = "Estadio IIA";
                severityClass = "monitor";
                badgeText = "ECN Definida Leve";
                recDesc = "Enterocolitis Necrosante Definitiva Leve. Evidencia de neumatosis intestinal en radiografía. Tratamiento con NPO, antibióticos de amplio espectro por 7-10 días y descompresión nasogástrica.";
            } else if (abd === 2) {
                stageText = "Estadio IB";
                severityClass = "monitor";
                badgeText = "ECN Sospecha (Rectorragia)";
                recDesc = "Sospecha de Enterocolitis Necrosante con presencia de sangre macroscópica en heces. Mantener bajo observación estricta, NPO temporal, cultivos y radiografía abdominal de control.";
            } else if (sis === 1 || abd === 1) {
                stageText = "Estadio IA";
                severityClass = "monitor";
                badgeText = "ECN Sospecha Leve";
                recDesc = "Sospecha leve de Enterocolitis Necrosante. Signos sistémicos o abdominales vagos con sangre oculta en heces. Dieta absoluta (NPO) temporal y monitoreo clínico estrecho.";
            } else {
                badgeText = "Normal";
            }

            totalScore = stageText;
            maxScore = 0;
            panelTitleText = "Resultado Criterios Bell";
            scoreLabelText = "Estadio Bell";
            maximumLabelText = "Modificado para ECN";

            breakdownList.push({ name: "1. Signos Sistémicos", val: sis === 0 ? "Normal" : (sis === 1 ? "Leves" : (sis === 2 ? "Moderados" : "Graves")) });
            breakdownList.push({ name: "2. Signos Abdominales", val: abd === 0 ? "Normal" : (abd === 1 ? "Leves" : (abd === 2 ? "Sangre macro." : (abd === 3 ? "Moderados" : (abd === 4 ? "Celulitis/Masa" : "Graves")))) });
            breakdownList.push({ name: "3. Signos Radiológicos", val: rad === 0 ? "Normal" : (rad === 1 ? "Neumatosis" : (rad === 2 ? "Gas Portal" : (rad === 3 ? "Ascitis" : "Neumoperitoneo"))) });
        } else if (activeTab === "thompson") {
            totalScore = 
                state["thompson-tono"] +
                state["thompson-conciencia"] +
                state["thompson-convulsiones"] +
                state["thompson-postura"] +
                state["thompson-moro"] +
                state["thompson-prension"] +
                state["thompson-succion"] +
                state["thompson-respiracion"] +
                state["thompson-fontanela"];
            
            maxScore = 22;
            panelTitleText = "Resultado Escala Thompson";
            scoreLabelText = "Puntaje Thompson";
            maximumLabelText = "Rango: 0 a 22 puntos";

            if (totalScore <= 10) {
                severityClass = "safe";
                badgeText = "EHI Leve";
                recDesc = "Encefalopatía hipóxico-isquémica leve. Riesgo de secuelas neurológicas bajo. Monitoreo clínico continuo de reflejos, succión y estado de conciencia.";
            } else if (totalScore <= 14) {
                severityClass = "monitor";
                badgeText = "EHI Moderada";
                recDesc = "Encefalopatía hipóxico-isquémica moderada. Riesgo intermedio de secuelas. Evaluar criterios de elegibilidad para hipotermia terapéutica activa en las primeras 6h y monitorización estrecha.";
            } else {
                severityClass = "danger";
                badgeText = "EHI Grave";
                recDesc = "Encefalopatía hipóxico-isquémica grave. Elevado riesgo de mortalidad o secuelas neurológicas severas. Requiere manejo intensivo en UCIN, soporte cardiorrespiratorio y control estricto de convulsiones.";
            }

            breakdownList.push({ name: "1. Tono muscular", val: state["thompson-tono"] });
            breakdownList.push({ name: "2. Conciencia", val: state["thompson-conciencia"] });
            breakdownList.push({ name: "3. Convulsiones", val: state["thompson-convulsiones"] });
            breakdownList.push({ name: "4. Postura", val: state["thompson-postura"] });
            breakdownList.push({ name: "5. Reflejo de Moro", val: state["thompson-moro"] });
            breakdownList.push({ name: "6. Reflejo Prensión", val: state["thompson-prension"] });
            breakdownList.push({ name: "7. Reflejo Succión", val: state["thompson-succion"] });
            breakdownList.push({ name: "8. Respiración", val: state["thompson-respiracion"] });
            breakdownList.push({ name: "9. Tensión Fontanela", val: state["thompson-fontanela"] });

        } else if (activeTab === "crib2") {
            totalScore = 
                state["crib2-eg"] +
                state["crib2-peso"] +
                state["crib2-sexo"] +
                state["crib2-temperatura"] +
                state["crib2-bases"];

            maxScore = 36;
            panelTitleText = "Resultado CRIB-II";
            scoreLabelText = "Puntaje CRIB-II";
            maximumLabelText = "Rango: 0 a 36 puntos";

            if (totalScore <= 5) {
                severityClass = "safe";
                badgeText = "Riesgo Bajo (I)";
                recDesc = "Score CRIB-II de 0-5. Riesgo de mortalidad intrahospitalaria bajo (< 5%). Manejo de soporte estándar según guías para el peso y edad gestacional.";
            } else if (totalScore <= 10) {
                severityClass = "monitor";
                badgeText = "Riesgo Moderado (II)";
                recDesc = "Score CRIB-II de 6-10. Riesgo de mortalidad moderado (~10-15%). Vigilar estrechamente equilibrio ácido-base, estabilidad térmica y estado respiratorio.";
            } else if (totalScore <= 15) {
                severityClass = "danger";
                badgeText = "Riesgo Alto (III)";
                recDesc = "Score CRIB-II de 11-15. Riesgo de mortalidad alto (~30-40%). Requiere soporte intensivo respiratorio y hemodinámico agresivo en UCIN.";
            } else {
                severityClass = "danger";
                badgeText = "Riesgo Muy Alto (IV)";
                recDesc = "Score CRIB-II > 15. Riesgo de mortalidad muy alto (> 60%). Paciente extremadamente crítico. Requiere medidas máximas de soporte vital avanzado en UCIN.";
            }

            breakdownList.push({ name: "1. Edad Gestacional (EG)", val: state["crib2-eg"] });
            breakdownList.push({ name: "2. Peso al nacer", val: state["crib2-peso"] });
            breakdownList.push({ name: "3. Sexo", val: state["crib2-sexo"] });
            breakdownList.push({ name: "4. Temperatura", val: state["crib2-temperatura"] });
            breakdownList.push({ name: "5. Exceso de bases", val: state["crib2-bases"] });

        } else if (activeTab === "snappe2") {
            totalScore = 
                state["snappe2-pam"] +
                state["snappe2-temp"] +
                state["snappe2-o2"] +
                state["snappe2-ph"] +
                state["snappe2-convulsiones"] +
                state["snappe2-diuresis"] +
                state["snappe2-peso"] +
                state["snappe2-apgar"] +
                state["snappe2-peg"];

            maxScore = 162;
            panelTitleText = "Resultado SNAPPE-II";
            scoreLabelText = "Puntaje SNAPPE-II";
            maximumLabelText = "Rango: 0 a 162 puntos";

            if (totalScore <= 9) {
                severityClass = "safe";
                badgeText = "Severidad Leve";
                recDesc = "Score SNAPPE-II de 0-9. Riesgo de mortalidad muy bajo (< 2%). Monitoreo fisiológico estándar en UCIN.";
            } else if (totalScore <= 29) {
                severityClass = "monitor";
                badgeText = "Severidad Moderada";
                recDesc = "Score SNAPPE-II de 10-29. Riesgo de mortalidad moderado (~5-15%). Optimizar soporte cardiopulmonar, hidratación y control térmico.";
            } else if (totalScore <= 39) {
                severityClass = "danger";
                badgeText = "Severidad Alta";
                recDesc = "Score SNAPPE-II de 30-39. Riesgo de mortalidad elevado (~20-30%). Evaluar disfunción orgánica múltiple y optimizar el manejo intensivo.";
            } else {
                severityClass = "danger";
                badgeText = "Severidad Muy Alta";
                recDesc = "Score SNAPPE-II ≥ 40. Riesgo de mortalidad muy alto (> 50%). Paciente en peligro vital. Requiere soporte multiorgánico máximo.";
            }

            breakdownList.push({ name: "1. Presión Arterial Media", val: state["snappe2-pam"] });
            breakdownList.push({ name: "2. Temperatura Corporal", val: state["snappe2-temp"] });
            breakdownList.push({ name: "3. Relación PaO2/FiO2", val: state["snappe2-o2"] });
            breakdownList.push({ name: "4. pH Sérico Mínimo", val: state["snappe2-ph"] });
            breakdownList.push({ name: "5. Convulsiones Múltiples", val: state["snappe2-convulsiones"] });
            breakdownList.push({ name: "6. Volumen Urinario", val: state["snappe2-diuresis"] });
            breakdownList.push({ name: "7. Peso al Nacer", val: state["snappe2-peso"] });
            breakdownList.push({ name: "8. APGAR a los 5 min", val: state["snappe2-apgar"] });
            breakdownList.push({ name: "9. PEG (RCIU)", val: state["snappe2-peg"] });

        } else if (activeTab === "usher") {
            totalScore = 
                state["usher-cabello"] +
                state["usher-oreja"] +
                state["usher-nodulo"] +
                state["usher-genitales"] +
                state["usher-pliegues"];

            maxScore = 10;
            panelTitleText = "Resultado Escala Usher";
            scoreLabelText = "Edad Gestacional";
            maximumLabelText = `Suma: ${totalScore} puntos`;

            if (totalScore <= 3) {
                severityClass = "danger";
                badgeText = "Prematuro (< 36 sem)";
                recDesc = "Usher ≤ 3 puntos. Edad gestacional estimada menor a 36 semanas. Neonato inmaduro somáticamente, vigilar complicaciones asociadas (respiratorio, hipoglucemia).";
            } else if (totalScore <= 7) {
                severityClass = "monitor";
                badgeText = "A Término Precoz (36-38 sem)";
                recDesc = "Usher de 4-7 puntos. Edad gestacional estimada entre 36 y 38 semanas. Neonato limítrofe. Evaluar estabilidad térmica y efectividad de succión.";
            } else {
                severityClass = "safe";
                badgeText = "A Término (> 38 sem)";
                recDesc = "Usher de 8-10 puntos. Edad gestacional estimada mayor a 38 semanas. Neonato somáticamente maduro. Manejo neonatal de rutina.";
            }

            breakdownList.push({ name: "1. Madurez del Cabello", val: state["usher-cabello"] });
            breakdownList.push({ name: "2. Cartílago Auricular", val: state["usher-oreja"] });
            breakdownList.push({ name: "3. Nódulo Mamario", val: state["usher-nodulo"] });
            breakdownList.push({ name: "4. Genitales Externos", val: state["usher-genitales"] });
            breakdownList.push({ name: "5. Pliegues Plantares", val: state["usher-pliegues"] });
        }

        // --- Render UI updates ---
        const resultPanelTitle = document.getElementById("resultPanelTitle");
        if (resultPanelTitle) resultPanelTitle.textContent = panelTitleText;

        const totalScoreVal = document.getElementById("totalScoreVal");
        if (totalScoreVal) {
            totalScoreVal.style.fontSize = (activeTab === "capurro" || activeTab === "bell" || activeTab === "usher") ? "2.2rem" : "3.5rem";
            if (activeTab === "capurro") {
                const totalDays = 204 + totalScore;
                const w = Math.floor(totalDays / 7);
                const d = totalDays % 7;
                totalScoreVal.textContent = `${w}s ${d}d`;
            } else if (activeTab === "sarnat") {
                totalScoreVal.textContent = totalScore === 1 ? "I" : (totalScore === 2 ? "II" : "III");
            } else if (activeTab === "bell") {
                totalScoreVal.textContent = totalScore === "Normal" ? "0" : totalScore.replace("Estadio ", "");
            } else if (activeTab === "usher") {
                if (totalScore <= 3) {
                    totalScoreVal.textContent = "< 36 sem";
                } else if (totalScore <= 7) {
                    totalScoreVal.textContent = "36-38 sem";
                } else {
                    totalScoreVal.textContent = "> 38 sem";
                }
            } else {
                totalScoreVal.textContent = totalScore;
            }
        }

        const scoreLabelDisplay = document.getElementById("scoreLabelDisplay");
        if (scoreLabelDisplay) scoreLabelDisplay.textContent = scoreLabelText;

        const scoreMaximumLabel = document.getElementById("scoreMaximumLabel");
        if (scoreMaximumLabel) scoreMaximumLabel.textContent = maximumLabelText;

        const severityBadge = document.getElementById("severityBadge");
        if (severityBadge) {
            severityBadge.className = "status-badge-lg " + severityClass;
            severityBadge.textContent = badgeText;
        }

        const classificationDesc = document.getElementById("classificationDesc");
        if (classificationDesc) {
            classificationDesc.className = "option-desc " + severityClass;
            classificationDesc.textContent = recDesc;
        }

        const scoreDisplayContainer = document.getElementById("scoreDisplayContainer");
        if (scoreDisplayContainer) {
            scoreDisplayContainer.className = "score-display-card " + severityClass;
        }

        // Render parameters breakdown list
        const breakdownContainer = document.getElementById("scoreBreakdownList");
        if (breakdownContainer) {
            let breakdownHTML = `<div style="font-weight: 700; font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; margin-bottom: 8px;">Desglose de Parámetros:</div>`;
            breakdownList.forEach(item => {
                let valDisplay = item.val;
                if (typeof item.val === "number") {
                    valDisplay = `${item.val} pt${item.val !== 1 ? 's' : 'o'}`;
                }
                breakdownHTML += `
                    <div class="breakdown-item">
                        <span class="breakdown-name">${item.name}</span>
                        <span class="breakdown-val">${valDisplay}</span>
                    </div>
                `;
            });
            breakdownContainer.innerHTML = breakdownHTML;
        }
    }

    // Run initial rendering loop on page load
    switchCategory("neuro");
    initSelections();
});
