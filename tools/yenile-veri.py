"""UniTools JSON indir ve WITF data/js dosyalarini guncelle. Kullanim: python tools/yenile-veri.py"""
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KATEGORI_TR = {
    "main": "Ana yemek",
    "soup": "Çorba",
    "salad": "Salata",
    "side": "Yan yemek",
    "dessert": "Tatlı",
    "breakfast": "Kahvaltı",
    "snack": "Atıştırmalık",
    "drink": "İçecek",
}


def main():
    url = "https://theunitools.com/data/unitools-recipes-v1.json"
    req = urllib.request.Request(url, headers={"User-Agent": "WITF-CEN303"})
    with urllib.request.urlopen(req, timeout=120) as r:
        paket = json.load(r)

    tarifler = []
    for rec in paket["recipes"]:
        n = rec.get("nutritionPerServing") or {}
        tarifler.append(
            {
                "slug": rec["slug"],
                "ulke": rec["country"],
                "ad": rec["name"]["en"],
                "ozet": rec["summary"]["en"],
                "kategori": rec["category"],
                "kategoriTr": KATEGORI_TR.get(rec["category"], rec["category"]),
                "zorluk": rec["difficulty"],
                "porsiyon": rec["baseServings"],
                "hazirlikDk": rec["prepMinutes"],
                "pisirmeDk": rec["cookMinutes"],
                "besin": {
                    "calories": float(n.get("calories") or 0),
                    "protein": float(n.get("protein") or 0),
                    "fat": float(n.get("fat") or 0),
                    "carbs": float(n.get("carbs") or 0),
                },
                "malzemeler": [
                    {
                        "id": i["id"],
                        "ad": i["name"]["en"],
                        "miktar": i["quantity"],
                        "birim": i["unit"],
                    }
                    for i in rec["ingredients"]
                ],
                "adimlar": [s["text"]["en"] for s in rec["steps"][:12]],
                "eslesmeAnahtarlari": list(
                    {x["id"].lower().replace("_", " ") for x in rec["ingredients"]}
                    | {x["name"]["en"].lower() for x in rec["ingredients"]}
                ),
            }
        )

    cikti = {
        "kaynak": {
            "ad": "UniTools World Recipes",
            "url": "https://theunitools.com/en/data",
            "lisans": "CC BY-SA 4.0",
            "surum": paket.get("version"),
            "not": f"Tam veri seti: {len(tarifler)} tarif.",
        },
        "tarifler": tarifler,
    }

    blob = json.dumps(cikti, ensure_ascii=False, separators=(",", ":"))
    (ROOT / "data" / "tarifler.json").write_text(blob, encoding="utf-8")
    (ROOT / "js" / "tarifler-veri.js").write_text("window.WITF_VERI = " + blob + ";\n", encoding="utf-8")
    print(len(tarifler), "tarif yazildi.")


if __name__ == "__main__":
    main()