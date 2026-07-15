# Project-Scoped Rules for Antigravity

- **Lógica Matemática como Fuente de Verdad:** Antes de realizar cualquier modificación, adición o refactorización a los cálculos clínicos de cualquier módulo, debes leer obligatoriamente el archivo de especificación matemática y clínica en [.agents/clinical_logic_memory.md](file:///C:/Users/leyva/Documents/antigravity/bold-chandrasekhar/.agents/clinical_logic_memory.md) para alinearte y no alterar o destruir los algoritmos matemáticos validados y probados.
- **Memoria de Dosificación NeoFax:** Para cualquier modificación o refactorización de dosis, intervalos, reconstituciones o indicaciones de medicamentos y antibióticos, debes consultar obligatoriamente el archivo [.agents/neofax_clinical_memory.md](file:///C:/Users/leyva/Documents/antigravity/bold-chandrasekhar/.agents/neofax_clinical_memory.md) para garantizar la coherencia clínica.
- **Mantener Comentarios e Integridad:** Conserva la base de datos de datos clínicos (LMS de Fenton e Intergrowth) intacta y no alteres las constantes de cálculo excepto si es solicitado explícitamente.
- **Optimización Mobile-First y Responsiva:** Este portal se utilizará fundamentalmente en teléfonos móviles (point-of-care), además de tabletas y pantallas de PC. Cualquier ajuste visual, nuevo componente o refactorización de estilos (CSS) debe diseñarse con un enfoque responsivo y mobile-first (controles táctiles amplios de al menos 44px, grids adaptables, textos legibles de alto contraste y sin desbordamientos horizontales en pantallas estrechas).
- **Validación de Sintaxis y Suite de Pruebas:** 
  1. Realiza una verificación de sintaxis (`node -c`) tras editar archivos Javascript cuando el cambio sea complejo.
  2. Ejecuta la suite de pruebas (`npm test`) únicamente cuando el usuario lo solicite explícitamente.
- **Normativa de Despliegue (Actualización de Deploy):** La carpeta de despliegue `deploy/` no se debe actualizar con cada cambio individual de archivos. En su lugar, solo se actualizará cada vez que se realice un `push` en GitHub (o si el usuario lo solicita explícitamente).

