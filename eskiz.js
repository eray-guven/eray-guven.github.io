/* ESKİZ DEFTERİ: yeni çizim eklemek için dosyayı eskizler/ klasörüne koyup aşağıya bir satır yazın.
   Örnek: { src: "eskizler/zombi-kafa.jpg", ad: "Zombi Kafa", tur: "KARALAMA" }, */
const ESKIZLER = [
  // Etkileşimli sayfa: noktalara dokununca aynı portre farklı renklerle belirir (renkler = noktaların rengi)
  { renkler: ["eskizler/portre-renk-7.jpg", "eskizler/portre-renk-8.jpg", "eskizler/portre-renk-6.jpg"],
    nokta: [["#4c6e5e", "#beaf8e"], ["#c63836", "#cab393"], ["#9b9b9b", "#799394"]], tur: "RENK DENEMESİ" },
  { src: "eskizler/goz.jpg", tur: "ÇİZİM" },
  { src: "eskizler/mecha-konsept.jpg", tur: "KONSEPT" },
  // Kaydırmalı sayfa: karsi = [soldaki eskiz, sağdaki final] (iki görsel aynı ölçüde olmalı) · net = yaklaşınca yüklenen büyük boyları
  { karsi: ["eskizler/yilan-yili-eskiz.jpg?v=2", "eskizler/yilan-yili-final.jpg"], net: ["eskizler/buyuk/yilan-yili-eskiz.webp", "eskizler/buyuk/yilan-yili-final.webp"], ad2: "Yılan Yılı takvim afişi", etiket: "ESKİZ", oran: "1000/1420", tur: "AFİŞ · YILAN YILI TAKVİMİ" },
  { karsi: ["eskizler/at-yili-eskiz.jpg?v=2", "eskizler/at-yili-final.jpg"], net: ["eskizler/buyuk/at-yili-eskiz.webp", "eskizler/buyuk/at-yili-final.webp"], ad2: "At Yılı takvim afişi", etiket: "ESKİZ", oran: "1000/1421", tur: "AFİŞ · AT YILI TAKVİMİ" },
  { src: "eskizler/ucurum-yaratigi.jpg", tur: "KARALAMA" },
  { src: "eskizler/dinozor.jpg", tur: "ÇİZİM" },
  { src: "eskizler/ejderha.jpg", tur: "ÇİZİM" },
  { src: "eskizler/timsah.jpg", tur: "ÇİZİM" },
  { src: "eskizler/orman-yaratigi.jpg", tur: "ÇİZİM" },
  { src: "eskizler/yaratik-eskizleri.jpg", tur: "KARALAMA" },
  { karsi: ["eskizler/fire-and-bone-taslak-bulanik.jpg", "eskizler/fire-and-bone-final-bulanik.jpg"], ad2: "Oyun posteri", etiket: "TASLAK", etiketY: "21%", oran: "1000/1415", tur: "OYUN POSTERİ" },
  { renkler: ["eskizler/fire-and-bone-logo-bulanik.jpg", "eskizler/logo-1-bulanik.jpg", "eskizler/logo-2-bulanik.jpg"], ad2: "Logo tasarımı",
    nokta: [["#8d8682", "#d9b978"], ["#ffffff", "#111111"], ["#111111", "#ffffff"]], tur: "LOGO TASARIMI" },
];

(() => {
  const box = document.getElementById("sketchBox");
  if (!box) return;
  const track = box.querySelector(".sketch-stack"), no = box.querySelector(".sketch-no");
  const gecisli = []; // geçişli sayfalar (renk denemesi, logo): { card, n: resim sayısı, at: görünen, oto: kendiliğinden döner mi }
  // Çizimler 1. sayfadan başlayarak yerleşir; boş kalan sayfalarda "Yakında" görünümü durur
  ESKIZLER.forEach((w, i) => {
    let card = track.children[i];
    if (!card) { card = track.lastElementChild.cloneNode(true); track.append(card); }
    const art = card.querySelector(".store-item__art");
    if (w.renkler) { // renk denemesi sayfası: üst üste resimler + renk noktaları
      const imgs = w.renkler.map((s, k) => { const im = new Image(); im.src = s; im.alt = (w.ad2 || "Portre, renk denemesi") + " " + (k + 1); im.loading = "lazy"; im.draggable = false; im.className = "renk-img" + (k === 0 ? " is-on" : ""); return im; });
      const dots = document.createElement("div"); dots.className = "sketch-dots"; dots.setAttribute("role", "group");
      w.nokta.forEach((c, k) => { const b = document.createElement("button"); b.type = "button"; b.dataset.k = k; b.style.setProperty("--c", c[0]); b.style.setProperty("--c2", c[1]); b.className = k === 0 ? "is-on" : ""; b.setAttribute("aria-label", (w.ad2 ? "Tasarım " : "Renk ") + (k + 1)); dots.append(b); });
      art.replaceChildren(...imgs, dots); // noktalar resmin altında, ortada (resim noktalara yer bırakmak için biraz küçülür)
      card.dataset.gecis = gecisli.length; gecisli.push({ card, n: imgs.length, at: 0, oto: true });
    } else if (w.karsi) { // sürükleyince eskizden finale geçen sayfa
      const c = document.createElement("div"); c.className = "sketch-cmp"; c.style.setProperty("--ar", w.oran); if (w.etiketY) c.style.setProperty("--lbl", w.etiketY);
      const im = (s, alt) => { const x = new Image(); x.src = s; x.alt = alt; x.loading = "lazy"; x.draggable = false; return x; };
      c.append(im(w.karsi[1], w.ad2 + ", final"), im(w.karsi[0], w.ad2 + ", eskiz"));
      if (w.net) [...c.querySelectorAll("img")].forEach((x, k) => { x.dataset.net = w.net[1 - k]; });
      c.insertAdjacentHTML("beforeend", `<span class="tk-compare__lbl tk-compare__lbl--l mono" data-tur="${w.etiket}"></span><span class="tk-compare__lbl tk-compare__lbl--r mono" data-tur="FİNAL"></span><span class="tk-compare__handle" aria-hidden="true"></span><input type="range" min="0" max="100" value="50" aria-label="Eskiz ve final karşılaştırma">`);
      art.replaceChildren(c);
    } else {
      const img = new Image();
      img.src = w.src; img.alt = w.ad || "Eskiz"; img.loading = "lazy"; img.draggable = false;
      art.replaceChildren(img);
    }
    card.querySelector(".store-item__cat").dataset.tur = w.tur || "ÇİZİM"; // yazısı aşağıda, seçili dile göre
    if (w.ad) { const t = document.createElement("h3"); t.textContent = w.ad; card.querySelector(".store-item__cat").after(t); } // adı varsa yazılır
    card.querySelector(".store-item__foot").hidden = true;
  });
  const cards = [...track.children], n = cards.length;
  // bu yazılar sonradan eklendiği için dil değişimini kendimiz uygularız
  const tr = (s) => (window.I18N ? window.I18N.T(s) : s);
  const writeKinds = () => track.querySelectorAll("[data-tur]").forEach((el) => { el.textContent = tr(el.dataset.tur); });
  writeKinds();
  document.addEventListener("langchange", writeKinds);
  cards.forEach((c, i) => { // köşedeki küçük sayfa numarası
    const num = document.createElement("span");
    num.className = "sketch-num mono"; num.textContent = "— " + (i + 1) + " —";
    c.append(num);
  });
  let at = 0, downX = null;

  // Geçişli sayfalar: seçili resim hem defterdeki sayfada hem büyütülmüş kopyada gösterilir
  function gecisGoster(i, k) {
    gecisli[i].at = k;
    [track, lens].forEach((root) => root.querySelectorAll('[data-gecis="' + i + '"]').forEach((c) => {
      c.querySelectorAll(".renk-img").forEach((im, j) => im.classList.toggle("is-on", j === k));
      c.querySelectorAll(".sketch-dots button").forEach((b, j) => b.classList.toggle("is-on", j === k));
    }));
  }
  function gecisTikla(e) {
    const b = e.target.closest(".sketch-dots button");
    if (!b) return;
    const i = Number(b.closest("[data-gecis]").dataset.gecis);
    gecisli[i].oto = false; // seçim yapılınca kendiliğinden dönme durur
    gecisGoster(i, Number(b.dataset.k));
  }
  // sayfa önde ve ekranda iken resimler yavaşça kendiliğinden döner (hareketi azalt ayarında dönmez)
  if (gecisli.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => {
    const i = gecisli.findIndex((g) => g.oto && g.card.classList.contains("is-top"));
    if (document.hidden || i < 0) return;
    const r = gecisli[i].card.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    gecisGoster(i, (gecisli[i].at + 1) % gecisli[i].n);
  }, 2200);

  // Sayfalar üst üste: geçilenler sola uçar, sıradakiler altta hafif kaymış durur
  function paint(animate = true) {
    cards.forEach((c, i) => {
      const d = i - at, gone = d < 0;
      const changed = gone !== c.classList.contains("is-gone");
      c.classList.toggle("is-gone", gone);
      if (changed) c.classList.toggle("is-still", !animate); // animasyonsuz geçişte sayfalar topluca uçmasın
      if (!animate) c.classList.remove("is-back");
      else if (changed) c.classList.toggle("is-back", !gone);
      c.style.setProperty("--d", Math.min(Math.max(d, 0), 3));
      c.style.zIndex = n - i;
      c.classList.toggle("is-top", d === 0);
      c.classList.toggle("is-off", d > 3);
      c.inert = d !== 0;
    });
    no.textContent = (at + 1) + " / " + n;
  }
  // Sayfa çevirme sesi: üstteki SES düğmesi kapalıysa çalmaz. Daha kısık/yüksek için volume'u değiştirin (0 - 1)
  const flip = new Audio("eskizler/sayfa.mp3?v=2");
  flip.preload = "auto"; flip.volume = 1;
  function flipSound() {
    if (window.__sfx && !window.__sfx.on) return;
    flip.currentTime = 0;
    flip.play().catch(() => {}); // ziyaretçi henüz hiçbir yere tıklamadıysa tarayıcı ses çalmaz
  }
  // Her geçiş bitmeden yenisi başlamaz: tekerlek hızlı çevrilse de sayfalar tek tek ilerler
  let busyUntil = 0;
  function go(step) {
    if (performance.now() < busyUntil) return;
    busyUntil = performance.now() + 600;
    flipSound();
    const last = cards[n - 1];
    const toFirst = step > 0 && at === n - 1, toLast = step < 0 && at === 0;
    at = (at + step + n) % n;
    if (toFirst) { // son sayfa da diğerleri gibi uçar, altında 1. sayfa hazır bekler
      paint(false);
      last.style.zIndex = n + 1;
      last.classList.add("is-out");
      setTimeout(() => { last.classList.remove("is-out"); last.style.zIndex = 1; }, 560);
    } else if (toLast) { // son sayfa soldan gelip 1. sayfanın üstüne konur
      last.classList.remove("is-off");
      last.style.setProperty("--d", 0);
      last.style.zIndex = n + 1;
      last.classList.add("is-back");
      setTimeout(() => { paint(false); }, 520);
    } else paint();
    no.textContent = (at + 1) + " / " + n;
    if (lens.classList.contains("is-open")) fill(step);
  }

  // Büyütme: panelin ölçüsü değişmez, sayfanın bir kopyası ekrana doğru öne gelir
  const lens = document.createElement("div");
  lens.id = "sketchZoom"; lens.className = "sketch-lens";
  lens.setAttribute("role", "dialog"); lens.setAttribute("aria-modal", "true"); lens.setAttribute("aria-label", "Eskiz Defteri"); lens.setAttribute("aria-hidden", "true");
  lens.innerHTML = '<button class="chip is-on sketch-lens__x" type="button" aria-label="Kapat">ESC ✕</button><div class="sketch-stack"></div>' +
    '<button class="store-nav store-nav--prev" type="button" aria-label="Önceki sayfa">‹</button><button class="store-nav store-nav--next" type="button" aria-label="Sonraki sayfa">›</button>';
  document.body.append(lens);
  const stage = lens.querySelector(".sketch-stack");
  function fit() {
    const page = stage.lastElementChild;
    if (!page) return;
    const k = Math.min((innerWidth - 24) / page.offsetWidth, (innerHeight - 156) / page.offsetHeight);
    stage.style.setProperty("--k", k);
  }
  const netler = {}; // büyük boylar bir kez, yalnızca sayfa büyütülünce yüklenir
  const netYukle = (s) => netler[s] || (netler[s] = (() => { const x = new Image(); x.src = s; return x.decode().then(() => s, () => { delete netler[s]; return null; }); })());
  function fill(step) {
    const copy = cards[at].cloneNode(true);
    copy.querySelectorAll("img").forEach((im) => {
      im.loading = "eager";
      if (im.dataset.net) netYukle(im.dataset.net).then((s) => { if (s) im.src = s; }); // büyük sayfada net boyu gelir
    });
    copy.inert = false; copy.removeAttribute("style"); copy.classList.remove("is-back", "is-gone", "is-off", "is-out");
    stage.style.width = cards[at].offsetWidth + "px";
    const old = step ? stage.lastElementChild : null; // en üstteki eski sayfa
    [...stage.children].forEach((c) => { if (c !== old) c.remove(); });
    if (step > 0 && old) { // eski sayfa üstte kalıp sola uçar, yenisi altından çıkar
      old.classList.remove("is-prev"); old.classList.add("is-out");
      old.addEventListener("animationend", () => old.remove(), { once: true });
      stage.prepend(copy);
    } else if (step < 0 && old) { // yeni sayfa soldan gelip eskinin üstüne konur
      copy.classList.add("is-prev");
      copy.addEventListener("animationend", () => old.remove(), { once: true });
      stage.append(copy);
    } else stage.replaceChildren(copy);
    fit();
  }
  function openLens() {
    fill(0);
    lens.classList.add("is-open"); lens.setAttribute("aria-hidden", "false");
    box.classList.add("is-hidden"); // arkadaki defter büyükken görünmesin
    document.body.style.overflow = "hidden";
    lens.querySelector(".sketch-lens__x").focus({ preventScroll: true });
  }
  function closeLens() {
    if (!lens.classList.contains("is-open")) return;
    lens.classList.remove("is-open"); lens.setAttribute("aria-hidden", "true");
    box.classList.remove("is-hidden");
    document.body.style.overflow = "";
  }
  function onWheel(e) {
    if (e.ctrlKey) return; // tarayıcı yakınlaştırması
    e.preventDefault();
    if (Math.abs(e.deltaY) < 8) return;
    go(e.deltaY > 0 ? 1 : -1);
  }
  // yana kaydır: sonraki sayfa · bas: büyüt / kapat
  function touch(el, tap) {
    let cmp = null, surdu = false; // cmp: sürüklenen eskiz/final karşılaştırması
    const ayarla = (c, v) => { v = Math.max(0, Math.min(100, v)); c.style.setProperty("--x", v + "%"); c.querySelector("input").value = v; };
    el.addEventListener("input", (e) => { const c = e.target.closest(".sketch-cmp"); if (c) ayarla(c, Number(e.target.value)); });
    el.addEventListener("pointerdown", (e) => { downX = e.target.closest("button") ? null : e.clientX; cmp = e.target.closest(".sketch-cmp"); surdu = false; });
    el.addEventListener("pointermove", (e) => {
      if (!cmp || downX === null) return;
      if (!surdu) { if (Math.abs(e.clientX - downX) < 5) return; surdu = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} }
      const r = cmp.getBoundingClientRect(); ayarla(cmp, (e.clientX - r.left) / r.width * 100);
    });
    el.addEventListener("pointercancel", () => { downX = null; cmp = null; });
    el.addEventListener("pointerup", (e) => {
      cmp = null;
      if (surdu) { surdu = false; downX = null; return; } // karşılaştırma sürüklendi: sayfa çevrilmez, büyümez
      if (downX === null) return;
      const dx = e.clientX - downX; downX = null;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); else tap(e.target); // sola kaydır: sonraki · sağa kaydır: önceki
    });
  }
  touch(track, openLens);
  const inspecting = () => !!document.querySelector("#inspect.is-open");
  touch(lens, (target) => {
    const img = target.closest(".store-item__art img");
    if (!img || !window.__openInspect) return closeLens();
    const ac = (src) => window.__openInspect({ src, alt: img.alt, title: tr("İNCELEYİCİ // ESKİZ"), label: tr("Eskiz inceleyici") });
    if (!img.dataset.net) return ac(img.getAttribute("src"));
    netYukle(img.dataset.net).then((s) => { if (lens.classList.contains("is-open") && img.isConnected && !inspecting()) ac(s || img.getAttribute("src")); });
  });
  // inceleyici kapanınca büyük sayfa açık: arka plan yine kaymasın
  const box2 = document.getElementById("inspect");
  if (box2) new MutationObserver(() => { if (!inspecting() && lens.classList.contains("is-open")) document.body.style.overflow = "hidden"; }).observe(box2, { attributes: true, attributeFilter: ["class"] });
  track.addEventListener("click", gecisTikla);
  lens.addEventListener("click", gecisTikla);
  track.addEventListener("wheel", onWheel, { passive: false });
  lens.addEventListener("wheel", onWheel, { passive: false });
  lens.querySelector(".sketch-lens__x").addEventListener("click", closeLens);
  lens.querySelector(".store-nav--prev").addEventListener("click", () => go(-1));
  lens.querySelector(".store-nav--next").addEventListener("click", () => go(1));
  addEventListener("keydown", (e) => {
    if (!lens.classList.contains("is-open") || inspecting()) return; // inceleyici açıkken tuşlar onun
    if (e.key === "Escape") closeLens();
    else if (e.target.matches && e.target.matches(".sketch-cmp input")) return; // oklar karşılaştırma çizgisini oynatır
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
  }, true);
  addEventListener("resize", () => { if (lens.classList.contains("is-open")) fill(0); });

  box.querySelector(".store-nav--prev").addEventListener("click", () => go(-1));
  box.querySelector(".store-nav--next").addEventListener("click", () => go(1));
  paint();
})();
