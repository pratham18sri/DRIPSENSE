import os
from PIL import Image

frames_dir = r"D:\CLOTH_STORE\docs\sudiv_frames"
frames = sorted(os.listdir(frames_dir))
print(f"Total frames: {len(frames)}")

# Print sample frames info
for f in frames[::4]:
    p = os.path.join(frames_dir, f)
    im = Image.open(p)
    print(f, im.size)
