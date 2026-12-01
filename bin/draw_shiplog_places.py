"""Draw the places of the ship log's Map Mode as line drawings and write assets/shiplog/places.js.

Helsinki: the Aalto University main building (Otakaari 1), traced from the Wikimedia Commons photo
"Helsinki University of Technology Main Building, Otaniemi, Espoo (October 2018).jpg".
Trento: FBK in Povo, traced from the Wikimedia Commons photo "FBK Povo.jpg", in front of the Paganella ridge seen
from the valley at true proportions (points in draw_shiplog_places.json, from TINITALY/01 elevation data).
Princeton: Nassau Hall, south front, traced from "Nassau Hall, Princeton University, Princeton NJ.jpg" (Commons).
Tübingen: the Cyber Valley 1 building (Maria-von-Linden-Strasse 1), home of the Tübingen AI Center, front elevation
simplified from the photo in the Max Planck Institute for Intelligent Systems news of its handover.
Coordinates marked "photo" are pixels of those photos at 900 px width.
Usage: python3 bin/draw_shiplog_places.py
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
W, H, G = 240, 160, 140  # drawing size and ground line


def poly(cls, pts, ox=0.0, oy=0.0, s=1.0):
    return f'<polyline class="{cls}" points="' + " ".join(f"{(x - ox) * s:.1f},{(y - oy) * s:.1f}" for x, y in pts) + '"/>'


def rect(cls, x, y, w, h):
    return f'<rect class="{cls}" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}"/>'


def ground():
    return f'<path class="g" d="M0 {G} H{W}"/>'


def paganella():
    """The Paganella ridge, from draw_shiplog_places.json next to this script (its source is described there)."""
    data = json.loads((Path(__file__).with_name("draw_shiplog_places.json")).read_text("utf-8"))
    return [tuple(pt) for pt in data["ridge"]]


def trento():
    """FBK in Povo, traced from the Commons photo "FBK Povo.jpg" (ground at y 225), in front of the Paganella ridge.

    The ridge is x 198.5 to 239.5 degrees of the stitched panorama at true proportions, raised to clear the roofs.
    The long building on the right runs out of the picture.
    """
    x0, x1 = 1985, 2395
    k = (W - 4) / (x1 - x0)
    s, ox = 0.4, 14 - 4 / 0.4
    oy = 225 - G / s
    roofs = (141 - oy) * s
    ridge = [(2 + (x - x0) * k, y * k) for x, y in paganella()]
    lift = roofs - 6 - max(y for _, y in ridge)
    ridge = [(x, y + lift) for x, y in ridge]
    out = [poly("r", ridge)]
    # left: glass block with its flat roof, the round corner, the long block and the taller one
    out.append(poly("w", [(14, 225), (14, 146), (112, 144), (112, 225)], ox, oy, s))
    out.append(poly("d", [(8, 143), (186, 141)], ox, oy, s))
    out.append(poly("w", [(112, 148), (140, 148), (140, 225)], ox, oy, s))
    out.append(poly("w", [(176, 225), (176, 152), (322, 152), (322, 225)], ox, oy, s))
    out.append(poly("w", [(322, 150), (420, 150), (420, 225)], ox, oy, s))
    for y1 in (163, 186, 207):
        out.append(rect("d", (180 - ox) * s, (y1 - oy) * s, 136 * s, 9 * s))
        out.append(rect("d", (326 - ox) * s, (y1 - oy) * s, 90 * s, 9 * s))
    out.append(rect("d", (20 - ox) * s, (156 - oy) * s, 86 * s, 54 * s))
    # the footbridge between the two buildings, with its truss
    out.append(poly("w", [(420, 187), (540, 187)], ox, oy, s))
    out.append(poly("w", [(420, 203), (540, 203)], ox, oy, s))
    out.append(poly("d", [(420 + 10 * i + (0 if i % 2 else 0), 203 if i % 2 else 187) for i in range(13)], ox, oy, s))
    # right: the long low building
    out.append(poly("w", [(540, 225), (540, 172), (868, 172), (868, 225)], ox, oy, s))
    for y1 in (184, 208):
        out.append(rect("d", (548 - ox) * s, (y1 - oy) * s, 312 * s, 8 * s))
    return [*out, ground()]


def helsinki():
    s, ox = 0.33, 196
    oy = 385 - G / s  # photo: ground at y 385
    out = [
        poly("w", [(205, 385), (205, 300), (345, 300), (345, 116), (372, 114), (514, 250), (880, 250), (880, 385)], ox, oy, s),
        poly("w", [(345, 300), (496, 300), (496, 385)], ox, oy, s),
    ]
    for y1, y2 in ((262, 278), (292, 308), (330, 346), (358, 374)):
        out.append(rect("d", (508 - ox) * s, (y1 - oy) * s, 360 * s, (y2 - y1) * s))
    out.append(rect("d", (372 - ox) * s, (348 - oy) * s, 104 * s, 22 * s))
    out.append(rect("d", (226 - ox) * s, (322 - oy) * s, 74 * s, 20 * s))
    return [*out, ground()]


def princeton():
    s = 0.38
    ox, oy = 185 - 10 / s, 486 - G / s  # photo: ground at y 486

    def p(x, y):
        return f"{(x - ox) * s:.1f} {(y - oy) * s:.1f}"

    out = [
        poly("w", [(185, 486), (185, 352), (345, 352)], ox, oy, s),
        poly("w", [(555, 352), (765, 352), (765, 486)], ox, oy, s),
        poly("d", [(193, 352), (206, 340), (345, 340)], ox, oy, s),
        poly("d", [(555, 340), (744, 340), (757, 352)], ox, oy, s),
        poly("w", [(345, 486), (345, 330), (450, 290), (555, 330), (555, 486)], ox, oy, s),
        f'<path class="d" d="M{p(345, 330)} H{(555 - ox) * s:.1f}"/>',
        f'<path class="w" d="M{p(416, 468)} V{(380 - oy) * s:.1f} A{33 * s:.1f} {33 * s:.1f} 0 0 1 {p(482, 380)} V{(468 - oy) * s:.1f}"/>',
        poly("w", [(428, 290), (428, 252), (468, 252), (468, 290)], ox, oy, s),
        f'<path class="w" d="M{p(432, 252)} C{p(432, 222)} {p(464, 222)} {p(464, 252)}"/>',
        f'<path class="w" d="M{p(448, 224)} V{(184 - oy) * s:.1f}"/>',
    ]
    for cx in (402, 492):
        out.append(f'<path class="d" d="M{p(cx, 300)} v{-18 * s:.1f} h{12 * s:.1f} v{12 * s:.1f}"/>')
    for wx in [*range(207, 335, 21), *range(570, 752, 21)]:
        for wy in (370, 406, 444):
            out.append(rect("d", (wx - ox) * s, (wy - oy) * s, 9 * s, 20 * s))
    return [*out, ground()]


def tuebingen():
    x0, x1, top, h, floors, bay = 24, 216, 54, 17, 4, 16
    out = [rect("w", x0, top, x1 - x0, h * floors)]
    for f in range(floors):
        y = top + f * h
        if f:
            out.append(f'<path class="d" d="M{x0} {y} H{x1}"/>')
        # each bay holds two panels folded towards each other
        for x in range(x0, x1, bay):
            m = x + bay / 2
            out.append(f'<path class="w" d="M{x + 2} {y + 2} L{m} {y + h / 2} L{x + 2} {y + h - 2} M{x + bay - 2} {y + 2} L{m} {y + h / 2} L{x + bay - 2} {y + h - 2}"/>')
    gy = top + h * floors
    out.append(rect("d", x0 + 5, gy, x1 - x0 - 10, G - gy))
    out += [f'<path class="d" d="M{x} {gy} V{G}"/>' for x in range(x0 + 5 + bay, x1 - 5, bay)]
    return [*out, ground()]


def main():
    art = {name: "".join(fn()) for name, fn in (("helsinki", helsinki), ("trento", trento), ("princeton", princeton), ("tuebingen", tuebingen))}
    # written the way Prettier, the site's formatter, lays it out: one key per line and the drawing on the next
    assert not any("'" in svg for svg in art.values()), "a drawing would end its quoted string early"
    rows = "".join(f"  {name}:\n    '{svg}',\n" for name, svg in art.items())
    js = (
        "/* Line drawings of the places in Map Mode, 240x160, generated by bin/draw_shiplog_places.py (sources there).\n"
        "   Classes: w main line, d detail, g ground, r ridge. */\n"
        f"ShipLog.places = {{\n{rows}}};\n"
    )
    (ROOT / "assets/shiplog/places.js").write_text(js, "utf-8")


if __name__ == "__main__":
    main()
