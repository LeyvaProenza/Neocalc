# Project-Scoped Rules for Antigravity

- **Lógica Matemática como Fuente de Verdad:** Antes de realizar cualquier modificación, adición o refactorización a los cálculos clínicos de cualquier módulo, debes leer obligatoriamente el archivo de especificación matemática y clínica en [.agents/clinical_logic_memory.md](file:///C:/Users/leyva/Documents/antigravity/bold-chandrasekhar/.agents/clinical_logic_memory.md) para alinearte y no alterar o destruir los algoritmos matemáticos validados y probados.
- **Mantener Comentarios e Integridad:** Conserva la base de datos de datos clínicos (LMS de Fenton e Intergrowth) intacta y no alteres las constantes de cálculo excepto si es solicitado explícitamente.
- **Validación de Sintaxis:** Siempre realiza una verificación de sintaxis con `node -c` tras editar cualquier archivo de lógica Javascript (`.js`) para evitar que errores tontos o variables duplicadas bloqueen la renderización o ejecución de las páginas.
