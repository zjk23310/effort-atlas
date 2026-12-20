#!/usr/bin/env python3
"""Create the flat ZIP consumed by Super Productivity."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import hashlib
import json

root = Path(__file__).resolve().parent.parent
files = {"manifest.json": root / "manifest.json", "plugin.js": root / "src" / "plugin.js", "index.html": root / "src" / "index.html", "icon.svg": root / "src" / "icon.svg"}
manifest = json.loads(files["manifest.json"].read_text(encoding="utf-8"))
if not manifest.get("id") or not manifest.get("version"):
    raise ValueError("The manifest must include an id and version")
output = root / "effort-dashboard.zip"
with ZipFile(output, "w", ZIP_DEFLATED) as archive:
    for name, path in files.items():
        archive.write(path, name)
print(f"Created {output.name} (version {manifest['version']})")
print(f"SHA-256: {hashlib.sha256(output.read_bytes()).hexdigest()}")
