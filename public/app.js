// Tarayıcı tarafı: API ile konuşup listeyi, özeti ve formu yönetir.
const API = "/api/ogrenciler";
const $ = (id) => document.getElementById(id);
const alanlar = ["ad", "soyad", "numara", "bolum", "ortalama"];
let ogrenciler = [];

// ---- Yardımcılar ----
let bildirimZamani;
function bildir(metin, tur = "") {
  const b = $("bildirim");
  b.textContent = metin;
  b.className = "bildirim " + tur;
  b.hidden = false;
  clearTimeout(bildirimZamani);
  bildirimZamani = setTimeout(() => (b.hidden = true), 3000);
}

async function istek(url, secenekler = {}) {
  const cevap = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...secenekler,
  });
  const veri = await cevap.json().catch(() => ({}));
  if (!cevap.ok) throw new Error(veri.hata || "İstek başarısız oldu");
  return veri;
}

function el(etiket, sinif, metin) {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (metin !== undefined) e.textContent = metin; // textContent: HTML enjeksiyonuna karşı güvenli
  return e;
}

function notSinifi(n) {
  if (n === undefined || n === null) return "yok";
  if (n >= 70) return "iyi";
  if (n >= 50) return "orta";
  return "dusuk";
}

// ---- Listeleme ----
async function yukle() {
  try {
    ogrenciler = await istek(API);
    ciz();
  } catch (err) {
    $("liste").replaceChildren(el("div", "bos", "Liste alınamadı: " + err.message));
  }
}

function ozetiGuncelle() {
  $("toplam").textContent = ogrenciler.length;
  const notlar = ogrenciler.map((o) => o.ortalama).filter((n) => typeof n === "number");
  $("genel-ort").textContent = notlar.length
    ? (notlar.reduce((a, b) => a + b, 0) / notlar.length).toFixed(2)
    : "—";
  $("bolum-sayisi").textContent = new Set(ogrenciler.map((o) => o.bolum.toLocaleLowerCase("tr"))).size;
}

function ciz() {
  ozetiGuncelle();
  const aranan = $("ara").value.trim().toLocaleLowerCase("tr");
  const gorunen = ogrenciler.filter((o) =>
    `${o.ad} ${o.soyad} ${o.numara} ${o.bolum}`.toLocaleLowerCase("tr").includes(aranan)
  );

  const liste = $("liste");
  if (ogrenciler.length === 0) {
    return liste.replaceChildren(el("div", "bos", "Henüz öğrenci eklenmedi. Soldaki formdan ilk kaydı ekleyin."));
  }
  if (gorunen.length === 0) {
    return liste.replaceChildren(el("div", "bos", "Aramaya uyan öğrenci yok."));
  }

  const seciliId = $("id").value;
  liste.replaceChildren(
    ...gorunen.map((o) => {
      const satir = el("div", "ogrenci" + (o._id === seciliId ? " secili" : ""));
      const bas = (o.ad[0] || "") + (o.soyad[0] || "");
      const bilgi = el("div", "bilgi");
      bilgi.append(el("div", "isim", `${o.ad} ${o.soyad}`), el("div", "detay", `${o.numara} · ${o.bolum}`));

      const islemler = el("div", "islemler");
      const duzenle = el("button", "btn kucuk cerceve", "Güncelle");
      duzenle.type = "button";
      duzenle.onclick = () => duzenlemeyeAl(o);
      const sil = el("button", "btn kucuk cerceve sil", "Sil");
      sil.type = "button";
      sil.onclick = () => silmeyiSor(o);
      islemler.append(duzenle, sil);

      satir.append(
        el("div", "avatar", bas.toLocaleUpperCase("tr")),
        bilgi,
        el("span", "not " + notSinifi(o.ortalama), o.ortalama ?? "—"),
        islemler
      );
      return satir;
    })
  );
}

// ---- Form: ekle / güncelle ----
function duzenlemeyeAl(o) {
  $("id").value = o._id;
  for (const a of alanlar) $(a).value = o[a] ?? "";
  $("form-baslik").textContent = "Öğrenciyi güncelle";
  $("kaydet").textContent = "Değişiklikleri kaydet";
  $("vazgec").hidden = false;
  $("mod").hidden = false;
  ciz();
  $("ad").focus();
  $("form").scrollIntoView({ behavior: "smooth", block: "start" });
}

function formuSifirla() {
  $("form").reset();
  $("id").value = "";
  $("form-baslik").textContent = "Yeni öğrenci ekle";
  $("kaydet").textContent = "Ekle";
  $("vazgec").hidden = true;
  $("mod").hidden = true;
  for (const a of alanlar) $(a).classList.remove("hatali");
  ciz();
}

function formuDogrula(govde) {
  let gecerli = true;
  for (const a of ["ad", "soyad", "numara", "bolum"]) {
    const bos = govde[a].trim() === "";
    $(a).classList.toggle("hatali", bos);
    if (bos) gecerli = false;
  }
  const n = govde.ortalama;
  const notHatali = n !== "" && (Number(n) < 0 || Number(n) > 100);
  $("ortalama").classList.toggle("hatali", notHatali);
  if (!gecerli) bildir("Lütfen zorunlu alanları doldurun", "hata");
  else if (notHatali) bildir("Ortalama 0 ile 100 arasında olmalı", "hata");
  return gecerli && !notHatali;
}

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const govde = {};
  for (const a of alanlar) govde[a] = $(a).value;
  if (!formuDogrula(govde)) return;

  const id = $("id").value;
  // Güncellemede boş bırakılan ortalamayı gönderme (eski değer kalsın)
  if (govde.ortalama === "") delete govde.ortalama;

  $("kaydet").disabled = true;
  try {
    if (id) {
      await istek(`${API}/${id}`, { method: "PUT", body: JSON.stringify(govde) });
      bildir("Öğrenci güncellendi", "basarili");
    } else {
      await istek(API, { method: "POST", body: JSON.stringify(govde) });
      bildir("Öğrenci eklendi", "basarili");
    }
    formuSifirla();
    await yukle();
  } catch (err) {
    bildir(err.message, "hata");
  } finally {
    $("kaydet").disabled = false;
  }
});

$("vazgec").addEventListener("click", formuSifirla);
$("ara").addEventListener("input", ciz);

// ---- Silme (onay penceresiyle) ----
let silinecek = null;
function silmeyiSor(o) {
  silinecek = o;
  $("onay-metin").textContent = `${o.ad} ${o.soyad} (${o.numara}) kalıcı olarak silinecek.`;
  $("onay").showModal();
}
$("onay-hayir").onclick = () => $("onay").close();
$("onay-evet").onclick = async () => {
  $("onay").close();
  if (!silinecek) return;
  try {
    await istek(`${API}/${silinecek._id}`, { method: "DELETE" });
    bildir("Öğrenci silindi", "basarili");
    if ($("id").value === silinecek._id) formuSifirla();
    await yukle();
  } catch (err) {
    bildir(err.message, "hata");
  }
  silinecek = null;
};

yukle();
