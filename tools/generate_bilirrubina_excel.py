import os
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule

def create_bilirrubina_excel():
    os.makedirs("hojas_de_calculo", exist_ok=True)

    wb = openpyxl.Workbook()

    # ================================================================
    # 1. AAP_References Sheet (data-only, styled minimally)
    # ================================================================
    ws_ref = wb.active
    ws_ref.title = "AAP_References"
    ws_ref.views.sheetView[0].showGridLines = False

    ref_header_fill = PatternFill(start_color="F1F5F9", end_color="F1F5F9", fill_type="solid")
    ref_header_font = Font(name="Aptos", size=10, bold=True, color="1E293B")
    ref_data_font = Font(name="Aptos", size=10, color="334155")

    headers = ["SEMANA", "RISK", "TYPE", "H0", "H24", "H48", "H72", "H96"]
    for col_idx, h in enumerate(headers, 1):
        cell = ws_ref.cell(row=1, column=col_idx, value=h)
        cell.font = ref_header_font
        cell.fill = ref_header_fill
        cell.alignment = Alignment(horizontal="center", vertical="center")

    # Column widths for reference sheet
    ref_col_widths = {"A": 12, "B": 10, "C": 12, "D": 10, "E": 10, "F": 10, "G": 10, "H": 10}
    for col_letter, width in ref_col_widths.items():
        ws_ref.column_dimensions[col_letter].width = width

    # Calibration data (UNCHANGED)
    ref_data = [
        (35, "none", "photo", 6.4, 10.6, 14.2, 16.8, 18.6),
        (35, "none", "exchange", 14.9, 17.9, 20.7, 22.9, 24.5),
        (35, "any", "photo", 4.9, 8.9, 12.2, 14.6, 16.1),
        (35, "any", "exchange", 13.1, 16.1, 18.5, 20.1, 21.1),
        (36, "none", "photo", 6.9, 11.2, 14.8, 17.5, 19.3),
        (36, "none", "exchange", 15.9, 19.1, 21.9, 24.1, 25.5),
        (36, "any", "photo", 5.4, 9.4, 12.8, 15.4, 17.0),
        (36, "any", "exchange", 13.7, 16.6, 19.1, 20.9, 22.1),
        (37, "none", "photo", 7.4, 11.7, 15.4, 18.1, 20.0),
        (37, "none", "exchange", 17.0, 20.3, 23.1, 25.2, 26.6),
        (37, "any", "photo", 5.9, 10.0, 13.5, 16.1, 17.9),
        (37, "any", "exchange", 14.3, 17.2, 19.7, 21.7, 23.1),
        (38, "none", "photo", 7.9, 12.3, 16.0, 18.8, 20.7),
        (38, "none", "exchange", 18.0, 21.4, 24.0, 25.9, 27.0),
        (38, "any", "photo", 6.4, 10.5, 14.0, 16.6, 18.2),
        (38, "any", "exchange", 14.8, 17.7, 20.1, 22.1, 23.5),
        (39, "none", "photo", 8.4, 12.8, 16.6, 19.5, 21.5),
        (39, "none", "exchange", 18.0, 21.4, 24.0, 25.9, 27.0),
        (39, "any", "photo", 6.4, 10.5, 14.0, 16.6, 18.2),
        (39, "any", "exchange", 14.8, 17.7, 20.1, 22.1, 23.5),
        (40, "none", "photo", 8.9, 13.3, 17.0, 19.8, 21.8),
        (40, "none", "exchange", 18.0, 21.4, 24.0, 25.9, 27.0),
        (40, "any", "photo", 6.4, 10.5, 14.0, 16.6, 18.2),
        (40, "any", "exchange", 14.8, 17.7, 20.1, 22.1, 23.5),
    ]

    for row_idx, r in enumerate(ref_data, 2):
        for col_idx, val in enumerate(r, 1):
            cell = ws_ref.cell(row=row_idx, column=col_idx, value=val)
            cell.font = ref_data_font

    # ================================================================
    # 2. Main Calculator Sheet
    # ================================================================
    ws = wb.create_sheet(title="Calculadora Bilirrubina", index=0)
    ws.views.sheetView[0].showGridLines = False

    font_family = "Aptos"

    # ------------------------------------------------------------------
    # ROW POSITION MAPPING (all layout controlled from here)
    # ------------------------------------------------------------------
    # Header area
    ROW_ACCENT = 1
    ROW_TITLE = 2
    ROW_SUBTITLE = 3
    ROW_SPACER_1 = 4

    # Section 1: Patient Data & Clinical Inputs
    ROW_SEC1 = 5
    ROW_NOMBRE = 6
    ROW_EDAD = 7
    ROW_EG = 8
    ROW_RIESGO = 9
    ROW_TSB = 10
    ROW_SPACER_2 = 11

    # Section 2: Curve Calibration Points
    ROW_SEC2 = 12
    ROW_PHOTO_H0 = 13
    ROW_PHOTO_H24 = 14
    ROW_PHOTO_H48 = 15
    ROW_PHOTO_H72 = 16
    ROW_PHOTO_H96 = 17
    ROW_SPACER_3 = 18
    ROW_EXCH_H0 = 19
    ROW_EXCH_H24 = 20
    ROW_EXCH_H48 = 21
    ROW_EXCH_H72 = 22
    ROW_EXCH_H96 = 23
    ROW_SPACER_4 = 24

    # Section 3: Threshold Calculation & Interpolation
    ROW_SEC3 = 25
    ROW_CAPPED = 26
    ROW_PHOTO_THRESH = 27
    ROW_EXCH_THRESH = 28
    ROW_ESCAL_THRESH = 29
    ROW_SPACER_5 = 30

    # Section 4: Risk Analysis & Clinical Recommendation
    ROW_SEC4 = 31
    ROW_DIFF = 32
    ROW_RECOM = 33

    # ------------------------------------------------------------------
    # STYLE DEFINITIONS
    # ------------------------------------------------------------------
    # Fonts
    title_font = Font(name=font_family, size=18, bold=True, color="1E3A8A")
    subtitle_font = Font(name=font_family, size=9, italic=True, color="64748B")
    section_font = Font(name=font_family, size=11, bold=True, color="FFFFFF")
    label_font = Font(name=font_family, size=10, bold=False, color="334155")
    input_font = Font(name=font_family, size=11, bold=True, color="1D4ED8")
    calculated_font = Font(name=font_family, size=10, bold=False, color="1E293B")
    total_font = Font(name=font_family, size=10, bold=True, color="1E293B")
    unit_font = Font(name=font_family, size=9, italic=True, color="64748B")
    note_font = Font(name=font_family, size=9, color="64748B")
    header_val_font = Font(name=font_family, size=10, bold=True, color="1E293B")

    # Fills
    accent_fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")
    section_fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")
    calc_section_fill = PatternFill(start_color="334155", end_color="334155", fill_type="solid")
    input_fill = PatternFill(start_color="EFF6FF", end_color="EFF6FF", fill_type="solid")
    header_val_fill = PatternFill(start_color="F3F4F6", end_color="F3F4F6", fill_type="solid")
    stripe_fill = PatternFill(start_color="F8FAFC", end_color="F8FAFC", fill_type="solid")
    total_fill = PatternFill(start_color="F1F5F9", end_color="F1F5F9", fill_type="solid")

    # Borders
    thin_line = Side(border_style="thin", color="E5E7EB")
    thin_border = Border(left=thin_line, right=thin_line, top=thin_line, bottom=thin_line)
    input_left_accent = Side(border_style="medium", color="2563EB")
    input_border = Border(left=input_left_accent, right=thin_line, top=thin_line, bottom=thin_line)
    total_border = Border(
        top=Side(border_style="thin", color="1E3A8A"),
        bottom=Side(border_style="double", color="1E3A8A"),
        left=thin_line,
        right=thin_line,
    )

    # Alignments
    align_left = Alignment(horizontal="left", vertical="center")
    align_right = Alignment(horizontal="right", vertical="center")
    align_center = Alignment(horizontal="center", vertical="center")
    align_wrap = Alignment(horizontal="left", vertical="center", wrap_text=True)

    # ------------------------------------------------------------------
    # COLUMN WIDTHS
    # ------------------------------------------------------------------
    ws.column_dimensions["A"].width = 3
    ws.column_dimensions["B"].width = 48
    ws.column_dimensions["C"].width = 28
    ws.column_dimensions["D"].width = 14
    ws.column_dimensions["E"].width = 52

    # ------------------------------------------------------------------
    # BRANDED HEADER AREA (rows 1-3)
    # ------------------------------------------------------------------
    # Row 1: Thin accent bar
    ws.row_dimensions[ROW_ACCENT].height = 8
    ws.merge_cells(start_row=ROW_ACCENT, start_column=2, end_row=ROW_ACCENT, end_column=5)
    for col in range(2, 6):
        ws.cell(row=ROW_ACCENT, column=col).fill = accent_fill

    # Row 2: Title
    ws.row_dimensions[ROW_TITLE].height = 40
    ws.merge_cells(start_row=ROW_TITLE, start_column=2, end_row=ROW_TITLE, end_column=5)
    title_cell = ws.cell(row=ROW_TITLE, column=2)
    title_cell.value = "Evaluacion de Hiperbilirrubinemia Neonatal (Guias AAP 2022)"
    title_cell.font = title_font
    title_cell.alignment = align_left

    # Row 3: Subtitle
    ws.row_dimensions[ROW_SUBTITLE].height = 22
    ws.merge_cells(start_row=ROW_SUBTITLE, start_column=2, end_row=ROW_SUBTITLE, end_column=5)
    subtitle_cell = ws.cell(row=ROW_SUBTITLE, column=2)
    subtitle_cell.value = "Portal NeoCalc IESS | Evaluacion de Hiperbilirrubinemia AAP 2022"
    subtitle_cell.font = subtitle_font
    subtitle_cell.alignment = align_left

    # ------------------------------------------------------------------
    # SPACER ROWS
    # ------------------------------------------------------------------
    spacer_rows = [ROW_SPACER_1, ROW_SPACER_2, ROW_SPACER_3, ROW_SPACER_4, ROW_SPACER_5]
    for sr in spacer_rows:
        ws.row_dimensions[sr].height = 6

    # ------------------------------------------------------------------
    # HELPER: Apply section header
    # ------------------------------------------------------------------
    def apply_section(row, label, fill):
        ws.merge_cells(start_row=row, start_column=2, end_row=row, end_column=5)
        cell = ws.cell(row=row, column=2, value=label)
        cell.font = section_font
        cell.fill = fill
        cell.alignment = align_left
        ws.row_dimensions[row].height = 28
        for col in range(2, 6):
            ws.cell(row=row, column=col).fill = fill

    # ------------------------------------------------------------------
    # HELPER: Apply data row
    # ------------------------------------------------------------------
    def apply_data_row(row, r_type, label, val, unit, note, stripe_toggle):
        ws.row_dimensions[row].height = 26 if r_type == "INPUT" else (30 if r_type == "TOTAL" else 24)

        c_lbl = ws.cell(row=row, column=2, value=label)
        c_val = ws.cell(row=row, column=3, value=val)
        c_uni = ws.cell(row=row, column=4, value=unit)
        c_not = ws.cell(row=row, column=5, value=note)

        c_lbl.alignment = align_left
        c_uni.alignment = align_center
        c_not.alignment = align_left

        if r_type == "INPUT":
            c_lbl.font = label_font
            c_val.font = input_font
            c_val.fill = input_fill
            c_val.border = input_border
            # Si/No selector left-aligned, numbers right-aligned
            c_val.alignment = align_left if isinstance(val, str) else align_right
            c_uni.font = unit_font
            c_not.font = note_font
            for cc in [c_lbl, c_uni, c_not]:
                cc.border = thin_border

        elif r_type == "HEADER_VAL":
            c_lbl.font = label_font
            c_val.font = header_val_font
            c_val.fill = header_val_fill
            c_val.alignment = align_left
            c_uni.font = unit_font
            c_not.font = note_font
            for cc in [c_lbl, c_val, c_uni, c_not]:
                cc.border = thin_border

        elif r_type == "CALCULATED":
            c_lbl.font = label_font
            c_val.font = calculated_font
            c_val.alignment = align_right
            c_uni.font = unit_font
            c_not.font = note_font
            if stripe_toggle:
                for cc in [c_lbl, c_val, c_uni, c_not]:
                    cc.fill = stripe_fill
            for cc in [c_lbl, c_val, c_uni, c_not]:
                cc.border = thin_border

        elif r_type == "TOTAL":
            c_lbl.font = total_font
            c_lbl.fill = total_fill
            c_val.font = Font(name=font_family, size=10, bold=True, color="1E3A8A")
            c_val.fill = total_fill
            c_val.alignment = align_wrap
            c_uni.font = unit_font
            c_uni.fill = total_fill
            c_not.font = note_font
            c_not.fill = total_fill
            # Merge C:E for recommendation text
            ws.merge_cells(start_row=row, start_column=3, end_row=row, end_column=5)
            for cc in [c_lbl, c_val, c_uni, c_not]:
                cc.border = total_border

        # Number formats
        if unit == "mg/dL":
            c_val.number_format = "0.0"
        elif unit == "horas":
            c_val.number_format = "0"

    # ------------------------------------------------------------------
    # BUILD SECTIONS AND DATA ROWS
    # ------------------------------------------------------------------

    # --- Section 1: Patient Data ---
    apply_section(ROW_SEC1, "1. DATOS DEL PACIENTE E INPUTS CLINICOS", section_fill)

    apply_data_row(ROW_NOMBRE, "HEADER_VAL", "Nombre del Neonato", "LIAM LLAGSHA", "", "", False)
    apply_data_row(ROW_EDAD, "INPUT", "Edad Posnatal", 48, "horas", "[Editable] Rango: 0 a 336 horas de vida", False)
    apply_data_row(ROW_EG, "INPUT", "Edad Gestacional (semanas)", 38, "semanas", "[Selector] Opciones: 35, 36, 37, 38, 39, 40", False)
    apply_data_row(ROW_RIESGO, "INPUT", "Factores de riesgo de neurotoxicidad?", "No", "Si / No", "[Selector] Coombs+, Sepsis, G6PD, Albumina < 3.0, etc.", False)
    apply_data_row(ROW_TSB, "INPUT", "Bilirrubina Total Serica (TSB) medida", 12.5, "mg/dL", "[Editable] Valor serico medido en el neonato", False)

    # --- Section 2: Curve Calibration Points ---
    apply_section(ROW_SEC2, "2. PUNTOS DE CALIBRACION DE LA CURVA DEL PACIENTE (EXTRACCION)", calc_section_fill)

    # Phototherapy thresholds - formulas use ROW_EG and ROW_RIESGO
    apply_data_row(ROW_PHOTO_H0, "CALCULATED",
        "Umbrales Fototerapia (0h, 24h, 48h, 72h, 96h)",
        f'=SUMIFS(AAP_References!D:D, AAP_References!A:A, C{ROW_EG}, AAP_References!B:B, IF(C{ROW_RIESGO}="Si","any","none"), AAP_References!C:C, "photo")',
        "mg/dL", "H0 (Punto inicial)", False)
    apply_data_row(ROW_PHOTO_H24, "CALCULATED",
        "Fototerapia - H24",
        f'=SUMIFS(AAP_References!E:E, AAP_References!A:A, C{ROW_EG}, AAP_References!B:B, IF(C{ROW_RIESGO}="Si","any","none"), AAP_References!C:C, "photo")',
        "mg/dL", "H24", True)
    apply_data_row(ROW_PHOTO_H48, "CALCULATED",
        "Fototerapia - H48",
        f'=SUMIFS(AAP_References!F:F, AAP_References!A:A, C{ROW_EG}, AAP_References!B:B, IF(C{ROW_RIESGO}="Si","any","none"), AAP_References!C:C, "photo")',
        "mg/dL", "H48", False)
    apply_data_row(ROW_PHOTO_H72, "CALCULATED",
        "Fototerapia - H72",
        f'=SUMIFS(AAP_References!G:G, AAP_References!A:A, C{ROW_EG}, AAP_References!B:B, IF(C{ROW_RIESGO}="Si","any","none"), AAP_References!C:C, "photo")',
        "mg/dL", "H72", True)
    apply_data_row(ROW_PHOTO_H96, "CALCULATED",
        "Fototerapia - H96",
        f'=SUMIFS(AAP_References!H:H, AAP_References!A:A, C{ROW_EG}, AAP_References!B:B, IF(C{ROW_RIESGO}="Si","any","none"), AAP_References!C:C, "photo")',
        "mg/dL", "H96 (Plateau)", False)

    # Exchange thresholds
    apply_data_row(ROW_EXCH_H0, "CALCULATED",
        "Umbrales Exanguino (0h, 24h, 48h, 72h, 96h)",
        f'=SUMIFS(AAP_References!D:D, AAP_References!A:A, C{ROW_EG}, AAP_References!B:B, IF(C{ROW_RIESGO}="Si","any","none"), AAP_References!C:C, "exchange")',
        "mg/dL", "H0", True)
    apply_data_row(ROW_EXCH_H24, "CALCULATED",
        "Exanguino - H24",
        f'=SUMIFS(AAP_References!E:E, AAP_References!A:A, C{ROW_EG}, AAP_References!B:B, IF(C{ROW_RIESGO}="Si","any","none"), AAP_References!C:C, "exchange")',
        "mg/dL", "H24", False)
    apply_data_row(ROW_EXCH_H48, "CALCULATED",
        "Exanguino - H48",
        f'=SUMIFS(AAP_References!F:F, AAP_References!A:A, C{ROW_EG}, AAP_References!B:B, IF(C{ROW_RIESGO}="Si","any","none"), AAP_References!C:C, "exchange")',
        "mg/dL", "H48", True)
    apply_data_row(ROW_EXCH_H72, "CALCULATED",
        "Exanguino - H72",
        f'=SUMIFS(AAP_References!G:G, AAP_References!A:A, C{ROW_EG}, AAP_References!B:B, IF(C{ROW_RIESGO}="Si","any","none"), AAP_References!C:C, "exchange")',
        "mg/dL", "H72", False)
    apply_data_row(ROW_EXCH_H96, "CALCULATED",
        "Exanguino - H96",
        f'=SUMIFS(AAP_References!H:H, AAP_References!A:A, C{ROW_EG}, AAP_References!B:B, IF(C{ROW_RIESGO}="Si","any","none"), AAP_References!C:C, "exchange")',
        "mg/dL", "H96", True)

    # --- Section 3: Threshold Calculation & Interpolation ---
    apply_section(ROW_SEC3, "3. CALCULO DE UMBRALES E INTERPOLACION (EDAD CAPPED: 0-96h)", section_fill)

    apply_data_row(ROW_CAPPED, "CALCULATED",
        "Edad Capped de Calculo",
        f"=MAX(0, MIN(96, C{ROW_EDAD}))",
        "horas", "Formula: MAX(0, MIN(96, Edad))", False)
    apply_data_row(ROW_PHOTO_THRESH, "CALCULATED",
        "Umbral Dinamico de Fototerapia",
        f"=IF(C{ROW_CAPPED}<24, C{ROW_PHOTO_H0}+(C{ROW_PHOTO_H24}-C{ROW_PHOTO_H0})*C{ROW_CAPPED}/24, IF(C{ROW_CAPPED}<48, C{ROW_PHOTO_H24}+(C{ROW_PHOTO_H48}-C{ROW_PHOTO_H24})*(C{ROW_CAPPED}-24)/24, IF(C{ROW_CAPPED}<72, C{ROW_PHOTO_H48}+(C{ROW_PHOTO_H72}-C{ROW_PHOTO_H48})*(C{ROW_CAPPED}-48)/24, C{ROW_PHOTO_H72}+(C{ROW_PHOTO_H96}-C{ROW_PHOTO_H72})*(C{ROW_CAPPED}-72)/24)))",
        "mg/dL", "Interpolacion lineal por tramo de horas", True)
    apply_data_row(ROW_EXCH_THRESH, "CALCULATED",
        "Umbral Dinamico de Exanguinotransfusion",
        f"=IF(C{ROW_CAPPED}<24, C{ROW_EXCH_H0}+(C{ROW_EXCH_H24}-C{ROW_EXCH_H0})*C{ROW_CAPPED}/24, IF(C{ROW_CAPPED}<48, C{ROW_EXCH_H24}+(C{ROW_EXCH_H48}-C{ROW_EXCH_H24})*(C{ROW_CAPPED}-24)/24, IF(C{ROW_CAPPED}<72, C{ROW_EXCH_H48}+(C{ROW_EXCH_H72}-C{ROW_EXCH_H48})*(C{ROW_CAPPED}-48)/24, C{ROW_EXCH_H72}+(C{ROW_EXCH_H96}-C{ROW_EXCH_H72})*(C{ROW_CAPPED}-72)/24)))",
        "mg/dL", "Interpolacion lineal por tramo de horas", False)
    apply_data_row(ROW_ESCAL_THRESH, "CALCULATED",
        "Umbral Escalacion de Cuidados",
        f"=C{ROW_EXCH_THRESH}-2",
        "mg/dL", "Formula: Exanguino - 2.0 mg/dL", True)

    # --- Section 4: Risk Analysis & Clinical Recommendation ---
    apply_section(ROW_SEC4, "4. ANALISIS DE RIESGO Y RECOMENDACION CLINICA", section_fill)

    apply_data_row(ROW_DIFF, "CALCULATED",
        "Diferencia con Umbral de Fototerapia",
        f"=C{ROW_PHOTO_THRESH}-C{ROW_TSB}",
        "mg/dL", "Formula: Umbral Photo - TSB Paciente", False)
    apply_data_row(ROW_RECOM, "TOTAL",
        "Recomendacion Medica de Intervencion",
        f'=IF(C{ROW_TSB}>=C{ROW_EXCH_THRESH}, "ALTA CRITICA: EXANGUINOTRANSFUSION REQUERIDA", IF(C{ROW_TSB}>=C{ROW_PHOTO_THRESH}, "FOTOTERAPIA REQUERIDA INMEDIATAMENTE", IF(C{ROW_DIFF}<2, "Rango Limitrofe: Control de TSB en 4-24h", IF(C{ROW_DIFF}<3.5, "Seguimiento estrecho: Control en 4-24h", IF(C{ROW_DIFF}<5.5, "Control clinico de TSB en 1-2 dias", "Nivel Seguro: Control de rutina")))))',
        "-", "Orientacion clinica en base a guias AAP 2022", False)

    # ------------------------------------------------------------------
    # DATA VALIDATIONS (selectors, same logic, new positions)
    # ------------------------------------------------------------------
    # 1. Gestational Age selector
    dv_ga = DataValidation(type="list", formula1='"35,36,37,38,39,40"', allow_blank=True)
    dv_ga.error = 'El valor debe ser una edad gestacional valida (35, 36, 37, 38, 39, 40 semanas)'
    dv_ga.errorTitle = 'Seleccion Invalida'
    dv_ga.prompt = 'Seleccione la Edad Gestacional en semanas'
    dv_ga.promptTitle = 'Edad Gestacional'
    ws.add_data_validation(dv_ga)
    dv_ga.add(ws[f"C{ROW_EG}"])

    # 2. Neurotoxicity Risk Factors selector
    dv_risk = DataValidation(type="list", formula1='"Si,No"', allow_blank=True)
    dv_risk.error = 'El valor debe ser Si o No'
    dv_risk.errorTitle = 'Seleccion Invalida'
    dv_risk.prompt = 'El neonato presenta factores de riesgo de neurotoxicidad?'
    dv_risk.promptTitle = 'Factores de Riesgo'
    ws.add_data_validation(dv_risk)
    dv_risk.add(ws[f"C{ROW_RIESGO}"])

    # ------------------------------------------------------------------
    # CONDITIONAL FORMATTING (recommendation cell, same rules, new position)
    # ------------------------------------------------------------------
    recom_cell = f"C{ROW_RECOM}"

    green_fill = PatternFill(start_color="E8F5E9", end_color="E8F5E9", fill_type="solid")
    green_font = Font(color="2E7D32", bold=True, name=font_family, size=10)
    yellow_fill = PatternFill(start_color="FFFDE7", end_color="FFFDE7", fill_type="solid")
    yellow_font = Font(color="F57F17", bold=True, name=font_family, size=10)
    red_fill = PatternFill(start_color="FFEBEE", end_color="FFEBEE", fill_type="solid")
    red_font = Font(color="C62828", bold=True, name=font_family, size=10)

    ws.conditional_formatting.add(recom_cell, CellIsRule(operator="equal", formula=['"Nivel Seguro: Control de rutina"'], fill=green_fill, font=green_font))
    ws.conditional_formatting.add(recom_cell, CellIsRule(operator="equal", formula=['"Control clinico de TSB en 1-2 dias"'], fill=yellow_fill, font=yellow_font))
    ws.conditional_formatting.add(recom_cell, CellIsRule(operator="equal", formula=['"Seguimiento estrecho: Control en 4-24h"'], fill=yellow_fill, font=yellow_font))
    ws.conditional_formatting.add(recom_cell, CellIsRule(operator="equal", formula=['"Rango Limitrofe: Control de TSB en 4-24h"'], fill=yellow_fill, font=yellow_font))
    ws.conditional_formatting.add(recom_cell, CellIsRule(operator="equal", formula=['"FOTOTERAPIA REQUERIDA INMEDIATAMENTE"'], fill=red_fill, font=red_font))
    ws.conditional_formatting.add(recom_cell, CellIsRule(operator="equal", formula=['"ALTA CRITICA: EXANGUINOTRANSFUSION REQUERIDA"'], fill=red_fill, font=red_font))

    # ------------------------------------------------------------------
    # SAVE
    # ------------------------------------------------------------------
    file_path = os.path.join("hojas_de_calculo", "calculadora_bilirrubina_aap.xlsx")
    wb.save(file_path)
    print(f"Bilirubin AAP 2022 Excel successfully generated at: {file_path}")

if __name__ == "__main__":
    create_bilirrubina_excel()
