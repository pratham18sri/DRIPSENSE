from PIL import Image
import numpy as np

im = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\hovered_garment.jpg")
print("Hovered garment crop size:", im.size)

# Let's inspect the bottom part of hovered_garment.jpg or the full frame below the rack
# In frame_004_sec_02.0.jpg, what is below the garments? (y around 450 to 650)
full = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\frame_004_sec_02.0.jpg")
info_crop = full.crop((300, 480, 980, 680))
info_crop.save(r"D:\CLOTH_STORE\docs\sudiv_frames\info_below_rack.jpg")
print("Saved info_below_rack.jpg")
