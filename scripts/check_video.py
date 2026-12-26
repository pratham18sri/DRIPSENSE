import subprocess
import shutil

print("ffmpeg in PATH:", shutil.which("ffmpeg"))
try:
    import cv2
    print("cv2 available: True")
except ImportError:
    print("cv2 available: False")

video_path = r"C:\Users\user\.gemini\antigravity\brain\e94d2b90-965a-4450-8371-c980e18bbe74\.user_uploaded\media_1795113409610_149f911c.mp4"
res = subprocess.run(f'ffmpeg -i "{video_path}"', shell=True, capture_output=True, text=True)
print("ffmpeg output:\n", res.stderr[:500])
