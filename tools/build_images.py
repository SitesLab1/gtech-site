"""Gera as imagens otimizadas do site a partir dos originais (que ficam intactos).

Uso: python tools/build_images.py
Entrada: imagens-site/ (geradas), meus-produtos/ (prints reais), 3d-render/renders/
Saída:   site/assets/img/*.webp  e  site/assets/video/
"""
import shutil
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "imagens-site"
PRODUCTS = ROOT / "meus-produtos"
OUT = ROOT / "site" / "assets" / "img"
VIDEO_OUT = ROOT / "site" / "assets" / "video"
OUT.mkdir(parents=True, exist_ok=True)
VIDEO_OUT.mkdir(parents=True, exist_ok=True)
RNG = np.random.default_rng(20261201)


def grade(img, sat=0.86, tint=(0.965, 0.995, 1.04), grain=2.6, contrast=1.04):
    """Cor controlada (60/30/10) e grão leve para tirar o brilho liso de IA."""
    img = img.convert("RGB")
    img = ImageEnhance.Color(img).enhance(sat)
    img = ImageEnhance.Contrast(img).enhance(contrast)
    a = np.asarray(img).astype(np.float32)
    a *= np.array(tint, dtype=np.float32)
    if grain:
        n = RNG.normal(0, grain, a.shape[:2]).astype(np.float32)[..., None]
        lum = a.mean(axis=2, keepdims=True) / 255.0
        a += n * (1.15 - 0.6 * lum)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def upscale(img, width):
    if img.width >= width:
        return img
    h = round(img.height * width / img.width)
    out = img.resize((width, h), Image.LANCZOS)
    return out.filter(ImageFilter.UnsharpMask(radius=1.3, percent=70, threshold=3))


def save_sizes(img, name, widths, quality=80, alpha=False):
    saved = []
    for w in widths:
        if w > img.width:
            w = img.width
        h = round(img.height * w / img.width)
        r = img.resize((w, h), Image.LANCZOS)
        path = OUT / f"{name}-{w}.webp"
        r.save(path, "WEBP", quality=quality, method=6, lossless=False if not alpha else False)
        saved.append((w, h, path.stat().st_size))
    print(f"{name}: " + ", ".join(f"{w}x{h} ({s // 1024} KB)" for w, h, s in saved))
    return saved


def crop(img, box):
    return img.crop(box)


def photo(name, box=None, widths=(640, 1280, 1920), target=2560, **kw):
    img = Image.open(SRC / name).convert("RGB")
    if box:
        img = img.crop(box)
    img = upscale(img, min(target, round(img.width * 1.5)))
    return grade(img, **kw)


# ---------- fotos geradas ----------
HERO_W = 2560
hero = photo("hero-fundo.png", target=HERO_W)
save_sizes(hero, "hero-fundo", (1280, 1920, 2560), quality=78)

# par problema/solucao: mesma cor e enquadramento, 16:9 completo (comparador) e recorte 16:10
for key, f in (("problema-produto", "problema-produto.png"), ("solucao-produto", "solucao-produto.png")):
    full = photo(f, target=1920)
    save_sizes(full, key, (960, 1440, 1920))
prob = photo("problema-produto.png", box=(0, 0, 1505, 941), target=1920)
save_sizes(prob, "problema-produto-card", (640, 960, 1440))

comp = photo("problema-componente.png", box=(110, 0, 863, 941), target=1280)
save_sizes(comp, "problema-componente-card", (480, 720, 1080))

quadro = photo("problema-sistema-quadro.png", box=(120, 0, 1061, 941), target=1280)
save_sizes(quadro, "problema-sistema-card", (420, 640, 960))

ctrl = photo("solucao-controle.png", box=(100, 0, 806, 941), target=1100)
save_sizes(ctrl, "solucao-controle-card", (420, 640, 960))

tunel = photo("tunel.png", box=(130, 0, 1541, 941), target=1920)
save_sizes(tunel, "tunel-card", (640, 960, 1440))

# faixa de contato: foto do quadro de controle (lado direito escuro, livre para o texto)
contato = photo("solucao-controle.png", target=1920)
save_sizes(contato, "contato-controle", (1280, 1920), quality=78)

fech_full = photo("fundo-fechamento.png", target=2560, sat=0.9)
save_sizes(fech_full, "fundo-fechamento", (1280, 1920, 2560), quality=72)
fech_strip = photo("fundo-fechamento.png", box=(0, 112, 1672, 829), target=2560, sat=0.9)
save_sizes(fech_strip, "fundo-contato", (1280, 1920), quality=72)

# ---------- recorte do evaporador (camada da frente do hero) ----------
obj = Image.open(SRC / "hero-objeto.png").convert("RGB")
marker = (255, 0, 255)
work = obj.copy()
for xy in ((2, 2), (obj.width - 3, 2), (2, obj.height - 3), (obj.width - 3, obj.height - 3), (obj.width // 2, 2)):
    ImageDraw.floodfill(work, xy, marker, thresh=34)
wa = np.asarray(work)
bg = (wa[..., 0] == 255) & (wa[..., 1] == 0) & (wa[..., 2] == 255)
alpha = (~bg).astype(np.uint8) * 255
al = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
objg = upscale(obj, 2400)
objg = grade(objg, sat=0.8, tint=(0.93, 0.985, 1.06), grain=1.8, contrast=1.08)
al = al.resize(objg.size, Image.LANCZOS)
cut = objg.convert("RGBA")
cut.putalpha(al)
bbox = cut.getbbox()
cut = cut.crop(bbox)
for w in (960, 1600):
    h = round(cut.height * w / cut.width)
    cut.resize((w, h), Image.LANCZOS).save(OUT / f"hero-objeto-{w}.webp", "WEBP", quality=82, method=6)
print("hero-objeto:", cut.size)

# ---------- recortes dos prints reais (sem barra de navegador nem dados pessoais) ----------
def real(name, box, out, widths):
    img = Image.open(PRODUCTS / name).convert("RGB").crop(box)
    img = grade(img, sat=0.95, tint=(1, 1, 1), grain=0, contrast=1.0)
    save_sizes(img, out, widths, quality=86)

real("temperatura.png", (543, 184, 1377, 768), "painel-temperatura", (640, 834))
real("historico.png", (0, 118, 1920, 1022), "painel-historico", (960, 1440, 1920))
real("historico.png", (8, 160, 655, 1020), "painel-tendencia", (480, 647))
cam = Image.open(PRODUCTS / "1.jpeg").convert("RGB").crop((543, 82, 1057, 440))
cam = grade(cam, sat=0.92, tint=(1, 1, 1), grain=0, contrast=1.0)
cam = cam.resize((cam.width * 2, cam.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 50, 3))
save_sizes(cam, "painel-camara", (640, 1028), quality=86)
cond = Image.open(PRODUCTS / "4.jpeg").convert("RGB")
cond = cond.resize((cond.width * 2, cond.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 50, 3))
save_sizes(cond, "painel-condensadora", (640, 1002), quality=86)

# ---------- logo ----------
logo = Image.open(PRODUCTS / "logo-gtech.png").convert("RGB")
la = np.asarray(logo).astype(np.float32) / 255.0
alpha_l = np.clip((la.max(axis=2) - 0.03) * 4.0, 0, 1)
logo_rgba = np.dstack([la, alpha_l])
logo = Image.fromarray((logo_rgba * 255).astype(np.uint8), "RGBA")
for w in (480, 960, 1440):
    h = round(logo.height * w / logo.width)
    logo.resize((w, h), Image.LANCZOS).save(OUT / f"logo-gtech-{w}.webp", "WEBP", quality=92, method=6)
print("logo com transparencia")

# ---------- vídeo 3D ----------
r = ROOT / "3d-render" / "renders"
shutil.copy2(r / "gtech-3d-scroll.mp4", VIDEO_OUT / "gtech-3d-scroll.mp4")
poster = Image.open(r / "gtech-3d-poster.jpg").convert("RGB")
poster.save(VIDEO_OUT / "gtech-3d-poster.webp", "WEBP", quality=80, method=6)
print("video copiado")
