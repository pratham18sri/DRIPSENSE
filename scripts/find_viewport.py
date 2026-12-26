from PIL import Image
import numpy as np

im = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\frame_006_sec_02.9.jpg")
arr = np.array(im)
print("Image size:", im.size)

# Find coordinates where pixels are NOT the corner background [183, 69, 83]
diff = np.abs(arr[:, :, :3].astype(int) - np.array([183, 69, 83])).sum(axis=2)
y_idx, x_idx = np.where(diff > 50)
print(f"Content window: x from {x_idx.min()} to {x_idx.max()}, y from {y_idx.min()} to {y_idx.max()}")

content = im.crop((x_idx.min(), y_idx.min(), x_idx.max(), y_idx.max()))
content.save(r"D:\CLOTH_STORE\docs\sudiv_frames\browser_viewport.jpg")
print("Saved browser_viewport.jpg with size:", content.size)
