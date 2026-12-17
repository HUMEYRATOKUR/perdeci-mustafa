/* =========================================================
   PERDECİ MUSTAFA — site motoru
   Bütün yazılar ve resimler /content/*.json dosyalarından okunur.
   Bu dosyaları elle değil, /admin yönetim panelinden değiştirin.
   ========================================================= */

const DOSYALAR = ["genel", "anasayfa", "perdeler", "duvar-kagitlari", "dosemelik", "hizmetler", "galeri", "hakkimizda"];

const $ = (s, el = document) => el.querySelector(s);

// Kullanıcı metinlerini güvenli hale getir
const esc = (v = "") => String(v)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const satirlar = (v = "") => esc(v).replace(/\n/g, "<br>");
const renkGecerli = v => /^#[0-9a-f]{3,8}$/i.test(v || "") ? v : "#d9d9d7";
// Resim yolları: başındaki "/" kaldırılır, site hangi klasörden açılırsa açılsın çalışır
const yol = (v = "") => String(v).replace(/^\/(?!\/)/, "");
const desenGecerli = v => /^[a-z]+$/.test(v || "") ? v : "linen";

async function oku(ad) {
  const r = await fetch(`content/${ad}.json`, { cache: "no-cache" });
  if (!r.ok) throw new Error(ad + " okunamadı");
  return r.json();
}

/* ---------- Ortak parçalar ---------- */
let G = {}; // genel ayarlar

const waNo = () => String(G.whatsapp || "").replace(/\D/g, "");
const waLink = (mesaj = "Merhaba, bilgi almak istiyorum.") =>
  `https://wa.me/${waNo()}?text=${encodeURIComponent(mesaj)}`;
const telLink = t => "tel:" + String(t || "").replace(/[^\d+]/g, "").replace(/^0/, "+90");

function gorsel(item, ad = "") {
  if (item.resim) return `<img src="${esc(yol(item.resim))}" alt="${esc(ad)}" loading="lazy">`;
  return `<div class="swatch sw-${desenGecerli(item.desen)}" style="--c1:${renkGecerli(item.renk)}" role="img" aria-label="${esc(ad)}"></div>`;
}

function bolumBasi(d, koyu = false) {
  return `
    <div class="section-head">
      <div>
        ${d.ust_yazi ? `<p class="eyebrow${koyu ? " light" : ""}">${esc(d.ust_yazi)}</p>` : ""}
        <h2>${esc(d.baslik)}</h2>
      </div>
      ${d.aciklama ? `<p>${satirlar(d.aciklama)}</p>` : ""}
    </div>`;
}

/* ---------- Bölümler ---------- */
function hero(a) {
  const arka = a.arka_plan_resmi
    ? `<div class="hero-photo" style="background-image:url('${esc(yol(a.arka_plan_resmi))}')" aria-hidden="true"></div>`
    : `<div class="hero-folds" aria-hidden="true"></div>`;
  // Giriş ekranındaki büyük "PM" harfleri (çizim)
  const pm = a.logo_goster === false ? "" : `
      <svg class="hero-pm" viewBox="-1 -1 121 102" role="img" aria-label="PM">
        <!-- P: kalın gövde + ince göbek -->
        <rect x="0" y="0" width="4.6" height="100" fill="currentColor"/>
        <path d="M4 1.6 H20 A17.5 26.7 0 0 1 20 55 H4" fill="none" stroke="currentColor" stroke-width="3.2"/>
        <!-- M: ince yukarı, kalın aşağı, ortadan ince yukarı, kalın aşağı -->
        <line x1="50" y1="100" x2="71.5" y2="0.6" stroke="currentColor" stroke-width="1.7"/>
        <polygon points="70,0 75.6,0 91.2,100 85.6,100" fill="currentColor"/>
        <line x1="80.4" y1="50" x2="97" y2="0.6" stroke="currentColor" stroke-width="1.7"/>
        <polygon points="95.4,0 101,0 118.6,100 113,100" fill="currentColor"/>
      </svg>`;
  // Başlık satırları (eski tek/çift satırlı içerikle de uyumlu)
  const satirListesi = (a.baslik_satirlari && a.baslik_satirlari.length)
    ? a.baslik_satirlari
    : [a.baslik_1, a.baslik_2].filter(Boolean);
  return `
  <section class="hero" id="anasayfa">
    ${arka}
    <div class="container hero-inner">
      ${pm}
      ${a.ust_yazi ? `<p class="eyebrow light">${esc(a.ust_yazi)}</p>` : ""}
      <h1>${satirListesi.map(esc).join("<br>")}</h1>
      <div class="hero-bottom">
        <p class="lead">${satirlar(a.aciklama)}</p>
        <div class="hero-actions">
          ${a.buton_yazisi ? `<a href="#iletisim" class="btn btn-light">${esc(a.buton_yazisi)}</a>` : ""}
          <a href="#perdeler" class="link-arrow light">Koleksiyonu gör <span>→</span></a>
        </div>
      </div>
    </div>
  </section>
  ${(a.kayan_yazilar || []).length ? `
  <div class="marquee" aria-hidden="true"><div class="marquee-track">
    ${[...a.kayan_yazilar, ...a.kayan_yazilar].map(k => `<span>${esc(k)}</span>`).join("")}
  </div></div>` : ""}
  ${(a.kategori_kartlari || []).length ? `
  <section class="section"><div class="container"><div class="cat-grid">
    ${a.kategori_kartlari.map((k, i) => `
      <a href="${esc(k.link || "#")}" class="cat-card">
        <span class="cat-no">${String(i + 1).padStart(2, "0")}</span>
        <div class="cat-media">${gorsel(k, k.baslik)}</div>
        <h3>${esc(k.baslik)}</h3>
        <p>${esc(k.aciklama)}</p>
      </a>`).join("")}
  </div></div></section>` : ""}`;
}

function katalog(id, d, tur, koyu) {
  return `
  <section class="section ${koyu ? "dark" : "bordered"}" id="${id}">
    <div class="container">
      ${bolumBasi(d, koyu)}
      <div class="filters" data-katalog="${id}" role="tablist"></div>
      <div class="product-grid" data-grid="${id}"></div>
    </div>
  </section>`;
}

// Ürünün fotoğrafları: ana fotoğraf + renk seçenekleri
const URUN_KAYIT = [];
function urunFotolari(u) {
  const ana = { resim: u.resim, desen: u.desen, renk: u.renk, baslik: u.ad, renkAdi: "" };
  const secenekler = (u.renk_secenekleri || [])
    .filter(r => r && r.resim)
    .map(r => ({ resim: r.resim, baslik: u.ad + (r.ad ? " — " + r.ad : ""), renkAdi: r.ad || "" }));
  return [ana, ...secenekler];
}

function urunKarti(u, tur) {
  const mesaj = `Merhaba, sitenizdeki "${u.ad}" (${tur}${u.kategori ? " – " + u.kategori : ""}) hakkında fiyat bilgisi almak istiyorum.`;
  const fotolar = urunFotolari(u);
  const k = URUN_KAYIT.push(fotolar) - 1;
  const renkler = fotolar.length > 1 ? `
      <div class="renkler" role="group" aria-label="Renk seçenekleri">
        ${fotolar.map((f, i) => `
        <button class="renk${i === 0 ? " active" : ""}" data-f="${i}" aria-label="${esc(f.renkAdi || (i === 0 ? "Ana fotoğraf" : "Renk " + i))}" title="${esc(f.renkAdi || (i === 0 ? "Ana fotoğraf" : ""))}">
          ${f.resim ? `<img src="${esc(yol(f.resim))}" alt="" loading="lazy">` : gorsel(f, "")}
        </button>`).join("")}
      </div>
      <span class="renk-adi"></span>` : "";
  return `
    <article class="product" data-k="${k}">
      <button class="product-media" data-f="0" aria-label="${esc(u.ad)} – fotoğrafı büyüt">
        ${gorsel(u, u.ad)}
        ${u.etiket ? `<span class="tag">${esc(u.etiket)}</span>` : ""}
        ${fotolar.length > 1 ? `<span class="renk-sayisi">${fotolar.length - 1} renk</span>` : ""}
      </button>
      ${renkler}
      ${u.kategori ? `<span class="kat">${esc(u.kategori)}</span>` : ""}
      <h3>${esc(u.ad)}</h3>
      ${u.aciklama ? `<p>${esc(u.aciklama)}</p>` : "<p></p>"}
      <a class="link-arrow ask" href="${waLink(mesaj)}" target="_blank" rel="noopener">Fiyat sor <span>→</span></a>
    </article>`;
}

function katalogBagla(id, urunler, tur) {
  const filtreler = document.querySelector(`[data-katalog="${id}"]`);
  const grid = document.querySelector(`[data-grid="${id}"]`);
  if (!filtreler) return;
  urunler.forEach(u => { u.kategori = (u.kategori || "").trim(); });
  const kategoriler = [...new Set(urunler.map(u => u.kategori).filter(Boolean))];
  if (kategoriler.length < 2) filtreler.remove();
  else {
    filtreler.innerHTML = ["Tümü", ...kategoriler].map((k, i) => {
      const adet = k === "Tümü" ? urunler.length : urunler.filter(u => u.kategori === k).length;
      return `<button class="chip${i === 0 ? " active" : ""}" role="tab" aria-selected="${i === 0}" data-kat="${esc(k)}">${esc(k)}<small>${adet}</small></button>`;
    }).join("");
    filtreler.addEventListener("click", e => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      filtreler.querySelectorAll(".chip").forEach(b => { b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("active"); btn.setAttribute("aria-selected", "true");
      ciz(btn.dataset.kat);
    });
  }
  function ciz(kat) {
    const secili = kat === "Tümü" ? urunler : urunler.filter(u => u.kategori === kat);
    grid.innerHTML = secili.map(u => urunKarti(u, tur)).join("") || `<p class="muted">Henüz ürün eklenmedi.</p>`;
  }
  ciz("Tümü");
}

function dosemelik(d) {
  return `
  <section class="section" id="dosemelik">
    <div class="container split">
      <div>
        ${d.ust_yazi ? `<p class="eyebrow">${esc(d.ust_yazi)}</p>` : ""}
        <h2>${esc(d.baslik)}</h2>
        <p class="muted">${satirlar(d.aciklama)}</p>
        ${(d.maddeler || []).length ? `<ul class="checklist">${d.maddeler.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
        <a href="#iletisim" class="btn">${esc(d.buton_yazisi || "İletişim")}</a>
      </div>
      <div class="fabric-wall">
        ${(d.kumaslar || []).map(k => `<div class="fabric">${gorsel(k, k.ad)}<span>${esc(k.ad)}</span></div>`).join("")}
      </div>
    </div>
  </section>`;
}

function hizmetler(d) {
  return `
  <section class="section bordered" id="hizmetler">
    <div class="container">
      ${bolumBasi(d)}
      <ol class="services">
        ${(d.hizmetler || []).map((h, i) => `
          <li><span class="num">${String(i + 1).padStart(2, "0")}</span><h3>${esc(h.baslik)}</h3><p>${esc(h.aciklama)}</p></li>`).join("")}
      </ol>
    </div>
  </section>`;
}

let GALERI = [];
function galeri(d) {
  // Kategori adlarındaki baş/son boşluklar temizlenir (" Salon" = "Salon")
  GALERI = (d.resimler || []).map(g => ({ ...g, kategori: (g.kategori || "").trim(), baslik: g.baslik || "" }));
  return `
  <section class="section" id="galeri">
    <div class="container">
      ${bolumBasi(d)}
      <div class="filters" id="galleryFilters" role="tablist"></div>
      <div class="gallery" id="gallery"></div>
    </div>
  </section>`;
}

function galeriBagla() {
  const filtreler = $("#galleryFilters"), kutu = $("#gallery");
  if (!kutu) return;
  const ciz = kat => {
    kutu.innerHTML = GALERI.map((g, i) => (kat === "Tümü" || g.kategori === kat) ? `
      <button class="gallery-item ${g.boyut === "tall" || g.boyut === "wide" ? g.boyut : ""}" data-i="${i}" aria-label="${esc(g.baslik || "Fotoğraf")} – büyüt">
        ${gorsel(g, g.baslik)}
        ${g.baslik ? `<figcaption>${esc(g.baslik)}</figcaption>` : ""}
      </button>` : "").join("") || `<p class="muted">Henüz fotoğraf eklenmedi.</p>`;
  };
  const kategoriler = [...new Set(GALERI.map(g => g.kategori).filter(Boolean))];
  if (kategoriler.length < 2) filtreler.remove();
  else {
    filtreler.innerHTML = ["Tümü", ...kategoriler].map((k, i) => {
      const adet = k === "Tümü" ? GALERI.length : GALERI.filter(g => g.kategori === k).length;
      return `<button class="chip${i === 0 ? " active" : ""}" role="tab" aria-selected="${i === 0}" data-kat="${esc(k)}">${esc(k)}<small>${adet}</small></button>`;
    }).join("");
    filtreler.addEventListener("click", e => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      filtreler.querySelectorAll(".chip").forEach(b => { b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("active"); btn.setAttribute("aria-selected", "true");
      ciz(btn.dataset.kat);
    });
  }
  ciz("Tümü");
}

function hakkimizda(d) {
  return `
  <section class="section dark" id="hakkimizda">
    <div class="container split">
      <div>
        ${d.ust_yazi ? `<p class="eyebrow light">${esc(d.ust_yazi)}</p>` : ""}
        <h2>${esc(d.baslik)}</h2>
        ${d.resim ? `<div class="about-photo"><img src="${esc(yol(d.resim))}" alt="${esc(d.baslik)}" loading="lazy"></div>` : ""}
      </div>
      <div>
        ${d.buyuk_metin ? `<p class="big">${satirlar(d.buyuk_metin)}</p>` : ""}
        ${d.metin ? `<p class="muted">${satirlar(d.metin)}</p>` : ""}
        ${(d.rakamlar || []).length ? `<ul class="stats">${d.rakamlar.map(r => `<li><strong>${esc(r.sayi)}</strong><span>${esc(r.etiket)}</span></li>`).join("")}</ul>` : ""}
      </div>
    </div>
  </section>`;
}

function iletisim() {
  const satir = (etiket, deger) => deger ? `<li><span>${etiket}</span><div>${deger}</div></li>` : "";
  const harita = G.harita_arama
    ? `<div class="map"><iframe title="Konum" src="https://www.google.com/maps?q=${encodeURIComponent(G.harita_arama)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>` : "";
  return `
  <section class="section" id="iletisim">
    <div class="container split top">
      <div>
        <p class="eyebrow">Bize ulaşın</p>
        <h2>${esc(G.iletisim_baslik || "İletişim")}</h2>
        <ul class="contact-list">
          ${satir("Adres", satirlar(G.adres))}
          ${satir("Telefon", G.telefon ? `<a href="${telLink(G.telefon)}">${esc(G.telefon)}</a>` : "")}
          ${satir("WhatsApp", waNo() ? `<a href="${waLink()}" target="_blank" rel="noopener">Mesaj gönder →</a>` : "")}
          ${satir("E-posta", G.eposta ? `<a href="mailto:${esc(G.eposta)}">${esc(G.eposta)}</a>` : "")}
          ${satir("Çalışma saatleri", esc(G.calisma_saatleri))}
          ${satir("Instagram", G.instagram ? `<a href="${esc(G.instagram)}" target="_blank" rel="noopener">Takip et →</a>` : "")}
          ${satir("Facebook", G.facebook ? `<a href="${esc(G.facebook)}" target="_blank" rel="noopener">Sayfamız →</a>` : "")}
        </ul>
        ${harita}
      </div>
      <form class="form" id="contactForm">
        <h3>${esc(G.form_baslik || "Bize yazın")}</h3>
        <label>Ad Soyad<input name="ad" required></label>
        <label>Telefon<input name="tel" type="tel" required></label>
        <label>İlgilendiğiniz ürün
          <select name="urun">${(G.form_urunleri || ["Diğer"]).map(u => `<option>${esc(u)}</option>`).join("")}</select>
        </label>
        <label>Mesajınız<textarea name="mesaj" rows="4" placeholder="Pencere sayısı, yaklaşık ölçü, uygun gün…"></textarea></label>
        <button class="btn" type="submit">WhatsApp ile Gönder</button>
        <p class="form-note">Bilgileriniz WhatsApp mesajı olarak hazırlanır; gönder tuşuna siz basarsınız.</p>
      </form>
    </div>
  </section>`;
}

function altBilgi(linkler) {
  return `
    <div class="container">
      ${G.logo_tam
        ? `<div class="footer-logo"><img src="${esc(yol(G.logo_tam))}" alt="${esc(G.firma_adi_ust)} ${esc(G.firma_adi_alt)}"></div>`
        : `<div class="footer-big" aria-hidden="true">${esc(G.firma_adi_ust)} ${esc(G.firma_adi_alt)}</div>`}
      <div class="footer-row">
        <p>${esc(G.alt_bilgi_metni)}</p>
        <nav>${linkler.map(([id, ad]) => `<a href="#${id}">${esc(ad)}</a>`).join("")}</nav>
      </div>
      <p class="copy">© ${new Date().getFullYear()} ${esc(G.firma_adi_ust)} ${esc(G.firma_adi_alt)} · ${esc(G.alt_bilgi_konum)}</p>
    </div>`;
}

/* ---------- Sayfayı kur ---------- */
async function baslat() {
  let veri;
  try {
    const sonuc = await Promise.all(DOSYALAR.map(oku));
    veri = Object.fromEntries(DOSYALAR.map((d, i) => [d, sonuc[i]]));
  } catch (e) {
    $("#app").innerHTML = `<div class="loading">İçerik yüklenemedi. Site bir web sunucusu üzerinden açılmalı (dosyaya çift tıklayarak değil).</div>`;
    console.error(e);
    return;
  }
  G = veri.genel;
  if (G.sayfa_basligi) document.title = G.sayfa_basligi;
  if (G.sayfa_aciklamasi) document.querySelector('meta[name="description"]').content = G.sayfa_aciklamasi;
  if (G.logo_isaret) {
    const mark = $("#logoMark");
    mark.src = yol(G.logo_isaret);
    mark.hidden = false;
  }
  if (G.logo) {
    const img = $("#logoImg");
    img.src = yol(G.logo);
    img.alt = `${G.firma_adi_ust || ""}${G.firma_adi_alt || ""}`;
    img.hidden = false;
    $("#logoText").hidden = true;
  }
  document.querySelectorAll("[data-bind]").forEach(el => {
    const [dosya, alan] = el.dataset.bind.split(".");
    el.textContent = veri[dosya]?.[alan] || "";
  });

  const p = veri.perdeler, dk = veri["duvar-kagitlari"], ds = veri.dosemelik,
        hz = veri.hizmetler, gl = veri.galeri, hk = veri.hakkimizda;
  const goster = d => d && d.goster !== false;

  let html = hero(veri.anasayfa);
  const linkler = [];
  if (goster(p))  { html += katalog("perdeler", p, "Perde", false);               linkler.push(["perdeler", p.baslik]); }
  if (goster(dk)) { html += katalog("duvar-kagitlari", dk, "Duvar kağıdı", true); linkler.push(["duvar-kagitlari", dk.baslik]); }
  if (goster(ds)) { html += dosemelik(ds);  linkler.push(["dosemelik", ds.baslik]); }
  if (goster(hz)) { html += hizmetler(hz);  linkler.push(["hizmetler", hz.baslik]); }
  if (goster(gl)) { html += galeri(gl);     linkler.push(["galeri", gl.baslik]); }
  if (goster(hk)) { html += hakkimizda(hk); linkler.push(["hakkimizda", hk.baslik]); }
  html += iletisim();

  $("#app").innerHTML = html;
  $("#nav").innerHTML = linkler.map(([id, ad]) => `<a href="#${id}">${esc(ad)}</a>`).join("")
    + `<a href="#iletisim" class="nav-cta">${esc(G.iletisim_baslik || "İletişim")}</a>`;
  $("#footer").innerHTML = altBilgi([...linkler, ["iletisim", G.iletisim_baslik || "İletişim"]]);

  if (goster(p))  katalogBagla("perdeler", p.urunler || [], "Perde");
  if (goster(dk)) katalogBagla("duvar-kagitlari", dk.urunler || [], "Duvar kağıdı");
  if (goster(gl)) galeriBagla();

  document.querySelectorAll(".wa-link").forEach(a => { a.href = waLink(); a.hidden = !waNo(); });

  etkilesimler();
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

function etkilesimler() {
  // Galeri büyütme
  const lightbox = $("#lightbox"), lbContent = $("#lbContent");
  // Büyük fotoğraf ekranı: verilen fotoğraf listesi içinde sağa/sola geçilir
  let lbListe = [], lbSira = 0, lbEtiket = "";
  const lbGoster = () => {
    const g = lbListe[lbSira];
    lbContent.innerHTML = `${gorsel(g, g.baslik)}${g.baslik ? `<figcaption>${esc(g.baslik)}</figcaption>` : ""}`;
    const coklu = lbListe.length > 1;
    $("#lbPrev").hidden = $("#lbNext").hidden = !coklu;
    $("#lbCount").textContent = coklu ? `${lbEtiket ? lbEtiket + " · " : ""}${lbSira + 1} / ${lbListe.length}` : "";
  };
  const lbGec = yon => {
    if (lbListe.length < 2) return;
    lbSira = (lbSira + yon + lbListe.length) % lbListe.length;
    lbGoster();
  };
  const lbAc = (liste, sira, etiket) => {
    lbListe = liste; lbSira = sira; lbEtiket = etiket || "";
    lbGoster();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  };
  // Galeri: sadece aynı kategorideki fotoğraflar (başka kategoriye geçmez)
  $("#gallery")?.addEventListener("click", e => {
    const item = e.target.closest(".gallery-item");
    if (!item) return;
    const i = Number(item.dataset.i);
    const kat = GALERI[i].kategori || "";
    const sirali = GALERI.map((g, j) => (g.kategori || "") === kat ? j : -1).filter(j => j >= 0);
    lbAc(sirali.map(j => GALERI[j]), sirali.indexOf(i), kat);
  });
  // Ürünler: renk karesine tıklayınca ana fotoğraf değişir, fotoğrafa tıklayınca büyür
  document.addEventListener("click", e => {
    const kart = e.target.closest(".product[data-k]");
    if (!kart) return;
    const fotolar = URUN_KAYIT[kart.dataset.k];
    const renk = e.target.closest(".renk");
    if (renk) {
      const f = fotolar[renk.dataset.f];
      const medya = $(".product-media", kart);
      const eski = medya.querySelector("img, .swatch");
      eski.outerHTML = gorsel(f, f.baslik);
      medya.dataset.f = renk.dataset.f;
      kart.querySelectorAll(".renk").forEach(b => b.classList.toggle("active", b === renk));
      const ad = $(".renk-adi", kart);
      if (ad) ad.textContent = f.renkAdi;
      return;
    }
    const medya = e.target.closest(".product-media");
    if (medya) lbAc(fotolar, Number(medya.dataset.f || 0), fotolar.length > 1 ? "Renkler" : "");
  });
  const lbKapat = () => { lightbox.hidden = true; document.body.style.overflow = ""; };
  $("#lbClose").addEventListener("click", lbKapat);
  $("#lbPrev").addEventListener("click", () => lbGec(-1));
  $("#lbNext").addEventListener("click", () => lbGec(1));
  lightbox.addEventListener("click", e => { if (e.target === lightbox) lbKapat(); });
  document.addEventListener("keydown", e => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") lbKapat();
    else if (e.key === "ArrowLeft") lbGec(-1);
    else if (e.key === "ArrowRight") lbGec(1);
  });
  // Telefonda parmakla kaydırarak geçiş
  let dokunX = null;
  lightbox.addEventListener("touchstart", e => { dokunX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", e => {
    if (dokunX === null) return;
    const fark = e.changedTouches[0].clientX - dokunX;
    if (Math.abs(fark) > 50) lbGec(fark < 0 ? 1 : -1);
    dokunX = null;
  });

  // Mobil menü
  const header = $("#header"), menuToggle = $("#menuToggle"), nav = $("#nav");
  const menuAyarla = acik => {
    nav.classList.toggle("open", acik);
    menuToggle.classList.toggle("open", acik);
    header.classList.toggle("menu-open", acik);
    menuToggle.setAttribute("aria-expanded", acik);
    document.body.style.overflow = acik ? "hidden" : "";
  };
  menuToggle.addEventListener("click", () => menuAyarla(!nav.classList.contains("open")));
  nav.addEventListener("click", e => { if (e.target.tagName === "A") menuAyarla(false); });

  // Kaydırma: menü rengi + aktif bölüm
  const navLinkleri = [...nav.querySelectorAll("a[href^='#']")];
  const bolumler = navLinkleri.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const kaydirma = () => {
    header.classList.toggle("scrolled", window.scrollY > window.innerHeight * 0.8);
    let aktif = null;
    bolumler.forEach(b => { if (b.getBoundingClientRect().top < 140) aktif = b.id; });
    navLinkleri.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + aktif));
  };
  window.addEventListener("scroll", kaydirma, { passive: true });
  kaydirma();

  // Form → WhatsApp
  $("#contactForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const mesaj = `Merhaba, web sitenizden yazıyorum.\nAd Soyad: ${f.get("ad")}\nTelefon: ${f.get("tel")}\nÜrün: ${f.get("urun")}\nMesaj: ${f.get("mesaj") || "-"}`;
    window.open(waLink(mesaj), "_blank", "noopener");
  });
}

baslat();
