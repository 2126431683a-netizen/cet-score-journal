"""Build the Xiaohongshu MiniTool offline ZIP from the shared app."""
import argparse
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


XHS = Path(__file__).resolve().parent
APP = XHS.parent
THEMES = ("star", "high", "close", "low")


def text(path):
    return path.read_text(encoding="utf-8-sig")


def replace_once(source, original, new):
    if source.count(original) != 1:
        raise ValueError(f"Shared app template changed: {original[:80]}")
    return source.replace(original, new, 1)


def prepare():
    html = text(APP / "index.html")
    html = replace_once(html, '<script src="./app.js" defer></script>',
                        '<script src="./app.js" data-card-renderer="./cards/core.js" defer></script>')
    card_sources = ["cards/renderer.js", *(f"cards/{theme}.js" for theme in THEMES)]
    for script in [*card_sources, "poster.js"]:
        html = replace_once(html, f'<script src="./{script}" defer></script>\n', "")
    html = replace_once(html, '选词 × <strong>0.5</strong>　匹配 × <strong>1</strong>　仔细阅读 × <strong>2</strong>',
                        '选词填空 × <strong>0.5</strong>　段落匹配 × <strong>1</strong>　仔细阅读 × <strong>2</strong>')
    files = {
        "index.html": html.encode("utf-8"),
        "app.js": "\n".join(text(APP / name) for name in ("app.js", "poster.js")).encode("utf-8"),
        "style.css": (text(APP / "style.css") + "\n" + text(XHS / "layout.css")).encode("utf-8"),
        "cards/core.js": "\n".join(text(APP / name) for name in card_sources).encode("utf-8"),
    }
    for asset in ["art/brand.png", *(f"art/{theme}.jpg" for theme in THEMES)]:
        files[asset] = (APP / asset).read_bytes()
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    output = parser.parse_args().output
    files = prepare()
    output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(output, "x") as archive:
        for name in ["index.html", *sorted(name for name in files if name != "index.html")]:
            entry = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            archive.writestr(entry, files[name], compress_type=ZIP_DEFLATED, compresslevel=9)
    print(f"{output} ({output.stat().st_size:,} bytes, {len(files)} files)")


if __name__ == "__main__":
    main()
