# WITF — What's In The Fridge

**Canlı site:** [https://ilayydaalptkn.github.io/WITF/](https://ilayydaalptkn.github.io/WITF/)  
**GitHub deposu:** [https://github.com/ilayydaalptkn/WITF](https://github.com/ilayydaalptkn/WITF)

**WITF** (kısa ad) · **What's In The Fridge** (tam ad)

Buzdolabındaki malzemelere göre dünya mutfağından tarif öneren, uyum yüzdesi ve porsiyon makrolarını gösteren, menü planı tutan statik web sitesi. **CEN303 Web Mobil Programlama** final projesidir.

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
└── README.md
```

## Çalıştırma

1. **Canlı site:** [https://ilayydaalptkn.github.io/WITF/](https://ilayydaalptkn.github.io/WITF/)
2. **Yerelde:** VS Code Live Server (kök klasör **WITF**) veya `index.html` dosyasını doğrudan tarayıcıda açma.

`fetch` gereksinimi için site `http://` ile açılmalıdır. `file://` açılışında yedek `js/tarifler-veri.js` otomatik devreye girer.

## Gereksinimlerin karşılandığı yerler

| Gereksinim | Dosya ve satır |
|------------|----------------|
| En az 3 ayrı sayfa ve ortak menü | `index.html`, `tarifler.html`, `favoriler.html`, `iletisim.html` (`.site-nav`) |
| Anlamsal etiketler (`header`, `nav`, `main`, `section`, `article`, `footer`) | `index.html`, 18 / 25 / 37 / 41 / 58 / 167. satırlar |
| `meta viewport` etiketi | Tüm HTML sayfaları, 5. satır |
| Doğrulamalı form (`required`, `type="email"`, `minlength`) | `iletisim.html`, 50–75. satırlar |
| Görsellerde anlamlı `alt` metni | `index.html` 39. satır; `iletisim.html` 45. satır; dinamik kart SVG `js/ortak.js` 532. satır |
| Tek harici CSS ve `:root` değişkenleri | `css/style.css`, 4. satır (`html.koyu` 18. satır) |
| Flexbox | `css/style.css`, 66. satır (`.header-inner`), 167. satır (`.site-nav ul`) |
| CSS Grid | `css/style.css`, 264. satır (`.grid-2`), 421. satır (`.tarif-grid`) |
| En az 2 kırılma noktası (telefon / tablet / masaüstü) | `css/style.css`, 224 / 270 / 428 / 434 / 867. satırlar |
| Mobilde açılıp kapanan hamburger menü | `css/style.css`, 224–244. satırlar; `js/ortak.js`, 1030. satır |
| Geçiş (`transition`) ve animasyon (`@keyframes`) | `css/style.css`, 185, 385 (`pulse`), 1070 (`rulet-don`) |
| `:hover` ve `:focus` durumları | `css/style.css`, 51–52, 203–204, 300–304. satırlar |
| Harici `.js` ve `addEventListener` (3+ olay, satır içi olay yok) | `click`: `js/ortak.js` 596; `input`: `js/tarifler-sayfa.js` 197; `submit`: `js/iletisim-sayfa.js` 50 |
| `createElement` ile dinamik öğe oluşturma | `js/ortak.js`, 516–545. satırlar (`tarifKartiOlustur`) |
| Arama ve filtreleme | `js/ana-sayfa.js`, 428. satır; `js/tarifler-sayfa.js`, 90–131. satırlar |
| `classList` ile görünüm değiştirme | `js/ortak.js`, 523 (favori), 1030 (menü), 1058 (koyu tema) |
| `fetch` + `async/await` ve yükleniyor/hata durumları | `js/ortak.js`, 232–291. satırlar (`data/tarifler.json`) |
| `localStorage` | `js/ortak.js`, 293 (favori), 310 (plan), 331 (alışveriş), 1058 (tema); `js/iletisim-sayfa.js`, 16 (taslak) |
| Form `preventDefault`, alan yanı hata ve başarı bildirimi | `js/iletisim-sayfa.js`, 40–95. satırlar |
| Güvenli kodlama (`textContent`, sıfır `innerHTML`, API anahtarı yok) | `js/ortak.js` 543; `js/iletisim-sayfa.js` 87; `js/guvenlik.js`; HTML `<head>` CSP meta etiketi |

## Güvenlik

- Kullanıcı metni `textContent` ile yazılır; projede `innerHTML`, `eval` ve satır içi `onclick` yoktur.
- İletişim konusu izin listesi (`oner`, `hata`, `diger`) ve alan uzunluk sınırları `js/guvenlik.js` içinde yeniden denetlenir.
- Her sayfanın `<head>` bölümünde `Content-Security-Policy` meta etiketi bulunur; yalnızca bu sitenin betikleri ve Google Fonts izinlidir.
- Repoda ve kodda harici API anahtarı yoktur; `localStorage` yalnızca tema, favori, plan, alışveriş listesi ve form taslağı içindir (şifre veya oturum token’ı tutulmaz).
- Canlı yayın (GitHub Pages) HTTPS üzerinden sunulur.

## Kullanılan veri / API ve lisans

- [UniTools World Recipes](https://theunitools.com/en/data) v2 — **501** tarif
- Anahtarlı bir API kullanılmaz. `fetch`, aynı kökendeki `data/tarifler.json` dosyasını asenkron yükler.
- Lisans: **[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)**
- Atıf: *UniTools — theunitools.com*
- Besin değerleri porsiyon başı tahmindir; tıbbi ölçüm değildir.
- Tarif başlıkları ve hazırlanış adımları kaynak dilde (çoğunlukla İngilizce) durur. Malzeme satırları `js/malzeme-gosterim.js` sözlüğüyle mümkün olduğunca Türkçe gösterilir.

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
