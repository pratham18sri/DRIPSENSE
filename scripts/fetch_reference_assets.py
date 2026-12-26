import urllib.request
import re

url = "https://second-grapefruit-078905.framer.app/"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

# Find script files
scripts = re.findall(r'https://[^\s"\']+\.js', html)
print(f"Found {len(scripts)} scripts:")
for s in scripts[:10]:
    print(" ", s)

# Print images
imgs = list(set(re.findall(r'https://[^\s"\']+\.(?:png|webp|jpg|svg)', html)))
print(f"\nFound {len(imgs)} images:")
for img in imgs[:20]:
    print(" ", img)
