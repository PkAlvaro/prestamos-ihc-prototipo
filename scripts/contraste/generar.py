"""
Ajuste 11: CSS de contraste WCAG AAA (7:1) solo para la versión Ajustada.

Uso: python3 scripts/contraste/generar.py [--escribir]

Las clases del código no se tocan (la versión Testeada debe verse igual); en su
lugar se genera un bloque CSS que, bajo `<html data-version="ajustada">`, cambia
cada color por debajo de 7:1 por su tono AAA. Mismas reglas que Gestion-CAi:

- Modo claro: el texto sube al primer tono con 7:1 sobre blanco, cai-surface y su
  tinte 50/100; fuera de los contenedores oscuros (menú, cabecera).
- Texto blanco sobre color (botones, avisos): el fondo baja hasta 7:1.
- `text-white/NN` sobre negro sube a la opacidad mínima con 7:1.
- Modo oscuro: el texto de color pasa a su tono claro con 7:1 sobre #242424/#141414
  (salvo sobre tintes 100/200, que siguen claros).
- Tokens de gris (`cai-gray`, `--text-secondary`, `--text-muted`) en ambos modos.

Bordes, íconos y gráficos quedan fuera (criterio 1.4.11, solo AA).
"""

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import paleta  # noqa: E402
from color import ajustar, contraste, de_oklch, hex_a_rgb, rgb_a_hex  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
SRC = RAIZ / "src"
THEME = RAIZ / "node_modules/tailwindcss/theme.css"
THEME_CSS = THEME.read_text()
PAL = paleta.cargar(THEME)
TONOS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
HUES = sorted({h for h, _ in PAL})
HUE_RE = "|".join(sorted(HUES, key=len, reverse=True))
CLARO = ["#ffffff", "#f5f5f2"]
CARD, PAGE, NEGRO = "#242424", "#141414", "#0f0f0f"

A = ":root[data-version='ajustada']"
LUZ, OSC = f"{A}:not(.dark)", f"{A}.dark"
# Texto que en modo claro va sobre fondo oscuro: no se oscurece
FUERA = ":not(:where(.bg-cai-black, .bg-cai-black *, .bg-black, .bg-black *, .bg-\\[\\#1a1a1a\\], .bg-\\[\\#1a1a1a\\] *))"


def L(h, t):  # noqa: N802
    return PAL[(h, t)]


def hex_tw(h, t):
    m = re.search(rf"--color-{h}-{t}:\s*oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)", THEME_CSS)
    return de_oklch(float(m[1]) / 100, float(m[2]), float(m[3]))


def mezcla(hx, alfa, sobre):
    return rgb_a_hex([alfa * x + (1 - alfa) * y for x, y in zip(hex_a_rgb(hx), hex_a_rgb(sobre))])


def min_texto(h):
    """Tono más claro de `h` con 7:1 sobre blanco, cai-surface y sus tintes 50/100."""
    fondos = [1.0, paleta.SURFACE] + [L(h, t) for t in (50, 100) if (h, t) in PAL]
    return next((t for t in TONOS if all(paleta.ratio(L(h, t), f) >= 7 for f in fondos)), 950)


def min_fondo_blanco(h):
    """Tono más claro de `h` sobre el que el texto blanco llega a 7:1."""
    return next((t for t in TONOS if paleta.ratio(1.0, L(h, t)) >= 7), 950)


def tono_claro(h):
    """Tono más oscuro de `h` con 7:1 sobre las superficies oscuras y su fondo tenue."""
    fondos = [CARD, PAGE, mezcla(hex_tw(h, 600), 0.15, CARD)]
    ok = [t for t in TONOS if all(contraste(hex_tw(h, t), f) >= 7 for f in fondos)]
    return max(ok) if ok else 50


def alfa_minimo():
    for a in range(5, 100, 5):
        v = round(255 * a / 100 + 15 * (1 - a / 100))
        if contraste(f"#{v:02x}{v:02x}{v:02x}", NEGRO) >= 7:
            return a
    return 100


def esc(clase):
    return re.sub(r"([\[\]#/:().])", r"\\\1", clase)


def regla(selectores, decl):
    return ",\n".join(selectores) + f" {{\n  {decl};\n}}"


def siguiente(t):
    return TONOS[min(TONOS.index(t) + 1, len(TONOS) - 1)]


codigo = "\n".join(p.read_text() for p in SRC.rglob("*") if p.suffix in (".jsx", ".js"))
PRE = r"(?<![\w:/\[-])((?:hover:|placeholder:)?)"
textos = sorted(
    set(re.findall(rf"{PRE}text-({HUE_RE})-(\d+)((?:/\d+)?)(?![\w/-])", codigo))
)
fondos = sorted(set(re.findall(rf"{PRE}bg-({HUE_RE})-(\d+)(?![\w/-])", codigo)))
textos_hex = sorted(set(re.findall(rf"{PRE}text-\[(#[0-9a-fA-F]{{6}})\]", codigo)))
fondos_hex = sorted(set(re.findall(rf"{PRE}bg-\[(#[0-9a-fA-F]{{6}})\]", codigo)))
blancos = sorted(set(re.findall(rf"{PRE}text-white/(\d+)(?![\w/-])", codigo)))


def sel(var, clase, base):
    """Selector de una clase con su variante (hover:, placeholder:)."""
    if var == "hover:":
        return f"{base} .hover\\:{esc(clase)}:hover"
    if var == "placeholder:":
        return f"{base} .placeholder\\:{esc(clase)}::placeholder"
    return f"{base} .{esc(clase)}"


# En modo oscuro los tintes 100/200 siguen claros: su texto oscuro se mantiene
tintes = sorted({f"bg-{h}-{t}" for _, h, t in fondos if h != "gray" and t in ("100", "200")})
DENTRO = ":not(:where(" + ", ".join(f".{c}, .{c} *" for c in tintes) + "))"
PSEUDO = {"": "", "hover:": ":hover", "placeholder:": "::placeholder"}

# (modo, variante, color nuevo) -> clases; se agrupan en un :is() por color
grupos = {}


def agrupar(modo, var, clase, color):
    grupos.setdefault((modo, var, color), []).append(f".{var.replace(':', chr(92) + ':')}{esc(clase)}")


for var, h, t, alfa in textos:
    t = int(t)
    if (h, t) not in PAL:
        continue
    # Con opacidad (`text-emerald-600/70`) el texto se aclara: va al tono AAA sin ella
    m = min_texto(h)
    if t < m or alfa:
        agrupar("claro", var, f"text-{h}-{t}{alfa}", f"var(--color-{h}-{max(m, t)})")
    if h != "gray" and var != "placeholder:":
        c = tono_claro(h)
        if t > c or alfa:
            agrupar("oscuro", var, f"text-{h}-{t}{alfa}", f"var(--color-{h}-{min(c, t)})")

for var, hx in textos_hex:
    if var == "placeholder:":
        continue
    if min(contraste(hx, f) for f in CLARO) < 7:
        agrupar("claro", var, f"text-[{hx}]", ajustar(hx, CLARO))
    if min(contraste(hx, f) for f in (CARD, PAGE)) < 7:
        agrupar("oscuro", var, f"text-[{hx}]", ajustar(hx, [CARD, PAGE], oscurecer=False))

claro, oscuro, botones = [], [], []
for (modo, var, color), clases in grupos.items():
    base, filtro = (LUZ, FUERA) if modo == "claro" else (OSC, DENTRO)
    if var == "placeholder:":
        filtro = ""
    lista = clases[0] if len(clases) == 1 else f":is({', '.join(clases)})"
    selectores = [f"{base} {lista}{filtro}{PSEUDO[var]}"]
    if modo == "claro" and var != "placeholder:":
        # Sobre un tinte 100/200 (claro también en modo oscuro) vale el tono de modo claro
        selectores.append(f"{OSC} {lista}{DENTRO[5:-1]}{PSEUDO[var]}")
    destino = claro if modo == "claro" else oscuro
    destino.append(regla(selectores, f"color: {color}"))

# Texto blanco sobre color: el fondo baja hasta 7:1 (en ambos modos)
for var, h, t in fondos:
    t = int(t)
    if (h, t) not in PAL or t < 300 or var == "placeholder:":
        continue
    m = min_fondo_blanco(h)
    if var == "hover:":
        botones.append(
            regla(
                [
                    f"{A} .hover\\:bg-{h}-{t}.text-white:hover",
                    f"{A} .hover\\:bg-{h}-{t}.hover\\:text-white:hover",
                ],
                f"background-color: var(--color-{h}-{siguiente(max(m, t))})",
            )
        )
    elif t < m:
        botones.append(
            regla([f"{A} .bg-{h}-{t}.text-white"], f"background-color: var(--color-{h}-{m})")
        )
for var, hx in fondos_hex:
    if contraste("#ffffff", hx) >= 7 or contraste("#ffffff", hx) < 2:
        continue
    nuevo = ajustar(hx, ["#ffffff"])
    if var == "hover:":
        s = f"{A} .hover\\:{esc(f'bg-[{hx}]')}.text-white:hover"
    else:
        s = f"{A} .{esc(f'bg-[{hx}]')}.text-white"
    botones.append(regla([s], f"background-color: {nuevo}"))

# Botón con el color del módulo (menú activo, ícono): el módulo fija --mod-color en línea
for hx in sorted(set(re.findall(r"MOD_COLOR = '(#[0-9a-fA-F]{6})'", codigo))):
    if contraste("#ffffff", hx) < 7:
        botones.append(
            regla(
                [f"{A} .bg-\\[var\\(--mod-color\\)\\].text-white"],
                f"background-color: {ajustar(hx, ['#ffffff'])}",
            )
        )

# Texto blanco translúcido sobre negro (cabecera, menú; el menú la fija en línea al salir del hover)
ALFA = alfa_minimo()
bajos = [(v, a) for v, a in blancos if int(a) < ALFA]
if bajos:
    botones.append(
        regla(
            [sel(v, f"text-white/{a}", A) for v, a in bajos],
            f"color: rgb(255 255 255 / {ALFA / 100}) !important",
        )
    )

# Texto negro sobre amarillo: el modo oscuro lo volvía claro
oscuro.append(
    regla(
        [f"{OSC} .bg-cai-yellow .text-cai-black", f"{OSC} .bg-cai-yellow.text-cai-black"],
        "color: var(--color-cai-black)",
    )
)

# Fondos claros que el modo oscuro no cubría: su texto (ya aclarado) quedaba sobre claro
css_base = (SRC / "index.css").read_text().split("/* >>> AAA generado")[0]
cubiertos = set(re.findall(r"\.dark \.(bg-[\w\\/-]+)", css_base))
CLAROS = r"white/\d+|gray-50(?:/\d+)?|gray-100/\d+|[a-z]+-50(?:/\d+)?"
claros = sorted(set(re.findall(rf"(?<![\w:/\[-])bg-({CLAROS})(?![\w/-])", codigo)))
for c in claros:
    if esc(f"bg-{c}") in cubiertos:
        continue
    h = re.split(r"[-/]", c)[0]
    if h == "white":
        fondo = "var(--surface-card)"
    elif h == "gray":
        fondo = "var(--surface-lt)"
    elif h in HUES:
        fondo = f"color-mix(in oklab, var(--color-{h}-600) 15%, transparent)"
    else:
        continue
    oscuro.append(regla([f"{OSC} .{esc(f'bg-{c}')}"], f"background-color: {fondo}"))

# Tokens de gris
gris = ajustar("#888884", CLARO)
MODULOS = re.findall(r"--color-mod-([a-z]+): (#[0-9a-fA-F]{6});", css_base)
tokens = (
    f"{LUZ} {{\n"
    f"  --color-cai-gray: {gris};\n"
    f"  --text-secondary: {gris};\n"
    f"  --text-muted: {ajustar('#aeaea8', CLARO)};\n"
    + "".join(f"  --color-mod-{n}: {ajustar(hx, CLARO)};\n" for n, hx in MODULOS)
    + "}\n"
    f"{OSC} {{\n"
    f"  --color-cai-gray: {ajustar('#888884', [CARD, PAGE], oscurecer=False)};\n"
    f"  --text-secondary: {ajustar('#9a9a96', [CARD, PAGE], oscurecer=False)};\n"
    f"  --text-muted: {ajustar('#555552', [CARD, PAGE], oscurecer=False)};\n"
    + "".join(
        f"  --color-mod-{n}: {ajustar(hx, [CARD, PAGE], oscurecer=False)};\n" for n, hx in MODULOS
    )
    + "}"
)

bloque = "\n".join([tokens, *claro, *botones, *oscuro]) + "\n"
INI = "/* >>> AAA generado: ajuste 11"
FIN = "/* <<< AAA generado: ajuste 11 */"

if "--escribir" in sys.argv:
    destino = SRC / "index.css"
    css = destino.read_text()
    ini = re.search(re.escape(INI) + r".*?\*/\n", css, re.S)
    fin = css.index(FIN)
    destino.write_text(css[: ini.end()] + bloque + css[fin:])
    print(f"{len(claro)} claro, {len(botones)} fondos, {len(oscuro)} oscuro en {destino}")
else:
    print(bloque)
