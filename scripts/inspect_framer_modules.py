import urllib.request
import re

url = "https://second-grapefruit-078905.framer.app/"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

# Search for chunks or modulepreload
modules = re.findall(r'https://framerusercontent\.com/modules/[^\s"\']+', html)
print(f"Found {len(modules)} module URLs:")
for m in modules[:10]:
    print(" ", m)

# Search for how the rack is implemented in the modules
for m in modules[:5]:
    try:
        m_req = urllib.request.Request(m, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(m_req, timeout=5) as m_resp:
            m_code = m_resp.read().decode('utf-8', errors='ignore')
        if "rail" in m_code or "rack" in m_code or "rotateY" in m_code:
            print(f"Found rack references in module: {m}")
            # print some excerpts
            for line in m_code.split(";"):
                if "rotateY" in line or "rail" in line or "hanger" in line:
                    print("   excerpt:", line.strip()[:100])
    except Exception as e:
        print("Module error:", e)
