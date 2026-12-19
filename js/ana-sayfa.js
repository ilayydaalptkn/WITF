document.addEventListener("DOMContentLoaded", async () => {
  const alan = document.getElementById("malzemeGirdi");
  const sonuc = document.getElementById("eslesenTarifler");
  const bosMesaj = document.getElementById("bosSonuc");
  const btn = document.getElementById("tarifBulBtn");
  const temizleBtn = document.getElementById("malzemeTemizleBtn");
  const dahaFazlaBtn = document.getElementById("dahaFazlaBtn");
  const planIcerik = document.getElementById("planIcerik");
  const oneCikan = document.getElementById("oneCikanTarifler");
  const cipBar = document.getElementById("malzemeCipleri");

  if (!alan || !sonuc) return;

  const kayitli = localStorage.getItem(LS_MALZEME);
  if (kayitli) alan.value = kayitli;

  let veri;
  try {
    veri = await tarifleriYukle();
  } catch {
    return;
  }

  istatistikleriGoster(veri.tarifler, "istatistikStrip");

  const hizliMalzemeler = [
    "yumurta",
    "soğan",
    "domates",
    "peynir",
    "tavuk",
    "pirinç",
    "makarna",
    "sarımsak",
    "zeytinyağı",
    "patates",
  ];

  function cipleriGuncelle() {
    if (!cipBar) return;
    const n = normalize(alan.value);
    cipBar.querySelectorAll(".chip").forEach((chip) => {
      chip.classList.toggle("secili", n.includes(normalize(chip.textContent)));
    });
  }

  if (cipBar) {
    hizliMalzemeler.forEach((m) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = m;
      chip.addEventListener("click", () => {
        const mevcut = alan.value.trim();
        if (!mevcut) alan.value = m;
        else if (!normalize(mevcut).includes(normalize(m))) {
          alan.value = mevcut + ", " + m;
        }
        localStorage.setItem(LS_MALZEME, alan.value);
        cipleriGuncelle();
        alan.focus();
      });
      cipBar.appendChild(chip);
    });
    cipleriGuncelle();
  }

  if (oneCikan && veri.tarifler.length) {
    const kategoriler = [...new Set(veri.tarifler.map((t) => t.kategori))];
    const secilen = [];
    kategoriler
      .sort(() => Math.random() - 0.5)
      .slice(0, 6)
      .forEach((kat) => {
        const aday = veri.tarifler.filter((t) => t.kategori === kat);
        if (aday.length) secilen.push(aday[Math.floor(Math.random() * aday.length)]);
      });
    secilen.forEach((t) => oneCikan.appendChild(tarifKartiOlustur(t, { planBtn: true })));
  }

  function planCiz() {
    if (!planIcerik) return;
    planIcerik.textContent = "";
    const slugs = planSlugs();
    const secilen = veri.tarifler.filter((t) => slugs.includes(t.slug));
    if (!secilen.length) {
      const p = document.createElement("p");
      p.className = "meta";
      p.textContent = "Henüz plana tarif eklemediniz.";
      planIcerik.appendChild(p);
      return;
    }

    const ul = document.createElement("ul");
    ul.className = "plan-liste";
    secilen.forEach((t) => {
      const li = document.createElement("li");
      li.className = "plan-oge";
      const ad = document.createElement("span");
      ad.textContent = t.ad;
      const sil = document.createElement("button");
      sil.type = "button";
      sil.className = "btn-mini btn-plan-sil";
      sil.textContent = "Çıkar";
      sil.setAttribute("aria-label", t.ad + " tarifini plandan çıkar");
      sil.addEventListener("click", () => {
        planToggle(t.slug);
        document.dispatchEvent(new CustomEvent("planGuncellendi"));
      });
      li.appendChild(ad);
      li.appendChild(sil);
      ul.appendChild(li);
    });

    const top = planBesinToplam(veri.tarifler);
    const bes = document.createElement("div");
    bes.className = "besin-ozet plan-besin";
    [
      ["Toplam kalori", Math.round(top.kalori), ""],
      ["Protein", Math.round(top.protein), "g"],
      ["Yağ", Math.round(top.yag), "g"],
      ["Karb", Math.round(top.karb), "g"],
    ].forEach(([lbl, val, birim]) => {
      const sp = document.createElement("span");
      sp.textContent = lbl + ": " + val + birim;
      bes.appendChild(sp);
    });

    const temizle = document.createElement("button");
    temizle.type = "button";
    temizle.className = "btn-ikincil";
    temizle.textContent = "Planı temizle";
    temizle.addEventListener("click", () => {
      planTemizle();
      document.dispatchEvent(new CustomEvent("planGuncellendi"));
    });

    planIcerik.appendChild(ul);
    planIcerik.appendChild(bes);
    planIcerik.appendChild(temizle);
  }

  let sonSkorlu = [];
  let gosterilen = 24;

  function sonuclariCiz() {
    sonuc.textContent = "";
    const parca = sonSkorlu.slice(0, gosterilen);
    parca.forEach(({ tarif, oran, eksik }) => {
      sonuc.appendChild(tarifKartiOlustur(tarif, { skor: oran, eksikListe: eksik }));
    });
    if (dahaFazlaBtn) {
      const kalan = sonSkorlu.length - parca.length;
      dahaFazlaBtn.classList.toggle("gizli", kalan <= 0);
      dahaFazlaBtn.textContent = "Daha fazla göster (" + kalan + ")";
    }
  }

  function ara() {
    localStorage.setItem(LS_MALZEME, alan.value);
    const liste = malzemeParcala(alan.value);
    sonuc.textContent = "";
    sonSkorlu = [];
    gosterilen = 24;
    if (dahaFazlaBtn) dahaFazlaBtn.classList.add("gizli");

    if (!liste.length) {
      bosMesaj.classList.remove("gizli");
      bosMesaj.textContent = "En az bir malzeme yazın (virgülle ayırın).";
      return;
    }
    bosMesaj.classList.add("gizli");

    sonSkorlu = veri.tarifler
      .map((t) => {
        const s = tarifSkoru(t, liste);
        return { tarif: t, ...s };
      })
      .filter((x) => x.eslesen.length > 0)
      .sort((a, b) => {
        if (b.oran !== a.oran) return b.oran - a.oran;
        return b.eslesen.length - a.eslesen.length;
      });

    if (!sonSkorlu.length) {
      bosMesaj.classList.remove("gizli");
      bosMesaj.textContent =
        "Eşleşme bulunamadı. Daha fazla malzeme yazın veya üstteki hızlı etiketlere tıklayın.";
      return;
    }

    bosMesaj.classList.remove("gizli");
    bosMesaj.textContent =
      sonSkorlu.length +
      " tarif bulundu — en üstte en yüksek uyum (%100 = tarifin sayılan malzemelerinin hepsi sende).";

    sonuclariCiz();
    document.getElementById("sonucBaslik")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  btn.addEventListener("click", ara);
  if (temizleBtn) {
    temizleBtn.addEventListener("click", () => {
      alan.value = "";
      localStorage.removeItem(LS_MALZEME);
      cipleriGuncelle();
      sonuc.textContent = "";
      sonSkorlu = [];
      bosMesaj.classList.add("gizli");
      if (dahaFazlaBtn) dahaFazlaBtn.classList.add("gizli");
      alan.focus();
    });
  }
  if (dahaFazlaBtn) {
    dahaFazlaBtn.addEventListener("click", () => {
      gosterilen += 24;
      sonuclariCiz();
    });
  }
  alan.addEventListener("input", () => {
    localStorage.setItem(LS_MALZEME, alan.value);
    cipleriGuncelle();
  });
  alan.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.ctrlKey) {
      e.preventDefault();
      ara();
    }
  });

  document.addEventListener("planGuncellendi", planCiz);
  planCiz();
});
