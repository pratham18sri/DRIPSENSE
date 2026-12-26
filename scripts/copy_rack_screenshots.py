import shutil
import os

src_dir = r"D:\CLOTH_STORE\docs\verification_screenshots"
dst_dir = r"C:\Users\user\.gemini\antigravity\brain\e94d2b90-965a-4450-8371-c980e18bbe74"

files = [
    "rack_01_resting.png",
    "rack_02_hovered.png",
    "rack_03_focused.png",
    "rack_04_next_garment.png",
    "rack_05_mobile_390.png",
    "rack_06_mobile_focus.png",
]

for f in files:
    s = os.path.join(src_dir, f)
    d = os.path.join(dst_dir, f)
    if os.path.exists(s):
        shutil.copyfile(s, d)
        print(f"Copied {f} to brain!")
