import urllib.request
import re

url = "https://framerusercontent.com/sites/6Fhr0AG1bsZAwYVkULs3sM/gqwpAPLOigh4VZ8_3E7VQmvbfTc7zY53vjQF6g5YsPU.DMzUF5Ss.mjs"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(req, timeout=10) as resp:
    js_code = resp.read().decode('utf-8', errors='ignore')

print("Loaded gqwp... JS length:", len(js_code))
if "ofc" in js_code:
    print("Found ofc in gqwp module!")
    with open(r"D:\CLOTH_STORE\docs\sudiv_rack_component.js", "w", encoding="utf-8") as f:
        f.write(js_code)
    print("Saved sudiv_rack_component.js")
