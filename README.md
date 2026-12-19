# WITF — What's In The Fridge

**Canlı site:** [https://ilayydaalptkn.github.io/WITF/](https://ilayydaalptkn.github.io/WITF/)  
**GitHub deposu:** [https://github.com/ilayydaalptkn/WITF](https://github.com/ilayydaalptkn/WITF)

**WITF** (kısa ad) · **What's In The Fridge** (tam ad)

Buzdolabındaki malzemelere göre dünya mutfağından tarif öneren, uyum yüzdesi ve porsiyon makrolarını gösteren, menü planı tutan statik web sitesi. **CEN303 Web Mobil Programlama** final projesidir.

Madde madde satır eşlemesi: **[GEREKSINIMLER.md](GEREKSINIMLER.md)**

---

## Projenin amacı

Kullanıcı elindeki malzemeleri yazar. Site 501 açık kaynak tarif arasında eşleşenleri uyum yüzdesine göre sıralar, eksik malzemeyi ve kalori/protein değerlerini gösterir. Dört sayfa vardır: buzdolabı araması, tarif kütüphanesi, favoriler ve iletişim formu.

## Sayfalar

| Dosya | Açıklama |
|-------|----------|
| `index.html` | Malzeme girişi, hızlı etiketler, eşleşen tarifler, menü planı makroları, eksik alışveriş listesi, dolap entegreli tarif ruleti, öne çıkan tarifler |
| `tarifler.html` | 501 tarif; ad/malzeme araması, kategori, zorluk, en fazla süre, besin hedefi, sıralama, favori süzgeci, URL durumu ve sayfalama |
| `favoriler.html` | Kaydedilen favorileri listeleme, planda kullanma ve topluca temizleme |
| `iletisim.html` | Doğrulanmış iletişim formu; taslak `localStorage`'da |

## Klasör yapısı

```
WITF/
├── index.html, tarifler.html, favoriler.html, iletisim.html
├── css/style.css
├── js/
│   ├── ortak.js
│   ├── ana-sayfa.js
│   ├── tarifler-sayfa.js
│   ├── favoriler-sayfa.js
│   ├── iletisim-sayfa.js
│   ├── guvenlik.js
│   ├── malzeme-gosterim.js
│   └── tarifler-veri.js
├── data/tarifler.json
├── img/
│   ├── witf-fridge-hero.svg
│   ├── kategori/ (10 kategori SVG illüstrasyonu)
│   └── ekran/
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
| Grid | `css/style.css`, 421. satır (`.tarif-grid`) |
| Flexbox | `css/style.css`, 66. satır (`.header-inner`) |
| `:root` değişkenleri | `css/style.css`, 4. satır |
| Kırılma noktaları | `css/style.css`, 224 / 270 / 428 / 434 / 867. satırlar |
| Hamburger menü | `css/style.css`, 224. satır; `js/ortak.js`, 1030. satır |
| `fetch` + `async/await` | `js/ortak.js`, 232. ve 269. satırlar |
| `createElement` | `js/ortak.js`, 516. satır |
| Arama / filtre | `js/tarifler-sayfa.js`, 90. satır; `js/ana-sayfa.js`, 428. satır |
| `localStorage` | `js/ortak.js`, 293 (favori), 310 (plan), 331 (alışveriş), 1058 (tema) |
| Form `preventDefault` | `js/iletisim-sayfa.js`, 51. satır |
| `textContent` | `js/ortak.js`, 543. satır |
| XSS / izin listesi | `js/guvenlik.js`; güvenli DOM çıktısı `js/iletisim-sayfa.js` |
| CSP ve başlıklar | Her sayfanın `<head>` meta etiketi; yerel sunucu `guvenli_sunucu.py`; Netlify/Cloudflare `_headers` |

Tam tablo: `GEREKSINIMLER.md`.

## Güvenlik (ders slaytları)

Final projesi çerçeve kullanmadığı için Express, helmet, cors ve zod eklenmedi. Slayttaki kuralların statik karşılığı uygulandı:

- Kullanıcı metni `textContent` ile yazılır. `innerHTML`, `eval` ve `javascript:` bağlantısı yok.
- İletişim konusu izin listesi: `oner`, `hata`, `diger`. Uzunluk sınırları kodda yeniden denetlenir.
- `Content-Security-Policy` yalnızca bu sitenin betiğini çalıştırır. Google Fonts açıkça izinlidir.
- Yerel `baslat-sunucu.bat`, `X-Content-Type-Options`, `X-Frame-Options: DENY` ve `Referrer-Policy` gönderir.
- `.env` ve anahtar dosyaları `.gitignore` içindedir. Repoda API anahtarı yoktur.
- `localStorage` tema, favori, plan, alışveriş listesi ve form taslağı içindir. Şifre veya oturum token’ı tutulmaz.
- Yayın (GitHub Pages, Netlify, Cloudflare) HTTPS verir. `upgrade-insecure-requests` yerel `http://127.0.0.1` sunucusunu bozacağı için meta etikete konmadı.

## Kullanılan veri / API ve lisans

- [UniTools World Recipes](https://theunitools.com/en/data) v2 — **501** tarif
- Anahtarlı bir API kullanılmaz. `fetch`, aynı kökendeki `data/tarifler.json` dosyasını asenkron yükler.
- Lisans: **[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)**
- Atıf: *UniTools — theunitools.com*
- Besin değerleri porsiyon başı tahmindir; tıbbi ölçüm değildir.
- Tarif başlıkları ve hazırlanış adımları kaynak dilde (çoğunlukla İngilizce) durur. Malzeme satırları `js/malzeme-gosterim.js` sözlüğüyle mümkün olduğunca Türkçe gösterilir.

Yenilemek için: `python tools/yenile-veri.py`

## Ekran görüntüleri

### Ana sayfa — masaüstü

![WITF ana sayfasının masaüstü görünümü](img/ekran/ana-masaustu.png)

### Ana sayfa — telefon

![WITF ana sayfasının telefon görünümü](img/ekran/ana-mobil.png)

### Tarif kütüphanesi

![WITF tarif kütüphanesi](img/ekran/tarifler.png)

### Favorilerim

![WITF favoriler sayfası](img/ekran/favoriler.png)

### İletişim

![WITF iletişim formu](img/ekran/iletisim.png)

## Yapay zeka / yardımcı araçlar

Bu projede yapay zekâ asistanı (Cursor / Grok); klasör yapısını planlama, HTML/CSS/JavaScript iskeleti, malzeme eşleştirme algoritması, erişilebilirlik ve güvenlik kontrolleri, hata düzeltmeleri ve teslim dokümantasyonu için yardımcı araç olarak kullanıldı. Tarif verisi UniTools World Recipes veri setinden alındı. Üretilen kod ve özellikler yerel sunucuda ve yayımlanan sitede çalıştırılarak kontrol edildi.

## Demo notu

Sunucu tarafı yoktur. İletişim formu demo modundadır; e-posta gönderilmez. Favoriler, tema, plan ve form taslağı tarayıcıda saklanır.
