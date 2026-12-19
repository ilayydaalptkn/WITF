/**
 * Kismi dataset cevirisi icin malzeme satirlarini Turkce gosterme.
 * Oncelik: verideki TR ad -> kelime sozlugu ile EN satir -> ham metin
 */

const MALZEME_KELIME_EN_TR = {
  "waxy potatoes": "nişastalı patates",
  "waxy potato": "nişastalı patates",
  potatoes: "patates",
  potato: "patates",
  "clarified butter": "sade yağ",
  butter: "tereyağı",
  "smoked bacon": "füme pastırma",
  bacon: "pastırma",
  "gruyère": "Gruyère peyniri",
  gruyere: "Gruyère peyniri",
  grated: "rendelenmiş",
  onion: "soğan",
  onions: "soğan",
  garlic: "sarımsak",
  "olive oil": "zeytinyağı",
  oil: "yağ",
  egg: "yumurta",
  eggs: "yumurta",
  "egg yolks": "yumurta sarısı",
  "egg yolk": "yumurta sarısı",
  "whole egg": "yumurta",
  flour: "un",
  milk: "süt",
  cream: "krema",
  cheese: "peynir",
  tomato: "domates",
  tomatoes: "domates",
  chicken: "tavuk",
  beef: "sığır eti",
  pork: "domuz eti",
  rice: "pirinç",
  pasta: "makarna",
  spaghetti: "spagetti",
  noodles: "erişte",
  salt: "tuz",
  pepper: "biber",
  "black pepper": "karabiber",
  "salt and pepper": "tuz ve karabiber",
  sugar: "şeker",
  honey: "bal",
  lemon: "limon",
  carrot: "havuç",
  carrots: "havuç",
  celery: "kereviz",
  mushroom: "mantar",
  mushrooms: "mantar",
  shrimp: "karides",
  fish: "balık",
  salmon: "somon",
  tuna: "ton balığı",
  bread: "ekmek",
  water: "su",
  wine: "şarap",
  vinegar: "sirke",
  yogurt: "yoğurt",
  lamb: "kuzu eti",
  meat: "et",
  ham: "jambon",
  sausage: "sosis",
  beans: "fasulye",
  lentil: "mercimek",
  lentils: "mercimek",
  chickpeas: "nohut",
  spinach: "ıspanak",
  cabbage: "lahana",
  cucumber: "salatalık",
  zucchini: "kabak",
  aubergine: "patlıcan",
  eggplant: "patlıcan",
  corn: "mısır",
  peas: "bezelye",
  thyme: "kekik",
  basil: "fesleğen",
  parsley: "maydanoz",
  dill: "dereotu",
  cinnamon: "tarçın",
  nutmeg: "muskat",
  vanilla: "vanilya",
  chocolate: "çikolata",
  cocoa: "kakao",
  almonds: "badem",
  walnuts: "ceviz",
  hazelnuts: "fındık",
  pistachios: "fıstık",
  pine: "çam",
  nuts: "kuruyemiş",
  "sour cream": "ekşi krema",
  "baking powder": "kabartma tozu",
  "baking soda": "karbonat",
  yeast: "maya",
  guanciale: "guanciale",
  pancetta: "pancetta",
  pecorino: "Pecorino peyniri",
  parmesan: "Parmesan",
};

const BIRIM_TR = {
  piece: "adet",
  pieces: "adet",
  g: "g",
  kg: "kg",
  ml: "ml",
  l: "l",
  tbsp: "yemek kaşığı",
  tsp: "tatlı kaşığı",
  cup: "su bardağı",
  cups: "su bardağı",
  clove: "diş",
  cloves: "diş",
  pinch: "tutam",
  toTaste: "damak tadı",
};

function turkceKarakterVar(metin) {
  return /[çğıöşüÇĞİÖŞÜ]/.test(metin || "");
}

function kelimeKelimeTurkce(ingilizce) {
  let t = (ingilizce || "").trim();
  if (!t) return t;
  const anahtarlar = Object.keys(MALZEME_KELIME_EN_TR).sort((a, b) => b.length - a.length);
  for (const en of anahtarlar) {
    const tr = MALZEME_KELIME_EN_TR[en];
    const re = new RegExp("\\b" + en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "gi");
    t = t.replace(re, tr);
  }
  return t.replace(/\s+/g, " ").trim();
}

function malzemeAdiTurkce(m) {
  const tr = (m.ad || "").trim();
  const en = (m.adEn || m.ad || "").trim();
  if (tr && en && tr !== en) return tr;
  if (turkceKarakterVar(tr)) return tr;
  const sozlukten = kelimeKelimeTurkce(en);
  if (sozlukten !== en) return sozlukten;
  return tr || en;
}

function birimTurkce(birim) {
  if (!birim) return "";
  const b = String(birim).trim();
  return BIRIM_TR[b] || BIRIM_TR[b.toLowerCase()] || b;
}

function miktarFormatla(miktar, carpan = 1) {
  const sayi = Number(miktar);
  if (!Number.isFinite(sayi)) return String(miktar);
  const olcekli = sayi * (Number.isFinite(carpan) && carpan > 0 ? carpan : 1);
  const yuvarlak = Math.round(olcekli * 100) / 100;
  return Number.isInteger(yuvarlak)
    ? String(yuvarlak)
    : String(yuvarlak).replace(/\.0+$/, "").replace(/(\.\d*[1-9])0+$/, "$1");
}

function malzemeSatirMetni(m, carpan = 1) {
  let metin = malzemeAdiTurkce(m);
  if (m.miktar != null && m.miktar !== "") {
    const b = birimTurkce(m.birim);
    metin += " — " + miktarFormatla(m.miktar, carpan) + (b ? " " + b : "");
  } else if (m.birim) {
    metin += " — " + birimTurkce(m.birim);
  }
  return metin;
}