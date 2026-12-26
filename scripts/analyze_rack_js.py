with open(r"D:\CLOTH_STORE\docs\sudiv_rack_component.js", "r", encoding="utf-8") as f:
    code = f.read()

# Let's search for how garment positions (left) are computed
import re
print("Matches for slot/open/cx:")
for m in re.finditer(r'(?:slot|open|rail|left|rotateY|index|hover|active)[^;]{0,100}', code):
    snippet = m.group(0).strip()
    if any(k in snippet for k in ["slot", "open", "railL", "cx", "setHover", "setActive", "onPointer"]):
        print(" ->", snippet[:120])
