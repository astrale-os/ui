# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools==4.69.1", "skia-pathops==0.9.2"]
# ///
"""Redraws the thinned name of the logo (`WORDMARK_PATH`) into `packages/ui/src/brand/geometry.ts`.

It takes `logoSettings.name.trim` off every edge of the letters in `LEGACY_WORDMARK_PATH`, the name
outlined in Lexend Bold: the outline minus a stroke along it, with round joins. Run it with
`pnpm brand:name` after changing the trim. `--check` only says whether the committed path is current.
"""

import re
import sys
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.svgLib.path import parse_path
from pathops import LineCap, LineJoin, PathOp, op
from pathops import Path as Outline

GEOMETRY = Path(__file__).parent.parent / "packages/ui/src/brand/geometry.ts"
source = GEOMETRY.read_text()


def constant(name: str) -> re.Match[str]:
    return re.search(rf"export const {name} =\s*'([^']+)'", source)


trim, scale = map(float, re.search(r"name: \{ trim: ([\d.]+), scale: ([\d.]+) \}", source).groups())

letters = Outline()
parse_path(constant("LEGACY_WORDMARK_PATH")[1], letters.getPen())
edge = Outline(letters)
edge.stroke(2 * trim / scale, LineCap.ROUND_CAP, LineJoin.ROUND_JOIN, 4)
edge.convertConicsToQuads(0.02)
pen = SVGPathPen(None, ntos=lambda value: f"{value:.2f}".rstrip("0").rstrip("."))
op(letters, edge, PathOp.DIFFERENCE, fix_winding=False).draw(pen)

current = constant("WORDMARK_PATH")
if pen.getCommands() == current[1]:
    print("The name is up to date")
elif "--check" in sys.argv:
    sys.exit("The name is out of date (run pnpm brand:name)")
else:
    GEOMETRY.write_text(source[: current.start(1)] + pen.getCommands() + source[current.end(1) :])
    print("Wrote the name; run pnpm brand:build to redraw the icons")
