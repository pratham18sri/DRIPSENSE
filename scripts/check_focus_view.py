from PIL import Image
import numpy as np

full_focus = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\frame_016_sec_07.9.jpg")
print("Full focus size:", full_focus.size)

# In focus view:
# The selected garment is enlarged in the center
# Background is dimmed
# Left and Right arrows appear
# Product title and price appear below the garment
# Action button (e.g. View Product or Select Size) appears below

# Let's crop the center garment area:
center_crop = full_focus.crop((350, 100, 930, 650))
center_crop.save(r"D:\CLOTH_STORE\docs\sudiv_frames\focus_center.jpg")

# Left arrow area:
left_arrow = full_focus.crop((50, 300, 200, 450))
left_arrow.save(r"D:\CLOTH_STORE\docs\sudiv_frames\focus_left_nav.jpg")

# Right arrow area:
right_arrow = full_focus.crop((1080, 300, 1230, 450))
right_arrow.save(r"D:\CLOTH_STORE\docs\sudiv_frames\focus_right_nav.jpg")

print("Saved focus_center.jpg, focus_left_nav.jpg, focus_right_nav.jpg")
