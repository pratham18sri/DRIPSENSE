from PIL import Image
import numpy as np

for f in ["frame_016_sec_07.9.jpg", "frame_024_sec_11.8.jpg", "frame_036_sec_17.7.jpg"]:
    im = Image.open(rf"D:\CLOTH_STORE\docs\sudiv_frames\{f}")
    # Inspect bottom half of center (y from 450 to 700, x from 350 to 930)
    text_area = im.crop((350, 480, 930, 710))
    text_area.save(rf"D:\CLOTH_STORE\docs\sudiv_frames\text_area_{f}.jpg")

print("Saved text areas for focus states!")
