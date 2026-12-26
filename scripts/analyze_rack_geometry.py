from PIL import Image
import numpy as np

# Let's inspect rack_rest.jpg vs rack_hover_1.jpg vs rack_focus_open.jpg
im_rest = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\rack_rest.jpg")
im_hover = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\rack_hover_1.jpg")
im_focus = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\rack_focus_open.jpg")

print("Crop size:", im_rest.size)

# Rail analysis:
# Find start and end of rail in x
arr_rest = np.array(im_rest)
rail_y = 85 # roughly 235 - 150
rail_pixels = arr_rest[rail_y, :, :3]
# Find where rail starts and ends:
is_rail = rail_pixels.mean(axis=1) > 100
rail_xs = np.where(is_rail)[0]
print(f"Rail in crop: x from {rail_xs.min()} to {rail_xs.max()} (length={rail_xs.max()-rail_xs.min()})")

# Garment positions along the rail:
# Look at y=150 (roughly 300 in original) to see where garments are hanging
garment_slice = (arr_rest[150, :, :3] > 40).any(axis=1)
# Group contiguous segments
segments = []
in_seg = False
start = 0
for x in range(len(garment_slice)):
    if garment_slice[x] and not in_seg:
        in_seg = True
        start = x
    elif not garment_slice[x] and in_seg:
        in_seg = False
        if x - start > 10:
            segments.append((start, x))
if in_seg and len(garment_slice) - start > 10:
    segments.append((start, len(garment_slice)))

print(f"Detected {len(segments)} garments at rest:", segments)
