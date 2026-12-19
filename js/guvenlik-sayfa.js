document.addEventListener("DOMContentLoaded", () => {
  const girdi = document.getElementById("xssGirdi");
  const btn = document.getElementById("xssDene");
  const cikti = document.getElementById("xssCikti");
  const not = document.getElementById("xssNot");
  const linkGirdi = document.getElementById("linkGirdi");
  const linkBtn = document.getElementById("linkDene");
  const linkSonuc = document.getElementById("linkSonuc");
  const liste = document.getElementById("guvenListe");

  if (liste) {
    const maddeler = [
      "Kullanıcı metni textContent ile yazılıyor; innerHTML yok.",
      "Form konusu izin listesinde: öneri, hata, diğer.",
      "Ad, e-posta ve mesaj uzunluk sınırıyla kesiliyor.",
      "javascript: ve data: bağlantıları reddediliyor.",
      "localStorage yalnızca tema, favori, plan ve form taslağı tutuyor; şifre veya token yok.",
      "API anahtarı yok. Veri aynı kökendeki data/tarifler.json dosyasından geliyor.",
      "Content-Security-Policy yalnızca bu sitenin betiklerini çalıştırır.",
    ];
    maddeler.forEach((metin) => {
      const li = document.createElement("li");
      li.textContent = metin;
      liste.appendChild(li);
    });
  }

  function xssGoster() {
    if (!girdi || !cikti) return;
    const metin = guvenliMetin(girdi.value, UZUNLUK.deneme);
    cikti.textContent = metin || "(boş)";
    if (not) {
      const etiketVar = /[<>]/.test(metin) || /javascript:/i.test(metin);
      not.textContent = etiketVar
        ? "Etiket metin olarak duruyor. Betik çalışmadı."
        : "Girdi düz metin olarak gösterildi.";
    }
  }

  if (btn) btn.addEventListener("click", xssGoster);
  if (girdi) {
    girdi.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        xssGoster();
      }
    });
  }

  if (linkBtn && linkGirdi && linkSonuc) {
    linkBtn.addEventListener("click", () => {
      const ham = guvenliMetin(linkGirdi.value, 300);
      linkSonuc.textContent = "";
      if (!ham) {
        linkSonuc.textContent = "Bir adres yazın.";
        return;
      }
      if (!baglantiGuvenli(ham)) {
        linkSonuc.textContent = "Reddedildi. Yalnızca http ve https kabul edilir.";
        return;
      }
      const a = document.createElement("a");
      a.href = ham;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = ham;
      linkSonuc.appendChild(document.createTextNode("Kabul edildi: "));
      linkSonuc.appendChild(a);
    });
  }
});
