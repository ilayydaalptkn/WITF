"""translation_cache.json -> tarifler.json (API cagrisi yok)."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "tarifler.json"
JS = ROOT / "js" / "tarifler-veri.js"
CACHE = Path(__file__).resolve().parent / "translation_cache.json"


def anahtar_uret(metin: str) -> list[str]:
    return [w for w in re.findall(r"[a-z0-9\u00e7\u011f\u0131\u00f6\u015f\u00fcA-Z0-9]+", metin.lower()) if len(w) > 2]


def tr(cache: dict, metin: str) -> str:
    return cache.get(metin, metin)


def main():
    if not CACHE.exists():
        print("Onbellek yok:", CACHE)
        sys.exit(1)
    cache = json.loads(CACHE.read_text(encoding="utf-8"))
    veri = json.loads(DATA.read_text(encoding="utf-8"))
    adim_tr = "--meta" not in sys.argv

    for t in veri["tarifler"]:
        if not t.get("adEn"):
            t["adEn"] = t["ad"]
        if not t.get("ozetEn"):
            t["ozetEn"] = t["ozet"]
        if not t.get("adimlarEn"):
            t["adimlarEn"] = list(t.get("adimlar") or [])

        t["ad"] = tr(cache, t["adEn"])
        t["ozet"] = tr(cache, t["ozetEn"])
        anahtarlar = set(t.get("eslesmeAnahtarlari", []))
        for m in t["malzemeler"]:
            en = m.get("adEn") or m["ad"]
            m["adEn"] = en
            m["ad"] = tr(cache, en)
            anahtarlar.add(en.lower())
            anahtarlar.add(m["ad"].lower())
            for k in anahtar_uret(m["ad"]):
                anahtarlar.add(k)
        if adim_tr:
            t["adimlar"] = [tr(cache, a) for a in t["adimlarEn"]]
        t["eslesmeAnahtarlari"] = list(anahtarlar)[:50]

    tr_baslik = sum(1 for t in veri["tarifler"] if t["ad"] != t["adEn"])
    veri["kaynak"]["not"] = (
        f"{len(veri['tarifler'])} tarif. TR baslik: {tr_baslik}. Onbellek: {len(cache)} ceviri."
    )
    blob = json.dumps(veri, ensure_ascii=False, separators=(",", ":"))
    DATA.write_text(blob, encoding="utf-8")
    JS.write_text("window.WITF_VERI = " + blob + ";\n", encoding="utf-8")
    print("Uygulandi. TR baslik:", tr_baslik, "/", len(veri["tarifler"]))


if __name__ == "__main__":
    main()