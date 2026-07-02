"""Generate clean medical-style SVG illustrations for Ballard neuromuscular criteria."""
import os, math

OUT = os.path.join(os.path.dirname(__file__), "semantic")
os.makedirs(OUT, exist_ok=True)

STROKE = "#1e293b"
STROKE_W = 2.5
STROKE_W2 = 2
FILL_COL = "none"
DOT_R = 4

def svg_wrap(inner, view="0 0 120 120"):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" width="120" height="120">\n' + inner + '\n</svg>'

def L(x1,y1,x2,y2, sw=STROKE_W):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{STROKE}" stroke-width="{sw}" stroke-linecap="round"/>'

def C(cx,cy,r, sw=STROKE_W, fill="none"):
    f = f' fill="{fill}"' if fill != "none" else ' fill="none"'
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" stroke="{STROKE}" stroke-width="{sw}" stroke-linecap="round"{f}/>'

def E(cx,cy,rx,ry, sw=STROKE_W):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="none" stroke="{STROKE}" stroke-width="{sw}"/>'

def P(d, sw=STROKE_W):
    return f'<path d="{d}" fill="none" stroke="{STROKE}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'

def T(x,y,s, size=9, anchor="middle", weight="bold"):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-family="sans-serif" font-weight="{weight}" fill="#475569" text-anchor="{anchor}">{s}</text>'

# ─────────────────────────────────────────────────────────
# 1. POSTURE (0-4) — baby supine view
# ─────────────────────────────────────────────────────────
def posture(v):
    # Head + body
    h = [
        C(60, 22, 10),                                           # head
        E(60, 52, 15, 20),                                        # torso
    ]
    # Arms: from shoulders (~45,52 and 75,52)
    # Angle from horizontal: 0=arms out, 90=arms bent up
    arm_ang = [5, 20, 40, 65, 85]
    leg_ang = [5, 15, 35, 55, 80]
    aa = math.radians(arm_ang[v])
    la = math.radians(leg_ang[v])
    al = 30  # arm length
    ll = 28  # leg length

    # Left arm (from x=45)
    x1, y1 = 45, 48
    h.append(L(x1, y1, x1 - al*math.cos(aa), y1 + al*math.sin(aa)))
    # Right arm (from x=75)
    x2, y2 = 75, 48
    h.append(L(x2, y2, x2 + al*math.cos(aa), y2 + al*math.sin(aa)))
    # Left leg (from x=48, y=72)
    x3, y3 = 50, 72
    h.append(L(x3, y3, x3 - ll*math.cos(la), y3 + ll*math.sin(la)))
    # Right leg (from x=70, y=72)
    x4, y4 = 70, 72
    h.append(L(x4, y4, x4 + ll*math.cos(la), y4 + ll*math.sin(la)))

    # Score text
    labels = {0:"Brazos/piernas\nextendidos",1:"Flexión ligera\nrodillas/caderas",2:"Flexión moderada\nmuslos abducidos",3:"Buena flexión\nbrazos/piernas",4:"Flexión completa\ntono flexor fuerte"}
    h.append(T(60, 112, labels[v], 6.5, "middle", "normal"))

    return svg_wrap("\n".join(h))

# ─────────────────────────────────────────────────────────
# 2. SQUARE WINDOW (-1 to 4) — forearm + hand
# ─────────────────────────────────────────────────────────
def ventana(v):
    angles = {-1: 110, 0: 90, 1: 60, 2: 45, 3: 30, 4: 0}
    deg = angles[v]
    items = []
    # Forearm (thick horizontal)
    items.append(L(15, 62, 58, 62))
    # Wrist dot
    items.append(C(58, 62, DOT_R))
    # Hand at angle
    r = math.radians(deg)
    hlen = 32
    xh = 58 + hlen * math.cos(r)
    yh = 62 - hlen * math.sin(r)  # minus because SVG y is inverted
    items.append(L(58, 62, xh, yh))
    # Hand block
    items.append(P(f"M {xh-3} {yh+6} L {xh-3} {yh-8} L {xh+8} {yh-12} L {xh+12} {yh+6}Z", STROKE_W2))
    # Angle arc
    if deg > 2:
        rr = 16
        a_start = 0
        a_end = -math.radians(deg)
        d = f"M {58+rr} {62} A {rr} {rr} 0 0 1 {58+rr*math.cos(a_end)} {62+rr*math.sin(a_end)}"
        items.append(P(d, STROKE_W2))
    items.append(T(90, 18, f"{deg}°"))
    return svg_wrap("\n".join(items))

# ─────────────────────────────────────────────────────────
# 3. ARM RECOIL (0-4) — upper arm + forearm
# ─────────────────────────────────────────────────────────
def retroceso(v):
    angles = {0:180, 1:150, 2:125, 3:100, 4:75}
    deg = angles[v]
    items = []
    # Upper arm (horizontal from left shoulder)
    items.append(L(15, 55, 55, 55))
    items.append(C(15, 55, DOT_R))
    # Elbow circle
    items.append(C(55, 55, DOT_R))
    # Forearm at recoil angle (going UP from horizontal)
    rad = math.radians(deg)
    flen = 32
    xf = 55 + flen * math.cos(math.radians(180-deg))
    yf = 55 - flen * math.sin(math.radians(180-deg))
    items.append(L(55, 55, xf, yf))
    # Angle arc
    if deg < 175:
        rr = 14
        d = f"M {55+rr} {55} A {rr} {rr} 0 0 1 {55+rr*math.cos(math.radians(180-deg))} {55-rr*math.sin(math.radians(180-deg))}"
        items.append(P(d, STROKE_W2))
    items.append(T(85, 18, f"{deg}°"))
    return svg_wrap("\n".join(items))

# ─────────────────────────────────────────────────────────
# 4. POPLITEAL ANGLE (-1 to 5)
# ─────────────────────────────────────────────────────────
def popliteo(v):
    angles = {-1:180, 0:160, 1:140, 2:120, 3:100, 4:90, 5:70}
    deg = angles[v]
    items = []
    # Thigh (horizontal from left)
    items.append(L(15, 55, 55, 55))
    items.append(C(15, 55, DOT_R))
    # Knee
    items.append(C(55, 55, DOT_R))
    # Lower leg at angle (going DOWN from horizontal)
    rad = math.radians(deg)
    slen = 32
    xs = 55 + slen * math.cos(math.radians(180-deg))
    ys = 55 + slen * math.sin(math.radians(180-deg))
    items.append(L(55, 55, xs, ys))
    # Angle arc (on the underside)
    if deg < 175:
        rr = 14
        d = f"M {55+rr} {55} A {rr} {rr} 0 0 0 {55+rr*math.cos(math.radians(180-deg))} {55+rr*math.sin(math.radians(180-deg))}"
        items.append(P(d, STROKE_W2))
    items.append(T(85, 18, f"{deg}°"))
    return svg_wrap("\n".join(items))

# ─────────────────────────────────────────────────────────
# 5. SCARF SIGN (-1 to 4)
# ─────────────────────────────────────────────────────────
def bufanda(v):
    items = []
    # Torso (rounded rect)
    items.append(P(f"M 35,45 L 35,85 Q 35,95 45,95 L 75,95 Q 85,95 85,85 L 85,45 Q 85,35 75,35 L 45,35 Q 35,35 35,45Z"))
    # Head
    items.append(C(60, 22, 12))
    # Neck line
    items.append(L(60, 34, 60, 40))
    # Arm from left shoulder crossing toward right
    # Target x for elbow varies by score
    x_targets = {-1: 98, 0: 85, 1: 75, 2: 62, 3: 50, 4: 38}
    xt = x_targets[v]
    # Shoulder point
    items.append(C(35, 48, 3))
    # Upper arm
    items.append(L(35, 48, xt, 60))
    # Forearm going down
    items.append(L(xt, 60, xt, 78))
    # Elbow dot
    items.append(C(xt, 60, 3.5))
    # Labels
    labels = {-1: "Cruza la línea\naxilar opuesta", 0: "Alcanza lado\nopuesto del cuello",
              1: "Alcanza línea\naxilar anterior", 2: "Alcanza línea\nmedia del tórax",
              3: "No alcanza\nlínea media", 4: "Queda en\nmismo lado"}
    items.append(T(60, 112, labels[v], 6, "middle", "normal"))
    return svg_wrap("\n".join(items))

# ─────────────────────────────────────────────────────────
# 6. HEEL TO EAR (-1 to 4)
# ─────────────────────────────────────────────────────────
def talon(v):
    items = []
    # Body
    items.append(C(60, 22, 12))  # head
    items.append(E(60, 50, 16, 20))  # torso
    # Ear marker
    items.append(C(68, 18, 4))
    # Leg folded up from hip (60,70)
    # Heel y position varies
    heel_pos = {-1: 28, 0: 35, 1: 45, 2: 56, 3: 68, 4: 80}
    hx = 50  # heel x
    hy = heel_pos[v]
    # Thigh
    items.append(L(52, 68, hx, hy))
    # Lower leg
    items.append(L(hx, hy, hx+12, hy+8))
    # Heel dot
    items.append(C(hx, hy, 4))
    # Labels
    labels = {-1: "Talón a oreja\nrodilla extendida", 0: "Talón alcanza\noreja fácilmente",
              1: "Resistencia\nligera", 2: "No alcanza\nla oreja",
              3: "Distancia\nconsiderable", 4: "Muy lejos\nde la oreja"}
    items.append(T(60, 112, labels[v], 6.5, "middle", "normal"))
    return svg_wrap("\n".join(items))

# ─────────────────────────────────────────────────────────
# GENERATE ALL
# ─────────────────────────────────────────────────────────
generators = {
    "postura":    (range(0,5),   posture),
    "ventana":    (range(-1,5),  ventana),
    "retroceso":  (range(0,5),   retroceso),
    "popliteo":   (range(-1,6),  popliteo),
    "bufanda":    (range(-1,5),  bufanda),
    "talon":      (range(-1,5),  talon),
}

count = 0
for name, (vals, func) in generators.items():
    for v in vals:
        svg = func(v)
        if v < 0:
            fname = f"{name}_minus{abs(v)}.svg"
        else:
            fname = f"{name}_{v}.svg"
        with open(os.path.join(OUT, fname), "w", encoding="utf-8") as f:
            f.write(svg)
        count += 1
        print(f"  {fname}")

print(f"\nGenerated {count} neuromuscular SVGs")
