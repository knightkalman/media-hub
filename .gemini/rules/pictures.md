---
trigger: always_on
---

# Picture Asset Rules (`media/pictures/`)

When adding, regenerating, or updating pictures in `media/pictures/`:

1. **Naming & Timestamp**:
   - Name files consistently as `miss_lithuania_vilnius_v<n>_YYYY-MM-DD-HH-MM.<ext>` (chronological version `<n>` and local creation timestamp `YYYY-MM-DD-HH-MM`).
2. **Format (PNG, no WebP)**:
   - Save new or regenerated pictures as `.png` (RGB). If an upstream generator outputs `.webp`, convert it to `.png` and remove the `.webp` file before committing.
3. **Equalized Proportions (`1344x756`, 16:9)**:
   - All pictures in `media/pictures/` must have equal `16:9` proportions at `1344x756`. Crop/resize any mismatched or portrait images to `1344x756` (upper-middle face crop for portrait inputs, center crop for slight aspect differences, LANCZOS resize).
4. **Reverse Order in Gallery**:
   - Pictures in `media-manifest.json` must appear in **reverse version order** (latest `v<n>` first, `v1` last).
   - Running `python3 scripts/generate-manifest.py` automatically normalizes `.webp` -> `.png`, equalizes proportions to `1344x756`, and writes `media-manifest.json` in reverse version order.
