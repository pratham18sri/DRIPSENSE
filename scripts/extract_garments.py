with open(r"D:\CLOTH_STORE\docs\sudiv_rack_component.js", "r", encoding="utf-8") as f:
    code = f.read()

import re
idx = code.find("Winged Skull")
if idx != -1:
    print(code[idx-50:idx+1500])
