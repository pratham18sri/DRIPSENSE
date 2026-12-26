import os
import urllib.request

urls = [
    "http://localhost:5000/storage/uploads/cutout-jacket-sand.svg",
    "http://localhost:5000/uploads/cutout-jacket-sand.svg",
    "http://localhost:5173/storage/uploads/cutout-jacket-sand.svg",
    "http://localhost:5173/uploads/cutout-jacket-sand.svg",
]

for u in urls:
    try:
        with urllib.request.urlopen(u) as r:
            print(f"{u} -> {r.status} (len={len(r.read())})")
    except Exception as e:
        print(f"{u} -> {e}")

# Check files on disk
print("\nFiles in storage:")
for root, dirs, files in os.walk(r"D:\CLOTH_STORE\storage"):
    for f in files:
        if "svg" in f or "jacket" in f:
            print(os.path.join(root, f))

print("\nFiles in client/public:")
for root, dirs, files in os.walk(r"D:\CLOTH_STORE\client\public"):
    for f in files:
        if "svg" in f or "jacket" in f:
            print(os.path.join(root, f))
