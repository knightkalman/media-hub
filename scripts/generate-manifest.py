#!/usr/bin/env python3
"""Generate media-manifest.json from files in media/videos and media/pictures."""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "media-manifest.json"
VIDEO_EXTS = {".mp4", ".webm", ".mov", ".m4v"}
PICTURE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}


def format_title(stem: str) -> str:
    """Turn a filename stem into a clean display title."""
    cleaned = re.sub(r"_(?:\d{10,}|\d{4}-\d{2}-\d{2}-\d{2}-\d{2})$", "", stem)
    words = [w for w in re.split(r"[_\-\s]+", cleaned) if w]
    formatted = []
    for word in words:
        if re.fullmatch(r"v\d+", word, re.IGNORECASE):
            formatted.append(word.lower())
        else:
            formatted.append(word.capitalize())
    return " ".join(formatted) or stem


def format_id(category_prefix: str, stem: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", stem.lower()).strip("-")
    return f"{category_prefix}-{slug}" if slug else category_prefix


def load_existing() -> dict:
    if not MANIFEST_PATH.exists():
        return {"videos": [], "pictures": []}
    try:
        return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return {"videos": [], "pictures": []}


def picture_sort_key(path: Path) -> tuple[int, str]:
    """Sort pictures in reverse version order (e.g. v15 first, v1 last)."""
    m = re.search(r"_v(\d+)(?:_|$)", path.stem, re.IGNORECASE)
    version = int(m.group(1)) if m else -1
    return (version, path.name.lower())


def normalize_pictures(folder: Path) -> None:
    """Convert any .webp pictures to .png and equalize proportions to 1344x756 (16:9)."""
    if not folder.exists():
        return
    try:
        from PIL import Image
    except ImportError:
        return

    target_w, target_h = 1344, 756
    target_ratio = target_w / target_h

    for p in sorted(folder.iterdir()):
        if not p.is_file() or p.suffix.lower() not in PICTURE_EXTS:
            continue
        is_webp = p.suffix.lower() == ".webp"
        out_path = p.with_suffix(".png") if is_webp else p
        with Image.open(p) as im:
            w, h = im.size
            if not is_webp and (w, h) == (target_w, target_h):
                continue
            img = im.convert("RGB") if (is_webp or im.mode != "RGB") else im.copy()
            if w / h < 1.0:
                crop_h = round(w * target_h / target_w)
                top = min(720, max(0, (h - crop_h) // 2))
                img = img.crop((0, top, w, top + crop_h))
            elif abs((w / h) - target_ratio) > 1e-3:
                if (w / h) > target_ratio:
                    crop_w = round(h * target_ratio)
                    left = (w - crop_w) // 2
                    img = img.crop((left, 0, left + crop_w, h))
                else:
                    crop_h = round(w / target_ratio)
                    top = (h - crop_h) // 2
                    img = img.crop((0, top, w, top + crop_h))
            if img.size != (target_w, target_h):
                img = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
            img.save(out_path, format="PNG" if out_path.suffix.lower() == ".png" else "JPEG")
        if is_webp and out_path.exists():
            p.unlink()


def scan_category(folder: Path, exts: set[str], existing_items: list[dict], kind: str) -> list[dict]:
    by_src = {item.get("src"): item for item in existing_items if isinstance(item, dict)}
    items = []

    if not folder.exists():
        return items

    if kind == "pictures":
        normalize_pictures(folder)
        paths = sorted(folder.iterdir(), key=picture_sort_key, reverse=True)
    else:
        paths = sorted(folder.iterdir(), key=lambda p: p.name.lower())

    for path in paths:
        if not path.is_file() or path.suffix.lower() not in exts:
            continue

        rel_src = path.relative_to(ROOT).as_posix()
        if rel_src in by_src:
            items.append(by_src[rel_src])
            continue

        ext_label = path.suffix.lstrip(".").upper()
        if kind == "videos":
            items.append(
                {
                    "id": format_id("video", path.stem),
                    "title": format_title(path.stem),
                    "subtitle": f"Video · {ext_label}",
                    "src": rel_src,
                    "badge": "Video",
                }
            )
        else:
            items.append(
                {
                    "id": format_id("photo", path.stem),
                    "title": format_title(path.stem),
                    "subtitle": f"Still · {ext_label}",
                    "src": rel_src,
                    "badge": "Photo",
                }
            )

    return items


def main() -> None:
    existing = load_existing()
    manifest = {
        "videos": scan_category(ROOT / "media" / "videos", VIDEO_EXTS, existing.get("videos", []), "videos"),
        "pictures": scan_category(ROOT / "media" / "pictures", PICTURE_EXTS, existing.get("pictures", []), "pictures"),
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
