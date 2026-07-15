import os
import sys
import openpyxl

def run_excel_validation():
    file_path = os.path.join("hojas_de_calculo", "calculadora_npt_neonatal.xlsx")
    if not os.path.exists(file_path):
        print(f"Error: El archivo Excel no existe en {file_path}")
        sys.exit(1)
        
    print(f"Abriendo {file_path} para validación estructural...")
    wb = openpyxl.load_workbook(file_path, data_only=False)
    ws = wb.active
    
    # 1. Verify sheet title
    title_cell = ws["B2"].value
    expected_title = "NeoCalc IESS - Calculadora de Nutricion Parenteral Total Neonatal"
    assert title_cell == expected_title, f"Titulo invalido. Esperado: '{expected_title}', Obtido: '{title_cell}'"
    print("[OK] Titulo de la hoja validado.")
    
    # 2. Map of expected formulas for calculated cells (updated with new spacer rows)
    expected_formulas = {
        "C37": "=C11*C12",
        "C38": "=C11*C16*IF(C17=20,5,10)",
        "C39": "=C24+C22+C21+C38",
        "C40": "=MAX(0,C37-C39)",
        "C41": "=IF(C40>0,(C40+C18)/C40,0)",
        "C42": "=C40+C18",
        "C45": "=C38",
        "C46": "=C11*C14*IF(C15=15,6.6,10)*C41",
        "C47": "=(C11*C27/3.5)*C41",
        "C48": "=(C11*C28/2)*C41",
        "C49": "=(C11*C30/3)*C41",
        "C50": "=(C11*MAX(0,C29-C30*1.4667)/2)*C41",
        "C51": "=(C11*C31/100)*C41",
        "C52": "=(C11*C32/200)*C41",
        "C53": "=(C33/3300)*C42",
        "C54": "=(C11*C34/1000)*C41",
        "C55": "=C40*0.5",
        "C58": "=C42-SUM(C46:C54)",
        "C59": "=IF(C58>0,(C40*C13)/C58,0)",
        "C60": "=IF(C40<=0,0,IF(C59<5,((10-C59)/10)*C58,IF(C59<10,((10-C59)/5)*C58,IF(C59<=50,((50-C59)/40)*C58,C58))))",
        "C61": '=IF(C59<5,"Agua Destilada Esteril",IF(C59<10,"D/A al 5%",IF(C59<=50,"D/A al 10%","D/A al 50%")))',
        "C62": "=IF(C40<=0,0,IF(C59<5,C58-C60,IF(C59<10,C58-C60,IF(C59<=50,C58-C60,0))))",
        "C63": '=IF(C59<5,"D/A al 10%",IF(C59<10,"D/A al 10%",IF(C59<=50,"D/A al 50%","Exceso Dextrosa")))',
        "C64": "=SUM(C46:C54)+C60+C62",
        "C67": "=C40/24",
        "C68": "=C38/24",
        "C69": "=C67+C68",
        "C72": "=(C40*C13)/(144*C11)",
        "C73": "=((C40*(C13/100)*4)+(C38*11/IF(C17=20,5,10))+((C11*C14)*4)+((C22*C23)/30)+(C21*0.6666))/C11",
        "C74": "=IF(C14>0,((C40*(C13/100)*4)+(C38*11/IF(C17=20,5,10)))/((C11*C14)/6.25),0)",
        "C75": "=C13*50 + IF(C40>0, (((C11*C14)/C40)*100*100) + (((C11*(C27+C28))/(C40/1000))*2) + (((C11*(MAX(0,C29-C30*1.4667)+C30*1.4667))/(C40/1000))*2), 0) + IF(C42>0, ((C51*700)/C42) + ((C52*1620)/C42), 0)",
        "C76": "=IF(C42>0,((C51*0.465)/(C42/1000))+((C49*3.0)/(C42/1000)),0)",
    }
    
    print("Validando formulas de Excel...")
    for cell_id, expected_formula in expected_formulas.items():
        actual_value = ws[cell_id].value
        assert actual_value == expected_formula, f"Formula erronea en {cell_id}. Esperado: '{expected_formula}', Obtido: '{actual_value}'"
        print(f"  - Celda {cell_id}: OK ('{actual_value}')")
        
    print("[OK] Todas las formulas estructurales coinciden al 100% con la logica del proyecto.")
    
    # 3. Simulate Excel calculations in Python for a standard test case
    # Inputs:
    weight = 1.5            # C11
    liq_tot = 150           # C12
    pct_da = 10             # C13
    aa_target = 1.5         # C14
    aa_conc = 10            # C15
    lipids_target = 2       # C16
    lip_conc = 20           # C17
    surplus = 0             # C18
    lm = 0                  # C21
    formula = 0             # C22
    formula_cal = 20        # C23
    otros = 0               # C24
    
    na_target = 3           # C27
    ac_na_target = 0        # C28
    k_target = 2            # C29
    p_target = 1            # C30
    ca_target = 200         # C31
    mg_target = 5           # C32
    mvi_target = 1          # C33
    mte4_target = 0.2       # C34
    
    # Python Simulation of Excel Formulas:
    total_fluids = weight * liq_tot                                 # C37
    lipids_factor = 5 if lip_conc == 20 else 10
    lipids_vol = weight * lipids_target * lipids_factor             # C38
    total_no_npt = otros + formula + lm + lipids_vol                # C39
    vr = max(0, total_fluids - total_no_npt)                        # C40
    constante = (vr + surplus) / vr if vr > 0 else 0                # C41
    prepared_vol = vr + surplus                                     # C42
    
    # Volúmenes receta:
    lipids_recipe = lipids_vol                                      # C45
    aa_factor = 6.6 if aa_conc == 15 else 10
    aa_vol = weight * aa_target * aa_factor * constante             # C46
    na_vol = (weight * na_target / 3.5) * constante                 # C47
    ac_na_vol = (weight * ac_na_target / 2) * constante             # C48
    kpo4_vol = (weight * p_target / 3.0) * constante                # C49
    net_k = max(0, k_target - p_target * 1.4667)
    k_vol = (weight * net_k / 2) * constante                        # C50
    ca_vol = (weight * ca_target / 100) * constante                 # C51
    mg_vol = (weight * mg_target / 200) * constante                 # C52
    mvi_vol = (mvi_target / 3300) * prepared_vol                    # C53
    mte4_vol = (weight * mte4_target / 1000) * constante            # C54
    heparin = vr * 0.5                                              # C55
    
    sum_added_vol = aa_vol + na_vol + ac_na_vol + kpo4_vol + k_vol + ca_vol + mg_vol + mvi_vol + mte4_vol
    v_remaining = prepared_vol - sum_added_vol                      # C58
    c_req = (vr * pct_da) / v_remaining if v_remaining > 0 else 0   # C59
    
    # Alligation
    if c_req < 5:
        da_low_vol = ((10 - c_req) / 10) * v_remaining
        da_high_vol = v_remaining - da_low_vol
    elif c_req < 10:
        da_low_vol = ((10 - c_req) / 5) * v_remaining
        da_high_vol = v_remaining - da_low_vol
    elif c_req <= 50:
        da_low_vol = ((50 - c_req) / 40) * v_remaining
        da_high_vol = v_remaining - da_low_vol
    else:
        da_low_vol = v_remaining
        da_high_vol = 0
        
    final_bag = sum_added_vol + da_low_vol + da_high_vol            # C64
    
    # Rates
    rate_npt = vr / 24                                              # C67
    rate_lipids = lipids_vol / 24                                   # C68
    rate_total = rate_npt + rate_lipids                             # C69
    
    # Safety Metrics
    vig = (vr * pct_da) / (144 * weight)                            # C72
    
    # Calories
    hc_cal = (vr * (pct_da / 100)) * 4
    lipids_cal = lipids_vol * 11 / lipids_factor
    protein_cal = (weight * aa_target) * 4
    formula_cal_tot = (formula * formula_cal) / 30
    lm_cal_tot = lm * 0.6666
    total_cal = (hc_cal + lipids_cal + protein_cal + formula_cal_tot + lm_cal_tot) / weight # C73
    
    # NPC:N
    npc = hc_cal + lipids_cal
    nitrogen = (weight * aa_target) / 6.25
    npc_n = npc / nitrogen if nitrogen > 0 else 0                    # C74
    
    # Osmolaridad
    dextrose_osm = pct_da * 50
    aa_pct = ((weight * aa_target) / vr) * 100 if vr > 0 else 0
    aa_osm = aa_pct * 100
    na_osm = (((weight * (na_target + ac_na_target)) / (vr / 1000)) * 2) if vr > 0 else 0
    k_osm = (((weight * (k_target)) / (vr / 1000)) * 2) if vr > 0 else 0
    ca_osm = (ca_vol * 700) / prepared_vol if prepared_vol > 0 else 0
    mg_osm = (mg_vol * 1620) / prepared_vol if prepared_vol > 0 else 0
    osm = dextrose_osm + aa_osm + na_osm + k_osm + ca_osm + mg_osm   # C75
    
    # Solubilidad
    v_npt_l = prepared_vol / 1000
    ca_conc = (ca_vol * 0.465) / v_npt_l if v_npt_l > 0 else 0
    p_conc = (kpo4_vol * 3.0) / v_npt_l if v_npt_l > 0 else 0
    sol = ca_conc + p_conc                                          # C76
    
    assert vr == 210, f"Simulated VR error: {vr}"
    assert abs(kpo4_vol - 0.50) < 0.01, f"Simulated KPO4 vol error: {kpo4_vol}"
    assert abs(k_vol - 0.40) < 0.01, f"Simulated KCl vol error: {k_vol}"
    assert rate_npt == 8.75, f"Simulated NPT rate error: {rate_npt}"
    assert rate_lipids == 0.625, f"Simulated Lipids rate error: {rate_lipids}"
    assert rate_total == 9.375, f"Simulated Total rate error: {rate_total}"
    assert abs(vig - 9.72) < 0.02, f"Simulated VIG error: {vig}"
    assert abs(sol - 13.79) < 0.05, f"Simulated Solubility error: {sol}"
    
    print("[OK] Simulacion matematica de las formulas de Excel coincide perfectamente con los tests JS de NPT.")
    print("[SUCCESS] Validacion de Excel exitosa!")

if __name__ == "__main__":
    run_excel_validation()
