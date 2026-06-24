import fitz
import sys

doc = fitz.open("ARCHIVOS/NeoFax_Micromedex_2026_Collection_of_Neonatal_Drug_Monographs.pdf")

# Common neonatal drugs and their approximate pages
drugs_to_find = [
    "Ampicillin", "Gentamicin", "Caffeine Citrate", "Caffeine",
    "Vancomycin", "Furosemide", "Phenobarbital", "Morphine",
    "Dopamine", "Dobutamine", "Ibuprofen", "Indomethacin",
    "Dexamethasone", "Hydrocortisone", "Midazolam",
    "Prostaglandin", "Sodium Bicarbonate", "Calcium Gluconate",
    "Surfactant", "Vitamin K", "Adenosine",
]

found = {}
for i in range(len(doc)):
    text = doc[i].get_text()
    for d in drugs_to_find:
        if d.lower() in text.lower() and d not in found:
            if "neonatal drug monograph" in text.lower() or text.strip().startswith(d):
                found[d] = i

for drug, page in sorted(found.items(), key=lambda x: x[1]):
    text = ""
    for i in range(page, min(page + 3, len(doc))):
        text += doc[i].get_text()
    
    # Clean text
    text = text.replace("\u03b2", "beta")
    text = text.replace("\u2265", ">=")
    text = text.replace("\u2264", "<=")
    text = text.replace("\u2192", "->")
    text = text.replace("\u2022", "*")
    
    # Find dosing section
    lines = text.split("\n")
    dosing = []
    capture = False
    for line in lines:
        l = line.strip()
        if l.lower().startswith("dose") or l.lower().startswith("dosing"):
            capture = True
        if capture and (l.startswith("Uses") or l.startswith("References") or l.startswith("Disclaimer") or l.startswith("Boxed Warning")):
            if len(dosing) > 3:
                break
        if capture:
            dosing.append(l)
    
    print(f"\n===== {drug} (page {page}) =====")
    print("\n".join(dosing[:60]))
    print("---")
