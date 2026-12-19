document.addEventListener("DOMContentLoaded", async () => {
  const konteyner = document.getElementById("tumTarifler");
  const arama = document.getElementById("arama");
  const kategori = document.getElementById("kategoriFiltre");
  const zorluk = document.getElementById("zorlukFiltre");
  const siralama = document.getElementById("siralama");
  const sadeceFavori = document.getElementById("sadeceFavori");
  const sayac = document.getElementById("tarifSayac");
  const bos = document.getElementById("tarifBos");
  const sayfalama = document.getElementById("sayfalama");

  if (!konteyner) return;

  let veri;
  try {
    veri = await tarifleriYukle();
  } catch {
    return;
  }

  istatistikleriGoster(veri.tarifler, "istatistikStrip");

  const SAYFA_BOYUTU = 12;
  let sayfa = 1;

  const kayitlar = veri.tarifler.map((t) => ({
    tarif: t,
    aramaMetni: tarifAramaMetni(t),
  }));

  const kategoriler = [...new Set(veri.tarifler.map((t) => t.kategori))].sort();
  kategoriler.forEach((kat) => {
    const opt = document.createElement("option");
    opt.value = kat;
    const ornek = veri.tarifler.find((t) => t.kategori === kat);
    opt.textContent = ornek ? ornek.kategoriTr : kat;
    kategori.appendChild(opt);
  });

  function zorlukSira(z) {
    if (z === "easy") return 1;
    if (z === "medium") return 2;
    if (z === "hard") return 3;
    return 9;
  }

  function filtrelenmis() {
    const metin = normalize(arama.value);
    const kat = kategori.value;
    const zor = zorluk ? zorluk.value : "hepsi";
    const fav = sadeceFavori.checked;
    const favSet = new Set(favoriSlugs());

    const liste = kayitlar.filter(({ tarif, aramaMetni }) => {
      const metinUy = !metin || aramaMetni.includes(metin);
      const katUy = kat === "hepsi" || tarif.kategori === kat;
      const zorUy = zor === "hepsi" || tarif.zorluk === zor;
      const favUy = !fav || favSet.has(tarif.slug);
      return metinUy && katUy && zorUy && favUy;
    });

    const sira = siralama ? siralama.value : "ad";
    liste.sort((a, b) => {
      if (sira === "sure") {
        return (
          a.tarif.hazirlikDk + a.tarif.pisirmeDk - (b.tarif.hazirlikDk + b.tarif.pisirmeDk)
        );
      }
      if (sira === "zorluk") return zorlukSira(a.tarif.zorluk) - zorlukSira(b.tarif.zorluk);
      return a.tarif.ad.localeCompare(b.tarif.ad, "tr");
    });
    return liste;
  }

  function sayfalamaCiz(toplamSayfa) {
    if (!sayfalama) return;
    sayfalama.textContent = "";
    if (toplamSayfa <= 1) return;

    const onceki = document.createElement("button");
    onceki.type = "button";
    onceki.className = "btn-mini";
    onceki.textContent = "Önceki";
    onceki.disabled = sayfa <= 1;
    onceki.addEventListener("click", () => {
      sayfa -= 1;
      ciz();
      sayfalama.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    const bilgi = document.createElement("span");
    bilgi.className = "sayfa-bilgi";
    bilgi.textContent = sayfa + " / " + toplamSayfa;

    const sonraki = document.createElement("button");
    sonraki.type = "button";
    sonraki.className = "btn-mini";
    sonraki.textContent = "Sonraki";
    sonraki.disabled = sayfa >= toplamSayfa;
    sonraki.addEventListener("click", () => {
      sayfa += 1;
      ciz();
      sayfalama.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    sayfalama.appendChild(onceki);
    sayfalama.appendChild(bilgi);
    sayfalama.appendChild(sonraki);
  }

  function ciz() {
    const liste = filtrelenmis();
    const toplamSayfa = Math.max(1, Math.ceil(liste.length / SAYFA_BOYUTU));
    if (sayfa > toplamSayfa) sayfa = toplamSayfa;
    const bas = (sayfa - 1) * SAYFA_BOYUTU;
    const parca = liste.slice(bas, bas + SAYFA_BOYUTU);

    konteyner.className = "tarif-grid";
    konteyner.textContent = "";
    parca.forEach(({ tarif }) => {
      konteyner.appendChild(tarifKartiOlustur(tarif, {}));
    });

    sayac.textContent = liste.length + " tarif · sayfa " + sayfa + " / " + toplamSayfa;
    if (bos) {
      bos.classList.toggle("gizli", liste.length > 0);
      bos.textContent = "Bu filtrelere uyan tarif yok. Aramayı veya filtreleri değiştirin.";
    }
    sayfalamaCiz(liste.length ? toplamSayfa : 0);
  }

  function filtreDegisti() {
    sayfa = 1;
    ciz();
  }

  arama.addEventListener("input", filtreDegisti);
  kategori.addEventListener("change", filtreDegisti);
  if (zorluk) zorluk.addEventListener("change", filtreDegisti);
  if (siralama) siralama.addEventListener("change", filtreDegisti);
  sadeceFavori.addEventListener("change", filtreDegisti);
  document.addEventListener("favoriGuncellendi", () => {
    if (sadeceFavori.checked) ciz();
  });
  ciz();
});
