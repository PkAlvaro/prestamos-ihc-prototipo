# ruff: noqa: N803, E741  (L, C, H y l, m, s son la notación de OKLCH)
"""Contraste WCAG con la paleta real de Tailwind 4 (oklch) y los tokens CAi."""

import math
import re


def oklch_a_srgb(L, C, H):
    h = math.radians(H)
    a, b = C * math.cos(h), C * math.sin(h)
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_**3, m_**3, s_**3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return [min(1, max(0, c)) for c in (r, g, bb)]  # lineal


def lum_lineal(rgb):
    r, g, b = rgb
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def hex_a_lineal(h):
    h = h.lstrip("#")

    def f(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return [f(int(h[i : i + 2], 16) / 255) for i in (0, 2, 4)]


def cargar(theme):
    pal = {}
    for m in re.finditer(
        r"--color-([a-z]+)-(\d+):\s*oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)", open(theme).read()
    ):
        pal[(m[1], int(m[2]))] = lum_lineal(
            oklch_a_srgb(float(m[3]) / 100, float(m[4]), float(m[5]))
        )
    return pal


def ratio(l1, l2):
    a, b = max(l1, l2), min(l1, l2)
    return (a + 0.05) / (b + 0.05)


BLANCO = 1.0
SURFACE = lum_lineal(hex_a_lineal("f5f5f2"))
NEGRO = lum_lineal(hex_a_lineal("0f0f0f"))
