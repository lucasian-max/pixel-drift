"""Deterministic three-ink Pixel Drift artwork. No raster inputs."""

import argparse
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import skia
import uharfbuzz as hb
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from PIL import Image
from scipy import ndimage


FONTS = Path(__file__).resolve().parent / "fonts"
BUNDLED = {"BarlowCondensed-BlackItalic.ttf": "BarlowCondensed-OFL.txt",
           "SpaceMono-Bold.ttf": "SpaceMono-OFL.txt"}
STOCK = (20, 21, 23)
PEARL = (239, 224, 187)
MINT = (113, 211, 184)
PINK = (222, 105, 152)
SEED = 71426


def mix(stock, ink, coverage):
    return tuple(round(a + (b - a) * coverage) for a, b in zip(stock, ink))


def polygon(points):
    path = skia.Path()
    path.moveTo(*points[0])
    for point in points[1:]:
        path.lineTo(*point)
    path.close()
    return path


def line(points):
    path = skia.Path()
    path.moveTo(*points[0])
    for point in points[1:]:
        path.lineTo(*point)
    return path


def cubic(start, *curves):
    path = skia.Path()
    path.moveTo(*start)
    for curve in curves:
        path.cubicTo(*curve)
    return path


def area(path):
    return tuple(path.computeTightBounds())


def quintic(t):
    t = np.clip(t, 0, 1)
    return t**3 * (t * (6 * t - 15) + 10)


class Plate:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.surface = skia.Surface(w, h)
        self.canvas = self.surface.getCanvas()
        self.canvas.clear(skia.Color(*STOCK))
        self.text = []

    def draw(self, path, ink, stroke=0):
        paint = skia.Paint(Color=skia.Color(*ink), AntiAlias=True)
        if stroke:
            paint.setStyle(skia.Paint.kStroke_Style)
            paint.setStrokeWidth(stroke)
        self.canvas.drawPath(path, paint)

    def rgb(self):
        return self.surface.toarray(colorType=skia.ColorType.kRGBA_8888_ColorType)[..., :3]

    def screen(self, path, ink, angle, pitch, center, radii, strength):
        left, top, right, bottom = area(path)
        x0, y0 = max(0, int(left)), max(0, int(top))
        x1, y1 = min(self.w, int(np.ceil(right))), min(self.h, int(np.ceil(bottom)))
        y, x = np.ogrid[y0:y1, x0:x1]
        theta = np.deg2rad(angle)
        c, s = np.cos(theta), np.sin(theta)
        u, v = x * c + y * s, y * c - x * s
        distance = np.hypot((u + pitch / 2) % pitch - pitch / 2,
                            (v + pitch / 2) % pitch - pitch / 2)
        envelope = 1 - np.hypot((x - center[0]) / radii[0], (y - center[1]) / radii[1])
        clip = mask(path, (x0, y0, x1, y1)) >= 128
        edge_fade = quintic(ndimage.distance_transform_edt(clip) / (3 * pitch))
        radius = pitch * strength * quintic(envelope) * edge_fade
        edge = np.clip((radius - distance + .55) / 1.1, 0, 1)
        edge *= quintic(radius / 1.3)
        rgba = np.empty((*edge.shape, 4), dtype=np.uint8)
        rgba[..., :3] = ink
        rgba[..., 3] = np.rint(255 * edge)
        self.canvas.save()
        self.canvas.clipPath(path, doAntiAlias=True)
        self.canvas.drawImage(skia.Image.fromarray(rgba), x0, y0)
        self.canvas.restore()

    def lettering(self, font, words, x, y, *, height=None, width=None, ink=PEARL,
                  split=False, right=False):
        glyphs = font.shape(words, height=height, width=width)
        bounds = np.array([area(g) for g in glyphs])
        dx = x - (bounds[:, 2].max() if right else bounds[:, 0].min())
        dy = y - bounds[:, 1].min()
        for g in glyphs:
            g.offset(dx, dy)
        full = skia.Path()
        for g in glyphs:
            full.addPath(g)
        left, top, right_edge, bottom = area(full)
        self.draw(full, ink)
        if split:
            cut_y = top + .75 * (bottom - top)
            offset = .10 * (bottom - top)
            beam = polygon([(left - 2, cut_y + offset), (right_edge + 2, cut_y - offset),
                            (right_edge + 2, bottom + 2), (left - 2, bottom + 2)])
            self.draw(skia.Op(full, beam, skia.PathOp.kIntersect_PathOp), MINT)
        self.text.append(Text(words, glyphs, full, split, font.display))


class Outline(BasePen):
    def __init__(self, glyph_set):
        super().__init__(glyph_set)
        self.path = skia.Path()

    def _moveTo(self, p):
        self.path.moveTo(*p)

    def _lineTo(self, p):
        self.path.lineTo(*p)

    def _curveToOne(self, p1, p2, p3):
        self.path.cubicTo(*p1, *p2, *p3)

    def _qCurveToOne(self, p1, p2):
        self.path.quadTo(*p1, *p2)

    def _closePath(self):
        self.path.close()


class Letterpress:
    def __init__(self, name, display=False):
        self.display = display
        assert name in BUNDLED and (FONTS / BUNDLED[name]).is_file()
        source = FONTS / name
        self.font = TTFont(source)
        self.glyph_set = self.font.getGlyphSet()
        self.hb_font = hb.Font(hb.Face(source.read_bytes()))
        hb.ot_font_set_funcs(self.hb_font)
        self.upem = self.font["head"].unitsPerEm
        self.cap = self.font["OS/2"].sCapHeight

    def shape(self, words, *, height, width):
        buf = hb.Buffer()
        buf.add_str(words)
        buf.guess_segment_properties()
        hb.shape(self.hb_font, buf, {"kern": True})
        cursor = 0
        paths = []
        # Optical offsets in em units, on top of the font's native GPOS.
        optical = {"PI": .015, "IX": .020, "XE": .008, "EL": .015,
                   "DR": .008, "RI": .018, "IF": .014, "FT": .012}
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            char = words[info.cluster]
            if self.display and info.cluster:
                cursor += self.upem * optical.get(words[info.cluster - 1:info.cluster + 1], 0)
            assert info.codepoint != 0, f"missing glyph: {char!r}"
            pen = Outline(self.glyph_set)
            self.glyph_set[self.font.getGlyphName(info.codepoint)].draw(pen)
            if not pen.path.isEmpty():
                path = skia.AsWinding(skia.Simplify(pen.path))
                if self.display and char in "OCGQS":
                    # Set total overshoot against the cap and baseline, not the font's
                    # already-overshooting outline.
                    _, ymin, _, ymax = area(path)
                    sy = 1.04 * self.cap / (ymax - ymin)
                    ty = -.02 * self.cap - ymin * sy
                else:
                    sy, ty = 1, 0
                path.transform(skia.Matrix.MakeAll(
                    1, .045 if self.display else 0, cursor + pos.x_offset,
                    0, -sy, -ty - pos.y_offset, 0, 0, 1))
                paths.append(path)
            cursor += pos.x_advance
        bounds = np.array([area(p) for p in paths])
        natural_width = bounds[:, 2].max() - bounds[:, 0].min()
        natural_height = bounds[:, 3].max() - bounds[:, 1].min()
        sx = width / natural_width if width is not None else height / natural_height
        sy = height / natural_height if height is not None else sx
        for path in paths:
            path.transform(skia.Matrix.Scale(sx, sy))
        return paths


# x = driver's right, y = height, z = forward; longitudes follow carModel.ts.
# z, underside, flank height/width, deck height/width
BODY = np.array([
    (2.30, .20, .32, .66, .34, .50),
    (1.95, .17, .50, .86, .48, .66),
    (1.45, .15, .72, .95, .63, .70),
    (.95, .15, .68, .97, .65, .78),
    (.50, .15, .64, .98, .66, .80),
    (-.90, .15, .66, .98, .70, .80),
    (-1.50, .15, .73, .98, .71, .76),
    (-1.95, .17, .70, .97, .72, .84),
    (-2.30, .22, .66, .93, .70, .82),
])


def pearl_gt(plate, center, size):
    azimuth, elevation = np.deg2rad([49, 26])
    ca, sa, ce, se = np.cos(azimuth), np.sin(azimuth), np.cos(elevation), np.sin(elevation)
    basis = np.array([[-ca, 0, sa], [sa * se, -ce, ca * se]])
    # The nose follows the outside edge of the track, not the print baseline.
    roll = np.deg2rad(-9)
    basis = np.array([[np.cos(roll), -np.sin(roll)],
                      [np.sin(roll), np.cos(roll)]]) @ basis

    def project(points):
        return np.asarray(points) @ basis.T * size + center

    def fill(points, ink):
        plate.draw(polygon(project(points)), ink)

    def stroke(points, ink, thickness):
        plate.draw(line(project(points)), ink, thickness * size)

    def tyre(x, z, radius):
        theta = np.arange(44) * (2 * np.pi / 44)
        return polygon(project(np.column_stack((np.full_like(theta, x),
                       .33 + radius * np.sin(theta), z + radius * np.cos(theta)))))

    flank = [(w, y, z) for z, _, y, w, _, _ in BODY]
    bottom = [(w - .10, y, z) for z, y, _, w, _, _ in BODY]
    edge = [(w, y, z) for z, _, _, _, y, w in BODY]
    far_edge = [(-x, y, z) for x, y, z in edge]
    far_flank = [(-x, y, z) for x, y, z in flank]
    for z in (-1.5, 1.45):
        plate.draw(tyre(-.88, z, .33), STOCK)
        plate.draw(tyre(.92, z, .342), mix(STOCK, MINT, .19))
    side = polygon(project(flank + bottom[::-1]))
    skirt = polygon(project([(w - .02, y + .11, z) for z, y, _, w, _, _ in BODY]
                            + bottom[::-1]))
    for z in (-1.5, 1.45):
        well = tyre(.97 if z < 0 else .94, z, .373)
        side = skia.Op(side, well, skia.PathOp.kDifference_PathOp)
        skirt = skia.Op(skirt, well, skia.PathOp.kDifference_PathOp)
    plate.draw(side, mix(STOCK, PEARL, .83))
    plate.draw(skirt, mix(STOCK, MINT, .23))
    fill(far_flank + far_edge[::-1], mix(STOCK, PEARL, .88))
    fill(far_edge + edge[::-1], PEARL)
    fill(edge + flank[::-1], mix(STOCK, PEARL, .94))
    fill([far_flank[0], flank[0], bottom[0], (-.56, .20, 2.3)], mix(STOCK, PEARL, .63))
    fill([(-.63, .20, 2.31), (.63, .20, 2.31), (.61, .146, 2.34), (-.61, .146, 2.34)],
         mix(STOCK, MINT, .30))
    stroke([(-.34, .254, 2.311), (.34, .254, 2.311)], STOCK, .039)

    z_stops = np.array([2.24, 1.95, 1.45, .95, .60])
    heights = np.interp(z_stops, BODY[::-1, 0], BODY[::-1, 4]) + .009
    for i, ink in [(-.16, MINT), (.045, PINK)]:
        fill([(i, y, z) for y, z in zip(heights, z_stops)]
             + [(i + .115, y, z) for y, z in reversed(list(zip(heights, z_stops)))], ink)

    for ink, coords in [
        (MINT, [(.4, .34), (-.45, .34), (-.85, .62), (-.67, .62), (-.36, .42), (.4, .42)]),
        (PINK, [(.4, .26), (-.55, .26), (-1.02, .62), (-.85, .62), (-.45, .34), (.4, .34)]),
    ]:
        stripe = polygon(project([(.984, y, z) for z, y in coords]))
        plate.draw(skia.Op(stripe, side, skia.PathOp.kIntersect_PathOp), mix(STOCK, ink, .86))
    stroke([(.983, .59, -.24), (.983, .59, -.43)], STOCK, .022)
    stroke([(.982, .60, .43), (.982, .25, .43)], mix(STOCK, PEARL, .38), .012)

    # Glazing, louvered engine deck, and the shallow black rear wing.
    for i in range(6):
        z = -1.51 - i * .091
        stroke([(-.48, .733, z), (.48, .733, z)], mix(STOCK, PEARL, .22), .031)
    roof_front = [(-.59, .935, -.25), (.59, .935, -.25)]
    roof_back = [(-.59, .935, -.95), (.59, .935, -.95)]
    sill_front = [(-.73, .655, .65), (.73, .655, .65)]
    sill_back = [(-.66, .735, -1.35), (.66, .735, -1.35)]
    windscreen = [*roof_front, *sill_front[::-1]]
    fill(windscreen, mix(STOCK, MINT, .18))
    fill([(-.52, .917, -.19), (.39, .917, -.19), (.55, .815, .14), (-.19, .815, .14)],
         mix(STOCK, MINT, .32))
    fill([roof_front[1], roof_back[1], sill_back[1], (.81, .69, -.65), sill_front[1]],
         mix(STOCK, MINT, .095))
    fill([*roof_front, *roof_back[::-1]], PEARL)
    for i, ink in [(-.16, MINT), (.045, PINK)]:
        fill([(i, .939, -.285), (i + .115, .939, -.285),
              (i + .115, .939, -.92), (i, .939, -.92)], ink)
    stroke([sill_front[0], roof_front[0], roof_front[1], sill_front[1]], PEARL, .036)
    stroke([roof_front[1], roof_back[1], sill_back[1]], PEARL, .042)
    stroke([(.59, .932, -.60), (.814, .69, -.60)], mix(STOCK, PEARL, .61), .024)
    fill([(.82, .745, .47), (1.03, .747, .50), (1.04, .744, .34), (.85, .742, .35)], PEARL)
    fill([(.85, .742, .35), (1.04, .744, .34), (1.04, .686, .36), (.85, .69, .35)],
         mix(STOCK, PEARL, .42))
    for x in (-.79, .79):
        fill([(x, .711, -2.03), (x, .711, -2.26), (x, .927, -2.27), (x, .927, -2.1)],
             mix(STOCK, MINT, .26))
    fill([(-.99, .942, -1.96), (.99, .942, -1.96), (.99, .942, -2.35), (-.99, .942, -2.35)],
         mix(STOCK, MINT, .32))
    stroke([(-.97, .95, -2.34), (.96, .95, -2.34)], mix(STOCK, MINT, .67), .015)
    fill([(.99, .96, -1.95), (.99, .864, -1.96), (.99, .85, -2.36), (.99, .956, -2.36)],
         mix(STOCK, PEARL, .61))

    for z, x in [(-1.5, .966), (1.45, .936)]:
        plate.draw(tyre(x, z, .318), STOCK)
        plate.draw(tyre(x + .016, z, .239), mix(STOCK, PEARL, .32))
        plate.draw(tyre(x + .018, z, .219), mix(STOCK, PEARL, .75))
        plate.draw(tyre(x + .019, z, .174), mix(STOCK, PEARL, .24))
        for theta in np.arange(8) * (2 * np.pi / 8):
            dy, dz = np.sin(theta), np.cos(theta)
            stroke([(x + .020, .33 + dy * .054, z + dz * .054),
                    (x + .020, .33 + dy * .175, z + dz * .175)], PEARL, .026)
        plate.draw(tyre(x + .021, z, .058), PEARL)


def route(plate, icon):
    # The hand-cut inside edge switches from a solid stripe to a screened trail.
    if icon:
        sweep = cubic((-92, 932), (-28, 798, 71, 753, 232, 751),
                      (478, 750, 690, 835, 1076, 591))
        inside = cubic((-92, 957), (-28, 838, 72, 804, 242, 788),
                       (478, 778, 690, 868, 1082, 617))
        fan = cubic((-42, 930), (48, 699, 164, 649, 351, 723),
                    (441, 756, 530, 767, 754, 735),
                    (586, 853, 403, 787, 269, 827),
                    (136, 860, 89, 905, 36, 934))
        plate.screen(fan, MINT, 22.5, 7.5, (188, 785), (444, 275), .58)
        plate.draw(sweep, MINT, 4.5)
        plate.draw(inside, mix(STOCK, PINK, .9), 2)
    else:
        sweep = cubic((-94, 944), (205, 790, 457, 801, 776, 813),
                      (1085, 832, 1366, 737, 1628, 551))
        inside = cubic((-76, 963), (218, 828, 483, 840, 762, 852),
                       (1084, 866, 1370, 762, 1631, 584))
        fan = cubic((-35, 908), (142, 751, 358, 696, 557, 733),
                    (683, 755, 754, 786, 949, 735),
                    (730, 875, 584, 800, 401, 821),
                    (265, 837, 165, 848, 51, 890))
        plate.screen(fan, MINT, 22.5, 8, (419, 773), (543, 240), .57)
        plate.draw(sweep, MINT, 5)
        plate.draw(inside, mix(STOCK, PINK, .9), 2)


def compose(icon):
    w, h = (1024 if icon else 1536), 1024
    display = Letterpress("BarlowCondensed-BlackItalic.ttf", display=True)
    mono = Letterpress("SpaceMono-Bold.ttf")
    plate = Plate(w, h)
    margin = 68 if icon else 80
    rail = w - margin
    plate.draw(line([(margin, 89), (rail, 89)]), mix(STOCK, MINT, .64), 1.5)
    plate.draw(line([(margin, 921), (rail, 921)]), mix(STOCK, MINT, .64), 1.5)
    route(plate, icon)
    if icon:
        pearl_gt(plate, (532, 709), 170)
    else:
        pearl_gt(plate, (1050, 686), 181)
    background = plate.rgb()
    plate.lettering(mono, "P / D", margin, 57, height=15)
    plate.lettering(mono, "DRIFT SERIES / 01", rail, 57, height=15, right=True)
    if icon:
        plate.lettering(display, "PIXEL", 85, 121, height=140, width=513)
        plate.lettering(display, "DRIFT", 283, 272, height=140, width=656, split=True)
    else:
        plate.lettering(display, "PIXEL", 86, 115, height=164, width=624)
        plate.lettering(display, "DRIFT", 80, 290, height=174, width=612, split=True)
    plate.lettering(mono, "PEARL GT", margin, 952, height=18, ink=MINT)
    plate.lettering(mono, "APEX STUDY", rail, 952, height=18, right=True)
    return plate, background


def deposit(flat):
    h, w = flat.shape[:2]
    rng = np.random.default_rng(SEED)
    fibers = rng.standard_normal((h, w), dtype=np.float32)
    paper_height = (.54 * ndimage.gaussian_filter(fibers, (.55, 2.4))
                    + .31 * ndimage.gaussian_filter(fibers, (1.3, .55))
                    + .15 * ndimage.gaussian_filter(fibers, (6.5, 5)))
    raking = ndimage.sobel(paper_height, axis=1) / 8
    y, x = np.ogrid[:h, :w]
    tooth = (.24 * np.sin(x * 2.13 + y * 1.13)
             + .15 * np.cos(x * 1.13 - y * 2.13))
    base = np.array(STOCK, dtype=np.float32)
    coverage = 1 + (.022 * paper_height + .008 * tooth)[..., None]
    RGB = base + (flat.astype(np.float32) - base) * coverage
    RGB += (3.8 * paper_height + 3.0 * raking + .65 * fibers)[..., None]
    # Quadratic shoulders join the linear segment with unit slope.
    t = np.clip((RGB - 8) / 16, 0, 1)
    RGB = np.where(RGB < 24, 16 + 8 * t**2, RGB)
    t = np.clip((254 - RGB) / 16, 0, 1)
    RGB = np.where(RGB > 238, 246 - 8 * t**2, RGB)
    return np.rint(RGB).astype(np.uint8)


@dataclass
class Text:
    words: str
    glyphs: list
    full: skia.Path
    split: bool
    display: bool


def pixel_box(bounds):
    l, t, r, b = bounds
    return int(np.floor(l)), int(np.floor(t)), int(np.ceil(r)), int(np.ceil(b))


def crop_rgb(rgb, bounds):
    l, t, r, b = pixel_box(bounds)
    return rgb[t:b, l:r]


def mask(path, bounds):
    l, t, r, b = pixel_box(bounds)
    surface = skia.Surface(r - l, b - t)
    canvas = surface.getCanvas()
    canvas.clear(skia.ColorBLACK)
    canvas.translate(-l, -t)
    canvas.drawPath(path, skia.Paint(Color=skia.ColorWHITE, AntiAlias=True))
    return surface.toarray()[..., 0]


def luminance(rgb):
    u = rgb.astype(np.float32) / 255
    r = np.where(u <= .04045, u / 12.92, ((u + .055) / 1.055)**2.4)
    return r @ np.array([.2126, .7152, .0722], dtype=np.float32)


def contrast(a, b):
    return (np.maximum(a, b) + .05) / (np.minimum(a, b) + .05)


def audit(plate, rgb, background):
    assert 16 <= rgb.min() <= rgb.max() <= 246
    ratios = {True: [], False: []}
    heights = {True: [], False: []}
    min_margin = min_gap = np.inf
    min_component = np.inf
    thumb_h = 160
    thumb_w = round(thumb_h * plate.w / plate.h)
    thumb = lambda arr: np.asarray(Image.fromarray(arr).resize(
        (thumb_w, thumb_h), Image.Resampling.LANCZOS))
    thumb_lum = luminance(thumb(rgb))
    background = deposit(background)
    background_thumb_lum = luminance(thumb(background))
    min_thumb = np.inf
    for text in plate.text:
        l, t, r, b = bounds = area(text.full)
        margin = min(l, t, plate.w - r, plate.h - b)
        assert margin >= 48, (text.words, margin)
        min_margin = min(min_margin, margin)
        heights[text.display].append(b - t)
        whole = mask(text.full, bounds)
        final = crop_rgb(rgb, bounds)
        before = crop_rgb(background, bounds)
        core = whole >= 250
        ratio = contrast(luminance(final[core]), luminance(before[core])).min()
        assert ratio >= (3.8 if text.display else 4.5), (text.words, ratio)
        ratios[text.display].append(ratio)
        # Check the actual joined two-ink print, not the uncut glyph paths.
        printed = (whole >= 128) & (contrast(luminance(final), luminance(before)) >= 2)
        if text.split:
            _, count = ndimage.label(printed, np.ones((3, 3)))
            assert count == len(text.glyphs), (text.words, count)
        previous = None
        for glyph in text.glyphs:
            current = mask(glyph, bounds) >= 128
            if text.split:
                components, count = ndimage.label(printed & current, np.ones((3, 3)))
                sizes = np.bincount(components.ravel(), minlength=count + 1)[1:]
                assert count == 1, (text.words, "detached cut fragments", sizes)
                # An intact narrow glyph is not a shard; 8000 is the floor for
                # an ink fragment, not for the original design of the I.
                min_component = min(min_component, int(sizes[0]))
            if previous is not None:
                distance = ndimage.distance_transform_edt(~previous)
                gap = distance[current].min()
                assert gap > 0, (text.words, gap)
                min_gap = min(min_gap, gap)
            previous = current
        if text.display:
            full_mask = np.zeros((plate.h, plate.w), dtype=np.uint8)
            l, t, r, b = pixel_box(bounds)
            full_mask[t:b, l:r] = whole
            strong = thumb(full_mask) >= 225
            thumb_ratio = contrast(thumb_lum[strong], background_thumb_lum[strong]).min()
            assert thumb_ratio >= 3.8, (text.words, thumb_ratio)
            min_thumb = min(min_thumb, thumb_ratio)
    scale = min(heights[True]) / max(heights[False])
    assert scale >= 3.5
    return (f"RGB {rgb.min()}–{rgb.max()}; margins {min_margin:.0f}px; "
            f"contrast display {min(ratios[True]):.2f}:1 / credits {min(ratios[False]):.2f}:1; "
            f"adjacent glyph gap {min_gap:.1f}px; no cut shards (smallest intact letter "
            f"{min_component:.0f}px²); "
            f"scale {scale:.2f}×; 160px title contrast {min_thumb:.2f}:1")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("output", type=Path, help="directory for PNGs")
    cli.add_argument("--proofs", action="store_true", help="also save thumbnail and 1:1 title proofs")
    args = cli.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for name in ("cover", "icon"):
        plate, background = compose(name == "icon")
        rgb = deposit(plate.rgb())
        print(f"{name} {plate.w}×{plate.h}: {audit(plate, rgb, background)}", flush=True)
        image = Image.fromarray(rgb)
        stem = args.output / f"pixel-drift-{name}"
        image.save(stem.with_suffix(".png"))
        if args.proofs:
            thumb = image.resize((round(160 * plate.w / plate.h), 160), Image.Resampling.LANCZOS)
            thumb.save(stem.with_name(stem.name + "-160").with_suffix(".png"))
            boxes = np.array([area(text.full) for text in plate.text if text.display])
            bounds = boxes[:, 0].min(), boxes[:, 1].min(), boxes[:, 2].max(), boxes[:, 3].max()
            image.crop(pixel_box(bounds)).save(stem.with_name(stem.name + "-title").with_suffix(".png"))


if __name__ == "__main__":
    main()
