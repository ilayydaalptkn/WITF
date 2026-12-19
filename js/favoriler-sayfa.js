document.addEventListener("DOMContentLoaded", async () => {
  const konteyner = document.getElementById("favoriTarifler");
  const bos = document.getElementById("favoriBos");
  const sayi = document.getElementById("favoriSayisi");
  const temizle = document.getElementById("favorileriTemizle");

  if (!konteyner || !bos || !sayi || !temizle) return;

  let veri;
  try {
    veri = await tarifleriYukle();
  } catch {
    return;
  }

  function ciz() {
    const slugs = favoriSlugs();
    const favoriler = slugs
      .map((slug) => veri.tarifler.find((tarif) => tarif.slug === slug))
      .filter(Boolean);

    konteyner.textContent = "";
    sayi.textContent = String(favoriler.length);
    bos.classList.toggle("gizli", favoriler.length > 0);
    temizle.classList.toggle("gizli", favoriler.length === 0);

    favoriler.forEach((tarif) => {
      konteyner.appendChild(tarifKartiOlustur(tarif, { favoriBtn: true, planBtn: true }));
    });
  }

  temizle.addEventListener("click", () => {
    localStorage.setItem(LS_FAVORI, "[]");
    document.dispatchEvent(new CustomEvent("favoriGuncellendi"));
    toastGoster("Tüm favoriler temizlendi.");
    ciz();
  });

  document.addEventListener("favoriGuncellendi", ciz);
  ciz();
});
