import os
import urllib.request
from PIL import Image

rack_dir = r"D:\CLOTH_STORE\client\public\images\rack"
os.makedirs(rack_dir, exist_ok=True)

items = [
    ("winged_skull_tee.png", "https://framerusercontent.com/images/mOiYfn8C8BorwpCf2SKzwJ1Fc.png"),
    ("heavy_blank_black.png", "https://framerusercontent.com/images/7ZPmOTAm8aN6KqmpAOX2tbenA.png"),
    ("heavy_blank_white.png", "https://framerusercontent.com/images/XgAwJZBGbMpiJ6beGTJL8E5Y8.png"),
    ("sudiv_longsleeve.png", "https://framerusercontent.com/images/jQcQKAjMewevAdo0ql3iyMfyo.png"),
    ("rose_chain_tee.png", "https://framerusercontent.com/images/h1wkJGqABL4amKwPFdrNS6NVT4.png"),
    ("varsity_jacket.png", "https://framerusercontent.com/images/1rcXWbeX9D2gUgXYBs5PTRupVLk.png"),
    ("no_restocks_longsleeve.png", "https://framerusercontent.com/images/J2K7FZRbPk54Zt13Wny5pxuFY4c.png"),
    ("arch_logo_hoodie.png", "https://framerusercontent.com/images/KOrZaFOfdfSYAu70EycZ1M4C9nY.png"),
    ("barbed_heart_tee.png", "https://framerusercontent.com/images/5QLS6LbJoHJjmfpBhXz8szFCU.png"),
    ("black_zip_hoodie.png", "https://framerusercontent.com/images/IjLsR8l1VL4J0FKMMbld88eYY.png"),
]

for name, url in items:
    dst = os.path.join(rack_dir, name)
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = resp.read()
        with open(dst, "wb") as f:
            f.write(data)
        im = Image.open(dst)
        print(f"Downloaded {name}: size={im.size}, mode={im.mode}")
    except Exception as e:
        print(f"Failed {name}: {e}")
