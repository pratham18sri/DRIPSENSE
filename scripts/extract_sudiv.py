import os
import subprocess

video_path = r"C:\Users\user\.gemini\antigravity\brain\e94d2b90-965a-4450-8371-c980e18bbe74\.user_uploaded\media_1795113409610_149f911c.mp4"
print("Video exists:", os.path.exists(video_path))
if os.path.exists(video_path):
    print("Size:", os.path.getsize(video_path))

out_dir = r"D:\CLOTH_STORE\docs\sudiv_frames"
os.makedirs(out_dir, exist_ok=True)

# Extract 1 frame every 0.5s or 1s
cmd = f'ffmpeg -y -i "{video_path}" -vf fps=1 "{out_dir}\\frame_%03d.jpg"'
res = subprocess.run(cmd, shell=True, capture_output=True, text=True)
print("ffmpeg returncode:", res.returncode)
print("Frames extracted:", len(os.listdir(out_dir)))
for f in sorted(os.listdir(out_dir))[:10]:
    print(" ", f)
