document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("iletisimForm");
  if (!form) return;

  const ad = document.getElementById("ad");
  const email = document.getElementById("email");
  const konu = document.getElementById("konu");
  const mesaj = document.getElementById("mesaj");
  const hAd = document.getElementById("hataAd");
  const hEmail = document.getElementById("hataEmail");
  const hKonu = document.getElementById("hataKonu");
  const hMesaj = document.getElementById("hataMesaj");
  const basari = document.getElementById("basari");

  try {
    const t = JSON.parse(localStorage.getItem(LS_FORM) || "null");
    if (t && typeof t === "object") {
      ad.value = guvenliMetin(t.ad, UZUNLUK.ad);
      email.value = guvenliMetin(t.email, UZUNLUK.email);
      if (konuIzinli(t.konu)) konu.value = t.konu;
      mesaj.value = guvenliMetin(t.mesaj, UZUNLUK.mesaj);
    }
  } catch {
    localStorage.removeItem(LS_FORM);
  }

  function kaydet() {
    const konuDeger = konuIzinli(konu.value) ? konu.value : "";
    localStorage.setItem(
      LS_FORM,
      JSON.stringify({
        ad: guvenliMetin(ad.value, UZUNLUK.ad),
        email: guvenliMetin(email.value, UZUNLUK.email),
        konu: konuDeger,
        mesaj: guvenliMetin(mesaj.value, UZUNLUK.mesaj),
      })
    );
  }

  function alanDurumu(alan, hataKutusu, mesaj) {
    hataKutusu.textContent = mesaj;
    alan.setAttribute("aria-invalid", mesaj ? "true" : "false");
  }

  ad.addEventListener("input", kaydet);
  email.addEventListener("input", kaydet);
  konu.addEventListener("change", kaydet);
  mesaj.addEventListener("input", kaydet);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    alanDurumu(ad, hAd, "");
    alanDurumu(email, hEmail, "");
    alanDurumu(konu, hKonu, "");
    alanDurumu(mesaj, hMesaj, "");
    basari.classList.add("gizli");

    const adTemiz = guvenliMetin(ad.value, UZUNLUK.ad);
    const epTemiz = guvenliMetin(email.value, UZUNLUK.email);
    const mesajTemiz = guvenliMetin(mesaj.value, UZUNLUK.mesaj);

    let ilkHata = null;
    if (adTemiz.length < 2) {
      alanDurumu(ad, hAd, "Ad en az 2 karakter olmalı.");
      ilkHata = ilkHata || ad;
    }
    if (!epostaGecerli(epTemiz)) {
      alanDurumu(email, hEmail, "Geçerli e-posta girin (ör. ad@ornek.com).");
      ilkHata = ilkHata || email;
    }
    if (!konuIzinli(konu.value)) {
      alanDurumu(konu, hKonu, "Lütfen listeden bir konu seçin.");
      ilkHata = ilkHata || konu;
    }
    if (mesajTemiz.length < 10) {
      alanDurumu(mesaj, hMesaj, "Mesaj en az 10 karakter olmalı.");
      ilkHata = ilkHata || mesaj;
    }
    if (ilkHata) {
      ilkHata.focus();
      return;
    }

    basari.textContent = "";
    basari.appendChild(document.createTextNode("Teşekkürler, "));
    const span = document.createElement("span");
    span.textContent = adTemiz;
    basari.appendChild(span);
    basari.appendChild(document.createTextNode("! Mesajınız alındı (demo; sunucuya gönderilmedi)."));
    basari.classList.remove("gizli");

    localStorage.removeItem(LS_FORM);
    form.reset();
    [ad, email, konu, mesaj].forEach((alan) => alan.setAttribute("aria-invalid", "false"));
    basari.focus();
  });
});
