// Öğrenci kayıtları için Listele / Ekle / Güncelle / Sil rotaları
const express = require("express");
const { ObjectId } = require("mongodb");
const { getDb } = require("../db");

const router = express.Router();
const koleksiyon = () => getDb().collection("ogrenciler");

// Gelen veriyi kontrol eder. kismi=true ise (güncelleme) eksik alanlara izin verir.
function dogrula(govde, kismi = false) {
  const hatalar = [];
  const veri = {};
  const metinAlanlari = ["ad", "soyad", "numara", "bolum"];

  for (const alan of metinAlanlari) {
    const deger = govde[alan];
    if (deger === undefined) {
      if (!kismi) hatalar.push(`${alan} alanı zorunludur`);
      continue;
    }
    if (typeof deger !== "string" || deger.trim() === "") {
      hatalar.push(`${alan} boş olmayan bir metin olmalıdır`);
      continue;
    }
    veri[alan] = deger.trim();
  }

  if (govde.ortalama !== undefined && govde.ortalama !== "") {
    const sayi = Number(govde.ortalama);
    if (!Number.isFinite(sayi) || sayi < 0 || sayi > 100) {
      hatalar.push("ortalama 0 ile 100 arasında bir sayı olmalıdır");
    } else {
      veri.ortalama = sayi;
    }
  }

  if (kismi && Object.keys(veri).length === 0 && hatalar.length === 0) {
    hatalar.push("Güncellenecek en az bir alan gönderilmelidir");
  }
  return { hatalar, veri };
}

// URL'deki id geçerli bir MongoDB ObjectId mi?
function idAl(req, res) {
  if (!ObjectId.isValid(req.params.id)) {
    res.status(400).json({ hata: "Geçersiz id" });
    return null;
  }
  return new ObjectId(req.params.id);
}

// LİSTELE: GET /api/ogrenciler
router.get("/", async (req, res, next) => {
  try {
    const liste = await koleksiyon().find().sort({ olusturma: -1 }).toArray();
    res.json(liste);
  } catch (err) {
    next(err);
  }
});

// TEK KAYIT: GET /api/ogrenciler/:id
router.get("/:id", async (req, res, next) => {
  try {
    const id = idAl(req, res);
    if (!id) return;
    const ogrenci = await koleksiyon().findOne({ _id: id });
    if (!ogrenci) return res.status(404).json({ hata: "Öğrenci bulunamadı" });
    res.json(ogrenci);
  } catch (err) {
    next(err);
  }
});

// EKLE: POST /api/ogrenciler  (insertOne)
router.post("/", async (req, res, next) => {
  try {
    const { hatalar, veri } = dogrula(req.body || {});
    if (hatalar.length) return res.status(400).json({ hata: hatalar.join(", ") });

    const yeni = { ...veri, olusturma: new Date() };
    const sonuc = await koleksiyon().insertOne(yeni);
    res.status(201).json({ _id: sonuc.insertedId, ...yeni });
  } catch (err) {
    next(err);
  }
});

// GÜNCELLE: PUT /api/ogrenciler/:id  (updateOne + $set)
router.put("/:id", async (req, res, next) => {
  try {
    const id = idAl(req, res);
    if (!id) return;
    const { hatalar, veri } = dogrula(req.body || {}, true);
    if (hatalar.length) return res.status(400).json({ hata: hatalar.join(", ") });

    const sonuc = await koleksiyon().updateOne(
      { _id: id },
      { $set: { ...veri, guncelleme: new Date() } }
    );
    if (sonuc.matchedCount === 0) {
      return res.status(404).json({ hata: "Öğrenci bulunamadı" });
    }
    const guncel = await koleksiyon().findOne({ _id: id });
    res.json(guncel);
  } catch (err) {
    next(err);
  }
});

// SİL: DELETE /api/ogrenciler/:id  (deleteOne)
router.delete("/:id", async (req, res, next) => {
  try {
    const id = idAl(req, res);
    if (!id) return;
    const sonuc = await koleksiyon().deleteOne({ _id: id });
    if (sonuc.deletedCount === 0) {
      return res.status(404).json({ hata: "Öğrenci bulunamadı" });
    }
    res.json({ mesaj: "Öğrenci silindi", _id: id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
