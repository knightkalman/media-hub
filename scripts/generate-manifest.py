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


def scan_category(folder: Path, exts: set[str], existing_items: list[dict], kind: str) -> list[dict]:
    by_src = {item.get("src"): item for item in existing_items if isinstance(item, dict)}
    items = []

    if not folder.exists():
        return items

    for path in sorted(folder.iterdir(), key=lambda p: p.name.lower()):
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
