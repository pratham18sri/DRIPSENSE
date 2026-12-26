import urllib.request
import re

url = "https://framerusercontent.com/sites/6Fhr0AG1bsZAwYVkULs3sM/augiA20Il.BeExSu_s.mjs"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(req, timeout=10) as resp:
    js_code = resp.read().decode('utf-8', errors='ignore')

print("Loaded module JS length:", len(js_code))
# Search for hanger, slot, rotation, images, click handlers
with open(r"D:\CLOTH_STORE\docs\sudiv_component.js", "w", encoding="utf-8") as f:
    f.write(js_code)
print("Saved sudiv_component.js")
