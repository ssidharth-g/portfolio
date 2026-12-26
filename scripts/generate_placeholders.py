#!/usr/bin/env python3
"""
Builds the Fuse field motion study and the Sidharth CV PDF:

  public/work/motion/sample-motion-04.mp4 + -poster.webp
  public/cv/sidharth-cv.pdf

The posters in public/work/posters/, the Motion reels and the 3D reels in
public/work/3d/ are not touched by this script.

Requirements: Python 3, numpy, Pillow, reportlab, and ffmpeg on PATH.
Run from the project root:  python3 scripts/generate_placeholders.py
(With no arguments it builds the Fuse field study and the CV.)
Pass part of a slug to build only that sample, for example:
  python3 scripts/generate_placeholders.py sample-motion-04
"""

from __future__ import annotations

import math
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT_DIR = Path(__file__).resolve().parent / "fonts"
MOTION_DIR = ROOT / "public/work/motion"
CV_DIR = ROOT / "public/cv"

FPS = 24
DURATION = 5.0
FRAMES = int(FPS * DURATION)
W, H = 1024, 576

SANS = FONT_DIR / "Inter.ttf"
SANS_ITALIC = FONT_DIR / "Inter-Italic.ttf"
GILROY = FONT_DIR / "Gilroy-Regular.ttf"
GILROY_MEDIUM = FONT_DIR / "Gilroy-Medium.ttf"
GILROY_SEMIBOLD = FONT_DIR / "Gilroy-SemiBold.ttf"

RNG = np.random.default_rng(7)


# --------------------------------------------------------------------- helpers


def sans(size: int, weight: int = 500) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(SANS), size)
    try:
        font.set_variation_by_axes([weight])
    except Exception:
        pass
    return font


def tracked_width(draw: ImageDraw.ImageDraw, text: str, font, tracking: float) -> float:
    return sum(draw.textlength(ch, font=font) for ch in text) + tracking * max(len(text) - 1, 0)


def draw_tracked(draw, xy, text, font, fill, tracking=0.0, anchor="l"):
    x, y = xy
    width = tracked_width(draw, text, font, tracking)
    if anchor == "r":
        x -= width
    elif anchor == "m":
        x -= width / 2
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += draw.textlength(ch, font=font) + tracking


def to_image(arr: np.ndarray) -> Image.Image:
    return Image.fromarray(np.clip(arr * 255.0 + 0.5, 0, 255).astype(np.uint8), "RGB")


def blend(arr: np.ndarray, color, alpha: np.ndarray) -> None:
    c = np.asarray(color, dtype=np.float32) / 255.0
    arr *= (1.0 - alpha[..., None])
    arr += c[None, None, :] * alpha[..., None]


def add_light(arr: np.ndarray, color, alpha: np.ndarray) -> None:
    c = np.asarray(color, dtype=np.float32) / 255.0
    arr += c[None, None, :] * alpha[..., None]


def base_grid(w: int, h: int):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    return xx, yy


def warm_background(w: int, h: int, top=(34, 30, 26), bottom=(18, 16, 14)) -> np.ndarray:
    xx, yy = base_grid(w, h)
    u, v = xx / (w - 1), yy / (h - 1)
    t = np.clip(0.72 * v + 0.28 * u, 0, 1)
    c0 = np.asarray(top, dtype=np.float32)
    c1 = np.asarray(bottom, dtype=np.float32)
    arr = (c0[None, None, :] * (1 - t[..., None]) + c1[None, None, :] * t[..., None]) / 255.0
    radius = np.sqrt(((u - 0.5) / 0.78) ** 2 + ((v - 0.5) / 0.74) ** 2)
    vignette = np.clip(1 - 0.34 * np.maximum(radius - 0.28, 0) ** 1.5, 0.55, 1)
    return arr * vignette[..., None]


def add_grain(img: Image.Image, sigma: float = 2.2) -> Image.Image:
    arr = np.asarray(img).astype(np.float32)
    noise = RNG.normal(0, sigma, (img.height, img.width, 1)).astype(np.float32)
    return Image.fromarray(np.clip(arr + noise, 0, 255).astype(np.uint8), "RGB")


def save_webp(img: Image.Image, path: Path, quality: int = 88) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "WEBP", quality=quality, method=6)
    print(f"wrote {path.relative_to(ROOT)}  ({path.stat().st_size / 1024:.0f} KB)")


# ----------------------------------------------------------------- motion loops


def frame_orbital(t: float) -> np.ndarray:
    T = DURATION
    arr = warm_background(W, H)
    xx, yy = base_grid(W, H)
    cx, cy = W * 0.5, H * 0.5
    dx, dy = xx - cx, yy - cy
    dist = np.sqrt(dx * dx + dy * dy)
    theta = np.arctan2(dy, dx)

    add_light(arr, (184, 154, 124), 0.12 * np.exp(-((dist / 235.0) ** 2)))

    for radius, width, alpha in ((236, 1.4, 0.34), (168, 1.2, 0.28), (106, 1.1, 0.22)):
        mask = np.clip((width / 2 + 1.2 - np.abs(dist - radius)) / 1.2, 0, 1)
        blend(arr, (222, 211, 194), mask * alpha)

    # Comet trails: one full turn (or two) per loop keeps the seam invisible.
    for radius, speed, base, direction, trail_len, color, alpha, width in (
        (236, 1, 0.7, 1, 0.7, (226, 214, 197), 0.62, 2.2),
        (168, -1, 2.2, 1, 0.55, (184, 154, 124), 0.58, 1.8),
        (106, 2, 3.4, -1, 0.45, (176, 163, 146), 0.42, 1.4),
    ):
        head_angle = base + direction * speed * 2 * np.pi * t / T
        behind = ((head_angle - theta) * direction) % (2 * np.pi)
        trail = np.clip((2 * np.pi - behind) / 0.6, 0, 1) * np.exp(-behind / trail_len)
        ring = np.clip((width / 2 + 1.2 - np.abs(dist - radius)) / 1.2, 0, 1)
        blend(arr, color, ring * trail * alpha)

        px, py = cx + radius * math.cos(head_angle), cy + radius * math.sin(head_angle)
        d = np.sqrt((xx - px) ** 2 + (yy - py) ** 2)
        dot_radius = 9.0 if speed == 1 else (6.0 if speed == -1 else 4.2)
        add_light(arr, color, 0.24 * np.exp(-((d / (dot_radius * 3.4)) ** 2)))
        blend(arr, color, np.clip((dot_radius - d) / 1.3 + 0.5, 0, 1))

    # Central softly lit sphere.
    radius = 58.0
    mask = np.clip((radius - dist) / 1.4 + 0.5, 0, 1)
    light = np.clip(1.0 - ((-dx - dy) / (math.sqrt(2) * radius) * 0.5 + 0.5), 0, 1)
    shade = 0.78 + 0.22 * light
    sphere = np.asarray((217, 204, 186), dtype=np.float32)[None, None, :] / 255.0 * shade[..., None]
    arr *= (1 - mask[..., None])
    arr += sphere * mask[..., None]

    return arr


def frame_ribbons(t: float) -> np.ndarray:
    T = DURATION
    arr = warm_background(W, H, top=(31, 28, 25))
    xx, yy = base_grid(W, H)
    x = xx / (W - 1)
    cy = H * 0.5

    add_light(arr, (176, 146, 116), 0.06 * np.exp(-(((xx - W * 0.62) / (W * 0.42)) ** 2 + ((yy - H * 0.5) / (H * 0.48)) ** 2)))

    bands = (
        (-108, 36, 70, 0.44, (76, 67, 59), 1, 0.6),
        (106, 30, 58, 0.40, (103, 91, 78), -1, 1.2),
        (-46, 20, 86, 0.52, (158, 141, 120), 1, 1.9),
        (48, 14, 74, 0.58, (190, 176, 157), -1, 2.4),
        (8, 7, 94, 0.56, (184, 154, 124), 1, 3.0),
        (-10, 3, 96, 0.44, (226, 215, 200), -1, 3.5),
    )
    for offset, half, amp, alpha, color, direction, phase in bands:
        phase_t = direction * 2 * np.pi * t / T
        yc = (
            cy
            + offset
            + amp * np.sin(2 * np.pi * 0.82 * x + phase + phase_t)
            + amp * 0.3 * np.sin(2 * np.pi * 2.15 * x + phase * 1.7 - 2 * phase_t)
        )
        edge = np.clip((half + 1.2 - np.abs(yy - yc)) / 1.2, 0, 1)
        shade = 0.84 + 0.16 * np.cos(np.clip((yy - yc) / half, -1, 1) * np.pi / 2)
        c = np.asarray(color, dtype=np.float32) / 255.0
        arr *= (1 - edge[..., None] * alpha)
        arr += c[None, None, :] * shade[..., None] * edge[..., None] * alpha

    return arr


def frame_eclipse(t: float) -> np.ndarray:
    T = DURATION
    arr = warm_background(W, H, top=(29, 26, 23), bottom=(15, 13, 12))
    xx, yy = base_grid(W, H)
    cx, cy = W * 0.5, H * 0.5
    radius = 148.0

    orbit = 318.0
    ring = np.clip((1.1 / 2 + 1.2 - np.abs(np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) - orbit)) / 1.2, 0, 1)
    blend(arr, (214, 202, 186), ring * 0.2)

    sx = xx - cx
    sy = yy - cy
    sd = np.sqrt(sx * sx + sy * sy)
    add_light(arr, (190, 162, 132), 0.24 * np.exp(-((sd / (radius * 1.95)) ** 2)))
    sun_mask = np.clip((radius - sd) / 1.4 + 0.5, 0, 1)
    shade = 0.88 + 0.12 * np.clip(1 - sd / radius, 0, 1) - 0.05 * np.clip((sx + sy) / radius, 0, 1)
    sun = np.asarray((222, 210, 191), dtype=np.float32)[None, None, :] / 255.0 * shade[..., None]
    arr *= (1 - sun_mask[..., None])
    arr += sun * sun_mask[..., None]

    # A dark body crosses the light once per loop.
    bx = cx + orbit * math.cos(2 * np.pi * t / T)
    by = cy + 46 * math.sin(2 * np.pi * t / T)
    bdx, bdy = xx - bx, yy - by
    bd = np.sqrt(bdx * bdx + bdy * bdy)
    body_mask = np.clip((radius + 1 - bd) / 1.5 + 0.5, 0, 1)
    blend(arr, (17, 15, 13), body_mask)
    rim = np.clip((2.2 / 2 + 1.2 - np.abs(bd - radius - 1.0)) / 1.2, 0, 1)
    rim_light = np.clip(0.55 - bdx / (radius * 2.2), 0, 1)
    blend(arr, (203, 186, 162), rim * rim_light * 0.5 * (1 - body_mask * 0.6))

    # A faint mark on the orbit, opposite the body.
    mx, my = cx - orbit * math.cos(2 * np.pi * t / T), cy - 46 * math.sin(2 * np.pi * t / T)
    d = np.sqrt((xx - mx) ** 2 + (yy - my) ** 2)
    blend(arr, (190, 174, 154), np.clip((4.0 - d) / 1.2 + 0.5, 0, 1) * 0.55)

    return arr


def frame_pulse(t: float) -> np.ndarray:
    # Fuse field: grey dots with violet peaks on a near-black ground.
    T = DURATION
    arr = warm_background(W, H, top=(25, 23, 32), bottom=(10, 9, 14))
    xx, yy = base_grid(W, H)
    cx, cy = W * 0.5, H * 0.5
    cols, rows = 13, 5
    gap_x, gap_y = 58.0, 62.0

    add_light(arr, (139, 108, 246), 0.09 * np.exp(-(((xx - cx) / 360.0) ** 2 + ((yy - cy) / 190.0) ** 2)))

    for r in range(rows):
        line = np.clip((1.0 / 2 + 1.0 - np.abs(yy - (cy + (r - (rows - 1) / 2) * gap_y))) / 1.0, 0, 1)
        blend(arr, (214, 210, 224), line * 0.07)

    for row in range(rows):
        for col in range(cols):
            px = cx + (col - (cols - 1) / 2) * gap_x
            py = cy + (row - (rows - 1) / 2) * gap_y
            value = 0.5 + 0.5 * math.sin(2 * np.pi * 2 * t / T - 0.55 * col - 0.42 * row + 0.5)
            value = value ** 1.35

            radius = 3.2 + 15.5 * value
            reach = radius + 24
            x0, x1 = max(0, int(px - reach)), min(W, int(px + reach) + 1)
            y0, y1 = max(0, int(py - reach)), min(H, int(py + reach) + 1)
            sub_x = xx[y0:y1, x0:x1]
            sub_y = yy[y0:y1, x0:x1]
            sub = arr[y0:y1, x0:x1]
            d = np.sqrt((sub_x - px) ** 2 + (sub_y - py) ** 2)
            mask = np.clip((radius - d) / 1.3 + 0.5, 0, 1)
            c = np.asarray((192, 188, 202) if value < 0.68 else (166, 136, 255), dtype=np.float32) / 255.0
            alpha = (mask * (0.34 + 0.6 * value))[..., None]
            sub *= (1 - alpha)
            sub += c[None, None, :] * alpha
            if value > 0.72:
                halo = np.clip((15.0 / 2 + 1.1 - np.abs(d - radius - 15.0)) / 1.1, 0, 1)
                blend(sub, (139, 108, 246), halo * 0.26 * (value - 0.72) / 0.28)

    return arr


def frame_horizon(t: float) -> np.ndarray:
    T = DURATION
    arr = warm_background(W, H, top=(36, 32, 28), bottom=(20, 18, 16))
    xx, yy = base_grid(W, H)
    horizon = H * 0.665
    cx = W * 0.5 + 142 * math.sin(2 * np.pi * t / T)
    cy = H * 0.5 - 52 * math.cos(2 * np.pi * t / T)
    radius = 186.0

    dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    add_light(arr, (188, 160, 130), 0.2 * np.exp(-((dist / (radius * 1.72)) ** 2)))
    disc = np.clip((radius - dist) / 1.5 + 0.5, 0, 1)
    shade = 0.86 + 0.14 * np.clip(1 - dist / radius, 0, 1)
    shade -= 0.04 * np.clip(((xx - cx) + (yy - cy)) / radius, 0, 1)
    sun = np.asarray((222, 210, 192), dtype=np.float32)[None, None, :] / 255.0 * shade[..., None]
    arr *= (1 - disc[..., None])
    arr += sun * disc[..., None]

    # Lower plane, then its horizon line.
    plane = np.clip((yy - horizon) / 1.6 + 0.5, 0, 1)
    depth = np.clip((yy - horizon) / (H - horizon), 0, 1)
    c_top = np.asarray((30, 27, 23), dtype=np.float32)[None, None, :] / 255.0
    c_bot = np.asarray((15, 13, 12), dtype=np.float32)[None, None, :] / 255.0
    plane_color = c_top * (1 - depth[..., None]) + c_bot * depth[..., None]
    arr *= (1 - plane[..., None])
    arr += plane_color * plane[..., None]

    line = np.clip((1.2 / 2 + 1.0 - np.abs(yy - horizon)) / 1.0, 0, 1)
    blend(arr, (217, 203, 184), line * 0.32)

    # Broken reflection lines, shimmering at three cycles per loop.
    for k in range(1, 15):
        ly = horizon + 9 + k * 14.5
        fade = (1 - k / 15) ** 1.2
        shimmer = 0.5 + 0.5 * math.sin(2 * np.pi * 3 * t / T + k * 1.15)
        half = (radius * 0.84) * (1 - k / 17) * (0.55 + 0.45 * shimmer)
        x_mask = np.clip((half - np.abs(xx - cx)) / 1.6, 0, 1)
        y_mask = np.clip((max(1.0, 3.2 - k * 0.14) / 2 + 1.1 - np.abs(yy - ly)) / 1.1, 0, 1)
        blend(arr, (196, 176, 150), x_mask * y_mask * (0.1 + 0.32 * fade * shimmer))

    return arr


MOTIONS = (
    ("sample-motion-01", "ORBITAL IDENT", "SAMPLE MOTION 01", frame_orbital, 0.18),
    ("sample-motion-02", "RIBBON LOOP", "SAMPLE MOTION 02", frame_ribbons, 0.25),
    ("sample-motion-03", "ECLIPSE LOOP", "SAMPLE MOTION 03", frame_eclipse, 0.31),
    ("sample-motion-04", "MOTION STUDY", "FUSE FIELD", frame_pulse, 0.15),
    ("sample-motion-05", "SLOW LIGHT", "SAMPLE MOTION 05", frame_horizon, 0.22),
)


def video_label_overlay(top_left: str, bottom_left: str, ink=(232, 223, 210, 205)) -> Image.Image:
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    tick_color = (ink[0], ink[1], ink[2], 96)
    font = sans(14, 600)
    left = 58
    top, bottom = 86, H - 94

    # Labels sit on the left only, so the Preview button has a clean corner.
    tick = 11
    for y, sy in ((top - 13, 1), (bottom + 29, -1)):
        x = left - 16
        draw.line((x, y, x + tick, y), fill=tick_color, width=1)
        draw.line((x, y, x, y + sy * tick), fill=tick_color, width=1)

    draw_tracked(draw, (left, top), top_left, font, ink, tracking=3.2)
    draw_tracked(draw, (left, bottom), bottom_left, font, ink, tracking=3.2)
    return overlay


def build_motion(only: tuple[str, ...] = ()) -> None:
    MOTION_DIR.mkdir(parents=True, exist_ok=True)
    for index, (slug, title, top_left, fn, poster_t) in enumerate(MOTIONS, start=1):
        if only and not any(key in slug for key in only):
            continue
        # Fuse field uses cool grey label text to match its grey and violet frame.
        ink = (226, 222, 236, 208) if slug == "sample-motion-04" else (232, 223, 210, 205)
        overlay = video_label_overlay(top_left, title, ink)
        poster_arr = fn(poster_t * DURATION)
        poster_arr += RNG.normal(0, 0.004, (H, W, 1)).astype(np.float32)
        poster = to_image(poster_arr).convert("RGBA")
        poster = Image.alpha_composite(poster, overlay).convert("RGB")
        save_webp(poster, MOTION_DIR / f"{slug}-poster.webp", quality=86)

        out = MOTION_DIR / f"{slug}.mp4"
        cmd = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
            "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "21",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out),
        ]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        assert proc.stdin is not None
        for frame in range(FRAMES):
            t = DURATION * frame / FRAMES
            arr = fn(t)
            arr += RNG.normal(0, 0.0035, (H, W, 1)).astype(np.float32)
            img = to_image(arr).convert("RGBA")
            img = Image.alpha_composite(img, overlay).convert("RGB")
            proc.stdin.write(img.tobytes())
        proc.stdin.close()
        code = proc.wait()
        if code != 0:
            raise RuntimeError(f"ffmpeg failed for {out.name} with exit code {code}")
        print(f"wrote {out.relative_to(ROOT)}  ({out.stat().st_size / 1024:.0f} KB)")


# ------------------------------------------------------------ shared canvas helper


def gradient_canvas(w: int, h: int, top, bottom) -> Image.Image:
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    c0 = np.asarray(top, dtype=np.float32)[None, None, :]
    c1 = np.asarray(bottom, dtype=np.float32)[None, None, :]
    arr = (c0 * (1 - yy[..., None]) + c1 * yy[..., None]) / 255.0
    arr = np.repeat(arr, w, axis=1)
    return to_image(arr)


# ------------------------------------------------------------------- CV file


def build_cv() -> None:
    """Builds Sidharth's one-page CV PDF in the black and violet theme."""
    from reportlab.lib.colors import HexColor
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.pdfgen import canvas
    from reportlab.platypus import Paragraph

    for name, path in (
        ("Gilroy", GILROY),
        ("Gilroy-Medium", GILROY_MEDIUM),
        ("Gilroy-SemiBold", GILROY_SEMIBOLD),
        ("Inter", SANS),
        ("Inter-Italic", SANS_ITALIC),
    ):
        pdfmetrics.registerFont(TTFont(name, str(path)))

    bg = HexColor("#0b0a0f")
    ink = HexColor("#f8f6fc")
    text = HexColor("#ece9f2")
    soft = HexColor("#c4bdce")
    muted = HexColor("#918aa2")
    accent_soft = HexColor("#b9a3ff")
    rule = HexColor("#2b2838")

    pw, ph = 595.28, 841.89
    m = 46.0
    cw = pw - 2 * m
    CV_DIR.mkdir(parents=True, exist_ok=True)
    out = CV_DIR / "sidharth-cv.pdf"
    c = canvas.Canvas(str(out), pagesize=(pw, ph))
    c.setTitle("Sidharth — 3D Generalist | Motion Designer")
    c.setAuthor("Sidharth")
    c.setSubject("CV 2026")

    c.setFillColor(bg)
    c.rect(0, 0, pw, ph, stroke=0, fill=1)

    def tracked(x, y, txt, font, size, color, tracking=0.0, align="left"):
        width = pdfmetrics.stringWidth(txt, font, size) + tracking * max(len(txt) - 1, 0)
        if align == "right":
            x -= width
        elif align == "center":
            x -= width / 2
        obj = c.beginText()
        obj.setTextOrigin(x, y)
        obj.setFont(font, size)
        obj.setFillColor(color)
        obj.setCharSpace(tracking)
        obj.textOut(txt)
        # Reset inside the text object so Paragraph text is not tracked too.
        obj.setCharSpace(0)
        c.drawText(obj)
        return width

    def para(txt, style, x, y_top, width):
        p = Paragraph(txt, style)
        _, h = p.wrap(width, 4000)
        p.drawOn(c, x, y_top - h)
        return h

    body = ParagraphStyle("body", fontName="Inter", fontSize=8.7, leading=12.6, textColor=soft)
    bullet = ParagraphStyle("bullet", parent=body, leftIndent=9, firstLineIndent=-9, spaceAfter=2.4)
    role = ParagraphStyle("role", fontName="Gilroy-Medium", fontSize=10.6, leading=13.4, textColor=text)
    link_line = ParagraphStyle("links", fontName="Inter", fontSize=8.4, leading=12.6, textColor=soft)
    side_item = ParagraphStyle("side", fontName="Inter", fontSize=8.6, leading=12.4, textColor=soft, spaceAfter=2.4)

    def section(x, y, label, width):
        tracked(x, y, label, "Inter", 7.0, accent_soft, 1.9)
        c.setStrokeColor(rule)
        c.setLineWidth(0.8)
        c.line(x, y - 8, x + width, y - 8)
        return y - 22

    y = ph - 46
    tracked(m, y, "CURRICULUM VITAE  —  2026", "Inter", 7.0, accent_soft, 2.0)
    c.setFillColor(ink)
    c.setFont("Gilroy-SemiBold", 46)
    c.drawString(m - 1.5, y - 52, "Sidharth")
    c.setFillColor(accent_soft)
    c.setFont("Gilroy", 14.5)
    c.drawString(m, y - 74, "3D Generalist | Motion Designer")

    links = (
        '<link href="mailto:sidharthg014@gmail.com" color="#b9a3ff">sidharthg014@gmail.com</link>'
        '  ·  <link href="tel:+918971283958" color="#b9a3ff">+91 8971283958</link>'
        "  ·  Bangalore, Karnataka"
    )
    h = para(links, link_line, m, y - 86, cw)
    links2 = (
        '<link href="https://www.linkedin.com/in/sidharth-g" color="#b9a3ff">linkedin.com/in/sidharth-g</link>'
        '  ·  <link href="https://www.artstation.com/black_star" color="#b9a3ff">artstation.com/black_star</link>'
    )
    h2 = para(links2, link_line, m, y - 86 - h, cw)
    top = y - 86 - h - h2 - 14
    c.setStrokeColor(rule)
    c.setLineWidth(0.8)
    c.line(m, top, pw - m, top)

    left_x, left_w = m, 322.0
    right_x = m + left_w + 30.0
    right_w = pw - m - right_x

    ly = top - 28
    ly = section(left_x, ly, "PROFILE", left_w)
    ly -= para(
        "3D Artist with 5+ years of experience across the full production pipeline of 3D, "
        "with hands-on motion design knowledge and expertise to generate visuals using AI-driven agents.",
        body,
        left_x,
        ly,
        left_w,
    ) + 22

    ly = section(left_x, ly, "EXPERIENCE", left_w)
    jobs = (
        (
            "3D Generalist | Motion Designer | AI Generalist",
            "Innopay Technologies",
            "2024 – Present",
            (
                "Brought brands to life through mascots that became their identity, crafted engaging social content and produced motion graphics with a creative spark.",
                "Used AI to generate content and marketing strategies for tight deadlines, and created images and videos with AI agents.",
            ),
        ),
        (
            "AR/VR 3D Artist",
            "Cryenx Labs AR/VR",
            "2023 – 2024",
            (
                "Developed optimized, photorealistic 3D models of ancient sculptures for WebGL and AR/VR platforms, achieving 90% replication accuracy.",
                "Brought historic and world-famous paintings to life through engaging animations.",
            ),
        ),
        (
            "3D Generalist",
            "AdamEveFamily",
            "2022 – 2023",
            (
                "Built a consistent multi-software workflow to craft hyper-realistic and stylized characters and environments straight from concepts.",
                "Turned simple concepts into stylized characters full of personality.",
            ),
        ),
        (
            "Graphic Designer and Video Editor",
            "Entuple Technologies",
            "2021 – 2022",
            (
                "Streamlined the production pipeline with efficient workflows, cutting turnaround times while collaborating across departments.",
                "Created engaging brand content and visually striking videos for social platforms.",
            ),
        ),
    )
    for title, company, years, bullets in jobs:
        ly -= para(title, role, left_x, ly, left_w)
        tracked(left_x, ly - 11, company, "Gilroy-Medium", 9.2, accent_soft)
        tracked(left_x + left_w, ly - 11, years, "Inter", 7.6, muted, 0.4, "right")
        ly -= 24
        for item in bullets:
            ly -= para("–  " + item, bullet, left_x, ly, left_w) + 3.4
        ly -= 11

    ry = top - 28
    ry = section(right_x, ry, "EXPERTISE", right_w)
    for item in (
        "3D Modeling and Texturing",
        "Animation and Lighting",
        "Video Editing and Graphic Design",
        "Motion Graphics Design",
        "AI Visual Generation",
    ):
        ry -= para(item, side_item, right_x, ry, right_w)
    ry -= 18

    ry = section(right_x, ry, "EDUCATION", right_w)
    for degree, school, year in (
        ("Bachelor’s in Visual Arts", "Bangalore North University", "2023"),
        ("Diploma in Animation", "Bangalore Animation College", "2021"),
    ):
        ry -= para(degree, role, right_x, ry, right_w)
        tracked(right_x, ry - 11, school, "Inter", 7.6, muted)
        tracked(right_x + right_w, ry - 11, year, "Inter", 7.6, muted, 0.4, "right")
        ry -= 34

    ry = section(right_x, ry, "BASED IN", right_w)
    ry -= para("Bangalore, Karnataka, India", side_item, right_x, ry, right_w)

    c.setStrokeColor(rule)
    c.setLineWidth(0.8)
    c.line(m, 46, pw - m, 46)
    tracked(
        m,
        32,
        "Sidharth  ·  3D Generalist | Motion Designer  ·  sidharthg014@gmail.com",
        "Inter",
        6.8,
        muted,
        1.0,
    )

    c.showPage()
    c.save()
    print(f"wrote {out.relative_to(ROOT)}  ({out.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    import sys

    args = tuple(arg for arg in sys.argv[1:] if not arg.startswith("-"))
    build_motion(args or ("sample-motion-04",))
    if not args:
        build_cv()
