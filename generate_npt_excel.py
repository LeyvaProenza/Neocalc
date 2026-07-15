import os
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.formatting.rule import CellIsRule

def create_npt_excel():
    os.makedirs("hojas_de_calculo", exist_ok=True)

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Calculadora NPT"
    ws.views.sheetView[0].showGridLines = False

    # ── Font family ──────────────────────────────────────────────
    FF = "Aptos"

    # ══════════════════════════════════════════════════════════════
    # ROW POSITION MAPPING (single source of truth)
    # ══════════════════════════════════════════════════════════════

    # Header block
    ROW_ACCENT   = 1
    ROW_TITLE    = 2
    ROW_SUBTITLE = 3
    ROW_SP0      = 4   # spacer after header

    # Section 1: Patient Data
    ROW_SEC1     = 5
    ROW_NOMBRE   = 6
    ROW_EPN      = 7
    ROW_FECHA    = 8
    ROW_SP1      = 9   # spacer

    # Section 2: Fluid & Macronutrient Requirements
    ROW_SEC2     = 10
    ROW_PESO     = 11
    ROW_LIQ      = 12
    ROW_DA       = 13
    ROW_AA_GOAL  = 14
    ROW_AA_CONC  = 15
    ROW_LIP_GOAL = 16
    ROW_LIP_CONC = 17
    ROW_PURGA    = 18
    ROW_SP2      = 19  # spacer

    # Section 3: Enteral & Other Fluids
    ROW_SEC3     = 20
    ROW_LM       = 21
    ROW_FORMULA  = 22
    ROW_FORM_CAL = 23
    ROW_OTROS    = 24
    ROW_SP3      = 25  # spacer

    # Section 4: Electrolytes & Micronutrients
    ROW_SEC4     = 26
    ROW_NA       = 27
    ROW_ACNA     = 28
    ROW_K        = 29
    ROW_P        = 30
    ROW_CA       = 31
    ROW_MG       = 32
    ROW_VIT      = 33
    ROW_OLI      = 34
    ROW_SP4      = 35  # spacer

    # Section 5: Calculated Intermediate Volumes
    ROW_SEC5     = 36
    ROW_LIQ_TOT  = 37
    ROW_VOL_LIP  = 38
    ROW_VOL_ENT  = 39
    ROW_VR       = 40
    ROW_CONST    = 41
    ROW_VOL_PREP = 42
    ROW_SP5      = 43  # spacer

    # Section 6: Pharmacy Recipe
    ROW_SEC6     = 44
    ROW_LIPO     = 45
    ROW_AMINO    = 46
    ROW_NACL     = 47
    ROW_ACNA_V   = 48
    ROW_KPO4     = 49
    ROW_KCL      = 50
    ROW_GLUCA    = 51
    ROW_MGSO4    = 52
    ROW_MVI      = 53
    ROW_MTE4     = 54
    ROW_HEP      = 55
    ROW_SP6      = 56  # spacer

    # Section 7: Dextrose Alligation
    ROW_SEC7     = 57
    ROW_V_REST   = 58
    ROW_C_REQ    = 59
    ROW_DA_LOW_V = 60
    ROW_DA_LOW_T = 61
    ROW_DA_HI_V  = 62
    ROW_DA_HI_T  = 63
    ROW_TOT_BAG  = 64
    ROW_SP7      = 65  # spacer

    # Section 8: Infusion Rates
    ROW_SEC8     = 66
    ROW_RATE_NPT = 67
    ROW_RATE_LIP = 68
    ROW_RATE_TOT = 69
    ROW_SP8      = 70  # spacer

    # Section 9: Clinical Safety
    ROW_SEC9     = 71
    ROW_VIG      = 72
    ROW_KCAL     = 73
    ROW_NPCN     = 74
    ROW_OSM      = 75
    ROW_SOLUB    = 76

    # ── Colours ─────────────────────────────────────────────────
    CLR_NAVY       = "0F172A"
    CLR_BLUE_ACC   = "2563EB"
    CLR_BLUE_INPUT = "1D4ED8"
    CLR_SLATE      = "334155"
    CLR_LABEL      = "334155"
    CLR_TEXT       = "1E293B"
    CLR_LIGHT_BLUE = "EFF6FF"
    CLR_STRIPE     = "F8FAFC"
    CLR_TOTAL_BG   = "F1F5F9"
    CLR_UNIT_GRAY  = "64748B"
    CLR_BORDER_LT  = "94A3B8"
    CLR_HEADER_BG  = "F3F4F6"

    # ── Fonts ───────────────────────────────────────────────────
    title_font     = Font(name=FF, size=18, bold=True,  color="1E3A8A")
    subtitle_font  = Font(name=FF, size=9,  italic=True, color=CLR_UNIT_GRAY)
    section_font   = Font(name=FF, size=11, bold=True,  color="FFFFFF")
    label_font     = Font(name=FF, size=10, bold=False, color=CLR_LABEL)
    input_font     = Font(name=FF, size=11, bold=True,  color=CLR_BLUE_INPUT)
    calc_font      = Font(name=FF, size=10, bold=False, color=CLR_TEXT)
    total_font     = Font(name=FF, size=10, bold=True,  color=CLR_TEXT)
    header_val_font = Font(name=FF, size=10, bold=True, color=CLR_TEXT)
    unit_font      = Font(name=FF, size=9,  italic=True, color=CLR_UNIT_GRAY)
    note_font      = Font(name=FF, size=9,  color=CLR_UNIT_GRAY)
    alarm_font     = Font(name=FF, size=9,  bold=True,  color=CLR_TEXT)

    # ── Fills ───────────────────────────────────────────────────
    accent_fill  = PatternFill(start_color=CLR_NAVY,       end_color=CLR_NAVY,       fill_type="solid")
    section_fill = PatternFill(start_color=CLR_NAVY,       end_color=CLR_NAVY,       fill_type="solid")
    calc_sec_fill = PatternFill(start_color=CLR_SLATE,     end_color=CLR_SLATE,      fill_type="solid")
    input_fill   = PatternFill(start_color=CLR_LIGHT_BLUE, end_color=CLR_LIGHT_BLUE, fill_type="solid")
    header_fill  = PatternFill(start_color=CLR_HEADER_BG,  end_color=CLR_HEADER_BG,  fill_type="solid")
    stripe_fill  = PatternFill(start_color=CLR_STRIPE,     end_color=CLR_STRIPE,     fill_type="solid")
    total_fill   = PatternFill(start_color=CLR_TOTAL_BG,   end_color=CLR_TOTAL_BG,   fill_type="solid")

    # ── Borders ─────────────────────────────────────────────────
    thin_side    = Side(border_style="thin", color="E2E8F0")
    thin_border  = Border(left=thin_side, right=thin_side,
                          top=thin_side,  bottom=thin_side)
    input_border = Border(
        left=Side(border_style="medium", color=CLR_BLUE_ACC),
        right=thin_side, top=thin_side, bottom=thin_side
    )
    total_border = Border(
        top=Side(border_style="thin",   color=CLR_BORDER_LT),
        bottom=Side(border_style="double", color=CLR_SLATE),
        left=thin_side, right=thin_side
    )

    # ── Alignments ──────────────────────────────────────────────
    al_left   = Alignment(horizontal="left",   vertical="center")
    al_right  = Alignment(horizontal="right",  vertical="center")
    al_center = Alignment(horizontal="center", vertical="center")

    # ══════════════════════════════════════════════════════════════
    # COLUMN WIDTHS
    # ══════════════════════════════════════════════════════════════
    ws.column_dimensions["A"].width = 3
    ws.column_dimensions["B"].width = 48
    ws.column_dimensions["C"].width = 20
    ws.column_dimensions["D"].width = 14
    ws.column_dimensions["E"].width = 52

    # ══════════════════════════════════════════════════════════════
    # BRANDED HEADER (rows 1-3)
    # ══════════════════════════════════════════════════════════════
    ws.row_dimensions[ROW_ACCENT].height = 8
    ws.merge_cells(start_row=ROW_ACCENT, start_column=2, end_row=ROW_ACCENT, end_column=5)
    for c in range(2, 6):
        ws.cell(row=ROW_ACCENT, column=c).fill = accent_fill

    ws.row_dimensions[ROW_TITLE].height = 40
    ws.merge_cells(start_row=ROW_TITLE, start_column=2, end_row=ROW_TITLE, end_column=5)
    t = ws.cell(row=ROW_TITLE, column=2,
                value="NeoCalc IESS - Calculadora de Nutricion Parenteral Total Neonatal")
    t.font = title_font
    t.alignment = al_left

    ws.row_dimensions[ROW_SUBTITLE].height = 22
    ws.merge_cells(start_row=ROW_SUBTITLE, start_column=2, end_row=ROW_SUBTITLE, end_column=5)
    s = ws.cell(row=ROW_SUBTITLE, column=2,
                value="Portal NeoCalc IESS | Calculadora clinica interactiva")
    s.font = subtitle_font
    s.alignment = al_left

    # ══════════════════════════════════════════════════════════════
    # SPACER ROWS
    # ══════════════════════════════════════════════════════════════
    for sp in (ROW_SP0, ROW_SP1, ROW_SP2, ROW_SP3, ROW_SP4, ROW_SP5,
               ROW_SP6, ROW_SP7, ROW_SP8):
        ws.row_dimensions[sp].height = 6

    # ══════════════════════════════════════════════════════════════
    # HELPERS
    # ══════════════════════════════════════════════════════════════
    def write_section(row, text, fill=section_fill):
        ws.merge_cells(start_row=row, start_column=2, end_row=row, end_column=5)
        ws.row_dimensions[row].height = 28
        cell = ws.cell(row=row, column=2, value=text)
        cell.font = section_font
        cell.fill = fill
        cell.alignment = al_left
        for col in range(2, 6):
            ws.cell(row=row, column=col).fill = fill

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
            for cc in (c_lbl, c_uni, c_not):
                cc.border = thin_border
            c_uni.font = unit_font
            c_not.font = note_font

        elif rtype == "HEADER_VAL":
            ws.row_dimensions[row].height = 26
            c_lbl.font = label_font
            c_val.font = header_val_font
            c_val.fill = header_fill
            c_val.alignment = al_left if isinstance(val, str) else al_right
            c_uni.font = unit_font
            c_not.font = note_font
            for cc in (c_lbl, c_val, c_uni, c_not):
                cc.border = thin_border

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
        elif unit == "kg":
            c_val.number_format = "0.000"
        elif unit in ("mL", "mL/h", "mL/dia", "mEq/kg/dia", "mmol/kg/dia",
                       "mg/kg/dia", "ug/kg/dia", "UI", "mOsm/L",
                       "mg/kg/min", "kcal/kg/d", "mEq/L + mmol/L"):
            c_val.number_format = "0.00"
        elif unit == "-":
            c_val.number_format = "0.00"

    # ══════════════════════════════════════════════════════════════
    # SECTION 1: DATOS DEL PACIENTE
    # ══════════════════════════════════════════════════════════════
    write_section(ROW_SEC1, "1. DATOS DEL PACIENTE")

    write_row(ROW_NOMBRE, "HEADER_VAL", "Nombre Completo", "LIAM LLAGSHA", "", "")
    write_row(ROW_EPN,    "HEADER_VAL", "Edad Posnatal", 3, "dias", "")
    write_row(ROW_FECHA,  "HEADER_VAL", "Fecha de Registro", "=TODAY()", "", "")

    # ══════════════════════════════════════════════════════════════
    # SECTION 2: REQUERIMIENTOS HIDRICOS Y MACRONUTRIENTES
    # ══════════════════════════════════════════════════════════════
    write_section(ROW_SEC2, "2. REQUERIMIENTOS HIDRICOS Y MACRONUTRIENTES")

    write_row(ROW_PESO,     "INPUT", "Peso de Calculo",                   1.5,  "kg",         "[Editable] Peso del neonato")
    write_row(ROW_LIQ,      "INPUT", "Liquidos Totales",                  160,  "mL/kg/dia",  "[Editable] Meta hidrica del paciente")
    write_row(ROW_DA,       "INPUT", "% Dextrosa (D/A) en liquidos totales", 10, "%",         "[Editable] Concentracion de D/A prescrita")
    write_row(ROW_AA_GOAL,  "INPUT", "Proteinas / Aminoacidos",           3.0,  "g/kg/dia",   "[Editable] Meta proteica")
    write_row(ROW_AA_CONC,  "INPUT", "Concentracion de Aminoacidos stock", 15,  "%",          "[Editable] Concentracion stock: 10 o 15%")
    write_row(ROW_LIP_GOAL, "INPUT", "Lipidos (g/kg/d)",                  3.0,  "g/kg/dia",   "[Editable] Meta de lipidos")
    write_row(ROW_LIP_CONC, "INPUT", "Concentracion de Lipidos stock",    20,   "%",          "[Editable] Concentracion stock: 10 o 20%")
    write_row(ROW_PURGA,    "INPUT", "Volumen Excedente NPT (Purga)",     40,   "mL",         "[Editable] Volumen adicional para purgar lineas")

    # ══════════════════════════════════════════════════════════════
    # SECTION 3: APORTES ENTERALES
    # ══════════════════════════════════════════════════════════════
    write_section(ROW_SEC3, "3. APORTES ENTERALES Y OTROS LIQUIDOS (FUERA DE NPT)")

    write_row(ROW_LM,       "INPUT", "Leche Materna (LM)",               0,    "mL/dia",     "[Editable] Volumen LM en 24h")
    write_row(ROW_FORMULA,  "INPUT", "Formula Lactea",                    0,    "mL/dia",     "[Editable] Volumen Formula en 24h")
    write_row(ROW_FORM_CAL, "INPUT", "Calorias Formula Lactea",           24,   "kcal/oz",    "[Editable] Aporte calorico de la formula")
    write_row(ROW_OTROS,    "INPUT", "Otros Liquidos / Medicamentos",     10.4, "mL/dia",     "[Editable] Volumen por medicamentos/infusiones")

    # ══════════════════════════════════════════════════════════════
    # SECTION 4: ELECTROLITOS Y MICRONUTRIENTES
    # ══════════════════════════════════════════════════════════════
    write_section(ROW_SEC4, "4. ELECTROLITOS Y MICRONUTRIENTES")

    write_row(ROW_NA,  "INPUT", "Sodio (NaCl)",                   3.0,  "mEq/kg/dia",  "[Editable] Meta de Sodio")
    write_row(ROW_ACNA,"INPUT", "Acetato de Sodio",               0.0,  "mEq/kg/dia",  "[Editable] Sodio como Acetato")
    write_row(ROW_K,   "INPUT", "Potasio total (KCl)",            2.0,  "mEq/kg/dia",  "[Editable] Meta de Potasio")
    write_row(ROW_P,   "INPUT", "Fosforo (KPO4)",                 0.0,  "mmol/kg/dia", "[Editable] Meta de Fosforo (Fosfato Potasico)")
    write_row(ROW_CA,  "INPUT", "Calcio (Gluconato al 10%)",      200,  "mg/kg/dia",   "[Editable] Rango: 100 - 400 mg/kg/d")
    write_row(ROW_MG,  "INPUT", "Magnesio (Sulfato al 20%)",      40,   "mg/kg/dia",   "[Editable] Rango: 30 - 60 mg/kg/d")
    write_row(ROW_VIT, "INPUT", "Vitaminas (M.V.I. Pediatric)",   1000, "UI/dia",      "[Editable] Rango: 1000 - 1500 UI/d")
    write_row(ROW_OLI, "INPUT", "Oligoelementos (MTE-4)",         400,  "ug/kg/dia",   "[Editable] Rango: 100 - 400 ug/kg/d")

    # ══════════════════════════════════════════════════════════════
    # SECTION 5: VOLUMENES INTERMEDIOS CALCULADOS
    # ══════════════════════════════════════════════════════════════
    write_section(ROW_SEC5, "5. VOLUMENES Y PARAMETROS INTERMEDIOS CALCULADOS", calc_sec_fill)

    write_row(ROW_LIQ_TOT,  "CALCULATED", "Liquidos Totales del Paciente",
              f"=C{ROW_PESO}*C{ROW_LIQ}", "mL/dia",
              "Formula: Peso * Liq.Totales")
    write_row(ROW_VOL_LIP,  "CALCULATED", "Volumen de Lipidos en 24h",
              f"=C{ROW_PESO}*C{ROW_LIP_GOAL}*IF(C{ROW_LIP_CONC}=20,5,10)", "mL/dia",
              "Factor 5 si es 20%, 10 si es 10%")
    write_row(ROW_VOL_ENT,  "CALCULATED", "Volumen Enteral y No NPT Total",
              f"=C{ROW_OTROS}+C{ROW_FORMULA}+C{ROW_LM}+C{ROW_VOL_LIP}", "mL/dia",
              "LM + Formula + Otros + Lipidos")
    write_row(ROW_VR,       "CALCULATED", "Volumen Remanente NPT (en Bolsa)",
              f"=MAX(0,C{ROW_LIQ_TOT}-C{ROW_VOL_ENT})", "mL/dia",
              "Volumen neto de la solucion NPT")
    write_row(ROW_CONST,    "CALCULATED", "Constante de Excedente (Surplus Constant)",
              f"=IF(C{ROW_VR}>0,(C{ROW_VR}+C{ROW_PURGA})/C{ROW_VR},0)", "-",
              "Factor de escala para la bolsa")
    write_row(ROW_VOL_PREP, "CALCULATED", "Volumen NPT Total Preparado (con Excedente)",
              f"=C{ROW_VR}+C{ROW_PURGA}", "mL",
              "Volumen total a preparar en farmacia")

    # ══════════════════════════════════════════════════════════════
    # SECTION 6: RECETA DE PREPARACION
    # ══════════════════════════════════════════════════════════════
    write_section(ROW_SEC6, "6. RECETA DE PREPARACION DE NPT (BOLSA EN FARMACIA)")

    write_row(ROW_LIPO,  "CALCULATED", "Lipofundin (Infusion Separada)",
              f"=C{ROW_VOL_LIP}", "mL", "Lipidos en infusion separada 24h")
    write_row(ROW_AMINO, "CALCULATED", "Aminoplasmal (AA)",
              f"=C{ROW_PESO}*C{ROW_AA_GOAL}*IF(C{ROW_AA_CONC}=15,6.6,10)*C{ROW_CONST}", "mL",
              "Aporte proteico en la bolsa")
    write_row(ROW_NACL,  "CALCULATED", "NaCl al 20% (Sodio)",
              f"=(C{ROW_PESO}*C{ROW_NA}/3.5)*C{ROW_CONST}", "mL",
              "NaCl 20% aporta 3.5 mEq/mL")
    write_row(ROW_ACNA_V,"CALCULATED", "Acetato de Sodio",
              f"=(C{ROW_PESO}*C{ROW_ACNA}/2)*C{ROW_CONST}", "mL",
              "Acetato de Na aporta 2 mEq/mL")
    write_row(ROW_KPO4,  "CALCULATED", "KPO4 (Fosforo)",
              f"=(C{ROW_PESO}*C{ROW_P}/3)*C{ROW_CONST}", "mL",
              "Aporta 3 mmol/mL P y 4.4 mEq/mL K")
    write_row(ROW_KCL,   "CALCULATED", "KCl al 20% (Potasio Neto)",
              f"=(C{ROW_PESO}*MAX(0,C{ROW_K}-C{ROW_P}*1.4667)/2)*C{ROW_CONST}", "mL",
              "Deduce potasio aportado por KPO4 (KCl=2 mEq/mL)")
    write_row(ROW_GLUCA, "CALCULATED", "Gluconato de Calcio al 10%",
              f"=(C{ROW_PESO}*C{ROW_CA}/100)*C{ROW_CONST}", "mL",
              "Gluconato Ca 10% aporta 0.465 mEq/mL Ca")
    write_row(ROW_MGSO4, "CALCULATED", "Sulfato de Magnesio al 20%",
              f"=(C{ROW_PESO}*C{ROW_MG}/200)*C{ROW_CONST}", "mL",
              "Sulfato Mg 20% aporta 1.62 mEq/mL Mg")
    write_row(ROW_MVI,   "CALCULATED", "MVI Pediatric (Vitaminas)",
              f"=(C{ROW_VIT}/3300)*C{ROW_VOL_PREP}", "mL",
              "Escalado sobre el volumen total preparado")
    write_row(ROW_MTE4,  "CALCULATED", "Oligoelementos (MTE-4)",
              f"=(C{ROW_PESO}*C{ROW_OLI}/1000)*C{ROW_CONST}", "mL",
              "Oligoelementos en la bolsa")
    write_row(ROW_HEP,   "CALCULATED", "Heparina Sodica",
              f"=C{ROW_VR}*0.5", "UI",
              "Dosis fija: 0.5 UI por mL de NPT neto")

    # ══════════════════════════════════════════════════════════════
    # SECTION 7: DEXTROSA ALLIGATION
    # ══════════════════════════════════════════════════════════════
    write_section(ROW_SEC7, "7. BALANCE Y DILUCION DE DEXTROSA (ALLIGATION)")

    write_row(ROW_V_REST, "CALCULATED", "Volumen Restante para Glucosa y Agua",
              f"=C{ROW_VOL_PREP}-SUM(C{ROW_AMINO}:C{ROW_MTE4})", "mL",
              "Espacio en bolsa para agua y dextrosa")
    write_row(ROW_C_REQ,  "CALCULATED", "Concentracion de Dextrosa Requerida",
              f"=IF(C{ROW_V_REST}>0,(C{ROW_VR}*C{ROW_DA})/C{ROW_V_REST},0)", "%",
              "Concentracion requerida en volumen restante")
    write_row(ROW_DA_LOW_V, "CALCULATED", "Volumen Dextrosa Concentracion Baja",
              f"=IF(C{ROW_VR}<=0,0,IF(C{ROW_C_REQ}<5,((10-C{ROW_C_REQ})/10)*C{ROW_V_REST},"
              f"IF(C{ROW_C_REQ}<10,((10-C{ROW_C_REQ})/5)*C{ROW_V_REST},"
              f"IF(C{ROW_C_REQ}<=50,((50-C{ROW_C_REQ})/40)*C{ROW_V_REST},C{ROW_V_REST}))))",
              "mL", "Volumen de diluyente base")
    write_row(ROW_DA_LOW_T, "CALCULATED", "Tipo Dextrosa Concentracion Baja",
              f'=IF(C{ROW_C_REQ}<5,"Agua Destilada Esteril",'
              f'IF(C{ROW_C_REQ}<10,"D/A al 5%",'
              f'IF(C{ROW_C_REQ}<=50,"D/A al 10%","D/A al 50%")))',
              "-", "Etiqueta del diluyente base")
    write_row(ROW_DA_HI_V, "CALCULATED", "Volumen Dextrosa Concentracion Alta",
              f"=IF(C{ROW_VR}<=0,0,IF(C{ROW_C_REQ}<5,C{ROW_V_REST}-C{ROW_DA_LOW_V},"
              f"IF(C{ROW_C_REQ}<10,C{ROW_V_REST}-C{ROW_DA_LOW_V},"
              f"IF(C{ROW_C_REQ}<=50,C{ROW_V_REST}-C{ROW_DA_LOW_V},0))))",
              "mL", "Volumen de dextrosa de ajuste")
    write_row(ROW_DA_HI_T, "CALCULATED", "Tipo Dextrosa Concentracion Alta",
              f'=IF(C{ROW_C_REQ}<5,"D/A al 10%",'
              f'IF(C{ROW_C_REQ}<10,"D/A al 10%",'
              f'IF(C{ROW_C_REQ}<=50,"D/A al 50%","Exceso Dextrosa")))',
              "-", "Etiqueta de dextrosa de ajuste")
    write_row(ROW_TOT_BAG, "TOTAL", "Volumen Final de Bolsa Preparado",
              f"=SUM(C{ROW_AMINO}:C{ROW_MTE4})+C{ROW_DA_LOW_V}+C{ROW_DA_HI_V}", "mL",
              "Debe ser igual a Volumen NPT Total Preparado")

    # ══════════════════════════════════════════════════════════════
    # SECTION 8: VELOCIDADES DE INFUSION
    # ══════════════════════════════════════════════════════════════
    write_section(ROW_SEC8, "8. VELOCIDADES DE INFUSION (BOMBA)")

    write_row(ROW_RATE_NPT, "CALCULATED", "Velocidad de Solucion Binaria NPT",
              f"=C{ROW_VR}/24", "mL/h",
              "Velocidad de infusion para bomba de NPT")
    write_row(ROW_RATE_LIP, "CALCULATED", "Velocidad de Solucion de Lipidos",
              f"=C{ROW_VOL_LIP}/24", "mL/h",
              "Velocidad de infusion para bomba de lipidos")
    write_row(ROW_RATE_TOT, "TOTAL", "Velocidad de Infusion Total",
              f"=C{ROW_RATE_NPT}+C{ROW_RATE_LIP}", "mL/h",
              "Flujo intravenoso total del paciente")

    # ══════════════════════════════════════════════════════════════
    # SECTION 9: SEGURIDAD CLINICA
    # ══════════════════════════════════════════════════════════════
    write_section(ROW_SEC9, "9. SEGURIDAD CLINICA Y ADECUACION NUTRICIONAL", calc_sec_fill)

    # VIG
    vig_alarm = (
        f'=IF(OR(C{ROW_VIG}<4,C{ROW_VIG}>12),'
        f'"Fuera de rango (4-12)","Seguro (4-12)")'
    )
    write_row(ROW_VIG, "CALCULATED", "Aporte Glucosa (VIG Real)",
              f"=(C{ROW_VR}*C{ROW_DA})/(144*C{ROW_PESO})", "mg/kg/min", vig_alarm)

    # Calories
    kcal_alarm = (
        f'=IF(OR(C{ROW_KCAL}<80,C{ROW_KCAL}>120),'
        f'"Fuera de rango (80-120)","Seguro (80-120)")'
    )
    write_row(ROW_KCAL, "CALCULATED", "Calorias Totales Reales",
              f"=((C{ROW_VR}*(C{ROW_DA}/100)*4)"
              f"+(C{ROW_VOL_LIP}*11/IF(C{ROW_LIP_CONC}=20,5,10))"
              f"+((C{ROW_PESO}*C{ROW_AA_GOAL})*4)"
              f"+((C{ROW_FORMULA}*C{ROW_FORM_CAL})/30)"
              f"+(C{ROW_LM}*0.6666))/C{ROW_PESO}",
              "kcal/kg/d", kcal_alarm)

    # NPC:N
    npcn_alarm = (
        f'=IF(OR(C{ROW_NPCN}<100,C{ROW_NPCN}>200),'
        f'"Fuera de rango (100-200)","Seguro (100-200)")'
    )
    write_row(ROW_NPCN, "CALCULATED", "Relacion NPC:N",
              f"=IF(C{ROW_AA_GOAL}>0,"
              f"((C{ROW_VR}*(C{ROW_DA}/100)*4)"
              f"+(C{ROW_VOL_LIP}*11/IF(C{ROW_LIP_CONC}=20,5,10)))"
              f"/((C{ROW_PESO}*C{ROW_AA_GOAL})/6.25),0)",
              "NPC:N", npcn_alarm)

    # Osmolarity
    osm_alarm = (
        f'=IF(C{ROW_OSM}<900,'
        f'"Via Periferica permitida (<900)",'
        f'"Requiere Via Central (>=900)")'
    )
    write_row(ROW_OSM, "CALCULATED", "Osmolaridad Total de Mezcla",
              f"=C{ROW_DA}*50"
              f" + IF(C{ROW_VR}>0,"
              f" (((C{ROW_PESO}*C{ROW_AA_GOAL})/C{ROW_VR})*100*100)"
              f" + (((C{ROW_PESO}*(C{ROW_NA}+C{ROW_ACNA}))/(C{ROW_VR}/1000))*2)"
              f" + (((C{ROW_PESO}*(MAX(0,C{ROW_K}-C{ROW_P}*1.4667)+C{ROW_P}*1.4667))/(C{ROW_VR}/1000))*2)"
              f", 0)"
              f" + IF(C{ROW_VOL_PREP}>0,"
              f" ((C{ROW_GLUCA}*700)/C{ROW_VOL_PREP})"
              f" + ((C{ROW_MGSO4}*1620)/C{ROW_VOL_PREP})"
              f", 0)",
              "mOsm/L", osm_alarm)

    # Solubility
    sol_alarm = (
        f'=IF(C{ROW_SOLUB}<25,'
        f'"Mezcla Estable (<25)",'
        f'IF(C{ROW_SOLUB}<=35,'
        f'"Riesgo de precipitacion (25-35)",'
        f'"Alto Riesgo (No preparar >35)"))'
    )
    write_row(ROW_SOLUB, "CALCULATED", "Indice de Solubilidad Fosfocalcica",
              f"=IF(C{ROW_VOL_PREP}>0,"
              f"((C{ROW_GLUCA}*0.465)/(C{ROW_VOL_PREP}/1000))"
              f"+((C{ROW_KPO4}*3.0)/(C{ROW_VOL_PREP}/1000)),0)",
              "mEq/L + mmol/L", sol_alarm)

    # Make alarm note cells bold for safety rows
    for alarm_row in (ROW_VIG, ROW_KCAL, ROW_NPCN, ROW_OSM, ROW_SOLUB):
        ws.cell(row=alarm_row, column=5).font = alarm_font

    # ══════════════════════════════════════════════════════════════
    # CONDITIONAL FORMATTING (Osmolarity and Solubility)
    # ══════════════════════════════════════════════════════════════
    green_fill_cf  = PatternFill(start_color="E8F5E9", end_color="E8F5E9", fill_type="solid")
    green_font_cf  = Font(color="2E7D32", bold=True, name=FF, size=10)
    yellow_fill_cf = PatternFill(start_color="FFFDE7", end_color="FFFDE7", fill_type="solid")
    yellow_font_cf = Font(color="F57F17", bold=True, name=FF, size=10)
    red_fill_cf    = PatternFill(start_color="FFEBEE", end_color="FFEBEE", fill_type="solid")
    red_font_cf    = Font(color="C62828", bold=True, name=FF, size=10)

    osm_cell = f"C{ROW_OSM}"
    ws.conditional_formatting.add(osm_cell, CellIsRule(
        operator="lessThan", formula=["800"], stopIfTrue=True,
        fill=green_fill_cf, font=green_font_cf))
    ws.conditional_formatting.add(osm_cell, CellIsRule(
        operator="between", formula=["800", "899.99"], stopIfTrue=True,
        fill=yellow_fill_cf, font=yellow_font_cf))
    ws.conditional_formatting.add(osm_cell, CellIsRule(
        operator="greaterThanOrEqual", formula=["900"], stopIfTrue=True,
        fill=red_fill_cf, font=red_font_cf))

    sol_cell = f"C{ROW_SOLUB}"
    ws.conditional_formatting.add(sol_cell, CellIsRule(
        operator="lessThan", formula=["25"], stopIfTrue=True,
        fill=green_fill_cf, font=green_font_cf))
    ws.conditional_formatting.add(sol_cell, CellIsRule(
        operator="between", formula=["25", "35"], stopIfTrue=True,
        fill=yellow_fill_cf, font=yellow_font_cf))
    ws.conditional_formatting.add(sol_cell, CellIsRule(
        operator="greaterThan", formula=["35"], stopIfTrue=True,
        fill=red_fill_cf, font=red_font_cf))

    # ── Save ────────────────────────────────────────────────────
    file_path = os.path.join("hojas_de_calculo", "calculadora_npt_neonatal.xlsx")
    wb.save(file_path)
    print(f"Excel NPT successfully generated at: {file_path}")

if __name__ == "__main__":
    create_npt_excel()
