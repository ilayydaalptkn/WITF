# CEN303 Final — gereksinim eşlemesi (WITF)

Bu tablo, ödev PDF’indeki her zorunlu maddenin projede **hangi dosyada ve satırda** karşılandığını gösterir. Satır numaraları teslim anındaki kaynaklara göredir.

## HTML

| Madde | Nerede |
|-------|--------|
| En az 3 ayrı sayfa | 4 sayfa: `index.html`, `tarifler.html`, `favoriler.html`, `iletisim.html` |
| Ortak gezinme menüsü | Dört HTML sayfasındaki `.site-nav` bölümü |
| Anlamsal etiketler (`header`, `nav`, `main`, `section`, `article`, `footer`) | `index.html` 18, 25, 37, 41, 58, 110. satırlar |
| Meta viewport | `index.html` 5. satır (diğer sayfalarda da aynı) |
| Form + `required`, `type="email"`, `minlength` | `iletisim.html` 50–73. satırlar |
| Görsellerde anlamlı `alt` | `index.html` 39. satır, `iletisim.html` 45. satır |

## CSS

| Madde | Nerede |
|-------|--------|
| Tek harici stil dosyası | `css/style.css` (tüm sayfalar `css/style.css` bağlar) |
| Flexbox | `css/style.css` 66. satır (`.header-inner`), 167. satır (`.site-nav ul`) |
| CSS Grid | `css/style.css` 246. satır (`.grid-2`), 403. satır (`.tarif-grid`) |
| En az iki kırılma noktası (telefon / tablet / masaüstü) | `css/style.css` 206 (`max-width: 768px`), 410 (`min-width: 640px`), 805 (tablet 768–899), 252 (`min-width: 900px`), 416 (`min-width: 1024px`) |
| Mobil hamburger menü | `css/style.css` 206–226. satırlar; aç/kapa `js/ortak.js` 632. satır |
| CSS değişkenleri (`:root`) | `css/style.css` 4. satır |
| Geçiş veya animasyon | `css/style.css` 182. satır (`transition`), 367. satır (`@keyframes pulse`) |
| `:hover` ve `:focus` | `css/style.css` 51–52. satırlar, 185–186. satırlar, 282–286. satırlar |

## JavaScript: DOM ve olaylar

| Madde | Nerede |
|-------|--------|
| Harici `.js` dosyası, satır içi `onclick` yok | `index.html` 116–120. satırlar; tüm olaylar `addEventListener` |
| En az 3 farklı olay (`click`, `submit`, `input`) | `click`: `js/ortak.js` 461. satır; `input`: `js/tarifler-sayfa.js` 137. satır; `submit`: `js/iletisim-sayfa.js` 50. satır |
| Dizi / JSON’dan `createElement` | `js/ortak.js` 396–398. satırlar (`tarifKartiOlustur`) |
| Arama veya filtreleme | Ana sayfa malzeme eşleştirme: `js/ana-sayfa.js` 159. satır; liste arama/kategori/zorluk/favori: `js/tarifler-sayfa.js` 47–72. satırlar |
| `classList` ile görünüm | Koyu tema: `js/ortak.js` 660. satır; menü: `js/ortak.js` 632. satır; favori kart: `js/ortak.js` 403. satır |

## JavaScript: veri

| Madde | Nerede |
|-------|--------|
| `fetch` + `async/await` | `js/ortak.js` 220. ve 257. satırlar (`data/tarifler.json`) |
| Yükleniyor ve hata durumları | `js/ortak.js` 224 (`yukleniyor`), 231–236 (`veri-uyari`), 270–276 (`hata`); stiller `css/style.css` 356–401 |
| `localStorage` | Favoriler `js/ortak.js` 283–294; tema 659–668; form taslağı `js/iletisim-sayfa.js` 16–37; plan `js/ortak.js` 300–316; son malzemeler `js/ana-sayfa.js` 14 |

## JavaScript: form

| Madde | Nerede |
|-------|--------|
| `preventDefault` + JS doğrulama | `js/iletisim-sayfa.js` 50–51. satırlar |
| Hata mesajı ilgili alanın yanında | `iletisim.html` 54, 59, 69, 74. satırlar; yazdırma `js/iletisim-sayfa.js` 40–42 |
| Başarılı gönderimde geri bildirim | `js/iletisim-sayfa.js` 84–90. satırlar; kutu `iletisim.html` 77. satır |

## Güvenli kodlama

| Madde | Nerede |
|-------|--------|
| Kullanıcı girdisi `textContent` ile yazılır | Kart başlığı `js/ortak.js` 408. satır; form başarı adı `js/iletisim-sayfa.js` 87. satır |
| `innerHTML` kullanılmaz | Proje JS dosyalarında `innerHTML` yoktur |
| API anahtarı yok | Veri yerel `data/tarifler.json`; harici anahtarlı servis kullanılmaz |

## Kod yönetimi ve yayın

| Madde | Nerede |
|-------|--------|
| Düzenli klasör yapısı | `css/`, `js/`, `img/`, `data/` |
| Açıklayıcı adlar | `tarifKartiOlustur`, `tarifSkoru`, `tarifleriYukle`, `planBesinToplam` |
| GitHub + canlı adres | `README.md` en üst |
| Ekran görüntüleri | `img/ekran/` |

## Güvenlik slaytı (statik karşılık)

Final yasağı nedeniyle React, Express, helmet, cors ve zod kullanılmadı. Aynı kurallar şöyle duruyor:

| Slayt konusu | WITF karşılığı |
|--------------|----------------|
| XSS, `textContent` | `js/ortak.js` kart metni; `js/iletisim-sayfa.js` başarı adı |
| İzin listesi ve uzunluk | `js/guvenlik.js` `KONU_IZIN`, `UZUNLUK`, `guvenliMetin` |
| CSP | Her HTML sayfasının head meta etiketi |
| nosniff, frame deny, referrer | `guvenli_sunucu.py` ve `_headers` |
| Gizli bilgi repoda yok | `.gitignore` içinde `.env`; kodda anahtar yok |
| localStorage’da token yok | Yalnızca `witf_favoriler`, `witf_tema`, `witf_plan`, `witf_form`, `witf_sonMalzeme` |
| HTTPS | Yayın platformu sağlar; README’de not edildi |

## Asgari üstü ekler (artı puan)

- 501 tariflik açık veri seti ve CC BY-SA 4.0 atfı
- Malzeme eşleştirme yüzdesi, eksik liste, menü planı makroları
- Sayfalama, zorluk filtresi, sıralama ve bağımsız favoriler sayfası
- Koyu tema, atlama bağlantısı, modal tarif detayı
- `prefers-reduced-motion` (`css/style.css` 1036. satır)
