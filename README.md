# WITF — What's In The Fridge

**Canlı site:** [https://ilayydaalptkn.github.io/WITF/](https://ilayydaalptkn.github.io/WITF/)  
**GitHub deposu:** [https://github.com/ilayydaalptkn/WITF](https://github.com/ilayydaalptkn/WITF)

**WITF** (kısa ad) · **What's In The Fridge** (tam ad)

Buzdolabındaki malzemelere göre dünya mutfağından tarif öneren, uyum yüzdesi ve porsiyon makrolarını gösteren, menü planı tutan statik web sitesi. **CEN303 Web Mobil Programlama** final projesidir.

Madde madde satır eşlemesi: **[GEREKSINIMLER.md](GEREKSINIMLER.md)**

---

## Projenin amacı

Kullanıcı elindeki malzemeleri yazar. Site 501 açık kaynak tarif arasında eşleşenleri uyum yüzdesine göre sıralar, eksik malzemeyi ve kalori/protein değerlerini gösterir. Beş sayfa vardır: buzdolabı araması, tarif kütüphanesi, favoriler, iletişim formu ve güvenlik uygulamaları.

## Sayfalar

| Dosya | Açıklama |
|-------|----------|
| `index.html` | Malzeme girişi, hızlı etiketler, eşleşen tarifler, menü planı makroları, öne çıkan tarifler |
| `tarifler.html` | 501 tarif; ad/malzeme araması, kategori, zorluk, sıralama, favori süzgeci, sayfalama |
| `favoriler.html` | Kaydedilen favorileri listeleme, planda kullanma ve topluca temizleme |
| `iletisim.html` | Doğrulanmış iletişim formu; taslak `localStorage`'da |
| `guvenlik.html` | XSS denemesi, bağlantı izin listesi, güvenlik notları |

## Klasör yapısı

```
WITF/
├── index.html, tarifler.html, favoriler.html, iletisim.html, guvenlik.html
├── css/style.css
├── js/
│   ├── ortak.js
│   ├── ana-sayfa.js
│   ├── tarifler-sayfa.js
│   ├── favoriler-sayfa.js
│   ├── iletisim-sayfa.js
│   ├── guvenlik.js
│   ├── guvenlik-sayfa.js
│   ├── malzeme-gosterim.js
│   └── tarifler-veri.js
├── data/tarifler.json
├── img/witf-fridge-hero.svg
├── img/ekran/
├── tools/
├── baslat-sunucu.bat
├── GEREKSINIMLER.md
└── README.md
```

## Çalıştırma

1. **Önerilen:** `baslat-sunucu.bat` çift tık → `http://127.0.0.1:8080/`
2. **Alternatif:** VS Code Live Server — kök klasör **WITF**

`fetch` gereksinimi için site `http://` ile açılmalıdır. `file://` açılışında yedek `js/tarifler-veri.js` devreye girer.

## Gereksinimlerin karşılandığı yerler

| Gereksinim | Dosya ve satır |
|------------|----------------|
| Grid | `css/style.css`, 387. satır (`.tarif-grid`) |
| Flexbox | `css/style.css`, 70. satır (`.header-inner`) |
| `:root` değişkenleri | `css/style.css`, 4. satır |
| Kırılma noktaları | `css/style.css`, 206 / 393 / 749 / 252 / 399. satırlar |
| Hamburger menü | `css/style.css`, 206. satır; `js/ortak.js`, 629. satır |
| `fetch` + `async/await` | `js/ortak.js`, 220. ve 255. satırlar |
| `createElement` | `js/ortak.js`, 396. satır |
| Arama / filtre | `js/tarifler-sayfa.js`, 47. satır; `js/ana-sayfa.js`, 159. satır |
| `localStorage` | `js/ortak.js`, 281. satır (favori); 657. satır (tema) |
| Form `preventDefault` | `js/iletisim-sayfa.js`, 54. satır |
| `textContent` | `js/ortak.js`, 406. satır |
| XSS / izin listesi | `js/guvenlik.js`; deneme sayfası `guvenlik.html` |
| CSP ve başlıklar | Her sayfanın `<head>` meta etiketi; yerel sunucu `guvenli_sunucu.py`; Netlify/Cloudflare `_headers` |

Tam tablo: `GEREKSINIMLER.md`.

## Güvenlik (ders slaytları)

Final projesi çerçeve kullanmadığı için Express, helmet, cors ve zod eklenmedi. Slayttaki kuralların statik karşılığı uygulandı:

- Kullanıcı metni `textContent` ile yazılır. `innerHTML`, `eval` ve `javascript:` bağlantısı yok.
- İletişim konusu izin listesi: `oner`, `hata`, `diger`. Uzunluk sınırları kodda yeniden denetlenir.
- `Content-Security-Policy` yalnızca bu sitenin betiğini çalıştırır. Google Fonts açıkça izinlidir.
- Yerel `baslat-sunucu.bat`, `X-Content-Type-Options`, `X-Frame-Options: DENY` ve `Referrer-Policy` gönderir.
- `.env` ve anahtar dosyaları `.gitignore` içindedir. Repoda API anahtarı yoktur.
- `localStorage` tema, favori, plan ve form taslağı içindir. Şifre veya oturum token’ı tutulmaz.
- Yayın (GitHub Pages, Netlify, Cloudflare) HTTPS verir. `upgrade-insecure-requests` yerel `http://127.0.0.1` sunucusunu bozacağı için meta etikete konmadı.

## Veri kaynağı ve lisans

- [UniTools World Recipes](https://theunitools.com/en/data) v2 — **501** tarif
- Lisans: **[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)**
- Atıf: *UniTools — theunitools.com*
- Besin değerleri porsiyon başı tahmindir; tıbbi ölçüm değildir.
- Tarif başlıkları ve hazırlanış adımları kaynak dilde (çoğunlukla İngilizce) durur. Malzeme satırları `js/malzeme-gosterim.js` sözlüğüyle mümkün olduğunca Türkçe gösterilir.

Yenilemek için: `python tools/yenile-veri.py`

## Ekran görüntüleri

- `img/ekran/ana-masaustu.png` — ana sayfa, masaüstü
- `img/ekran/ana-mobil.png` — ana sayfa, telefon
- `img/ekran/tarifler.png` — tarif kütüphanesi
- `img/ekran/iletisim.png` — iletişim formu

## Yapay zeka / yardımcı araçlar

Bu projede yapay zekâ asistanı (Cursor / Grok); klasör yapısını planlama, HTML/CSS/JavaScript iskeleti, malzeme eşleştirme algoritması, erişilebilirlik ve güvenlik kontrolleri, hata düzeltmeleri ve teslim dokümantasyonu için yardımcı araç olarak kullanıldı. Tarif verisi UniTools World Recipes veri setinden alındı. Üretilen kod ve özellikler yerel sunucuda ve yayımlanan sitede çalıştırılarak kontrol edildi.

## Demo notu

Sunucu tarafı yoktur. İletişim formu demo modundadır; e-posta gönderilmez. Favoriler, tema, plan ve form taslağı tarayıcıda saklanır.
