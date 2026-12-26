with open(r"D:\CLOTH_STORE\docs\sudiv_rack_component.js", "r", encoding="utf-8") as f:
    code = f.read()

# Let's find function defining the rack component
# Search around "Sudiv Rack" or "ofc-rack"
idx = code.find("ofc-rack")
if idx != -1:
    start = max(0, idx - 2500)
    end = min(len(code), idx + 2500)
    with open(r"D:\CLOTH_STORE\docs\sudiv_core_snippet.js", "w", encoding="utf-8") as out:
        out.write(code[start:end])
    print("Saved sudiv_core_snippet.js")
