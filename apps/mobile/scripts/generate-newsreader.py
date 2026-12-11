import sys
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

INSTANCES = [
    ("Newsreader-VF.ttf", "Newsreader", "Regular", 18, 400),
    ("Newsreader-Italic-VF.ttf", "Newsreader", "Italic", 18, 400),
    ("Newsreader-VF.ttf", "Newsreader", "Medium", 18, 500),
    ("Newsreader-VF.ttf", "Newsreader", "Bold", 18, 700),
    ("Newsreader-Italic-VF.ttf", "Newsreader", "BoldItalic", 18, 700),
    ("Newsreader-VF.ttf", "NewsreaderSubhead", "Medium", 32, 500),
    ("Newsreader-VF.ttf", "NewsreaderDisplay", "Medium", 72, 500),
]


def rename(font: TTFont, family: str, style: str) -> None:
    name_table = font["name"]
    full_name = f"{family} {style}"
    postscript_name = f"{family}-{style}"
    for name_id in (16, 17, 25):
        name_table.removeNames(nameID=name_id)
    name_table.setName(family, 1, 3, 1, 0x409)
    name_table.setName(style, 2, 3, 1, 0x409)
    name_table.setName(f"{postscript_name};instance", 3, 3, 1, 0x409)
    name_table.setName(full_name, 4, 3, 1, 0x409)
    name_table.setName(postscript_name, 6, 3, 1, 0x409)


def main(source_dir: Path, output_dir: Path) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)
    for source, family, style, optical_size, weight in INSTANCES:
        font = TTFont(source_dir / source)
        instance = instantiateVariableFont(font, {"opsz": optical_size, "wght": weight})
        rename(instance, family, style)
        file_name = f"{family}-{style}.ttf"
        instance.save(output_dir / file_name)
        print(f"{file_name}  opsz={optical_size} wght={weight}")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
