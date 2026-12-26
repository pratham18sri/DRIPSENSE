import os
from PIL import Image
import numpy as np

frames_dir = r"D:\CLOTH_STORE\docs\sudiv_frames"

def analyze_frame(fname):
    p = os.path.join(frames_dir, fname)
    im = Image.open(p)
    arr = np.array(im)
    # Check background color around corners
    corner_bg = arr[:30, :30, :3].mean(axis=(0,1))
    center_color = arr[300:400, 500:700, :3].mean(axis=(0,1))
    print(f"\n--- {fname} ---")
    print(f"Corner BG: {corner_bg.astype(int)}, Center: {center_color.astype(int)}")

for f in ["frame_000_sec_00.0.jpg", "frame_006_sec_02.9.jpg", "frame_016_sec_07.9.jpg", "frame_022_sec_10.8.jpg", "frame_030_sec_14.7.jpg", "frame_036_sec_17.7.jpg"]:
    analyze_frame(f)
