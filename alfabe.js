/* ALFABE PENCERESİ: Projeler'deki alfabe kartına basınca açılır. Ziyaretçi yazar, yazı Eray'ın harfleriyle görünür.
   Harfler: alfabe/harf/a.webp … z.webp. Alfabe 26 harf: Ç Ğ İ Ö Ş Ü yazılırsa C G I O S U görünür. */
(() => {
  const EN_COK = 16, ACILIS = "ERAY GUVEN";
  const ASAMALAR = [ // tasarım aşamaları (not: görselin açıklaması): yeni görsel eklemek için dosya adını listeye yazın
    { ad: "ESKİZ", not: "Kâğıt üzerinde harf eskizleri", img: ["1-eskiz-1", "1-eskiz-2", "1-eskiz-3", "1-eskiz-4", "1-eskiz-5", "1-eskiz-6"] },
    { ad: "DİJİTAL", not: "İlk dijital çizimler", img: ["2-dijital"] },
    { ad: "SADELEŞTİRME", not: "Sadeleştirme", img: ["3-sade"] },
    { ad: "SİYAH BEYAZ", not: "Siyah beyaz", img: ["4-siyah-beyaz"] },
    { ad: "RENK", not: "Renk denemeleri", img: ["5-renk-1", "5-renk-2"] },
    { ad: "FİNAL", not: "26 harfin toplu hâli", img: ["6-toplu"] },
  ];
  const root = document.getElementById("alfabe");
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const tr = (s) => (window.I18N ? window.I18N.T(s) : s);
  const ekran = $(".alf-stage"), satir = $(".alf-line"), tuslar = $(".alf-keys");
  // harf: [genişlik, yükseklik, gövde üstü, gövde altı]. Gövdeler eşit boyda çizilir; kablo, dişli gibi parçalar taşabilir
  const olcu = { A: [288, 345, 40, 344], B: [226, 332, 0, 331], C: [268, 324, 15, 322], D: [271, 324, 12, 323], E: [259, 325, 22, 325], F: [261, 340, 38, 340], G: [257, 314, 0, 309], H: [268, 323, 15, 322], I: [137, 323, 10, 323], J: [175, 323, 18, 322], K: [309, 304, 2, 303], L: [249, 323, 8, 312], M: [351, 310, 58, 309], N: [259, 301, 10, 300], O: [299, 297, 0, 297], P: [216, 316, 8, 316], Q: [302, 304, 8, 295], R: [204, 314, 12, 313], S: [166, 317, 0, 316], T: [390, 314, 14, 313], U: [260, 303, 0, 303], V: [316, 289, 14, 288], W: [342, 300, 20, 300], X: [290, 303, 8, 302], Y: [234, 339, 35, 338], Z: [313, 313, 30, 306] };
  const KERN = { AY: .2, YA: .14, AV: .12, VA: .12, AW: .1, WA: .1, AT: .1, TA: .1, LY: .16, LT: .14, LV: .12, LW: .1 };
  function harfEl(h) {
    const [w, y, ust, alt] = olcu[h], g = alt - ust;
    const el = document.createElement("span");
    el.className = "alf-l"; el.style.setProperty("--w", w / g); el.style.setProperty("--y", y / g); el.style.setProperty("--alt", (y - alt) / g);
    el.innerHTML = `<img src="alfabe/harf/${h.toLowerCase()}.webp" alt="" width="${w}" height="${y}" draggable="false">`;
    return el;
  }

  /* ---- yazı alanı ---- */
  let yazi = ACILIS, ornek = true; // ornek: ilk tuşta silinen açılış yazısı
  function sigdir() { // harfler alana sığan en büyük boyda durur
    satir.classList.remove("is-bol");
    if (enBuyuk() < 46) { satir.classList.add("is-bol"); enBuyuk(); } // tek satırda çok küçülüyorsa böl
  }
  function enBuyuk() {
    let a = 8, b = 230;
    const W = ekran.clientWidth - 32, H = ekran.clientHeight - 24;
    if (W <= 0) return b;
    while (b - a > 1) {
      const m = (a + b) / 2; satir.style.setProperty("--h", m + "px");
      const tasma = satir.scrollWidth > W + 1 || satir.offsetHeight > H || [...satir.children].some((k) => k.offsetWidth > W);
      if (tasma) b = m; else a = m;
    }
    satir.style.setProperty("--h", a + "px");
    return a;
  }
  function ciz(yeni) { // yeni: yalnızca son harf "yerine oturur"
    satir.replaceChildren();
    let sira = 0;
    yazi.split(" ").forEach((kelime) => {
      if (!kelime) return;
      const k = document.createElement("span"); k.className = "alf-word";
      [...kelime].forEach((h, i) => { const el = harfEl(h);
        // harf çifti boşluğu (kerning): eğik/açık kenarlı harfler (A, Y, V, W, T, L) yan yana gelince çok uzak durmasın
        const kp = KERN[(kelime[i - 1] || "") + h]; if (kp) el.style.marginLeft = `calc(var(--h) * ${-kp})`; el.style.animationDelay = yeni ? "0s" : sira++ * 0.05 + "s"; if (yeni) el.classList.add("is-still"); k.append(el); });
      satir.append(k);
    });
    if (yeni === "ekle") { const son = satir.querySelectorAll(".alf-l"); if (son.length) son[son.length - 1].classList.remove("is-still"); }
    satir.setAttribute("aria-label", yazi || tr("Boş"));
    $(".alf-hint").hidden = !!yazi;
    $(".alf-count").textContent = (ornek ? 0 : yazi.length) + " / " + EN_COK;
    sigdir();
  }
  function bas(t) {
    if (t === "sil") { yazi = ornek ? "" : yazi.slice(0, -1); ornek = false; return ciz("sil"); }
    if (t === "temizle") { yazi = ""; ornek = false; return ciz("sil"); }
    if (ornek) { yazi = ""; ornek = false; }
    if (t === " " && (!yazi || yazi.endsWith(" "))) return ciz("sil");
    if (yazi.length >= EN_COK) { ekran.classList.remove("is-dolu"); void ekran.offsetWidth; ekran.classList.add("is-dolu"); return; }
    yazi += t; ciz(t === " " ? "sil" : "ekle");
  }

  /* ---- ekrandaki klavye ---- */
  const tus = (t, sinif, ic, etiket) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "alf-key " + (sinif || ""); b.dataset.t = t;
    if (etiket) b.dataset.etiket = etiket; else b.setAttribute("aria-label", t);
    b.append(...ic); return b;
  };
  const harfTus = (h) => { const y = document.createElement("b"); y.className = "mono"; y.textContent = h; const el = harfEl(h); return tus(h, "", [el, y]); };
  function klavyeKur() {
  ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].forEach((sira) => {
    const r = document.createElement("div"); r.className = "alf-row"; r.append(...[...sira].map((h) => harfTus(h))); tuslar.append(r);
  });
  const kontrol = document.createElement("div"); kontrol.className = "alf-row";
  const yaziTus = (t, s, metin, etiket) => { const y = document.createElement("span"); y.className = "mono"; y.dataset.metin = metin; return tus(t, s, [y], etiket); };
  kontrol.append(yaziTus("temizle", "alf-key--yazi", "TEMİZLE", "Yazıyı temizle"), yaziTus(" ", "alf-key--bosluk", "BOŞLUK", "Boşluk"), yaziTus("sil", "alf-key--yazi", "⌫ SİL", "Son harfi sil"));
  tuslar.append(kontrol);
  }
  tuslar.addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) bas(b.dataset.t); });

  /* ---- bilgisayar klavyesi: yazma sekmesi açıkken çalışır ---- */
  addEventListener("keydown", (e) => {
    if (!acik() || document.querySelector("#inspect.is-open")) return;
    if (e.key === "Escape") { e.preventDefault(); return kapat(); }
    if (e.ctrlKey || e.metaKey || e.altKey || $(".alf-play").hidden) return;
    let t = null;
    if (e.key === "Backspace") t = "sil";
    else if (e.key === " ") t = " ";
    else if ([...e.key].length === 1) {
      t = e.key.toUpperCase().normalize("NFD")[0]; // ş, ğ, é gibi harfler: işaretsiz hâli
      if (!olcu[t]) return;
    }
    if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation(); // boşluk tuşu sayfanın oynatma kısayolunu tetiklemesin
    bas(t);
    if (window.__sfx) window.__sfx.play("click");
    const b = [...tuslar.querySelectorAll("[data-t]")].find((x) => x.dataset.t === t);
    if (b) { b.classList.add("is-down"); setTimeout(() => b.classList.remove("is-down"), 130); }
  }, true);

  /* ---- renk seçimi ---- */
  $(".alf-inks").addEventListener("click", (e) => {
    const b = e.target.closest("[data-renk]"); if (!b) return;
    ekran.dataset.renk = b.dataset.renk;
    root.querySelectorAll("[data-renk].alf-ink").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
  });

  /* ---- tasarım aşamaları ---- */
  const sekme = $(".alf-weeks"), galeri = $(".alf-shots");
  let asama = 0;
  ASAMALAR.forEach((h, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.dataset.i = i; sekme.append(b); });
  function asamaGoster(i) {
    asama = i; const h = ASAMALAR[i];
    [...sekme.children].forEach((b, k) => { b.classList.toggle("is-on", k === i); b.setAttribute("aria-pressed", String(k === i)); });
    galeri.replaceChildren(...h.img.map((ad, k) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "alf-shot";
      const im = new Image(); im.src = "alfabe/" + ad + ".jpg?v=2"; im.loading = "lazy"; im.draggable = false; im.alt = tr(h.ad) + ": " + tr(h.not) + (h.img.length > 1 ? " " + (k + 1) : "");
      im.addEventListener("load", () => b.style.setProperty("--ar", im.naturalWidth / im.naturalHeight));
      b.append(im);
      b.insertAdjacentHTML("beforeend", '<svg class="alf-zoom" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/></svg>');
      b.addEventListener("click", () => yakin(k));
      return b;
    }));
    galeri.scrollLeft = 0;
  }
  // yakından bakış: büyük boyu (alfabe/buyuk) hazır olunca açılır. Tüm aşamaların görselleri tek sıra:
  // inceleyicide sağa/sola kaydırınca (ya da ok/← →) sıradaki görsele, aşama bitince sonraki aşamaya geçer.
  const SIRA = () => ASAMALAR.flatMap((h, ai) => h.img.map((ad, k) => ({ ad, ai, k, n: h.img.length })));
  let yakinNo = 0;
  async function yakin(k, ai = asama) {
    const sira = SIRA(), i = sira.findIndex((q) => q.ai === ai && q.k === k);
    if (i < 0) return;
    const no = ++yakinNo, q = sira[i], h = ASAMALAR[q.ai];
    const buyuk = new Image(); buyuk.src = "alfabe/buyuk/" + q.ad + ".webp?v=2";
    let src = buyuk.getAttribute("src");
    try { await buyuk.decode(); } catch (x) { src = "alfabe/" + q.ad + ".jpg?v=2"; }
    if (no !== yakinNo || !acik() || !window.__openInspect) return;
    if (q.ai !== asama) asamaGoster(q.ai); // arkadaki galeri de o aşamaya geçsin
    window.__openInspect({
      src, alt: tr(h.ad) + ": " + tr(h.not) + (q.n > 1 ? " " + (q.k + 1) : ""),
      title: tr("İNCELEYİCİ // ALFABE") + " · " + tr(h.ad), label: tr("Alfabe inceleyici"),
      count: (i + 1) + " / " + sira.length,
      nav: (d) => { const j = (i + d + sira.length) % sira.length; yakin(sira[j].k, sira[j].ai); },
    });
  }
  sekme.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) asamaGoster(Number(b.dataset.i)); });

  function dil() {
    root.querySelectorAll("[data-metin]").forEach((x) => { x.textContent = tr(x.dataset.metin); });
    root.querySelectorAll("[data-etiket]").forEach((x) => x.setAttribute("aria-label", tr(x.dataset.etiket)));
    [...sekme.children].forEach((b, i) => { b.innerHTML = `<i>0${i + 1}</i>`; b.append(tr(ASAMALAR[i].ad)); });
    asamaGoster(asama);
  }
  document.addEventListener("langchange", () => { if (kuruldu) dil(); });

  /* ---- pencere: içerik ilk açılışta hazırlanır, sayfa açılışını yavaşlatmaz ---- */
  let kuruldu = false, sonOdak = null;
  const acik = () => root.classList.contains("is-open");
  function bolum(ad) {
    root.querySelectorAll("[data-alf-pane]").forEach((p) => { p.hidden = p.dataset.alfPane !== ad; });
    root.querySelectorAll("[data-alf-tab]").forEach((b) => { const on = b.dataset.alfTab === ad; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on)); });
  }
  function ac() {
    if (!kuruldu) { kuruldu = true; klavyeKur(); dil(); new ResizeObserver(sigdir).observe(ekran); }
    sonOdak = document.activeElement;
    yazi = ACILIS; ornek = true; bolum("yaz");
    root.classList.add("is-open"); root.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    ciz(); root.focus({ preventScroll: true });
  }
  function kapat() {
    root.classList.remove("is-open"); root.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (sonOdak) sonOdak.focus({ preventScroll: true });
  }
  document.querySelectorAll("[data-alf-open]").forEach((k) => k.addEventListener("click", ac));
  $("[data-alf-close]").addEventListener("click", kapat);
  $(".alf-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-alf-tab]"); if (b) bolum(b.dataset.alfTab); });
  // inceleyici kapanınca pencere hâlâ açık: arka plan kaymasın
  const ince = document.getElementById("inspect");
  if (ince) new MutationObserver(() => { if (acik() && !ince.classList.contains("is-open")) document.body.style.overflow = "hidden"; }).observe(ince, { attributes: true, attributeFilter: ["class"] });
})();
