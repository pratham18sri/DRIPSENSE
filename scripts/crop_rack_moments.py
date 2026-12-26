from PIL import Image

for sec, fname in [
    ("rest", "frame_000_sec_00.0.jpg"),
    ("hover_1", "frame_004_sec_02.0.jpg"),
    ("hover_2", "frame_008_sec_03.9.jpg"),
    ("focus_open", "frame_016_sec_07.9.jpg"),
    ("focus_next", "frame_024_sec_11.8.jpg"),
    ("focus_detail", "frame_036_sec_17.7.jpg"),
]:
    p = rf"D:\CLOTH_STORE\docs\sudiv_frames\{fname}"
    im = Image.open(p)
    crop = im.crop((100, 150, 1180, 580))
    crop.save(rf"D:\CLOTH_STORE\docs\sudiv_frames\rack_{sec}.jpg")

print("Saved rack crops for key moments!")
