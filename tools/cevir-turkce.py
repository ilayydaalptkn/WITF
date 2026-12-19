"""
WITF — Ingilizce kaynak metinleri Turkceye cevirir.
Onbellek: tools/translation_cache.json

Kullanim:
  python -u tools/cevir-turkce.py          # adimlar dahil
  python -u tools/cevir-turkce.py --meta  # baslik, ozet, malzeme only
"""
from __future__ import annotations

import html
import json
import re
import subprocess
import sys
import time
from pathlib import Path

from deep_translator import GoogleTranslator, MyMemoryTranslator

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "tarifler.json"
JS_OUT = ROOT / "js" / "tarifler-veri.js"
CACHE_PATH = Path(__file__).resolve().parent / "translation_cache.json"
UYGULA = Path(__file__).resolve().parent / "uygula-onbellek.py"

MY = MyMemoryTranslator(source="en-GB", target="tr-TR")
GOOGLE = GoogleTranslator(source="en", target="tr")

SLEEP_OK = 0.85
SLEEP_LIMIT = 120
UYGULA_EVERY = 80


def temizle_ceviri(metin: str) -> str:
    metin = html.unescape(metin or "")
    metin = metin.replace("\xa0", " ").strip()
    if metin in ("&#10;", "\n"):
        return ""
    return re.sub(r"\s+", " ", metin).strip()


def yukle_onbellek() -> dict[str, str]:
    if CACHE_PATH.exists():
        return json.loads(CACHE_PATH.read_text(encoding="utf-8"))
    return {}


def kaydet_onbellek(cache: dict[str, str]) -> None:
    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=0), encoding="utf-8")


def provider_cevir(metin: str) -> str:
    for ad, fn in (("MyMemory", lambda m: MY.translate(m)), ("Google", lambda m: GOOGLE.translate(m))):
        try:
            tr = temizle_ceviri(fn(metin))
            if tr and tr != metin:
                return tr
        except Exception as e:
            err = str(e).lower()
            if "too many" in err or "429" in err or "server error" in err or "limit" in err:
                print(f"  [{ad}] limit, {SLEEP_LIMIT}s bekleniyor...", flush=True)
                time.sleep(SLEEP_LIMIT)
                try:
                    return temizle_ceviri(fn(metin)) or metin
                except Exception:
                    pass
            else:
                time.sleep(2)
    return metin


def ceviri_metin(metin: str, cache: dict[str, str]) -> str:
    metin = (metin or "").strip()
    if not metin:
        return metin
    if metin in cache:
        return cache[metin]

    parcalar: list[str] = []
    kalan = metin
    while len(kalan) > 480:
        kes = kalan.rfind(" ", 0, 480)
        if kes < 40:
            kes = 480
        parcalar.append(kalan[:kes])
        kalan = kalan[kes:].strip()
    if kalan:
        parcalar.append(kalan)

    tr_list = []
    for p in parcalar:
        if p in cache:
            tr_list.append(cache[p])
            continue
        tr = provider_cevir(p)
        if not tr:
            tr = p
        cache[p] = tr
        tr_list.append(tr)
        time.sleep(SLEEP_OK)
        kaydet_onbellek(cache)

    birlesik = " ".join(tr_list).strip() or metin
    cache[metin] = birlesik
    kaydet_onbellek(cache)
    return birlesik


def anahtar_uret(metin: str) -> list[str]:
    n = metin.lower()
    for tr, ascii_ in (("ı", "i"), ("ğ", "g"), ("ü", "u"), ("ş", "s"), ("ö", "o"), ("ç", "c")):
        n = n.replace(tr, ascii_)
    return [w for w in re.findall(r"[a-z0-9\u00e7\u011f\u0131\u00f6\u015f\u00fc]+", metin.lower()) if len(w) > 2]


def ingilizce_kaynaklar(tarifler: list, adimlar: bool) -> set[str]:
    kaynak: set[str] = set()
    for t in tarifler:
        kaynak.add((t.get("adEn") or t["ad"]).strip())
        kaynak.add((t.get("ozetEn") or t["ozet"]).strip())
        for m in t["malzemeler"]:
            kaynak.add((m.get("adEn") or m["ad"]).strip())
        if adimlar:
            for a in t.get("adimlarEn") or t.get("adimlar") or []:
                kaynak.add(a.strip())
    kaynak.discard("")
    return kaynak


def tariflere_uygula(veri: dict, cache: dict[str, str], adimlar: bool) -> None:
    for t in veri["tarifler"]:
        if not t.get("adEn"):
            t["adEn"] = t["ad"]
        if not t.get("ozetEn"):
            t["ozetEn"] = t["ozet"]
        if not t.get("adimlarEn"):
            t["adimlarEn"] = list(t.get("adimlar") or [])

        t["ad"] = cache.get(t["adEn"], t["adEn"])
        t["ozet"] = cache.get(t["ozetEn"], t["ozetEn"])

        anahtarlar: set[str] = set(t.get("eslesmeAnahtarlari", []))
        for m in t["malzemeler"]:
            en = m.get("adEn") or m["ad"]
            m["adEn"] = en
            m["ad"] = cache.get(en, en)
            anahtarlar.add(en.lower())
            anahtarlar.add(m["ad"].lower())
            for k in anahtar_uret(m["ad"]):
                anahtarlar.add(k)

        if adimlar:
            t["adimlar"] = [cache.get(a, a) for a in t["adimlarEn"]]

        t["eslesmeAnahtarlari"] = list(anahtarlar)[:50]


def veri_yaz(veri: dict, adimlar: bool) -> None:
    n = len(veri["tarifler"])
    notu = f"{n} tarif. TR: MyMemory/Google otomatik ceviri. EN yedek: adEn, ozetEn, adimlarEn."
    if not adimlar:
        notu += " (meta asamasi)"
    veri["kaynak"]["not"] = notu
    blob = json.dumps(veri, ensure_ascii=False, separators=(",", ":"))
    DATA.write_text(blob, encoding="utf-8")
    JS_OUT.write_text("window.WITF_VERI = " + blob + ";\n", encoding="utf-8")


def uygula_script() -> None:
    subprocess.run([sys.executable, str(UYGULA)], check=False, cwd=str(ROOT))


def main() -> None:
    adimlar = "--meta" not in sys.argv
    veri = json.loads(DATA.read_text(encoding="utf-8"))
    cache = yukle_onbellek()
    tarifler = veri["tarifler"]

    kaynak = sorted(ingilizce_kaynaklar(tarifler, adimlar), key=len)
    eksik = [m for m in kaynak if m not in cache]
    print(f"Kaynak: {len(kaynak)} | Onbellek: {len(cache)} | Eksik: {len(eksik)}", flush=True)
    print(f"Adimlar: {'evet' if adimlar else 'hayir'}", flush=True)

    yeni = 0
    for i, metin in enumerate(kaynak, 1):
        if metin in cache:
            continue
        ceviri_metin(metin, cache)
        yeni += 1
        if yeni % UYGULA_EVERY == 0:
            tariflere_uygula(veri, cache, adimlar)
            veri_yaz(veri, adimlar)
            print(f"  Ara kayit +{yeni} ceviri ({i}/{len(kaynak)})", flush=True)
        elif i % 25 == 0:
            print(f"  Ilerleme {i}/{len(kaynak)}", flush=True)

    print("Tariflere uygulaniyor...", flush=True)
    tariflere_uygula(veri, cache, adimlar)
    veri_yaz(veri, adimlar)
    print("Bitti.", flush=True)


if __name__ == "__main__":
    main()