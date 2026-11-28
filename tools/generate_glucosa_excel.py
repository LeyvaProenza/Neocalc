import os
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation

def create_glucosa_excel():
    os.makedirs("hojas_de_calculo", exist_ok=True)

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Mezclas de Glucosa"
    ws.views.sheetView[0].showGridLines = False

    # ── Font family ──────────────────────────────────────────────
    FF = "Aptos"

    # ── Row-position variables (single source of truth) ─────────
    # Header block
    ROW_ACCENT   = 1
    ROW_TITLE    = 2
    ROW_SUBTITLE = 3
    ROW_SP1      = 4   # spacer after header

    # Section 1 - Inputs
    ROW_SEC1     = 5
    ROW_VOL      = 6
    ROW_CONC     = 7
    ROW_STOCK_LO = 8
    ROW_STOCK_HI = 9
    ROW_SP2      = 10  # spacer

    # Section 2 - Validation
    ROW_SEC2     = 11
    ROW_FEASIBLE = 12
    ROW_SP3      = 13  # spacer

    # Section 3 - Alligation recipe
    ROW_SEC3     = 14
    ROW_VOL_LO   = 15
    ROW_VOL_HI   = 16
    ROW_SP4      = 17  # spacer

    # Section 4 - Verification
    ROW_SEC4     = 18
    ROW_TOT_VOL  = 19
    ROW_TOT_CONC = 20

    # ── Colours ─────────────────────────────────────────────────
    CLR_DARK_TEAL  = "134E4A"
    CLR_TEAL       = "0D9488"
    CLR_MID_TEAL   = "0F766E"
    CLR_LIGHT_MINT = "F0FDFA"
    CLR_STRIPE     = "F8FAFC"
    CLR_TOTAL_BG   = "F1F5F9"
    CLR_LABEL      = "334155"
    CLR_TEXT        = "1E293B"
    CLR_UNIT_GRAY  = "64748B"
    CLR_BORDER_LT  = "94A3B8"

    # ── Fonts ───────────────────────────────────────────────────
    title_font    = Font(name=FF, size=18, bold=True,  color=CLR_MID_TEAL)
    subtitle_font = Font(name=FF, size=9,  italic=True, color=CLR_UNIT_GRAY)
    section_font  = Font(name=FF, size=11, bold=True,  color="FFFFFF")
    label_font    = Font(name=FF, size=10, bold=False, color=CLR_LABEL)
    input_font    = Font(name=FF, size=11, bold=True,  color=CLR_MID_TEAL)
    calc_font     = Font(name=FF, size=10, bold=False, color=CLR_TEXT)
    total_font    = Font(name=FF, size=10, bold=True,  color=CLR_TEXT)
    unit_font     = Font(name=FF, size=9,  italic=True, color=CLR_UNIT_GRAY)
    note_font     = Font(name=FF, size=9,  color=CLR_UNIT_GRAY)

    # ── Fills ───────────────────────────────────────────────────
    accent_fill  = PatternFill(start_color=CLR_DARK_TEAL,  end_color=CLR_DARK_TEAL,  fill_type="solid")
    section_fill = PatternFill(start_color=CLR_DARK_TEAL,  end_color=CLR_DARK_TEAL,  fill_type="solid")
    input_fill   = PatternFill(start_color=CLR_LIGHT_MINT, end_color=CLR_LIGHT_MINT, fill_type="solid")
    stripe_fill  = PatternFill(start_color=CLR_STRIPE,     end_color=CLR_STRIPE,     fill_type="solid")
    total_fill   = PatternFill(start_color=CLR_TOTAL_BG,   end_color=CLR_TOTAL_BG,   fill_type="solid")

    # ── Borders ─────────────────────────────────────────────────
    no_border    = Border()
    thin_side    = Side(border_style="thin", color="E5E7EB")
    thin_border  = Border(left=thin_side, right=thin_side,
                          top=thin_side,  bottom=thin_side)
    input_border = Border(
        left=Side(border_style="medium", color=CLR_TEAL),
        right=thin_side, top=thin_side, bottom=thin_side
    )
    total_border = Border(
        top=Side(border_style="thin",   color=CLR_BORDER_LT),
        bottom=Side(border_style="double", color=CLR_LABEL),
        left=thin_side, right=thin_side
    )

    # ── Alignments ──────────────────────────────────────────────
    al_left   = Alignment(horizontal="left",   vertical="center")
    al_right  = Alignment(horizontal="right",  vertical="center")
    al_center = Alignment(horizontal="center", vertical="center")

    # ═══════════════════════════════════════════════════════════
    #  BRANDED HEADER (rows 1-3)
    # ═══════════════════════════════════════════════════════════
    # Row 1: thin accent bar
    ws.merge_cells(start_row=ROW_ACCENT, start_column=2,
                   end_row=ROW_ACCENT,   end_column=5)
    ws.row_dimensions[ROW_ACCENT].height = 8
    for c in range(2, 6):
        ws.cell(row=ROW_ACCENT, column=c).fill = accent_fill

    # Row 2: title
    ws.merge_cells(start_row=ROW_TITLE, start_column=2,
                   end_row=ROW_TITLE,   end_column=5)
    ws.row_dimensions[ROW_TITLE].height = 40
    cell_title = ws.cell(row=ROW_TITLE, column=2,
                         value="Calculadora de Mezclas de Glucosa (Dextrosa Doble)")
    cell_title.font = title_font
    cell_title.alignment = al_left

    # Row 3: subtitle
    ws.merge_cells(start_row=ROW_SUBTITLE, start_column=2,
                   end_row=ROW_SUBTITLE,   end_column=5)
    ws.row_dimensions[ROW_SUBTITLE].height = 22
    cell_sub = ws.cell(row=ROW_SUBTITLE, column=2,
                       value="Portal NeoCalc IESS | Mezclas de Dextrosa por Alligation")
    cell_sub.font = subtitle_font
    cell_sub.alignment = al_left

    # ═══════════════════════════════════════════════════════════
    #  SPACER ROWS
    # ═══════════════════════════════════════════════════════════
    for sp in (ROW_SP1, ROW_SP2, ROW_SP3, ROW_SP4):
        ws.row_dimensions[sp].height = 6

    # ═══════════════════════════════════════════════════════════
    #  HELPER: write a section header
    # ═══════════════════════════════════════════════════════════
    def write_section(row, text):
        ws.merge_cells(start_row=row, start_column=2,
                       end_row=row,   end_column=5)
        ws.row_dimensions[row].height = 28
        cell = ws.cell(row=row, column=2, value=text)
        cell.font = section_font
        cell.fill = section_fill
        cell.alignment = al_left
        for col in range(2, 6):
            ws.cell(row=row, column=col).fill = section_fill

    # ═══════════════════════════════════════════════════════════
    #  HELPER: write a data row
    # ═══════════════════════════════════════════════════════════
    def write_row(row, rtype, label, val, unit, note):
        c_lbl = ws.cell(row=row, column=2, value=label)
        c_val = ws.cell(row=row, column=3, value=val)
        c_uni = ws.cell(row=row, column=4, value=unit)
        c_not = ws.cell(row=row, column=5, value=note)

        if rtype == "INPUT":
            ws.row_dimensions[row].height = 26
            c_lbl.font = label_font
            c_val.font = input_font
            c_val.fill = input_fill
            c_val.alignment = al_right
            c_val.border = input_border
            c_lbl.border = thin_border
            c_uni.font = unit_font
            c_uni.border = thin_border
            c_not.font = note_font
            c_not.border = thin_border

        elif rtype == "CALCULATED":
            ws.row_dimensions[row].height = 24
            c_lbl.font = label_font
            c_val.font = calc_font
            c_val.alignment = al_right
            c_uni.font = unit_font
            c_not.font = note_font
            if row % 2 == 0:
                for cc in (c_lbl, c_val, c_uni, c_not):
                    cc.fill = stripe_fill
            for cc in (c_lbl, c_val, c_uni, c_not):
                cc.border = thin_border

        elif rtype == "TOTAL":
            ws.row_dimensions[row].height = 26
            c_lbl.font = total_font;  c_lbl.fill = total_fill
            c_val.font = total_font;  c_val.fill = total_fill
            c_val.alignment = al_right
            c_uni.font = unit_font;   c_uni.fill = total_fill
            c_not.font = note_font;   c_not.fill = total_fill
            for cc in (c_lbl, c_val, c_uni, c_not):
                cc.border = total_border

        c_lbl.alignment = al_left
        c_uni.alignment = al_center
        c_not.alignment = al_left

        # Number formats
        if unit == "%":
            c_val.number_format = "0.0"
        elif unit == "mL":
            c_val.number_format = "0.00"

    # ═══════════════════════════════════════════════════════════
    #  SECTION 1: INPUTS
    # ═══════════════════════════════════════════════════════════
    write_section(ROW_SEC1, "1. PARAMETROS DE ENTRADA (INPUTS)")

    write_row(ROW_VOL,      "INPUT", "Volumen Final Deseado",
              100, "mL", "[Editable] Volumen final de la mezcla")
    write_row(ROW_CONC,     "INPUT", "Concentracion de Glucosa Deseada",
              12.5, "%", "[Editable] Porcentaje de dextrosa final")
    write_row(ROW_STOCK_LO, "INPUT", "Stock de Dextrosa Baja Seleccionado",
              10, "%", "[Selector] Opciones: 0, 5, 10")
    write_row(ROW_STOCK_HI, "INPUT", "Stock de Dextrosa Alta Seleccionado",
              50, "%", "[Selector] Opciones: 10, 50")

    # ═══════════════════════════════════════════════════════════
    #  SECTION 2: FEASIBILITY
    # ═══════════════════════════════════════════════════════════
    write_section(ROW_SEC2, "2. VALIDACION DE FACTIBILIDAD")

    write_row(ROW_FEASIBLE, "CALCULATED",
              "Concentracion dentro de rango factible",
              f"=AND(C{ROW_CONC}>=C{ROW_STOCK_LO}, C{ROW_CONC}<=C{ROW_STOCK_HI}, C{ROW_STOCK_LO}<C{ROW_STOCK_HI})",
              "-",
              "Formula: Stock_Bajo <= Deseada <= Stock_Alto")

    # ═══════════════════════════════════════════════════════════
    #  SECTION 3: ALLIGATION RECIPE
    # ═══════════════════════════════════════════════════════════
    write_section(ROW_SEC3, "3. RECETA DE FORMULACION (CALCULO DE ALLIGATION)")

    # Label formula for low stock row (dynamic name)
    label_lo = (
        f'=IF(C{ROW_STOCK_LO}=0, "Agua Destilada Esteril (0%)", '
        f'CONCATENATE("Dextrosa al ", C{ROW_STOCK_LO}, "%"))'
    )
    val_lo = (
        f"=IF(C{ROW_FEASIBLE}, "
        f"C{ROW_VOL} * (C{ROW_STOCK_HI} - C{ROW_CONC}) / "
        f"(C{ROW_STOCK_HI} - C{ROW_STOCK_LO}), 0)"
    )
    write_row(ROW_VOL_LO, "CALCULATED", label_lo, val_lo,
              "mL", "Volumen requerido de stock bajo")

    # Label formula for high stock row
    label_hi = f'=CONCATENATE("Dextrosa al ", C{ROW_STOCK_HI}, "%")'
    val_hi = f"=IF(C{ROW_FEASIBLE}, C{ROW_VOL} - C{ROW_VOL_LO}, 0)"
    write_row(ROW_VOL_HI, "CALCULATED", label_hi, val_hi,
              "mL", "Volumen requerido de stock alto")

    # ═══════════════════════════════════════════════════════════
    #  SECTION 4: VERIFICATION
    # ═══════════════════════════════════════════════════════════
    write_section(ROW_SEC4, "4. VERIFICACION DE MEZCLA")

    write_row(ROW_TOT_VOL,  "TOTAL", "Volumen Final Preparado",
              f"=SUM(C{ROW_VOL_LO}:C{ROW_VOL_HI})", "mL",
              "Debe ser igual al Volumen Final Deseado")
    write_row(ROW_TOT_CONC, "TOTAL", "Concentracion Final Preparada",
              (f"=IF(C{ROW_TOT_VOL}>0, "
               f"((C{ROW_VOL_LO}*C{ROW_STOCK_LO})+"
               f"(C{ROW_VOL_HI}*C{ROW_STOCK_HI}))/C{ROW_TOT_VOL}, 0)"),
              "%",
              "Debe ser igual a la Concentracion Deseada")

    # ═══════════════════════════════════════════════════════════
    #  DATA VALIDATIONS (selectors - identical logic, new cells)
    # ═══════════════════════════════════════════════════════════
    # Stock low (C8): options 0, 5, 10
    dv_stock_low = DataValidation(type="list", formula1='"0,5,10"',
                                  allow_blank=True)
    dv_stock_low.error = (
        "El valor debe ser un stock valido de Dextrosa Baja (0, 5, 10)")
    dv_stock_low.errorTitle = "Seleccion Invalida"
    dv_stock_low.prompt = "Seleccione el stock bajo de Dextrosa"
    dv_stock_low.promptTitle = "Stock Bajo"
    ws.add_data_validation(dv_stock_low)
    dv_stock_low.add(ws[f"C{ROW_STOCK_LO}"])

    # Stock high (C9): options 10, 50
    dv_stock_high = DataValidation(type="list", formula1='"10,50"',
                                   allow_blank=True)
    dv_stock_high.error = (
        "El valor debe ser un stock valido de Dextrosa Alta (10, 50)")
    dv_stock_high.errorTitle = "Seleccion Invalida"
    dv_stock_high.prompt = "Seleccione el stock alto de Dextrosa"
    dv_stock_high.promptTitle = "Stock Alto"
    ws.add_data_validation(dv_stock_high)
    dv_stock_high.add(ws[f"C{ROW_STOCK_HI}"])

    # ═══════════════════════════════════════════════════════════
    #  COLUMN WIDTHS
    # ═══════════════════════════════════════════════════════════
    ws.column_dimensions["A"].width = 3
    ws.column_dimensions["B"].width = 48
    ws.column_dimensions["C"].width = 20
    ws.column_dimensions["D"].width = 14
    ws.column_dimensions["E"].width = 52

    # ── Save ────────────────────────────────────────────────────
    file_path = os.path.join("hojas_de_calculo",
                             "calculadora_mezclas_glucosa.xlsx")
    wb.save(file_path)
    print(f"Glucose Mixtures Excel successfully generated at: {file_path}")

if __name__ == "__main__":
    create_glucosa_excel()
