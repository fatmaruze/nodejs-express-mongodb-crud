// MongoDB bağlantısını yöneten modül.
// Bağlantı adresi koda yazılmaz, MONGODB_URI ortam değişkeninden okunur.
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const dbName = process.env.DB_NAME || "okul";

const client = new MongoClient(uri);
let db = null;

async function baglan() {
  await client.connect();
  db = client.db(dbName);
  // Aynı öğrenci numarası iki kez eklenemesin
  await db.collection("ogrenciler").createIndex({ numara: 1 }, { unique: true });
  console.log(`MongoDB bağlantısı kuruldu (veritabanı: ${dbName})`);
  return db;
}

function getDb() {
  if (!db) throw new Error("Veritabanına henüz bağlanılmadı");
  return db;
}

async function kapat() {
  await client.close();
}

module.exports = { baglan, getDb, kapat };
