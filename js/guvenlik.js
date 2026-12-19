/**
 * Slayttaki güvenlik kurallarının statik sitedeki karşılığı.
 * Final çerçevesiz olduğu için zod/helmet/Express yok;
 * izin listesi, uzunluk sınırı ve textContent burada uygulanır.
 */

const KONU_IZIN = ["oner", "hata", "diger"];

const UZUNLUK = {
  ad: 80,
  email: 120,
  mesaj: 2000,
  deneme: 300,
};

function guvenliMetin(deger, maxUzunluk) {
  const temiz = String(deger ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim();
  const sinir = Number(maxUzunluk) > 0 ? Number(maxUzunluk) : temiz.length;
  return temiz.slice(0, sinir);
}

function epostaGecerli(ep) {
  const deger = guvenliMetin(ep, UZUNLUK.email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(deger);
}

function konuIzinli(deger) {
  return KONU_IZIN.includes(String(deger || ""));
}

function baglantiGuvenli(url) {
  try {
    const adres = new URL(String(url), window.location.href);
    return adres.protocol === "http:" || adres.protocol === "https:";
  } catch {
    return false;
  }
}
