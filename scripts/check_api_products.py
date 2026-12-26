import urllib.request
import json

try:
    req = urllib.request.Request("http://localhost:5000/api/products?limit=10")
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode())
    products = data.get("products", [])
    print(f"Total products returned: {len(products)}")
    for p in products[:5]:
        print("ID:", p.get("_id"), "slug:", p.get("slug"), "title:", p.get("title"))
        print("   coverImage:", p.get("coverImage"))
        print("   cutoutImage:", p.get("cutoutImage"))
        print("   category:", p.get("category"))
        print("   images:", [img.get("url") for img in p.get("images", [])][:3])
except Exception as e:
    print("API error:", e)
