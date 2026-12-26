import os
from PIL import Image

p = r"D:\CLOTH_STORE\docs\sudiv_frames\frame_006_sec_02.9.jpg"
im = Image.open(p)
# Save 4 quadrants and center
w, h = im.size
im.crop((0, 0, w, 100)).save(r"D:\CLOTH_STORE\docs\sudiv_frames\top_bar.jpg")
im.crop((100, 100, w-100, h-100)).save(r"D:\CLOTH_STORE\docs\sudiv_frames\main_content.jpg")
print("Saved top_bar.jpg and main_content.jpg")
