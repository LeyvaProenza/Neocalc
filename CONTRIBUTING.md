# Contributing to NeoCalc

Thank you for your interest in contributing to **NeoCalc**! We welcome contributions to clinical calculators, UI improvements, and bug fixes.

## Critical Clinical Guidelines

1. **Mathematical & Clinical Source of Truth:**
   All clinical logic must strictly follow the specifications defined in `.agents/clinical_logic_memory.md` and `.agents/neofax_clinical_memory.md`. Never modify clinical constants or dosage algorithms without authoritative medical sources.

2. **Patient Data Gatekeeper:**
   Every clinical module must be protected by `validateGlobalPatientData()` in JavaScript and `data-requires-patient="true"` in HTML.

3. **Mobile-First Responsive Design:**
   All UI elements must maintain a minimum 44px touch target for point-of-care mobile usage.

## Development Workflow

1. Fork the repository and create a feature branch (`git checkout -b feature/my-feature`).
2. Run unit tests to verify logic:
   ```bash
   npm test
   ```
3. Commit your changes following conventional commits format (`feat: ...`, `fix: ...`, `docs: ...`).
4. Submit a Pull Request targeting the `dev` branch.
