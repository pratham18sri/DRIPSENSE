import urllib.request
import re

url = "https://second-grapefruit-078905.framer.app/"
try:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=10) as resp:
        html = resp.read().decode('utf-8', errors='ignore')
    print("Fetched successfully! HTML length:", len(html))
    
    # Search for clothing rack related text or components
    matches = re.findall(r'[A-Za-z0-9_-]*(?:rack|hanger|garment|clothes|rail)[A-Za-z0-9_-]*', html, re.I)
    print("Matches for rack/hanger/etc:", set(matches[:20]))
    
    # Extract titles/headings
    headings = re.findall(r'<h[1-6][^>]*>(.*?)</h[1-6]>', html, re.I)
    print("Headings:", headings[:10])

    # Find image urls
    imgs = re.findall(r'https://[^\s"\']+\.(?:png|webp|jpg|svg)', html)
    print(f"Found {len(imgs)} images:")
    for img in set(imgs)[:15]:
        print(" ", img)
except Exception as e:
    print("Error:", e)
