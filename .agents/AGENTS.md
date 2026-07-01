# Project-Scoped Rules for Antigravity

- **Lógica Matemática como Fuente de Verdad:** Antes de realizar cualquier modificación, adición o refactorización a los cálculos clínicos de cualquier módulo, debes leer obligatoriamente el archivo de especificación matemática y clínica en [.agents/clinical_logic_memory.md](file:///C:/Users/leyva/Documents/antigravity/bold-chandrasekhar/.agents/clinical_logic_memory.md) para alinearte y no alterar o destruir los algoritmos matemáticos validados y probados.
- **Memoria de Dosificación NeoFax:** Para cualquier modificación o refactorización de dosis, intervalos, reconstituciones o indicaciones de medicamentos y antibióticos, debes consultar obligatoriamente el archivo [.agents/neofax_clinical_memory.md](file:///C:/Users/leyva/Documents/antigravity/bold-chandrasekhar/.agents/neofax_clinical_memory.md) para garantizar la coherencia clínica.
- **Mantener Comentarios e Integridad:** Conserva la base de datos de datos clínicos (LMS de Fenton e Intergrowth) intacta y no alteres las constantes de cálculo excepto si es solicitado explícitamente.
- **Validación de Sintaxis y Suite de Pruebas:** 
  1. Siempre realiza una verificación de sintaxis con `node -c <archivo.js>` tras editar cualquier archivo Javascript.
  2. Ejecuta obligatoriamente `npm test` después de cualquier cambio para asegurar el Control de Calidad (QC) y garantizar que la suite de pruebas completa siga siendo 100% exitosa.
