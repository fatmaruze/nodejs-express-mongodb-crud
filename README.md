# Node.js + Express + MongoDB — Öğrenci Kayıt Sistemi

Nesne Tabanlı Programlama vize ödevi. Node.js ve Express ile yazılmış, MongoDB veritabanında
**Ekle / Sil / Güncelle** (ve Listele) işlemlerini yapan bir web uygulaması.
Veritabanı işlemleri resmi [`mongodb`](https://www.w3schools.com/nodejs/nodejs_mongodb.asp) sürücüsüyle yapılır.

**Canlı site:** https://ogrenci-kayit-sistemi.onrender.com
(Render ücretsiz planda çalışır; uzun süre açılmadıysa ilk yükleme 30–60 saniye sürebilir.)
Veritabanı: MongoDB Atlas (ücretsiz M0 kümesi).

## Özellikler

- Öğrenci **ekleme** (`insertOne`)
- Öğrencileri **listeleme** (`find`) ve tek kayıt getirme (`findOne`)
- Öğrenci **güncelleme** (`updateOne` + `$set`)
- Öğrenci **silme** (`deleteOne`)
- Girdi doğrulama (boş alan, 0–100 arası ortalama, geçersiz id)
- Aynı öğrenci numarasının ikinci kez eklenmesini engelleyen benzersiz indeks
- Tarayıcıdan kullanılabilen basit arayüz (`public/`)

## Proje yapısı

```
├── server.js            # Express sunucusu, giriş noktası
├── db.js                # MongoDB bağlantısı
├── routes/
│   └── ogrenciler.js    # Ekle / Listele / Güncelle / Sil rotaları
├── public/              # Arayüz (HTML, CSS, JS)
├── .env.example         # Örnek ortam değişkenleri
└── package.json
```

## Kurulum ve çalıştırma

Gereken: Node.js 20.12 veya üstü ve bir MongoDB adresi (yerel MongoDB ya da MongoDB Atlas).

```bash
npm install
```

`.env.example` dosyasını `.env` adıyla kopyalayıp kendi bağlantı adresinizi yazın:

```
MONGODB_URI=mongodb+srv://kullanici:sifre@cluster0.xxxxx.mongodb.net
DB_NAME=okul
PORT=3000
```

Sonra başlatın:

```bash
npm start
```

Tarayıcıda `http://localhost:3000` adresini açın.
`.env` dosyası `.gitignore` içindedir. Bağlantı adresi ve şifre GitHub'a yüklenmez.

## API

| Yöntem | Adres                    | İşlem            |
|--------|--------------------------|------------------|
| GET    | `/api/ogrenciler`        | Tümünü listele   |
| GET    | `/api/ogrenciler/:id`    | Tek öğrenci      |
| POST   | `/api/ogrenciler`        | Ekle             |
| PUT    | `/api/ogrenciler/:id`    | Güncelle         |
| DELETE | `/api/ogrenciler/:id`    | Sil              |

Örnek gövde (POST / PUT):

```json
{ "ad": "Ali", "soyad": "Yılmaz", "numara": "101", "bolum": "Bilgisayar", "ortalama": 85 }
```

PUT isteğinde yalnızca değişecek alanları göndermek yeterlidir.

### curl ile örnekler

```bash
curl -X POST http://localhost:3000/api/ogrenciler -H "Content-Type: application/json" -d "{\"ad\":\"Ali\",\"soyad\":\"Yılmaz\",\"numara\":\"101\",\"bolum\":\"Bilgisayar\"}"
curl http://localhost:3000/api/ogrenciler
curl -X PUT http://localhost:3000/api/ogrenciler/<id> -H "Content-Type: application/json" -d "{\"ortalama\":92}"
curl -X DELETE http://localhost:3000/api/ogrenciler/<id>
```

## Hata kodları

| Kod | Anlamı |
|-----|--------|
| 400 | Eksik/geçersiz alan veya geçersiz id |
| 404 | Öğrenci bulunamadı |
| 409 | Öğrenci numarası zaten kayıtlı |
| 500 | Sunucu hatası |
