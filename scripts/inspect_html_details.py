import urllib.request
import re

url = "https://second-grapefruit-078905.framer.app/"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

# Search for any scripts in html
script_tags = re.findall(r'<script[^>]*src=["\']([^"\']+)["\']', html)
print("Script src tags:", script_tags)

# Search for any .js in html
js_urls = re.findall(r'https://[^\s"\']+\.m?js', html)
print("JS URLs:", js_urls)

# Search for CSS or inline style mentioning rail or rack
rail_css = re.findall(r'[^}]*(?:rail|rack|hanger)[^;}]*;', html, re.I)
print(f"Found {len(rail_css)} css rules mentioning rail/rack:")
for r in rail_css[:10]:
    print(" ", r.strip()[:100])
