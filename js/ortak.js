/** WITF – What's In The Fridge · ortak yardımcılar */

const LS_FAVORI = "witf_favoriler";
const LS_TEMA = "witf_tema";
const LS_FORM = "witf_form";
const LS_PLAN = "witf_plan";
const LS_MALZEME = "witf_sonMalzeme";
const LS_ALISVERIS = "witf_alisveris";

const ZORLUK_TR = { easy: "Kolay", medium: "Orta", hard: "Zor" };
const KATEGORI_IZIN = new Set([
  "bread",
  "breakfast",
  "dessert",
  "drink",
  "main",
  "salad",
  "sauce",
  "side",
  "snack",
  "soup",
]);

/** Türkçe → İngilizce malzeme ipuçları (eşleştirme için) */
const SOZLUK_TR = {
  yumurta: ["egg", "yolks", "yolk"],
  yumurta_sarisi: ["yolk", "yolks"],
  domates: ["tomato", "tomatoes"],
  peynir: ["cheese", "pecorino", "parmesan", "mozzarella", "feta"],
  süt: ["milk", "cream"],
  sut: ["milk", "cream"],
  un: ["flour"],
  tuz: ["salt"],
  biber: ["pepper", "chili"],
  sogan: ["onion"],
  soğan: ["onion"],
  sarimsak: ["garlic"],
  tavuk: ["chicken"],
  et: ["beef", "meat", "pork", "guanciale", "pancetta"],
  pirinc: ["rice"],
  makarna: ["pasta", "spaghetti", "noodles"],
  patates: ["potato", "potatoes"],
  zeytinyağı: ["olive oil"],
  zeytinyagi: ["olive oil"],
  yag: ["oil", "butter"],
  yağ: ["oil", "butter"],
  tereyagi: ["butter"],
  tereyağı: ["butter"],
  balik: ["fish", "salmon", "tuna"],
  balığı: ["fish", "salmon"],
  limon: ["lemon"],
  sebze: ["vegetable", "carrot", "celery"],
  havuc: ["carrot"],
  havuç: ["carrot"],
  fasulye: ["bean", "beans"],
  mercimek: ["lentil"],
  yoğurt: ["yogurt", "yoghurt"],
  yogurt: ["yogurt"],
  bal: ["honey"],
  seker: ["sugar"],
  şeker: ["sugar"],
  cikolata: ["chocolate"],
  kakao: ["cocoa"],
  ekmek: ["bread"],
  krema: ["cream"],
  mantar: ["mushroom", "mushrooms"],
  ispanak: ["spinach"],
  ıspanak: ["spinach"],
  kabak: ["zucchini", "squash"],
  patlican: ["eggplant", "aubergine"],
  patlıcan: ["eggplant", "aubergine"],
  nohut: ["chickpea", "chickpeas"],
  maydanoz: ["parsley"],
  nane: ["mint"],
  kimyon: ["cumin"],
  zencefil: ["ginger"],
  sirke: ["vinegar"],
  hardal: ["mustard"],
  brokoli: ["broccoli"],
  karnabahar: ["cauliflower"],
  bezelye: ["pea", "peas"],
  misir: ["corn"],
  mısır: ["corn"],
  salatalik: ["cucumber"],
  salatalık: ["cucumber"],
  marul: ["lettuce"],
  kiyma: ["mince", "ground"],
  kıyma: ["mince", "ground"],
  kuzu: ["lamb"],
  hindi: ["turkey"],
  somon: ["salmon"],
  karides: ["shrimp", "prawn"],
  kasar: ["kashar", "cheese"],
  kaşar: ["cheese"],
  "beyaz peynir": ["feta", "white cheese"],
  ayran: ["yogurt"],
  bulgur: ["bulgur", "burghul"],
  pekmez: ["molasses"],
  tahin: ["tahini"],
  susam: ["sesame"],
  zeytin: ["olive", "olives"],
  karabiber: ["black pepper", "pepper"],
  "pul biber": ["chili", "pepper flakes"],
  kekik: ["thyme", "oregano"],
  feslegen: ["basil"],
  fesleğen: ["basil"],
  dereotu: ["dill"],
  tarcin: ["cinnamon"],
  tarçın: ["cinnamon"],
  vanilya: ["vanilla"],
  badem: ["almond", "almonds"],
  ceviz: ["walnut", "walnuts"],
  findik: ["hazelnut", "hazelnuts"],
  fındık: ["hazelnut", "hazelnuts"],
  fistik: ["pistachio"],
  fıstık: ["pistachio"],
  uzum: ["grape"],
  üzüm: ["grape"],
  elma: ["apple"],
  muz: ["banana"],
  cilek: ["strawberry"],
  çilek: ["strawberry"],
  portakal: ["orange"],
};

let tarifCache = null;

function normalize(str) {
  return String(str)
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .trim();
}

function malzemeParcala(metin) {
  return metin
    .split(/[,;\n]+/)
    .map((s) => normalize(s))
    .filter((s) => s.length > 1);
}

function kullaniciTerimleriGenislet(terim) {
  const n = normalize(terim);
  const set = new Set([n]);
  if (SOZLUK_TR[n]) {
    SOZLUK_TR[n].forEach((x) => set.add(normalize(x)));
  }
  for (const [tr, enListe] of Object.entries(SOZLUK_TR)) {
    const anahtar = normalize(tr);
    const kisa = anahtar.length < 4 || n.length < 4;
    const uydu = kisa ? n === anahtar : n.includes(anahtar) || anahtar.includes(n);
    if (uydu) {
      enListe.forEach((x) => set.add(normalize(x)));
      set.add(anahtar);
    }
  }
  return [...set];
}

function malzemeEslesir(kullaniciTerim, tarifAnahtar) {
  const anahtar = normalize(tarifAnahtar);
  if (!anahtar || anahtar.length < 2) return false;
  const varyantlar = kullaniciTerimleriGenislet(kullaniciTerim);
  for (const v of varyantlar) {
    if (v.length < 2) continue;
    if (anahtar === v) return true;
    if (anahtar.length >= 3 && v.length >= 3 && (anahtar.includes(v) || v.includes(anahtar))) return true;
    if (
      anahtar.split(/\s+/).some((p) => p.length > 2 && v.length > 2 && (p === v || p.includes(v) || v.includes(p)))
    ) {
      return true;
    }
  }
  return false;
}

function malzemeSatirAnahtarlari(m) {
  const keys = [m.id, m.ad, m.adEn];
  if (typeof malzemeAdiTurkce === "function") keys.push(malzemeAdiTurkce(m));
  return [...new Set(keys.filter(Boolean))];
}

function tarifSkoru(tarif, kullaniciMalzemeler) {
  if (!kullaniciMalzemeler.length) return { oran: 0, eslesen: [], eksik: [] };

  const sayilabilir = tarif.malzemeler.filter(
    (m) =>
      m.birim !== "toTaste" &&
      m.id !== "salt" &&
      m.id !== "water" &&
      !/^salt\b/i.test(m.ad || "")
  );
  const hedef = sayilabilir.length ? sayilabilir : tarif.malzemeler;

  const eslesen = [];
  const eksik = [];

  hedef.forEach((m) => {
    const keys = malzemeSatirAnahtarlari(m);
    const oldu = kullaniciMalzemeler.some((k) => keys.some((key) => malzemeEslesir(k, key)));
    const adGoster =
      typeof malzemeAdiTurkce === "function" ? malzemeAdiTurkce(m) : m.ad;
    if (oldu) eslesen.push(adGoster);
    else eksik.push(adGoster);
  });

  const oran = hedef.length ? eslesen.length / hedef.length : 0;
  return { oran, eslesen, eksik, hedefSayisi: hedef.length };
}

function gomuluVeriAl() {
  if (typeof window.WITF_VERI !== "undefined" && window.WITF_VERI && window.WITF_VERI.tarifler) {
    return window.WITF_VERI;
  }
  return null;
}

function veriDurumMesaj(kut, metin, sinifAdi) {
  if (!kut) return;
  kut.textContent = "";
  const p = document.createElement("p");
  p.className = sinifAdi;
  p.textContent = metin;
  kut.appendChild(p);
}

async function tarifleriYukle() {
  if (tarifCache) return tarifCache;

  const kut = document.getElementById("veriDurum");
  veriDurumMesaj(kut, "Tarif veri seti yükleniyor…", "yukleniyor");

  const yedekYukle = (sebep) => {
    const gomulu = gomuluVeriAl();
    if (!gomulu) return null;
    tarifCache = gomulu;
    const adet = gomulu.tarifler.length;
    veriDurumMesaj(
      kut,
      sebep
        ? "Ağ verisi yüklenemedi; " + adet + " tarif yedek veriden hazır (" + sebep + ")."
        : adet + " tarif hazır.",
      sebep ? "veri-uyari" : "veri-tamam"
    );
    return tarifCache;
  };

  const httpMod = window.location.protocol === "http:" || window.location.protocol === "https:";

  if (!httpMod) {
    const v = yedekYukle("yerel yedek veri");
    if (v) return v;
    veriDurumMesaj(
      kut,
      "Tarayıcı dosyayı doğrudan açtığı için ağ isteği yapılamıyor. WITF klasöründeki baslat-sunucu.bat dosyasını çalıştırın veya Live Server kullanın.",
      "hata"
    );
    throw new Error("file-protocol");
  }

  const jsonUrl = new URL("data/tarifler.json", window.location.href).href;

  try {
    const res = await fetch(jsonUrl, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    tarifCache = await res.json();
    if (!tarifCache.tarifler || !tarifCache.tarifler.length) throw new Error("Bos veri");
    veriDurumMesaj(
      kut,
      tarifCache.tarifler.length + " tarif yüklendi.",
      "veri-tamam"
    );
    return tarifCache;
  } catch (e) {
    const v = yedekYukle("fetch yedegi");
    if (v) return v;
    veriDurumMesaj(
      kut,
      "Veri yüklenemedi. WITF klasöründen baslat-sunucu.bat çalıştırıp http://127.0.0.1:8080 adresini açın. (" +
        e.message +
        ")",
      "hata"
    );
    throw e;
  }
}

function favoriSlugs() {
  try {
    return JSON.parse(localStorage.getItem(LS_FAVORI) || "[]");
  } catch {
    return [];
  }
}

function favoriToggle(slug) {
  const list = favoriSlugs();
  const i = list.indexOf(slug);
  if (i === -1) list.push(slug);
  else list.splice(i, 1);
  localStorage.setItem(LS_FAVORI, JSON.stringify(list));
  return list.includes(slug);
}

function planSlugs() {
  try {
    return JSON.parse(localStorage.getItem(LS_PLAN) || "[]");
  } catch {
    return [];
  }
}

function planToggle(slug) {
  const list = planSlugs();
  const i = list.indexOf(slug);
  if (i === -1) list.push(slug);
  else list.splice(i, 1);
  localStorage.setItem(LS_PLAN, JSON.stringify(list));
  return list.includes(slug);
}

function planTemizle() {
  localStorage.setItem(LS_PLAN, "[]");
}

function alisverisIsaretler() {
  try {
    const ham = JSON.parse(localStorage.getItem(LS_ALISVERIS) || "[]");
    return Array.isArray(ham) ? ham : [];
  } catch {
    return [];
  }
}

function alisverisToggle(anahtar) {
  const list = alisverisIsaretler();
  const i = list.indexOf(anahtar);
  if (i === -1) list.push(anahtar);
  else list.splice(i, 1);
  localStorage.setItem(LS_ALISVERIS, JSON.stringify(list));
  return list.includes(anahtar);
}

function alisverisIsaretTemizle() {
  localStorage.setItem(LS_ALISVERIS, "[]");
}

function kategoriGorselYolu(kategori) {
  const k = String(kategori || "").toLowerCase();
  const guvenli = KATEGORI_IZIN.has(k) ? k : "main";
  return "img/kategori/" + guvenli + ".svg";
}

let toastZamanlayici = null;

function toastGoster(metin, baglantiHref = "", baglantiMetin = "") {
  let kutu = document.getElementById("witfToast");
  if (!kutu) {
    kutu = document.createElement("div");
    kutu.id = "witfToast";
    kutu.className = "toast gizli";
    kutu.setAttribute("role", "status");
    kutu.setAttribute("aria-live", "polite");
    document.body.appendChild(kutu);
  }
  kutu.textContent = "";
  const yazi = document.createElement("span");
  yazi.textContent = metin;
  kutu.appendChild(yazi);

  if (baglantiHref && baglantiMetin) {
    const a = document.createElement("a");
    a.className = "toast-link";
    a.href = baglantiHref;
    a.textContent = baglantiMetin;
    kutu.appendChild(a);
  }

  kutu.classList.remove("gizli");
  kutu.classList.add("gorunur");
  if (toastZamanlayici) window.clearTimeout(toastZamanlayici);
  toastZamanlayici = window.setTimeout(() => {
    kutu.classList.remove("gorunur");
    kutu.classList.add("gizli");
  }, 3500);
}

function kartDurumlariniSenkronizeEt() {
  const favSet = new Set(favoriSlugs());
  const planSet = new Set(planSlugs());
  document.querySelectorAll(".tarif-kart[data-slug]").forEach((kart) => {
    const slug = kart.dataset.slug;
    const fav = favSet.has(slug);
    const planda = planSet.has(slug);
    kart.classList.toggle("favori", fav);
    const favBtn = kart.querySelector('button[data-aksiyon="favori"]');
    if (favBtn) {
      favBtn.textContent = fav ? "★ Favori" : "☆ Favori";
      favBtn.setAttribute("aria-pressed", fav ? "true" : "false");
    }
    const planBtn = kart.querySelector('button[data-aksiyon="plan"]');
    if (planBtn) {
      planBtn.textContent = planda ? "✓ Planda" : "+ Plana ekle";
      planBtn.setAttribute("aria-pressed", planda ? "true" : "false");
    }
  });
}

function navRozetleriGuncelle() {
  const favAdet = favoriSlugs().length;
  const planAdet = planSlugs().length;
  document.querySelectorAll(".site-nav a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href !== "favoriler.html" && href !== "index.html") return;
    let rozet = a.querySelector(".nav-rozet");
    const adet = href === "favoriler.html" ? favAdet : planAdet;
    if (adet > 0) {
      if (!rozet) {
        rozet = document.createElement("span");
        rozet.className = "nav-rozet";
        a.appendChild(rozet);
      }
      rozet.textContent = String(adet);
      rozet.title =
        href === "favoriler.html"
          ? adet + " favori tarif"
          : "Menü planında " + adet + " tarif";
    } else if (rozet) {
      rozet.remove();
    }
  });
}

function tarifAramaMetni(tarif) {
  const parcalar = [tarif.ad, tarif.adEn, tarif.ozet, tarif.kategoriTr, tarif.kategori];
  (tarif.malzemeler || []).forEach((m) => {
    parcalar.push(m.ad, m.adEn, m.id);
    if (typeof malzemeAdiTurkce === "function") parcalar.push(malzemeAdiTurkce(m));
  });
  return normalize(parcalar.filter(Boolean).join(" "));
}

function besinSayi(deger) {
  const n = Number(deger);
  return Number.isFinite(n) ? n : 0;
}

function planBesinToplam(tarifler) {
  const slugs = planSlugs();
  let kalori = 0;
  let protein = 0;
  let yag = 0;
  let karb = 0;
  const isimler = [];
  tarifler.forEach((t) => {
    if (!slugs.includes(t.slug)) return;
    const b = t.besin || {};
    kalori += besinSayi(b.calories);
    protein += besinSayi(b.protein);
    yag += besinSayi(b.fat);
    karb += besinSayi(b.carbs);
    isimler.push(t.ad);
  });
  return { kalori, protein, yag, karb, isimler };
}

function ulkeBayragi(kod) {
  if (!kod || String(kod).length !== 2) return "🌍";
  const c = String(kod).toUpperCase();
  return String.fromCodePoint(
    c.charCodeAt(0) + 0x1f1e6 - 65,
    c.charCodeAt(1) + 0x1f1e6 - 65
  );
}

function besinOzetSatirlari(b) {
  if (!b) return [];
  return [
    ["Kalori", Math.round(besinSayi(b.calories)), ""],
    ["Protein", Math.round(besinSayi(b.protein)), "g"],
    ["Yağ", Math.round(besinSayi(b.fat)), "g"],
    ["Karb", Math.round(besinSayi(b.carbs)), "g"],
  ];
}

function istatistikleriGoster(tarifler, konteynerId) {
  const el = document.getElementById(konteynerId);
  if (!el || !tarifler.length) return;
  const ulkeler = new Set(tarifler.map((t) => t.ulke)).size;
  const kat = new Set(tarifler.map((t) => t.kategori)).size;
  const kolay = tarifler.filter((t) => t.zorluk === "easy").length;
  el.textContent = "";
  [
    [String(tarifler.length), "tarif"],
    [String(ulkeler), "ülke"],
    [String(kat), "kategori"],
    [String(kolay), "kolay tarif"],
  ].forEach(([sayi, etiket]) => {
    const kart = document.createElement("div");
    kart.className = "stat-kutu";
    const s = document.createElement("strong");
    s.textContent = sayi;
    const p = document.createElement("span");
    p.textContent = etiket;
    kart.appendChild(s);
    kart.appendChild(p);
    el.appendChild(kart);
  });
}

function tarifKartiOlustur(tarif, opsiyon = {}) {
  const { skor, favoriBtn = true, planBtn = true, eksikListe = null } = opsiyon;
  const article = document.createElement("article");
  article.className = "tarif-kart";
  article.dataset.slug = tarif.slug;
  article.dataset.kategori = tarif.kategori;

  if (favoriSlugs().includes(tarif.slug)) article.classList.add("favori");

  const kapak = document.createElement("div");
  kapak.className = "kart-kapak";
  const img = document.createElement("img");
  img.src = kategoriGorselYolu(tarif.kategori);
  img.width = 120;
  img.height = 72;
  img.loading = "lazy";
  img.alt = (tarif.kategoriTr || "Tarif") + " kategorisi illüstrasyonu";
  kapak.appendChild(img);
  const katEtiket = document.createElement("span");
  katEtiket.className = "kart-kat-etiket";
  katEtiket.textContent = tarif.kategoriTr || tarif.kategori;
  kapak.appendChild(katEtiket);
  article.appendChild(kapak);

  const ust = document.createElement("div");
  ust.className = "ust";
  const h3 = document.createElement("h3");
  h3.textContent = ulkeBayragi(tarif.ulke) + " " + tarif.ad;
  ust.appendChild(h3);
  if (typeof skor === "number" && skor >= 0) {
    const badge = document.createElement("span");
    badge.className = "skor";
    if (skor >= 0.66) badge.classList.add("skor-yuksek");
    else if (skor >= 0.33) badge.classList.add("skor-orta");
    else badge.classList.add("skor-dusuk");
    badge.textContent = "Uyum %" + Math.round(skor * 100);
    badge.title = "Elindeki malzemelerle tarifin ne kadarı örtüşüyor";
    ust.appendChild(badge);
  }
  article.appendChild(ust);

  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent =
    tarif.kategoriTr +
    " · " +
    (ZORLUK_TR[tarif.zorluk] || tarif.zorluk) +
    " · " +
    (tarif.hazirlikDk + tarif.pisirmeDk) +
    " dk";
  article.appendChild(meta);

  const besin = document.createElement("div");
  besin.className = "besin-ozet";
  besinOzetSatirlari(tarif.besin).forEach(([lbl, val, birim]) => {
    const sp = document.createElement("span");
    sp.textContent = lbl + ": " + val + birim;
    besin.appendChild(sp);
  });
  article.appendChild(besin);

  const ozet = document.createElement("p");
  ozet.className = "ozet-metin";
  ozet.textContent = tarif.ozet.slice(0, 140) + (tarif.ozet.length > 140 ? "…" : "");
  article.appendChild(ozet);

  if (eksikListe && eksikListe.length) {
    const eks = document.createElement("p");
    eks.className = "eksik";
    eks.textContent = "Eksik: " + eksikListe.slice(0, 4).join(", ") + (eksikListe.length > 4 ? "…" : "");
    article.appendChild(eks);
  }

  const aksiyon = document.createElement("div");
  aksiyon.className = "kart-aksiyon";

  const detay = document.createElement("button");
  detay.type = "button";
  detay.className = "btn-mini btn-detay";
  detay.textContent = "Tarifi gör";
  detay.addEventListener("click", () => tarifDetayGoster(tarif));
  aksiyon.appendChild(detay);

  if (favoriBtn) {
    const fb = document.createElement("button");
    fb.type = "button";
    fb.className = "btn-mini";
    fb.dataset.aksiyon = "favori";
    const favMi = article.classList.contains("favori");
    fb.textContent = favMi ? "★ Favori" : "☆ Favori";
    fb.setAttribute("aria-pressed", favMi ? "true" : "false");
    fb.addEventListener("click", () => {
      const on = favoriToggle(tarif.slug);
      document.dispatchEvent(new CustomEvent("favoriGuncellendi"));
      toastGoster(
        on ? "Favorilere eklendi: " + tarif.ad : "Favorilerden çıkarıldı.",
        on && location.pathname.split("/").pop() !== "favoriler.html" ? "favoriler.html" : "",
        on ? "Favorilere git" : ""
      );
    });
    aksiyon.appendChild(fb);
  }

  if (planBtn) {
    const pb = document.createElement("button");
    pb.type = "button";
    pb.className = "btn-mini";
    pb.dataset.aksiyon = "plan";
    const planda = planSlugs().includes(tarif.slug);
    pb.textContent = planda ? "✓ Planda" : "+ Plana ekle";
    pb.setAttribute("aria-pressed", planda ? "true" : "false");
    pb.addEventListener("click", () => {
      const on = planToggle(tarif.slug);
      document.dispatchEvent(new CustomEvent("planGuncellendi"));
      const sayfa = location.pathname.split("/").pop() || "index.html";
      toastGoster(
        on ? "Menü planına eklendi: " + tarif.ad : "Menü planından çıkarıldı.",
        on && sayfa !== "index.html" ? "index.html#planKart" : "",
        on ? "Planı gör" : ""
      );
    });
    aksiyon.appendChild(pb);
  }

  article.appendChild(aksiyon);

  return article;
}

let modalSonOdak = null;
let modalSayacInterval = null;

function modalSayacDurdur() {
  if (modalSayacInterval) {
    window.clearInterval(modalSayacInterval);
    modalSayacInterval = null;
  }
}

function modalOdaklanabilirler(modal) {
  return [
    ...modal.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ),
  ];
}

function modalKapat() {
  const m = document.getElementById("witfDetayModal");
  if (!m || m.classList.contains("kapali")) return;
  modalSayacDurdur();
  m.classList.add("kapali");
  m.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-acik");
  if (modalSonOdak && typeof modalSonOdak.focus === "function") {
    modalSonOdak.focus();
  }
  modalSonOdak = null;
}

function sureFormatla(saniye) {
  const guvenli = Math.max(0, Math.floor(saniye));
  const dk = String(Math.floor(guvenli / 60)).padStart(2, "0");
  const sn = String(guvenli % 60).padStart(2, "0");
  return dk + ":" + sn;
}

function tarifDetayGoster(tarif) {
  modalKur();
  modalSayacDurdur();
  const m = document.getElementById("witfDetayModal");
  const govde = document.getElementById("modalGovde");
  const baslik = document.getElementById("modalBaslik");
  if (!m || !govde || !baslik) return;

  modalSonOdak = document.activeElement;
  baslik.textContent = ulkeBayragi(tarif.ulke) + " " + tarif.ad;
  govde.textContent = "";

  if (tarif.adEn && tarif.adEn !== tarif.ad) {
    const enBas = document.createElement("p");
    enBas.className = "meta";
    enBas.textContent = "Orijinal ad: " + tarif.adEn;
    govde.appendChild(enBas);
  }

  const oz = document.createElement("p");
  oz.textContent = tarif.ozet;
  govde.appendChild(oz);

  const temelPorsiyon = Math.max(1, Number(tarif.porsiyon) || 2);
  let seciliPorsiyon = temelPorsiyon;

  const meta = document.createElement("p");
  meta.className = "meta";
  govde.appendChild(meta);

  const bes = document.createElement("div");
  bes.className = "besin-ozet";
  govde.appendChild(bes);

  const porsiyonBar = document.createElement("div");
  porsiyonBar.className = "porsiyon-bar";
  porsiyonBar.setAttribute("role", "group");
  porsiyonBar.setAttribute("aria-label", "Porsiyon ölçekleyici");

  const pEtiket = document.createElement("span");
  pEtiket.className = "porsiyon-etiket";
  pEtiket.textContent = "Porsiyon:";

  const azaltBtn = document.createElement("button");
  azaltBtn.type = "button";
  azaltBtn.className = "btn-mini";
  azaltBtn.textContent = "−";
  azaltBtn.setAttribute("aria-label", "Porsiyonu azalt");

  const pDeger = document.createElement("strong");
  pDeger.className = "porsiyon-deger";
  pDeger.setAttribute("aria-live", "polite");

  const artirBtn = document.createElement("button");
  artirBtn.type = "button";
  artirBtn.className = "btn-mini";
  artirBtn.textContent = "+";
  artirBtn.setAttribute("aria-label", "Porsiyonu artır");

  const sifirlaBtn = document.createElement("button");
  sifirlaBtn.type = "button";
  sifirlaBtn.className = "btn-mini btn-detay";
  sifirlaBtn.textContent = "Sıfırla";

  porsiyonBar.appendChild(pEtiket);
  porsiyonBar.appendChild(azaltBtn);
  porsiyonBar.appendChild(pDeger);
  porsiyonBar.appendChild(artirBtn);
  porsiyonBar.appendChild(sifirlaBtn);
  govde.appendChild(porsiyonBar);

  const malBas = document.createElement("h3");
  malBas.textContent = "Malzemeler";
  govde.appendChild(malBas);
  const malListe = document.createElement("ul");
  govde.appendChild(malListe);

  function porsiyonGuncelle() {
    const carpan = seciliPorsiyon / temelPorsiyon;
    pDeger.textContent = seciliPorsiyon + " porsiyon";
    azaltBtn.disabled = seciliPorsiyon <= 1;
    artirBtn.disabled = seciliPorsiyon >= 20;
    sifirlaBtn.disabled = seciliPorsiyon === temelPorsiyon;

    meta.textContent =
      tarif.kategoriTr +
      " · " +
      (ZORLUK_TR[tarif.zorluk] || tarif.zorluk) +
      " · " +
      seciliPorsiyon +
      " porsiyon · " +
      (tarif.hazirlikDk + tarif.pisirmeDk) +
      " dk";

    bes.textContent = "";
    besinOzetSatirlari(tarif.besin).forEach(([lbl, val, birim]) => {
      const sp = document.createElement("span");
      const toplamVal = Math.round(val * seciliPorsiyon);
      sp.textContent =
        seciliPorsiyon === 1
          ? lbl + ": " + val + birim
          : lbl + ": " + val + birim + "/prs (" + toplamVal + birim + " top.)";
      bes.appendChild(sp);
    });

    malListe.textContent = "";
    tarif.malzemeler.forEach((mal) => {
      const li = document.createElement("li");
      li.textContent =
        typeof malzemeSatirMetni === "function" ? malzemeSatirMetni(mal, carpan) : mal.ad;
      malListe.appendChild(li);
    });
  }

  azaltBtn.addEventListener("click", () => {
    if (seciliPorsiyon > 1) {
      seciliPorsiyon -= 1;
      porsiyonGuncelle();
    }
  });
  artirBtn.addEventListener("click", () => {
    if (seciliPorsiyon < 20) {
      seciliPorsiyon += 1;
      porsiyonGuncelle();
    }
  });
  sifirlaBtn.addEventListener("click", () => {
    seciliPorsiyon = temelPorsiyon;
    porsiyonGuncelle();
  });
  porsiyonGuncelle();

  const varsayilanDk = Math.max(1, Number(tarif.pisirmeDk) || Number(tarif.hazirlikDk) || 10);
  let kalanSn = varsayilanDk * 60;
  let calisiyor = false;

  const zamanKutu = document.createElement("div");
  zamanKutu.className = "zamanlayici-kutu";
  zamanKutu.setAttribute("role", "group");
  zamanKutu.setAttribute("aria-label", "Pişirme zamanlayıcısı");

  const zBaslik = document.createElement("strong");
  zBaslik.textContent = "Pişirme zamanlayıcısı";

  const zGosterge = document.createElement("span");
  zGosterge.className = "zamanlayici-ekran";
  zGosterge.setAttribute("aria-live", "off");
  zGosterge.textContent = sureFormatla(kalanSn);

  const zDakikaLabel = document.createElement("label");
  zDakikaLabel.className = "zamanlayici-girdi";
  zDakikaLabel.textContent = "Dk: ";
  const zDakikaInput = document.createElement("input");
  zDakikaInput.type = "number";
  zDakikaInput.min = "1";
  zDakikaInput.max = "240";
  zDakikaInput.value = String(varsayilanDk);
  zDakikaInput.setAttribute("aria-label", "Zamanlayıcı dakikası");
  zDakikaLabel.appendChild(zDakikaInput);

  const zBaslatBtn = document.createElement("button");
  zBaslatBtn.type = "button";
  zBaslatBtn.className = "btn-mini";
  zBaslatBtn.textContent = "Başlat";

  const zSifirlaBtn = document.createElement("button");
  zSifirlaBtn.type = "button";
  zSifirlaBtn.className = "btn-mini btn-detay";
  zSifirlaBtn.textContent = "Sıfırla";

  const zDurum = document.createElement("span");
  zDurum.className = "meta";
  zDurum.setAttribute("role", "status");
  zDurum.setAttribute("aria-live", "polite");

  function zamanlayiciCiz() {
    zGosterge.textContent = sureFormatla(kalanSn);
    zBaslatBtn.textContent = calisiyor ? "Duraklat" : "Başlat";
  }

  zDakikaInput.addEventListener("change", () => {
    const yeniDk = Math.min(240, Math.max(1, Math.round(Number(zDakikaInput.value) || varsayilanDk)));
    zDakikaInput.value = String(yeniDk);
    modalSayacDurdur();
    calisiyor = false;
    kalanSn = yeniDk * 60;
    zDurum.textContent = "";
    zamanlayiciCiz();
  });

  zBaslatBtn.addEventListener("click", () => {
    if (calisiyor) {
      modalSayacDurdur();
      calisiyor = false;
      zamanlayiciCiz();
      return;
    }
    if (kalanSn <= 0) {
      kalanSn = Math.max(1, Number(zDakikaInput.value) || varsayilanDk) * 60;
    }
    calisiyor = true;
    zDurum.textContent = "";
    zamanlayiciCiz();
    modalSayacInterval = window.setInterval(() => {
      kalanSn -= 1;
      zGosterge.textContent = sureFormatla(kalanSn);
      if (kalanSn <= 0) {
        modalSayacDurdur();
        calisiyor = false;
        zamanlayiciCiz();
        zDurum.textContent = "Süre doldu!";
        toastGoster("Pişirme zamanlayıcısı bitti: " + tarif.ad);
      }
    }, 1000);
  });

  zSifirlaBtn.addEventListener("click", () => {
    modalSayacDurdur();
    calisiyor = false;
    kalanSn = Math.max(1, Number(zDakikaInput.value) || varsayilanDk) * 60;
    zDurum.textContent = "";
    zamanlayiciCiz();
  });

  zamanKutu.appendChild(zBaslik);
  zamanKutu.appendChild(zGosterge);
  zamanKutu.appendChild(zDakikaLabel);
  zamanKutu.appendChild(zBaslatBtn);
  zamanKutu.appendChild(zSifirlaBtn);
  zamanKutu.appendChild(zDurum);
  govde.appendChild(zamanKutu);

  if (tarif.adimlar && tarif.adimlar.length) {
    const adUst = document.createElement("div");
    adUst.className = "adim-baslik-satir";
    const adBas = document.createElement("h3");
    adBas.textContent = "Hazırlanış (pişirme modu)";
    const adIlerleme = document.createElement("span");
    adIlerleme.className = "meta";
    adIlerleme.setAttribute("aria-live", "polite");
    adIlerleme.textContent = "0 / " + tarif.adimlar.length + " adım tamam";
    adUst.appendChild(adBas);
    adUst.appendChild(adIlerleme);
    govde.appendChild(adUst);

    const adListe = document.createElement("ol");
    adListe.className = "pisirme-adimlar";
    const tamamlanan = new Set();

    tarif.adimlar.forEach((adim, idx) => {
      const li = document.createElement("li");
      const label = document.createElement("label");
      label.className = "adim-secenek";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.addEventListener("change", () => {
        if (cb.checked) tamamlanan.add(idx);
        else tamamlanan.delete(idx);
        li.classList.toggle("tamam", cb.checked);
        adIlerleme.textContent =
          tamamlanan.size + " / " + tarif.adimlar.length + " adım tamam";
      });
      const metin = document.createElement("span");
      metin.textContent = adim;
      label.appendChild(cb);
      label.appendChild(metin);
      li.appendChild(label);
      adListe.appendChild(li);
    });
    govde.appendChild(adListe);
  }

  m.classList.remove("kapali");
  m.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-acik");
  document.getElementById("modalKapat")?.focus();
}

function modalKur() {
  if (document.getElementById("witfDetayModal")) return;

  const m = document.createElement("div");
  m.id = "witfDetayModal";
  m.className = "modal kapali";
  m.setAttribute("role", "dialog");
  m.setAttribute("aria-modal", "true");
  m.setAttribute("aria-labelledby", "modalBaslik");
  m.setAttribute("aria-hidden", "true");

  const panel = document.createElement("div");
  panel.className = "modal-panel";

  const ust = document.createElement("header");
  ust.className = "modal-ust";
  const h2 = document.createElement("h2");
  h2.id = "modalBaslik";
  const kapat = document.createElement("button");
  kapat.type = "button";
  kapat.id = "modalKapat";
  kapat.className = "modal-kapat";
  kapat.setAttribute("aria-label", "Kapat");
  kapat.textContent = "×";
  kapat.addEventListener("click", modalKapat);
  ust.appendChild(h2);
  ust.appendChild(kapat);

  const govde = document.createElement("div");
  govde.id = "modalGovde";
  govde.className = "modal-govde";

  panel.appendChild(ust);
  panel.appendChild(govde);
  m.appendChild(panel);

  m.addEventListener("click", (e) => {
    if (e.target === m) modalKapat();
  });

  m.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || m.classList.contains("kapali")) return;
    const odaklanabilir = modalOdaklanabilirler(m);
    if (!odaklanabilir.length) return;
    const ilk = odaklanabilir[0];
    const son = odaklanabilir[odaklanabilir.length - 1];
    if (e.shiftKey && document.activeElement === ilk) {
      e.preventDefault();
      son.focus();
    } else if (!e.shiftKey && document.activeElement === son) {
      e.preventDefault();
      ilk.focus();
    }
  });

  document.body.appendChild(m);
}

function menuBaslat() {
  modalKur();

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") modalKapat();
  });

  const btn = document.getElementById("menuBtn");
  const nav = document.getElementById("siteNav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const acik = nav.classList.toggle("acik");
      btn.setAttribute("aria-expanded", acik ? "true" : "false");
      btn.setAttribute("aria-label", acik ? "Menüyü kapat" : "Menüyü aç");
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("acik");
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "Menüyü aç");
      })
    );
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const navEl = document.getElementById("siteNav");
    const menuBtn = document.getElementById("menuBtn");
    if (navEl) navEl.classList.remove("acik");
    if (menuBtn) {
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Menüyü aç");
    }
  });

  const tema = document.getElementById("temaBtn");
  if (tema) {
    const uygula = () => {
      const k = localStorage.getItem(LS_TEMA) === "koyu";
      document.documentElement.classList.toggle("koyu", k);
      tema.textContent = k ? "☀️ Açık" : "🌙 Koyu";
    };
    uygula();
    tema.addEventListener("click", () => {
      const k = localStorage.getItem(LS_TEMA) === "koyu";
      localStorage.setItem(LS_TEMA, k ? "acik" : "koyu");
      uygula();
    });
  }

  const sayfa = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".site-nav a").forEach((a) => {
    if (a.getAttribute("href") === sayfa) {
      a.classList.add("aktif");
      a.setAttribute("aria-current", "page");
    }
  });

  document.addEventListener("favoriGuncellendi", () => {
    kartDurumlariniSenkronizeEt();
    navRozetleriGuncelle();
  });
  document.addEventListener("planGuncellendi", () => {
    kartDurumlariniSenkronizeEt();
    navRozetleriGuncelle();
  });
  navRozetleriGuncelle();
}

document.addEventListener("DOMContentLoaded", menuBaslat);