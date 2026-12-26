import urllib.request
import re

url = "https://second-grapefruit-078905.framer.app/"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

# Extract style blocks containing .ofc-
styles = re.findall(r'<style[^>]*>(.*?)</style>', html, re.DOTALL)
ofc_styles = [s for s in styles if ".ofc-" in s]
print(f"Found {len(ofc_styles)} style blocks with ofc:")
for i, s in enumerate(ofc_styles):
    with open(rf"D:\CLOTH_STORE\docs\sudiv_ofc_style_{i}.css", "w", encoding="utf-8") as f:
        f.write(s)
    print(f"Saved style {i} (length: {len(s)})")

# Also find HTML snippet with class="ofc-
ofc_html = re.findall(r'(<div[^>]*class="[^"]*ofc-[^"]*"[^>]*>.*?</div>\s*</div>)', html, re.DOTALL)
print(f"Found {len(ofc_html)} ofc html snippets")
if ofc_html:
    with open(r"D:\CLOTH_STORE\docs\sudiv_ofc_markup.html", "w", encoding="utf-8") as f:
        f.write(ofc_html[0][:5000])
    print("Saved sudiv_ofc_markup.html")
