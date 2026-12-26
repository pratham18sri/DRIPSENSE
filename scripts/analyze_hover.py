from PIL import Image
import numpy as np

im_rest = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\rack_rest.jpg")
im_hover = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\rack_hover_1.jpg")

arr_rest = np.array(im_rest)
arr_hover = np.array(im_hover)

diff = np.abs(arr_hover.astype(int) - arr_rest.astype(int)).sum(axis=2)
# Where are significant differences?
y_d, x_d = np.where(diff > 40)
if len(x_d) > 0:
    print(f"Hover difference: x from {x_d.min()} to {x_d.max()} (width={x_d.max()-x_d.min()}), y from {y_d.min()} to {y_d.max()}")
    # Crop the hovered garment area
    im_hover.crop((max(0, x_d.min()-20), max(0, y_d.min()-20), min(im_hover.width, x_d.max()+20), min(im_hover.height, y_d.max()+20))).save(r"D:\CLOTH_STORE\docs\sudiv_frames\hovered_garment.jpg")
    print("Saved hovered_garment.jpg")
