import os
from PIL import Image

rack_dir = r"D:\CLOTH_STORE\client\public\images\rack"
for f in os.listdir(rack_dir):
    if f.endswith(".png"):
        p = os.path.join(rack_dir, f)
        im = Image.open(p)
        if im.mode != "RGBA":
            im = im.convert("RGBA")
            im.save(p)
            print(f"Converted {f} to RGBA")
        else:
            print(f"{f} already RGBA")
