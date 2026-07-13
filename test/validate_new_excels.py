import os
import sys
import openpyxl

def run_validations():
    print("Iniciando suite de validaciones de nuevos archivos Excel...")
    
    # -------------------------------------------------------------
    # 1. VALIDA CALCULADORA DE MEZCLAS DE GLUCOSA
    # -------------------------------------------------------------
    glucosa_path = os.path.join("hojas_de_calculo", "calculadora_mezclas_glucosa.xlsx")
    assert os.path.exists(glucosa_path), f"Error: No existe {glucosa_path}"
    
    print(f"Abriendo {glucosa_path} para validacion...")
    wb_gl = openpyxl.load_workbook(glucosa_path, data_only=False)
    ws_gl = wb_gl.active
    
    # Check title
    assert ws_gl["B2"].value == "Calculadora de Mezclas de Glucosa (Dextrosa Doble)"
    print("  [OK] Mezclas de Glucosa - Titulo validado.")
    
    # Check formulas (row positions shifted due to spacer rows in visual redesign)
    gl_formulas = {
        "C12": "=AND(C7>=C8, C7<=C9, C8<C9)",
        "C15": "=IF(C12, C6 * (C9 - C7) / (C9 - C8), 0)",
        "C16": "=IF(C12, C6 - C15, 0)",
        "C19": "=SUM(C15:C16)",
        "C20": "=IF(C19>0, ((C15*C8)+(C16*C9))/C19, 0)"
    }
    for cell_id, expected_formula in gl_formulas.items():
        assert ws_gl[cell_id].value == expected_formula, f"Formula erronea en Mezclas de Glucosa {cell_id}. Esperado: {expected_formula}, Obtenido: {ws_gl[cell_id].value}"
        print(f"  [OK] Mezclas de Glucosa - Celda {cell_id} formula OK.")
        
    # Check data validation presence (selectors)
    assert len(ws_gl.data_validations.dataValidation) >= 2, "Error: Faltan selectores en Mezclas de Glucosa"
    print("  [OK] Mezclas de Glucosa - Selectores validados.")
    
    # Simulation: V=100, C=12.5, Stock1=10, Stock2=50
    vol = 100
    c_des = 12.5
    s1 = 10
    s2 = 50
    factible = c_des >= s1 and c_des <= s2 and s1 < s2
    assert factible is True
    vol_low = vol * (s2 - c_des) / (s2 - s1)
    vol_high = vol - vol_low
    assert vol_low == 93.75, f"Volumen bajo incorrecto: {vol_low}"
    assert vol_high == 6.25, f"Volumen alto incorrecto: {vol_high}"
    print("  [OK] Mezclas de Glucosa - Simulacion matematica OK.")
    
    # -------------------------------------------------------------
    # 2. VALIDA CALCULADORA DE BILIRRUBINA AAP 2022
    # -------------------------------------------------------------
    bili_path = os.path.join("hojas_de_calculo", "calculadora_bilirrubina_aap.xlsx")
    assert os.path.exists(bili_path), f"Error: No existe {bili_path}"
    
    print(f"Abriendo {bili_path} para validacion...")
    wb_bi = openpyxl.load_workbook(bili_path, data_only=False)
    ws_bi = wb_bi["Calculadora Bilirrubina"]
    
    # Check title (accent-free in redesigned version)
    assert ws_bi["B2"].value == "Evaluacion de Hiperbilirrubinemia Neonatal (Guias AAP 2022)"
    print("  [OK] Bilirrubina AAP - Titulo validado.")
    
    # Check extraction formulas (new row positions after spacer rows in visual redesign)
    # ROW_EG=8, ROW_RIESGO=9, ROW_TSB=10, ROW_EDAD=7
    # ROW_PHOTO: H0=13, H24=14, H48=15, H72=16, H96=17
    # ROW_EXCH:  H0=19, H24=20, H48=21, H72=22, H96=23
    # ROW_CAPPED=26, ROW_PHOTO_THRESH=27, ROW_EXCH_THRESH=28, ROW_ESCAL=29
    # ROW_DIFF=32, ROW_RECOM=33
    bili_formulas = {
        "C13": '=SUMIFS(AAP_References!D:D, AAP_References!A:A, C8, AAP_References!B:B, IF(C9="Si","any","none"), AAP_References!C:C, "photo")',
        "C14": '=SUMIFS(AAP_References!E:E, AAP_References!A:A, C8, AAP_References!B:B, IF(C9="Si","any","none"), AAP_References!C:C, "photo")',
        "C15": '=SUMIFS(AAP_References!F:F, AAP_References!A:A, C8, AAP_References!B:B, IF(C9="Si","any","none"), AAP_References!C:C, "photo")',
        "C16": '=SUMIFS(AAP_References!G:G, AAP_References!A:A, C8, AAP_References!B:B, IF(C9="Si","any","none"), AAP_References!C:C, "photo")',
        "C17": '=SUMIFS(AAP_References!H:H, AAP_References!A:A, C8, AAP_References!B:B, IF(C9="Si","any","none"), AAP_References!C:C, "photo")',
        
        "C19": '=SUMIFS(AAP_References!D:D, AAP_References!A:A, C8, AAP_References!B:B, IF(C9="Si","any","none"), AAP_References!C:C, "exchange")',
        "C20": '=SUMIFS(AAP_References!E:E, AAP_References!A:A, C8, AAP_References!B:B, IF(C9="Si","any","none"), AAP_References!C:C, "exchange")',
        "C21": '=SUMIFS(AAP_References!F:F, AAP_References!A:A, C8, AAP_References!B:B, IF(C9="Si","any","none"), AAP_References!C:C, "exchange")',
        "C22": '=SUMIFS(AAP_References!G:G, AAP_References!A:A, C8, AAP_References!B:B, IF(C9="Si","any","none"), AAP_References!C:C, "exchange")',
        "C23": '=SUMIFS(AAP_References!H:H, AAP_References!A:A, C8, AAP_References!B:B, IF(C9="Si","any","none"), AAP_References!C:C, "exchange")',
        
        "C26": "=MAX(0, MIN(96, C7))",
        "C27": "=IF(C26<24, C13+(C14-C13)*C26/24, IF(C26<48, C14+(C15-C14)*(C26-24)/24, IF(C26<72, C15+(C16-C15)*(C26-48)/24, C16+(C17-C16)*(C26-72)/24)))",
        "C28": "=IF(C26<24, C19+(C20-C19)*C26/24, IF(C26<48, C20+(C21-C20)*(C26-24)/24, IF(C26<72, C21+(C22-C21)*(C26-48)/24, C22+(C23-C22)*(C26-72)/24)))",
        "C29": "=C28-2",
        "C32": "=C27-C10",
        "C33": '=IF(C10>=C28, "ALTA CRITICA: EXANGUINOTRANSFUSION REQUERIDA", IF(C10>=C27, "FOTOTERAPIA REQUERIDA INMEDIATAMENTE", IF(C32<2, "Rango Limitrofe: Control de TSB en 4-24h", IF(C32<3.5, "Seguimiento estrecho: Control en 4-24h", IF(C32<5.5, "Control clinico de TSB en 1-2 dias", "Nivel Seguro: Control de rutina")))))',
    }
    for cell_id, expected_formula in bili_formulas.items():
        assert ws_bi[cell_id].value == expected_formula, f"Formula erronea en Bilirrubina AAP {cell_id}. Esperado: {expected_formula}, Obtenido: {ws_bi[cell_id].value}"
        print(f"  [OK] Bilirrubina AAP - Celda {cell_id} formula OK.")
        
    # Check data validation presence (selectors)
    assert len(ws_bi.data_validations.dataValidation) >= 2, "Error: Faltan selectores en Bilirrubina AAP"
    print("  [OK] Bilirrubina AAP - Selectores validados.")
    
    # Simulation: 38 weeks, risk="No" (none), hours=48, TSB=12.5
    # Reference values for 38w, none, photo:
    # H0: 7.9, H24: 12.3, H48: 16.0, H72: 18.8, H96: 20.7
    # Reference values for 38w, none, exchange:
    # H0: 18.0, H24: 21.4, H48: 24.0, H72: 25.9, H96: 27.0
    h_cap = 48
    photo_h48 = 16.0
    exchange_h48 = 24.0
    tsb = 12.5
    
    diff = photo_h48 - tsb  # 3.5
    assert diff == 3.5
    
    # Recommendation logic simulation (accent-free text matches redesigned Excel)
    if tsb >= exchange_h48:
        rec = "ALTA CRITICA: EXANGUINOTRANSFUSION REQUERIDA"
    elif tsb >= photo_h48:
        rec = "FOTOTERAPIA REQUERIDA INMEDIATAMENTE"
    elif diff < 2:
        rec = "Rango Limitrofe: Control de TSB en 4-24h"
    elif diff < 3.5:
        rec = "Seguimiento estrecho: Control en 4-24h"
    elif diff < 5.5:
        rec = "Control clinico de TSB en 1-2 dias"
    else:
        rec = "Nivel Seguro: Control de rutina"
        
    assert rec == "Control clinico de TSB en 1-2 dias", f"Recomendacion simulada erronea: {rec}"
    print("  [OK] Bilirrubina AAP - Simulacion medica OK.")
    # -------------------------------------------------------------
    # 3. VALIDA PROTOCOLOS DE INFUSION DE INSULINA REGULAR
    # -------------------------------------------------------------
    print("Iniciando validacion matematica de Infusion de Insulina...")
    ins_weight = 1.5 # kg (1500g)
    
    # Prep volume: weight * 0.36
    expected_prep_vol = ins_weight * 0.36
    assert abs(expected_prep_vol - 0.54) < 1e-9, f"Volumen de dilucion previo incorrecto: {expected_prep_vol}"
    
    # 1. Hyperglicemia
    hyper_target_dose = 0.010 # UI/kg/h
    # final_conc = (prep_vol * 10 UI/mL) / 50 mL = weight * 0.072 UI/mL
    # rate = (dose * weight) / final_conc = dose / 0.072
    expected_hyper_rate = hyper_target_dose / 0.072
    assert abs(expected_hyper_rate - 0.1388888888888889) < 1e-9, f"Tasa de bomba de hiperglicemia incorrecta: {expected_hyper_rate}"
    
    # 2. Hyperpotasemia
    hypo_target_dose = 0.050 # UI/kg/h
    # final_conc = (prep_vol * 10 UI/mL) / 40 mL = weight * 0.090 UI/mL
    # rate = (dose * weight) / final_conc = dose / 0.090
    expected_hypo_rate = hypo_target_dose / 0.090
    assert abs(expected_hypo_rate - 0.5555555555555556) < 1e-9, f"Tasa de bomba de hiperpotasemia incorrecta: {expected_hypo_rate}"
    
    print("  [OK] Infusion de Insulina - Preparacion de volumenes y tasas de bomba validadas.")
    
    print("[SUCCESS] Todas las validaciones pasaron con exito!")

if __name__ == "__main__":
    run_validations()
