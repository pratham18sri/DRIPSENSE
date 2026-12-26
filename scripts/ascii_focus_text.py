from PIL import Image
import numpy as np

im = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\text_area_frame_036_sec_17.7.jpg.jpg")
arr = np.array(im)

for y in range(0, arr.shape[0], 6):
    line = ""
    for x in range(0, arr.shape[1], 6):
        v = arr[y, x, :3].mean()
        if v > 180:
            line += "#"
        elif v > 80:
            line += "."
        else:
            line += " "
    if line.strip():
        print(f"{y:3d}: {line}")
