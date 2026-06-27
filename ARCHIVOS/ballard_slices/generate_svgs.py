"""Generate crisp SVG illustrations for all Ballard score criteria."""
import os, math

OUT = os.path.join(os.path.dirname(__file__), "semantic")

W, H = 120, 120
CX, CY = W/2, H/2

ARC = 'M {x1} {y1} A {rx} {ry} 0 0 1 {x2} {y2}'

def tag(name, attrs, content=""):
    a = " ".join(f'{k}="{v}"' for k, v in attrs.items())
    return f"<{name} {a}>{content}</{name}>"

def svg_body(inner):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="120" height="120">
<style>
  .b {{ fill: none; stroke: #1e293b; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }}
  .bf {{ fill: #1e293b; }}
  .f {{ fill: none; stroke: #475569; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 3,3; }}
  .r {{ fill: none; stroke: #94a3b8; stroke-width: 1; }}
</style>
<g transform="translate(0,0)">{inner}</g></svg>'''

def line(x1,y1,x2,y2, cls="b", cx=0,cy=0):
    if cx or cy:
        return tag("line", {"class":cls, "x1":x1+cx,"y1":y1+cx,"x2":x2+cx,"y2":y2+cx})
    return tag("line", {"class":cls, "x1":x1,"y1":y1,"x2":x2,"y2":y2})

def circle(cx,cy,r, cls="bf"):
    return tag("circle", {"class":cls, "cx":cx,"cy":cy,"r":r})

def path(d, cls="b"):
    return tag("path", {"class":cls, "d":d})

def arc(x1,y1,rx,ry,x2,y2, cls="b"):
    return path(ARC.format(x1=x1,y1=y1,rx=rx,ry=ry,x2=x2,y2=y2), cls)

def dot(x,y,r=3, cls="bf"):
    return circle(x,y,r, cls)

# ── Postura (0–4) ──────────────────────────────────────────
# Baby supine: head circle + oval body + limbs
def postura(v):
    head = tag("circle", {"class":"b", "cx":60,"cy":22,"r":12})
    body = tag("ellipse", {"class":"b", "cx":60,"cy":56,"rx":14,"ry":22})
    items = [head, body]
    # arms & legs: angle from extended (0) to fully flexed (4)
    arm_angles = [0, 20, 40, 65, 85]
    leg_angles = [0, 15, 35, 60, 80]
    arm_lens = [(34,32), (32,28), (28,24), (22,18), (16,14)]
    aa = arm_angles[v]
    la = leg_angles[v]
    al, ar = arm_lens[v]
    r1 = math.radians(-180+aa)
    r2 = math.radians(-aa)
    r3 = math.radians(-180+la)
    r4 = math.radians(-la-20)
    # left arm
    x1 = 60 - 14*math.cos(math.radians(20))
    y1 = 56 - 14*math.sin(math.radians(20))
    items.append(line(x1, y1, x1+al*math.cos(r1), y1+al*math.sin(r1)))
    # right arm
    x2 = 60 + 14*math.cos(math.radians(20))
    y2 = 56 - 14*math.sin(math.radians(20))
    items.append(line(x2, y2, x2+ar*math.cos(r2), y2+ar*math.sin(r2)))
    # left leg
    x3 = 60 - 10*math.cos(math.radians(15))
    y3 = 56+22
    items.append(line(x3, y3, x3+30*math.cos(r3), y3+30*math.sin(r3)))
    # right leg
    x4 = 60 + 10*math.cos(math.radians(15))
    y4 = 56+22
    items.append(line(x4, y4, x4+30*math.cos(r4), y4+30*math.sin(r4)))
    return svg_body("\n".join(items))

# ── Square Window (wrist) −1 to 4 ─────────────────────────
# Forearm horizontal, hand at varying angle
def ventana(v):
    angles = { -1: 110, 0: 90, 1: 60, 2: 45, 3: 30, 4: 0 }
    deg = angles[v]
    # forearm: horizontal line from left
    items = [line(15, CY, 60, CY), circle(60, CY, 3)]
    # hand from wrist at angle
    r = math.radians(-deg)
    hlen = 35
    xh = 60 + hlen * math.cos(r)
    yh = CY + hlen * math.sin(r)
    items.append(line(60, CY, xh, yh))
    items.append(dot(xh, yh))
    # angle arc indicator
    if deg > 5:
        rr = 18
        a1 = math.radians(0)
        a2 = math.radians(-deg)
        d = f"M {60+rr*math.cos(a1)} {CY+rr*math.sin(a1)} A {rr} {rr} 0 0 1 {60+rr*math.cos(a2)} {CY+rr*math.sin(a2)}"
        items.append(path(d, "f"))
    items.append(tag("text", {"x":90,"y":20,"font-size":11,"font-weight":"bold","fill":"#475569","font-family":"sans-serif"}, f"{deg}°"))
    return svg_body("\n".join(items))

# ── Arm Recoil 0–4 ────────────────────────────────────────
# Upper arm horizontal from shoulder, forearm angles down
def retroceso(v):
    angles = {0:180, 1:150, 2:125, 3:100, 4:80}
    deg = angles[v]
    # shoulder at left, upper arm horizontal
    items = [line(20, CY-10, 55, CY-10), circle(20, CY-10, 3)]
    # elbow at 55, CY-10
    r = math.radians(180-deg)
    flen = 35
    xf = 55 + flen * math.cos(math.radians(-deg))
    yf = CY-10 + flen * math.sin(math.radians(-deg))
    items.append(line(55, CY-10, xf, yf))
    items.append(dot(55, CY-10))
    # angle arc
    if deg > 5 and deg < 175:
        rr = 16
        a1 = math.radians(0)
        a2 = math.radians(-deg)
        d = f"M {55+rr*math.cos(a1)} {CY-10+rr*math.sin(a1)} A {rr} {rr} 0 0 1 {55+rr*math.cos(a2)} {CY-10+rr*math.sin(a2)}"
        items.append(path(d, "f"))
    items.append(tag("text", {"x":85,"y":20,"font-size":11,"font-weight":"bold","fill":"#475569","font-family":"sans-serif"}, f"{deg}°"))
    return svg_body("\n".join(items))

# ── Popliteal Angle −1 to 5 ───────────────────────────────
# Thigh horizontal, lower leg at varying angle
def popliteo(v):
    angles = {-1:180,0:160,1:140,2:120,3:100,4:90,5:70}
    deg = angles[v]
    # thigh from left
    items = [line(15, CY-5, 55, CY-5), circle(15, CY-5, 3)]
    # knee at 55, CY-5
    r = math.radians(deg)
    slen = 35
    xs = 55 + slen * math.cos(math.radians(180-deg))
    # Actually let's measure angle from horizontal, going DOWN
    # 180 = straight, reducing = bending
    angle_down = deg
    rs = math.radians(angle_down)
    xs = 55 + slen * math.cos(math.radians(180-angle_down))
    ys = CY-5 + slen * math.sin(math.radians(180-angle_down))
    items.append(line(55, CY-5, xs, ys))
    items.append(dot(55, CY-5))
    # angle arc at knee
    if deg < 175:
        rr = 14
        a1 = math.radians(180)
        a2 = math.radians(180-angle_down)
        d = f"M {55+rr*math.cos(a1)} {CY-5+rr*math.sin(a1)} A {rr} {rr} 0 0 1 {55+rr*math.cos(a2)} {CY-5+rr*math.sin(a2)}"
        items.append(path(d, "f"))
    items.append(tag("text", {"x":85,"y":20,"font-size":11,"font-weight":"bold","fill":"#475569","font-family":"sans-serif"}, f"{deg}°"))
    return svg_body("\n".join(items))

# ── Scarf Sign −1 to 4 ────────────────────────────────────
# Baby torso + arm pulled across
def bufanda(v):
    # Torso: rounded rectangle
    torso = tag("rect", {"class":"b", "x":35,"y":35,"width":50,"height":55,"rx":20})
    head = circle(60,25,14)
    items = [torso, head]
    # Arm from shoulder (left side) crossing toward right
    # -1: elbow past right edge → crosses opposite axillary line
    # 0: elbow at center-right (neck area)
    # 1: elbow at right axillary line
    # 2: elbow at midline
    # 3: elbow doesn't reach midline
    # 4: elbow at left side
    x_targets = {-1:95, 0:82, 1:72, 2:60, 3:50, 4:38}
    xt = x_targets[v]
    # Draw arm from left shoulder
    items.append(line(35,50, xt, 65))
    items.append(circle(xt,65,4,"bf"))
    # Label
    labels = {-1:"Cruza", 0:"Cuello",1:"Axilar ant",2:"Línea media",3:"No alcanza",4:"Mismo lado"}
    items.append(tag("text", {"x":60,"y":110,"font-size":7,"text-anchor":"middle","fill":"#475569","font-family":"sans-serif"}, labels[v]))
    return svg_body("\n".join(items))

# ── Heel to Ear −1 to 4 ───────────────────────────────────
def talon(v):
    # Baby body with leg folded up
    head = circle(60,22,12)
    body = tag("ellipse", {"class":"b", "cx":60,"cy":50,"rx":16,"ry":20})
    items = [head, body]
    # Leg from hip folded up
    # -1: heel reaches ear easily, knee extended
    # 0: heel reaches ear
    # 1: slight resistance
    # 2: doesn't reach
    # 3: far
    # 4: very far
    # Draw leg from hip (60,65) going up toward ear (60,22)
    # The heel position varies
    heel_y = {-1:25, 0:32, 1:42, 2:55, 3:70, 4:82}
    hy = heel_y[v]
    items.append(line(50,65, 60, hy))
    items.append(line(60, hy, 70, hy+5))
    items.append(circle(60, hy, 4, "bf"))
    # ear marker
    items.append(circle(68,18,3,"bf"))
    return svg_body("\n".join(items))

# ── Skin −1 to 5 ──────────────────────────────────────────
def piel(v):
    # Skin patch representation with text labels
    styles = {
        -1: ("Pegajosa", ["#fecaca","#fca5a5"]),
        0: ("Gelatinosa", ["#fca5a5","#f87171"]),
        1: ("Lisa/rosada", ["#fbcfe8","#f9a8d4"]),
        2: ("Descamación", ["#fed7aa","#fdba74"]),
        3: ("Pálida", ["#fef3c7","#fde68a"]),
        4: ("Apergaminada", ["#d6d3d1","#a8a29e"]),
        5: ("Gruesa/grietas", ["#a8a29e","#78716c"]),
    }
    label, cols = styles[v]
    rect = tag("rect", {"x":20,"y":30,"width":80,"height":50,"rx":10,
                        "fill":cols[0],"stroke":cols[1],"stroke-width":2})
    inner = tag("rect", {"x":30,"y":40,"width":30,"height":20,"rx":4,
                        "fill":cols[1],"opacity":"0.3"})
    if v >= 4:
        lines = "\n".join(line(25+10*i,35,25+10*i+5,40, "r") for i in range(5))
        rect = rect + "\n" + lines
    if v == 2:
        dots = "\n".join(circle(70+5*i,45+5*i,2,"r") for i in range(4))
        rect = rect + "\n" + dots
    items = [rect, inner]
    items.append(tag("text", {"x":60,"y":105,"font-size":8,"text-anchor":"middle","fill":"#475569","font-family":"sans-serif"}, label))
    return svg_body("\n".join(items))

# ── Lanugo −1 to 4 ────────────────────────────────────────
def lanugo(v):
    # Back/torso with hair
    body = tag("ellipse", {"class":"b", "cx":60,"cy":55,"rx":35,"ry":30})
    items = [body]
    # Hair lines density varies
    # -1: absent → no lines
    # 0: sparse → few lines
    # 1: abundant → many lines
    # 2: thinning → medium, some gaps
    # 3: bald areas → patches of hair, bald spots
    # 4: mostly bald → few remaining lines
    from random import Random
    rng = Random(v*7+13)
    densities = {-1:0, 0:8, 1:25, 2:18, 3:12, 4:5}
    n = densities[v]
    hair_lines = []
    # if v == 3, create a bald patch
    bald_patch = None
    if v == 3:
        bald_patch = tag("ellipse", {"fill":"white","cx":65,"cy":55,"rx":18,"ry":14})
        items.append(bald_patch)
    for _ in range(n):
        x = rng.randint(35, 85)
        y = rng.randint(35, 75)
        length = rng.randint(4, 8)
        angle = rng.randint(-30, 30)
        rad = math.radians(angle)
        x2 = x + length * math.cos(rad)
        y2 = y - length * math.abs(math.sin(rad)) if angle == 0 else y + length * math.sin(rad)
        # Only draw if not in bald patch area
        if v == 3 and 50 < x < 80 and 45 < y < 65:
            continue
        hair_lines.append(line(x,y,x2,y2, "r"))
    items.extend(hair_lines)
    labels = {-1:"Ausente",0:"Escaso",1:"Abundante",2:"Enrarec.",3:"Áreas calvas",4:"Sin vello"}
    items.append(tag("text", {"x":60,"y":105,"font-size":8,"text-anchor":"middle","fill":"#475569","font-family":"sans-serif"}, labels[v]))
    return svg_body("\n".join(items))

# ── Plantar Surface −2 to 4 ───────────────────────────────
def plantar(v):
    # Foot outline with crease lines
    foot = tag("path", {"class":"b", "d":"M35,50 Q30,35 45,28 Q55,25 65,28 Q80,32 85,50 Q88,65 75,75 Q60,85 45,78 Q32,72 35,50Z"})
    items = [foot]
    # Crease patterns
    if v == -2:
        items.append(tag("text", {"x":60,"y":50,"font-size":7,"text-anchor":"middle","fill":"#475569","font-family":"sans-serif"}, "<40mm"))
    elif v == -1:
        items.append(tag("text", {"x":60,"y":50,"font-size":7,"text-anchor":"middle","fill":"#475569","font-family":"sans-serif"}, "40-50mm"))
    elif v == 0:
        items.append(tag("text", {"x":60,"y":50,"font-size":7,"text-anchor":"middle","fill":"#475569","font-family":"sans-serif"}, "Sin pliegues"))
    if v >= 1:
        # Anterior 1/3 faint marks
        for i in range(3):
            yb = 35+i*5
            items.append(line(50,yb,70,yb, "r"))
    if v >= 2:
        for i in range(3):
            yb = 45+i*5
            items.append(line(45,yb,75,yb, "b"))
    if v >= 3:
        for i in range(4):
            yb = 55+i*5
            items.append(line(42,yb,78,yb, "b"))
    if v >= 4:
        for i in range(3):
            yb = 65+i*5
            items.append(line(45,yb,75,yb, "b"))
    return svg_body("\n".join(items))

# ── Breast −1 to 4 ────────────────────────────────────────
def mama(v):
    # Areola + breast bud
    chest = tag("rect", {"class":"b", "x":25,"y":30,"width":70,"height":50,"rx":15})
    items = [chest]
    # Nipple/areola in center
    sizes = {-1:(0,0,0),0:(10,0,0),1:(12,2,0),2:(14,3,0),3:(16,5,0),4:(18,10,1)}
    ar, bud, is_elevated = sizes[v]
    if ar > 0:
        sty = "fill:none;stroke:#475569;stroke-width:1.5"
        exp = 4 if is_elevated else 0
        items.append(circle(60,55+exp,ar,"b"))
    if bud > 0:
        col = "bf" if not is_elevated else "r"
        items.append(circle(60,55+exp,bud,col))
    labels = {-1:"Imperceptible",0:"Plana",1:"1-2mm",2:"3-4mm",3:"5-10mm",4:">10mm"}
    items.append(tag("text", {"x":60,"y":105,"font-size":7,"text-anchor":"middle","fill":"#475569","font-family":"sans-serif"}, labels[v]))
    return svg_body("\n".join(items))

# ── Eye/Ear −2 to 4 ───────────────────────────────────────
def ojoOreja(v):
    if v <= -1:
        # Eye: closed eyelids
        face = tag("circle", {"class":"b", "cx":60,"cy":50,"r":25})
        items = [face]
        if v == -2:
            # loosely fused - dashed line
            items.append(path("M 48,48 Q 50,52 60,52 Q 70,52 72,48", "f"))
        else:
            # tightly fused - solid line with slight curve
            items.append(path("M 48,48 Q 50,52 60,52 Q 70,52 72,48", "b"))
    else:
        # Ear pinna: outline shape
        pinna = tag("path", {"class":"b", "d":f"M 45,30 Q 35,40 38,55 Q 40,70 48,75 Q 55,78 60,75 Q 65,70 68,60 Q 70,50 65,40 Q 60,30 52,28 Q 48,28 45,30Z"})
        items = [pinna]
        # Ear helix details vary with maturity
        if v >= 1:
            items.append(path("M 42,38 Q 50,42 52,38", "b"))
        if v >= 2:
            items.append(path("M 40,50 Q 50,52 52,50", "b"))
        if v >= 3:
            items.append(path("M 42,62 Q 50,64 55,60", "b"))
        if v >= 4:
            items.append(path("M 35,35 Q 28,50 32,65 Q 35,75 45,80", "b"))
            items.append(path("M 60,30 Q 75,40 72,60 Q 70,75 60,78", "b"))
    labels = {-2:"Párpados flojos",-1:"Párpados firmes",0:"Pabellón plano",1:"Curvatura leve",2:"Bien curvado",3:"Formado/firme",4:"Cartílago grueso"}
    items.append(tag("text", {"x":60,"y":110,"font-size":6.5,"text-anchor":"middle","fill":"#475569","font-family":"sans-serif"}, labels[v]))
    return svg_body("\n".join(items))

# ── Male Genitalia −1 to 4 ────────────────────────────────
def genitalesM(v):
    # Scrotum + testes
    items = []
    if v == -1:
        # Flat smooth empty scrotum
        items.append(tag("ellipse", {"class":"b", "cx":60,"cy":55,"rx":20,"ry":6}))
    elif v == 0:
        items.append(tag("ellipse", {"class":"b", "cx":60,"cy":55,"rx":20,"ry":8}))
        items.append(path("M 40,55 Q 55,50 60,55", "r"))  # few rugae
    elif v == 1:
        items.append(tag("ellipse", {"class":"b", "cx":60,"cy":55,"rx":22,"ry":10}))
        items.append(path("M 38,55 Q 50,48 60,55 Q 70,52 82,55", "r"))
        # testes in canal
        items.append(circle(50,48,4,"bf"))
    elif v == 2:
        items.append(tag("ellipse", {"class":"b", "cx":60,"cy":55,"rx":24,"ry":12}))
        items.append(path("M 36,55 Q 45,45 55,55 Q 65,48 72,55 Q 78,52 84,55", "r"))
        items.append(circle(52,52,4,"bf"))
        items.append(circle(68,52,4,"bf"))
    elif v == 3:
        items.append(tag("ellipse", {"class":"b", "cx":60,"cy":55,"rx":25,"ry":14}))
        for yy in [50,55,60]:
            items.append(path(f"M 35,{yy} Q 45,{yy-3} 60,{yy} Q 75,{yy-3} 85,{yy}", "r"))
        items.append(circle(50,55,4,"bf"))
        items.append(circle(70,55,4,"bf"))
    elif v == 4:
        items.append(tag("ellipse", {"class":"b", "cx":60,"cy":55,"rx":28,"ry":16}))
        for yy in [48,53,58,63]:
            items.append(path(f"M 32,{yy} Q 45,{yy-4} 60,{yy} Q 75,{yy-4} 88,{yy}", "r"))
        items.append(circle(48,57,4,"bf"))
        items.append(circle(72,57,4,"bf"))
        # pendulous
        items.append(path("M 60,55 L 60,40", "b"))
        items.append(circle(60,38,3,"bf"))
    labels = {-1:"Plano/liso",0:"Vacío/pocas arrugas",1:"Test. en canal",2:"Descendiendo",3:"Test. abajo",4:"Péndulos"}
    items.append(tag("text", {"x":60,"y":110,"font-size":6.5,"text-anchor":"middle","fill":"#475569","font-family":"sans-serif"}, labels[v]))
    return svg_body("\n".join(items))

# ── Female Genitalia −1 to 4 ──────────────────────────────
def genitalesF(v):
    items = []
    # Labia representation
    if v == -1:
        items.append(path("M 40,50 Q 50,45 60,50 Q 70,45 80,50", "b"))
        items.append(tag("ellipse", {"class":"bf", "cx":60,"cy":47,"rx":3,"ry":4}))
    elif v == 0:
        items.append(path("M 38,50 Q 50,48 60,50 Q 70,48 82,50", "b"))
        items.append(path("M 48,52 Q 55,48 60,52 Q 65,48 72,52", "b"))
        items.append(tag("ellipse", {"class":"bf", "cx":60,"cy":48,"rx":3,"ry":4}))
    elif v == 1:
        items.append(path("M 35,52 Q 48,50 60,52 Q 72,50 85,52", "b"))
        items.append(path("M 45,54 Q 55,46 60,54 Q 65,46 75,54", "b"))
        items.append(tag("ellipse", {"class":"bf", "cx":60,"cy":48,"rx":3,"ry":5}))
    elif v == 2:
        items.append(path("M 30,52 Q 48,48 60,52 Q 72,48 90,52", "b"))
        items.append(path("M 40,54 Q 55,48 60,54 Q 65,48 80,54", "b"))
    elif v == 3:
        items.append(path("M 28,50 Q 48,44 60,50 Q 72,44 92,50", "b"))
        items.append(path("M 45,54 Q 55,50 60,54 Q 65,50 75,54", "b"))
    elif v == 4:
        items.append(path("M 25,48 Q 45,40 60,48 Q 75,40 95,48", "b"))
        items.append(path("M 25,52 Q 48,48 60,52 Q 72,48 95,52", "b"))
        items.append(path("M 45,50 Q 55,46 60,50 Q 65,46 75,50", "b"))
    labels = {-1:"Clítoris prominente",0:"Clítoris+labios pequeños",1:"Clítoris+labios prom.",2:"Labios iguales",3:"Labios mayores grandes",4:"Labios mayores cubren"}
    items.append(tag("text", {"x":60,"y":115,"font-size":6,"text-anchor":"middle","fill":"#475569","font-family":"sans-serif"}, labels[v]))
    return svg_body("\n".join(items))

# ── GENERATE ALL ──────────────────────────────────────────
os.makedirs(OUT, exist_ok=True)

generators = {
    "postura": (range(0,5), postura),
    "ventana": (range(-1,5), ventana),
    "retroceso": (range(0,5), retroceso),
    "popliteo": (range(-1,6), popliteo),
    "bufanda": (range(-1,5), bufanda),
    "talon": (range(-1,5), talon),
    "piel": (range(-1,6), piel),
    "lanugo": (range(-1,5), lanugo),
    "plantar": (range(-2,5), plantar),
    "mama": (range(-1,5), mama),
    "ojoOreja": (range(-2,5), ojoOreja),
    "genitalesM": (range(-1,5), genitalesM),
    "genitalesF": (range(-1,5), genitalesF),
}

count = 0
for name, (vals, func) in generators.items():
    for v in vals:
        svg_content = func(v)
        fname = f"{name}_{v}.svg"
        fpath = os.path.join(OUT, fname)
        # Also save minus version for negative values
        if v < 0:
            fname2 = f"{name}_minus{abs(v)}.svg"
            fpath2 = os.path.join(OUT, fname2)
            with open(fpath2, "w", encoding="utf-8") as f:
                f.write(svg_content)
            count += 1
            print(f"  {fname2}")
        else:
            with open(fpath, "w", encoding="utf-8") as f:
                f.write(svg_content)
            count += 1
            print(f"  {fname}")

print(f"\n✓ Generated {count} SVGs in {OUT}")
