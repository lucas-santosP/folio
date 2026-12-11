import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw

TILE_POINTS = 128
DOTS_PER_SQUARE_POINT = 0.031
THEMES = {
    "light": ((90, 70, 40), (0.08, 0.06)),
    "dark": ((236, 231, 223), (0.06, 0.04)),
}
SCALES = (1, 2, 3)


def draw_tile(color, alphas, scale, seed):
    size = TILE_POINTS * scale
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image, "RGBA")
    generator = random.Random(seed)
    dot_count = int(TILE_POINTS * TILE_POINTS * DOTS_PER_SQUARE_POINT)
    for _ in range(dot_count):
        center_x = generator.uniform(0, TILE_POINTS) * scale
        center_y = generator.uniform(0, TILE_POINTS) * scale
        radius = generator.uniform(0.5, 0.7) * scale
        alpha = int(255 * generator.choice(alphas))
        for offset_x in (-size, 0, size):
            for offset_y in (-size, 0, size):
                left = center_x + offset_x - radius
                top = center_y + offset_y - radius
                draw.ellipse((left, top, left + radius * 2, top + radius * 2), fill=(*color, alpha))
    return image


def main(output_dir: Path) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)
    for theme, (color, alphas) in THEMES.items():
        for scale in SCALES:
            suffix = "" if scale == 1 else f"@{scale}x"
            path = output_dir / f"grain-{theme}{suffix}.png"
            draw_tile(color, alphas, scale, seed=f"folio-{theme}").save(path, optimize=True)
            print(path.name)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
