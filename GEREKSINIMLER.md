# CEN303 Final — gereksinim eşlemesi (WITF)

Bu tablo, ödev PDF’indeki her zorunlu maddenin projede **hangi dosyada ve satırda** karşılandığını gösterir. Satır numaraları teslim anındaki kaynaklara göredir.

## HTML

| Madde | Nerede |
|-------|--------|
| En az 3 ayrı sayfa | 4 sayfa: `index.html`, `tarifler.html`, `favoriler.html`, `iletisim.html` |
| Ortak gezinme menüsü | Dört HTML sayfasındaki `.site-nav` bölümü (`aria-current="page"` ile aktif sayfa) |
| Anlamsal etiketler (`header`, `nav`, `main`, `section`, `article`, `footer`) | `index.html` 18, 25, 37, 41, 58, 167. satırlar |
| Meta viewport | `index.html` 5. satır (diğer sayfalarda da aynı) |
| Form + `required`, `type="email"`, `minlength` | `iletisim.html` 50–73. satırlar |
| Görsellerde anlamlı `alt` | `index.html` 39. satır, `iletisim.html` 45. satır, dinamik kategori SVG kartları `js/ortak.js` 532. satır |

## CSS

| Madde | Nerede |
|-------|--------|
| Tek harici stil dosyası | `css/style.css` (tüm sayfalar `css/style.css` bağlar) |
| Flexbox | `css/style.css` 66. satır (`.header-inner`), 167. satır (`.site-nav ul`) |
| CSS Grid | `css/style.css` 264. satır (`.grid-2`), 421. satır (`.tarif-grid`) |
| En az iki kırılma noktası (telefon / tablet / masaüstü) | `css/style.css` 224 (`max-width: 768px`), 428 (`min-width: 640px`), 867 (tablet 768–899), 270 (`min-width: 900px`), 434 (`min-width: 1024px`) |
| Mobil hamburger menü | `css/style.css` 224–244. satırlar; aç/kapa `js/ortak.js` 1030. satır |
| CSS değişkenleri (`:root`) | `css/style.css` 4. satır |
| Geçiş veya animasyon | `css/style.css` 185. satır (`transition`), 385. satır (`@keyframes pulse`), 1070. satır (`@keyframes rulet-don`) |
| `:hover` ve `:focus` | `css/style.css` 51–52. satırlar, 203–204. satırlar, 300–304. satırlar |

## JavaScript: DOM ve olaylar

| Madde | Nerede |
|-------|--------|
| Harici `.js` dosyası, satır içi `onclick` yok | `index.html` 173–177. satırlar; tüm olaylar `addEventListener` |
| En az 3 farklı olay (`click`, `submit`, `input`, `change`, `keydown`) | `click`: `js/ortak.js` 596. satır; `input`: `js/tarifler-sayfa.js` 197. satır; `submit`: `js/iletisim-sayfa.js` 50. satır |
| Dizi / JSON’dan `createElement` | `js/ortak.js` 516–538. satırlar (`tarifKartiOlustur`) |
| Arama veya filtreleme | Ana sayfa malzeme eşleştirme: `js/ana-sayfa.js` 428. satır; liste arama/kategori/zorluk/süre/besin/favori: `js/tarifler-sayfa.js` 90–131. satırlar |
| `classList` ile görünüm | Koyu tema: `js/ortak.js` 1058. satır; menü: `js/ortak.js` 1030. satır; favori kart: `js/ortak.js` 523. satır |

## JavaScript: veri

| Madde | Nerede |
|-------|--------|
| `fetch` + `async/await` | `js/ortak.js` 232. ve 269. satırlar (`data/tarifler.json`) |
| Yükleniyor ve hata durumları | `js/ortak.js` 236 (`yukleniyor`), 243–248 (`veri-uyari`), 282–288 (`hata`); stiller `css/style.css` 380–419 |
| `localStorage` | Favoriler `js/ortak.js` 293–308; plan 310–329; alışveriş listesi 331–349; tema 1057–1066; form taslağı `js/iletisim-sayfa.js` 16–37; son malzemeler `js/ana-sayfa.js` 24 |

## JavaScript: form

| Madde | Nerede |
|-------|--------|
| `preventDefault` + JS doğrulama | `js/iletisim-sayfa.js` 50–51. satırlar |
| Hata mesajı ilgili alanın yanında | `iletisim.html` 54, 59, 69, 74. satırlar; yazdırma `js/iletisim-sayfa.js` 40–42 |
| Başarılı gönderimde geri bildirim | `js/iletisim-sayfa.js` 84–90. satırlar; kutu `iletisim.html` 77. satır |

## Güvenli kodlama

| Madde | Nerede |
|-------|--------|
| Kullanıcı girdisi `textContent` ile yazılır | Kart başlığı `js/ortak.js` 543. satır; form başarı adı `js/iletisim-sayfa.js` 87. satır |
| `innerHTML` kullanılmaz | Proje JS dosyalarında `innerHTML` yoktur |
| API anahtarı yok | Veri yerel `data/tarifler.json`; harici anahtarlı servis kullanılmaz |

## Kod yönetimi ve yayın

| Madde | Nerede |
|-------|--------|
| Düzenli klasör yapısı | `css/`, `js/`, `img/` (ve `img/kategori/`, `img/ekran/`), `data/` |
| Açıklayıcı adlar | `tarifKartiOlustur`, `tarifSkoru`, `tarifleriYukle`, `planBesinToplam`, `alisverisCiz` |
| GitHub + canlı adres | `README.md` en üst |
| Ekran görüntüleri | `img/ekran/` |

## Güvenlik slaytı (statik karşılık)

Final yasağı nedeniyle React, Express, helmet, cors ve zod kullanılmadı. Aynı kurallar şöyle duruyor:

| Slayt konusu | WITF karşılığı |
|--------------|----------------|
| XSS, `textContent` | `js/ortak.js` kart metni; `js/iletisim-sayfa.js` başarı adı |
| İzin listesi ve uzunluk | `js/guvenlik.js` `KONU_IZIN`, `UZUNLUK`, `guvenliMetin`; `js/ortak.js` `KATEGORI_IZIN` |
| CSP | Her HTML sayfasının head meta etiketi |
| nosniff, frame deny, referrer | `guvenli_sunucu.py` ve `_headers` |
| Gizli bilgi repoda yok | `.gitignore` içinde `.env` ve `__pycache__/`; kodda anahtar yok |
| localStorage’da token yok | Yalnızca `witf_favoriler`, `witf_tema`, `witf_plan`, `witf_alisveris`, `witf_form`, `witf_sonMalzeme` |
| HTTPS | Yayın platformu sağlar; README’de not edildi |

## Asgari üstü ekler (artı puan)

- 501 tariflik açık veri seti ve CC BY-SA 4.0 atfı + 10 yerel kategori SVG illüstrasyonu
- Malzeme eşleştirme yüzdesi, eksik liste, menü planı makroları ve **otomatik eksik alışveriş listesi** (işaretlenebilir + panoya kopyalanabilir)
- Dolap malzemeleriyle entegre **WITF tarif ruleti**
- Tarif detay modalında **porsiyon ölçekleyici**, **adım adım pişirme modu**, **pişirme zamanlayıcısı** ve erişilebilir **focus trap**
- Gelişmiş filtreler (en fazla süre, düşük kalori / yüksek protein, kalori & protein sıralaması), **URL sorgu durumu** (`URLSearchParams`), sayfalama ve bağımsız favoriler sayfası
- Canlı navigasyon sayaç rozetleri, toast geri bildirimleri ve aynı sayfadaki kartlar arası durum senkronizasyonu
- Koyu tema, atlama bağlantısı, `aria-current="page"` ve `prefers-reduced-motion` (`css/style.css` 1496. satır)
