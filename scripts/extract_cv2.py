import os
import cv2

video_path = r"C:\Users\user\.gemini\antigravity\brain\e94d2b90-965a-4450-8371-c980e18bbe74\.user_uploaded\media_1795113409610_149f911c.mp4"
out_dir = r"D:\CLOTH_STORE\docs\sudiv_frames"
os.makedirs(out_dir, exist_ok=True)

cap = cv2.VideoCapture(video_path)
fps = cap.get(cv2.CAP_PROP_FPS)
total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
duration = total_frames / fps if fps > 0 else 0
print(f"FPS: {fps}, Total frames: {total_frames}, Duration: {duration:.2f}s")

# Extract 1 frame every 0.5 seconds
interval = int(fps * 0.5) if fps > 0 else 15
frame_idx = 0
saved_count = 0

while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break
    if frame_idx % interval == 0:
        sec = frame_idx / fps
        out_file = os.path.join(out_dir, f"frame_{saved_count:03d}_sec_{sec:04.1f}.jpg")
        cv2.imwrite(out_file, frame)
        saved_count += 1
    frame_idx += 1

cap.release()
print(f"Saved {saved_count} frames to {out_dir}")
