document.addEventListener("DOMContentLoaded", async () => {
  const alan = document.getElementById("malzemeGirdi");
  const sonuc = document.getElementById("eslesenTarifler");
  const bosMesaj = document.getElementById("bosSonuc");
  const btn = document.getElementById("tarifBulBtn");
  const temizleBtn = document.getElementById("malzemeTemizleBtn");
  const dahaFazlaBtn = document.getElementById("dahaFazlaBtn");
  const planIcerik = document.getElementById("planIcerik");
  const alisverisBolum = document.getElementById("alisverisBolum");
  const oneCikan = document.getElementById("oneCikanTarifler");
  const cipBar = document.getElementById("malzemeCipleri");
  const ruletKategori = document.getElementById("ruletKategori");
  const ruletSure = document.getElementById("ruletSure");
  const ruletZorluk = document.getElementById("ruletZorluk");
  const ruletDolap = document.getElementById("ruletDolap");
  const ruletBtn = document.getElementById("ruletCevirBtn");
  const ruletCarki = document.getElementById("ruletCarki");
  const ruletOnizleme = document.getElementById("ruletOnizleme");
  const ruletDurum = document.getElementById("ruletDurum");
  const ruletSonuc = document.getElementById("ruletSonuc");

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
        alisverisCiz();
        alan.focus();
      });
      cipBar.appendChild(chip);
    });
    cipleriGuncelle();
  }

  function karistir(dizi) {
    const kopya = [...dizi];
    for (let i = kopya.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
    }
    return kopya;
  }

  if (oneCikan && veri.tarifler.length) {
    const kategoriler = karistir([...new Set(veri.tarifler.map((t) => t.kategori))]).slice(0, 6);
    const secilen = [];
    kategoriler.forEach((kat) => {
      const aday = veri.tarifler.filter((t) => t.kategori === kat);
      if (aday.length) secilen.push(aday[Math.floor(Math.random() * aday.length)]);
    });
    secilen.forEach((t) => oneCikan.appendChild(tarifKartiOlustur(t, { planBtn: true })));
  }

  if (ruletKategori && ruletBtn && ruletCarki && ruletOnizleme && ruletDurum && ruletSonuc) {
    const kategoriAdlari = new Map();
    veri.tarifler.forEach((t) => kategoriAdlari.set(t.kategori, t.kategoriTr));
    [...kategoriAdlari.entries()]
      .sort((a, b) => a[1].localeCompare(b[1], "tr"))
      .forEach(([deger, ad]) => {
        const secenek = document.createElement("option");
        secenek.value = deger;
        secenek.textContent = ad;
        ruletKategori.appendChild(secenek);
      });

    let ruletZamanlayici = null;
    let sonSecilenSlug = "";

    function ruletAdaylari() {
      const kategori = ruletKategori.value;
      const zorluk = ruletZorluk?.value || "hepsi";
      const enFazlaSure = Number(ruletSure?.value || 0);
      const dolapSadece = Boolean(ruletDolap?.checked);
      const kullaniciMalzemeler = dolapSadece ? malzemeParcala(alan.value) : [];

      const temel = veri.tarifler.filter((t) => {
        const toplamSure = t.hazirlikDk + t.pisirmeDk;
        return (
          (kategori === "hepsi" || t.kategori === kategori) &&
          (zorluk === "hepsi" || t.zorluk === zorluk) &&
          (!enFazlaSure || toplamSure <= enFazlaSure)
        );
      });

      if (!dolapSadece) {
        return { hata: "", adaylar: temel.map((tarif) => ({ tarif, skor: null, eksik: null })) };
      }
      if (!kullaniciMalzemeler.length) {
        return {
          hata: "Dolap eşleştirmesi için yukarıya en az bir malzeme yazın.",
          adaylar: [],
        };
      }

      const eslesenler = temel
        .map((tarif) => {
          const s = tarifSkoru(tarif, kullaniciMalzemeler);
          return { tarif, skor: s.oran, eksik: s.eksik, eslesenSayisi: s.eslesen.length };
        })
        .filter((x) => x.eslesenSayisi > 0);
      return { hata: "", adaylar: eslesenler };
    }

    function rastgeleTarif(liste) {
      return liste[Math.floor(Math.random() * liste.length)];
    }

    function ruletOnizlemeYaz(tarif, adGoster = false) {
      ruletOnizleme.textContent =
        ulkeBayragi(tarif.ulke) + (adGoster ? "\n" + tarif.ad.slice(0, 28) : "");
    }

    function ruletiBitir(adaylar) {
      const farkliAdaylar = adaylar.filter((item) => item.tarif.slug !== sonSecilenSlug);
      const secim = rastgeleTarif(farkliAdaylar.length ? farkliAdaylar : adaylar);
      const kazanan = secim.tarif;
      sonSecilenSlug = kazanan.slug;
      ruletOnizlemeYaz(kazanan, true);
      ruletCarki.classList.remove("donuyor");
      ruletCarki.classList.add("kazanan");
      ruletBtn.disabled = false;
      ruletBtn.textContent = "Tekrar çevir";
      ruletDurum.textContent =
        "Seçildi: " +
        kazanan.ad +
        " · " +
        (kazanan.hazirlikDk + kazanan.pisirmeDk) +
        " dakika" +
        (typeof secim.skor === "number" ? " · Uyum %" + Math.round(secim.skor * 100) : "");
      ruletSonuc.textContent = "";
      ruletSonuc.appendChild(
        tarifKartiOlustur(kazanan, {
          planBtn: true,
          skor: typeof secim.skor === "number" ? secim.skor : undefined,
          eksikListe: secim.eksik,
        })
      );
      window.setTimeout(() => ruletCarki.classList.remove("kazanan"), 700);
    }

    ruletBtn.addEventListener("click", () => {
      if (ruletZamanlayici) window.clearInterval(ruletZamanlayici);
      const { hata, adaylar } = ruletAdaylari();
      ruletSonuc.textContent = "";
      ruletCarki.classList.remove("kazanan");

      if (hata) {
        ruletOnizleme.textContent = "!";
        ruletDurum.textContent = hata;
        return;
      }

      if (!adaylar.length) {
        ruletOnizleme.textContent = "!";
        ruletDurum.textContent = "Bu ölçütlere uyan tarif yok. Seçimini genişlet.";
        return;
      }

      ruletBtn.disabled = true;
      ruletBtn.textContent = "Dönüyor…";
      ruletCarki.classList.add("donuyor");
      ruletDurum.textContent = adaylar.length + " uygun tarif arasından seçim yapılıyor…";

      const hareketAz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (hareketAz) {
        ruletiBitir(adaylar);
        return;
      }

      let tur = 0;
      ruletZamanlayici = window.setInterval(() => {
        ruletOnizlemeYaz(rastgeleTarif(adaylar).tarif);
        tur += 1;
        if (tur >= 18) {
          window.clearInterval(ruletZamanlayici);
          ruletZamanlayici = null;
          ruletiBitir(adaylar);
        }
      }, 75);
    });
  }

  function alisverisListesiHesapla(secilenTarifler) {
    const elde = malzemeParcala(alan.value);
    const harita = new Map();

    secilenTarifler.forEach((tarif) => {
      (tarif.malzemeler || []).forEach((m) => {
        if (m.birim === "toTaste" || m.id === "salt" || m.id === "water" || /^salt\b/i.test(m.ad || "")) {
          return;
        }
        const keys = malzemeSatirAnahtarlari(m);
        const eldeVar = elde.length > 0 && elde.some((k) => keys.some((key) => malzemeEslesir(k, key)));
        if (eldeVar) return;

        const adGoster = typeof malzemeAdiTurkce === "function" ? malzemeAdiTurkce(m) : m.ad;
        const anahtar = normalize(adGoster);
        if (!anahtar) return;
        const kayit = harita.get(anahtar) || { anahtar, ad: adGoster, tarifler: new Set() };
        kayit.tarifler.add(tarif.ad);
        harita.set(anahtar, kayit);
      });
    });

    return [...harita.values()].sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
  }

  function alisverisCiz() {
    if (!alisverisBolum) return;
    alisverisBolum.textContent = "";
    const slugs = planSlugs();
    const secilen = veri.tarifler.filter((t) => slugs.includes(t.slug));
    if (!secilen.length) return;

    const eksikler = alisverisListesiHesapla(secilen);
    const baslik = document.createElement("h3");
    baslik.className = "alisveris-baslik";
    baslik.textContent = "Eksik alışveriş listesi (" + eksikler.length + ")";
    alisverisBolum.appendChild(baslik);

    if (!eksikler.length) {
      const p = document.createElement("p");
      p.className = "meta";
      p.textContent = "Planındaki tarifler için eksik malzeme görünmüyor.";
      alisverisBolum.appendChild(p);
      return;
    }

    const isaretSet = new Set(alisverisIsaretler());
    const ul = document.createElement("ul");
    ul.className = "alisveris-liste";

    eksikler.forEach((oge) => {
      const li = document.createElement("li");
      li.className = "alisveris-oge";
      const alindi = isaretSet.has(oge.anahtar);
      if (alindi) li.classList.add("alindi");

      const label = document.createElement("label");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = alindi;
      cb.addEventListener("change", () => {
        const yeni = alisverisToggle(oge.anahtar);
        li.classList.toggle("alindi", yeni);
      });
      const yazi = document.createElement("span");
      yazi.textContent = oge.ad;
      label.appendChild(cb);
      label.appendChild(yazi);

      const kaynak = document.createElement("small");
      kaynak.className = "meta";
      kaynak.textContent = oge.tarifler.size > 1 ? oge.tarifler.size + " tarif" : [...oge.tarifler][0];

      li.appendChild(label);
      li.appendChild(kaynak);
      ul.appendChild(li);
    });

    const aksiyon = document.createElement("div");
    aksiyon.className = "alisveris-aksiyon";

    const kopyalaBtn = document.createElement("button");
    kopyalaBtn.type = "button";
    kopyalaBtn.className = "btn-mini";
    kopyalaBtn.textContent = "Listeyi kopyala";
    kopyalaBtn.addEventListener("click", async () => {
      const aktifSet = new Set(alisverisIsaretler());
      const satirlar = eksikler
        .filter((o) => !aktifSet.has(o.anahtar))
        .map((o) => "- " + o.ad);
      const metin = satirlar.length
        ? "WITF Alışveriş Listesi:\n" + satirlar.join("\n")
        : "WITF: Tüm eksik malzemeler işaretlendi.";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(metin);
          toastGoster("Alışveriş listesi panoya kopyalandı (" + satirlar.length + " öğe).");
        } else {
          toastGoster("Kopyalama desteklenmiyor; listeyi elle seçebilirsiniz.");
        }
      } catch {
        toastGoster("Pano izni reddedildi.");
      }
    });

    const sifirlaBtn = document.createElement("button");
    sifirlaBtn.type = "button";
    sifirlaBtn.className = "btn-mini btn-detay";
    sifirlaBtn.textContent = "İşaretleri sıfırla";
    sifirlaBtn.addEventListener("click", () => {
      alisverisIsaretTemizle();
      alisverisCiz();
      toastGoster("Alışveriş listesi işaretleri temizlendi.");
    });

    aksiyon.appendChild(kopyalaBtn);
    aksiyon.appendChild(sifirlaBtn);
    alisverisBolum.appendChild(ul);
    alisverisBolum.appendChild(aksiyon);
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
      alisverisCiz();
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
    alisverisCiz();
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
      alisverisCiz();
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
    alisverisCiz();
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
