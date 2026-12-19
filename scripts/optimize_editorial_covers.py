from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
COVERS = ROOT / "src" / "static" / "asset" / "img" / "editorial"

def main():
    covers = sorted(COVERS.glob("*.png"))
    for path in covers:
        target = path.with_suffix(".jpg")
        with Image.open(path) as source:
            image = source.convert("RGB")
            image.save(target, format="JPEG", quality=86, optimize=True, progressive=True)
        path.unlink()
        print(f"Prepared {target.name}")
    print(f"Prepared {len(covers)} editorial covers.")

if __name__ == "__main__":
    main()
