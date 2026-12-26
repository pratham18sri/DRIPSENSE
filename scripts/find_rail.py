from PIL import Image
import numpy as np

# Let's inspect strip 1 (y: 144 to 288) and strip 2 (y: 288 to 432)
# In strip 1 or 2, where is the horizontal rail?
im = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\frame_006_sec_02.9.jpg")
arr = np.array(im)

# A horizontal rail would be a thin horizontal line across a wide range of x
# with lighter metallic color (e.g. gray/silver/cream/white)
for y in range(100, 500, 5):
    line = arr[y, 200:1080, :3]
    mean_val = line.mean()
    # Check if there is a persistent line
    bright_count = (line > 80).sum()
    if bright_count > 500:
        print(f"y={y}: bright_count={bright_count}, mean={mean_val:.1f}")
