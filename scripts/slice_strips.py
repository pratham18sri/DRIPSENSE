from PIL import Image
import numpy as np

im = Image.open(r"D:\CLOTH_STORE\docs\sudiv_frames\frame_006_sec_02.9.jpg")
arr = np.array(im)

# Let's inspect rows from y=0 to 720
# Sample colors along horizontal centers and vertical centers
print("Top-left pixel:", arr[0, 0][:3])
print("Center pixel:", arr[360, 640][:3])
print("Bottom-center pixel:", arr[710, 640][:3])

# Let's see what is on screen:
# Crop 5 horizontal strips
h = im.height
for i in range(5):
    y1 = int(i * h / 5)
    y2 = int((i + 1) * h / 5)
    im.crop((0, y1, im.width, y2)).save(rf"D:\CLOTH_STORE\docs\sudiv_frames\strip_{i}.jpg")
print("Saved 5 vertical strips")
