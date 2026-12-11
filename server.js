// Uygulamanın giriş noktası: Express sunucusunu kurar ve MongoDB'ye bağlanır.
const path = require("path");
const express = require("express");
const { baglan, kapat } = require("./db");
const ogrenciRotalari = require("./routes/ogrenciler");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json()); // JSON gövdeleri okumak için
app.use(express.static(path.join(__dirname, "public"))); // Arayüz dosyaları

// Render gibi sunucuların uygulamanın ayakta olup olmadığını kontrol ettiği adres
app.get("/api/saglik", (req, res) => res.json({ durum: "çalışıyor" }));

app.use("/api/ogrenciler", ogrenciRotalari);

// Tanımsız API adresleri
app.use("/api", (req, res) => {
  res.status(404).json({ hata: "Adres bulunamadı" });
});

// Hata yakalayıcı
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ hata: "Geçersiz JSON" });
  }
  if (err.code === 11000) {
    return res.status(409).json({ hata: "Bu öğrenci numarası zaten kayıtlı" });
  }
  console.error(err);
  res.status(500).json({ hata: "Sunucu hatası" });
});

async function basla() {
  try {
    await baglan();
  } catch (err) {
    console.error("MongoDB'ye bağlanılamadı:", err.message);
    console.error("MONGODB_URI değerini kontrol edin (.env.example dosyasına bakın).");
    process.exit(1);
  }
  const sunucu = app.listen(PORT, () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
  });

  // Ctrl+C ile kapatırken bağlantıyı düzgün kapat
  process.on("SIGINT", async () => {
    sunucu.close();
    await kapat();
    process.exit(0);
  });
}

basla();
