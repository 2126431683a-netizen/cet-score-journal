"""Build the Bilibili Toy upload ZIP from the shared score estimator."""

import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


TOY = Path(__file__).resolve().parent
APP = TOY.parent
THEMES = ("star", "high", "close", "low")


def read(path):
    return path.read_text(encoding="utf-8-sig")


def replace_once(text, original, replacement):
    if text.count(original) != 1:
        raise ValueError(f"Shared app template changed: {original[:80]}")
    return text.replace(original, replacement, 1)


def fingerprint(files, name, content):
    if isinstance(content, str):
        content = content.encode("utf-8")
    path = Path(name)
    digest = hashlib.sha256(content).hexdigest()[:12]
    key = path.with_name(f"{path.stem}.{digest}{path.suffix}").as_posix()
    files[key] = content
    return f"./{key}"


def prepare_files():
    files = {}
    art = {
        theme: fingerprint(files, f"art/{theme}.jpg", (APP / "art" / f"{theme}.jpg").read_bytes())
        for theme in THEMES
    }
    logo = fingerprint(files, "art/brand.png", (APP / "art/brand.png").read_bytes())
    draw = replace_once(read(APP / "cards/renderer.js"), 'return canvas.toDataURL("image/png");', "return canvas;")
    painter = fingerprint(files, "assets/score-card.js", "\n".join(
        [draw, *(read(APP / "cards" / f"{theme}.js") for theme in THEMES)]
    ))
    poster = replace_once(read(TOY / "poster.js"), "/* CARD_ASSETS */ null", json.dumps({
        "script": painter, "art": art,
    }, ensure_ascii=True))
    main = fingerprint(files, "assets/app.js", read(APP / "app.js") + "\n" + poster)
    css = fingerprint(files, "assets/style.css", read(APP / "style.css") + "\n" + read(TOY / "toy.css"))

    html = read(APP / "index.html")
    html = replace_once(html, '<link rel="stylesheet" href="./style.css">', f'<link rel="stylesheet" href="{css}">')
    html = replace_once(html, 'src="./art/brand.png"', f'src="{logo}"')
    html = replace_once(html, '<script src="./app.js" defer></script>', f'<script src="{main}" defer></script>')
    for file in ("cards/renderer.js", *(f"cards/{t}.js" for t in THEMES), "poster.js"):
        html = replace_once(html, f'<script src="./{file}" defer></script>\n', "")
    html = replace_once(
        html,
        '<div class="card-buttons"><button class="cta" id="save-card" type="button">保存到相册</button><button class="secondary" id="post-card" type="button">带图写笔记</button></div>',
        '<div class="card-buttons"><a class="cta" id="save-card" download hidden>下载成绩卡</a>'
        '<button class="secondary" id="retry-card" type="button" hidden>重新生成</button></div>',
    )
    html = replace_once(
        html,
        '<details class="note-preview"><summary>笔记文案</summary><h3 id="note-title"></h3><p id="note-copy"></p></details>',
        "",
    )
    files["index.html"] = html.encode("utf-8")
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    output = parser.parse_args().output
    files = prepare_files()
    output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(output, "x") as archive:
        for name in ["index.html", *sorted(key for key in files if key != "index.html")]:
            entry = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            archive.writestr(entry, files[name], compress_type=ZIP_DEFLATED, compresslevel=9)
    print(f"{output} ({output.stat().st_size:,} bytes, {len(files)} files, index {len(files['index.html']):,} bytes)")


if __name__ == "__main__":
    main()
