# ruff: noqa: N803, E741  (L, C, H y l, m, s son la notación de OKLCH)
"""Conversión sRGB <-> OKLCH y ajuste de un color hasta cumplir un contraste WCAG."""

import math


def _lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _gam(c):
    c = min(1.0, max(0.0, c))
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def hex_a_rgb(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    return [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]


def rgb_a_hex(rgb):
    return "#" + "".join(f"{round(min(1, max(0, c)) * 255):02x}" for c in rgb)


def luminancia(h):
    r, g, b = (_lin(c) for c in hex_a_rgb(h))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contraste(a, b):
    la, lb = sorted((luminancia(a), luminancia(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def a_oklch(h):
    r, g, b = (_lin(c) for c in hex_a_rgb(h))
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l_, m_, s_ = (math.copysign(abs(x) ** (1 / 3), x) for x in (l, m, s))
    L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_
    a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_
    bb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_
    return L, math.hypot(a, bb), math.degrees(math.atan2(bb, a)) % 360


def de_oklch(L, C, H):
    h = math.radians(H)
    a, b = C * math.cos(h), C * math.sin(h)
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_**3, m_**3, s_**3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return rgb_a_hex([_gam(r), _gam(g), _gam(bl)])


def ajustar(h, fondos, minimo=7.0, oscurecer=True):
    """El color más parecido a `h` (mismo tono y croma) que da `minimo` con todos los fondos."""
    if all(contraste(h, f) >= minimo for f in fondos):
        return h.lower()
    L0, C, H = a_oklch(h)
    L = L0
    paso = -0.005 if oscurecer else 0.005
    while 0 < L < 1:
        L += paso
        # el croma acompaña a la luminosidad para no salirse de sRGB (colores chillones)
        escala = L / L0 if oscurecer else (1 - L) / max(1e-6, 1 - L0)
        cand = de_oklch(L, C * max(0.0, min(1.0, escala)), H)
        if all(contraste(cand, f) >= minimo for f in fondos):
            return cand
    return "#000000" if oscurecer else "#ffffff"
