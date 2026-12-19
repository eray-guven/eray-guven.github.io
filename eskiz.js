/* ESKİZ DEFTERİ: yeni çizim eklemek için dosyayı eskizler/ klasörüne koyup aşağıya bir satır yazın.
   Örnek: { src: "eskizler/zombi-kafa.jpg", ad: "Zombi Kafa", tur: "KARALAMA" }, */
const ESKIZLER = [
  { src: "eskizler/portre.jpg?v=2", tur: "ÇİZİM" },
  { src: "eskizler/goz.jpg", tur: "ÇİZİM" },
  { src: "eskizler/mecha-konsept.jpg", tur: "KONSEPT" },
  { src: "eskizler/ucurum-yaratigi.jpg", tur: "KARALAMA" },
  { src: "eskizler/dinozor.jpg", tur: "ÇİZİM" },
  { src: "eskizler/ejderha.jpg", tur: "ÇİZİM" },
  { src: "eskizler/timsah.jpg", tur: "ÇİZİM" },
  { src: "eskizler/orman-yaratigi.jpg", tur: "ÇİZİM" },
  { src: "eskizler/yaratik-eskizleri.jpg", tur: "KARALAMA" },
  { src: "eskizler/fire-and-bone-poster-bulanik.jpg", tur: "ÇİZİM" },
  { src: "eskizler/fire-and-bone-logo-bulanik.jpg", tur: "KONSEPT" },
];

(() => {
  const box = document.getElementById("sketchBox");
  if (!box) return;
  const track = box.querySelector(".sketch-stack"), no = box.querySelector(".sketch-no");
  // Çizimler 1. sayfadan başlayarak yerleşir; boş kalan sayfalarda "Yakında" görünümü durur
  ESKIZLER.forEach((w, i) => {
    let card = track.children[i];
    if (!card) { card = track.lastElementChild.cloneNode(true); track.append(card); }
    const art = card.querySelector(".store-item__art"), img = new Image();
    img.src = w.src; img.alt = w.ad || "Eskiz"; img.loading = "lazy"; img.draggable = false;
    art.replaceChildren(img);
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
  function fill(step) {
    const copy = cards[at].cloneNode(true);
    copy.querySelectorAll("img").forEach((im) => { im.loading = "eager"; });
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
    el.addEventListener("pointerdown", (e) => { downX = e.target.closest("button") ? null : e.clientX; });
    el.addEventListener("pointercancel", () => { downX = null; });
    el.addEventListener("pointerup", (e) => {
      if (downX === null) return;
      const dx = e.clientX - downX; downX = null;
      if (Math.abs(dx) > 40) go(1); else tap(e.target);
    });
  }
  touch(track, openLens);
  const inspecting = () => !!document.querySelector("#inspect.is-open");
  touch(lens, (target) => {
    const img = target.closest(".store-item__art img");
    if (!img || !window.__openInspect) return closeLens();
    window.__openInspect({ src: img.getAttribute("src"), alt: img.alt, title: tr("İNCELEYİCİ // ESKİZ"), label: tr("Eskiz inceleyici") });
  });
  // inceleyici kapanınca büyük sayfa açık: arka plan yine kaymasın
  const box2 = document.getElementById("inspect");
  if (box2) new MutationObserver(() => { if (!inspecting() && lens.classList.contains("is-open")) document.body.style.overflow = "hidden"; }).observe(box2, { attributes: true, attributeFilter: ["class"] });
  track.addEventListener("wheel", onWheel, { passive: false });
  lens.addEventListener("wheel", onWheel, { passive: false });
  lens.querySelector(".sketch-lens__x").addEventListener("click", closeLens);
  lens.querySelector(".store-nav--prev").addEventListener("click", () => go(-1));
  lens.querySelector(".store-nav--next").addEventListener("click", () => go(1));
  addEventListener("keydown", (e) => {
    if (!lens.classList.contains("is-open") || inspecting()) return; // inceleyici açıkken tuşlar onun
    if (e.key === "Escape") closeLens();
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
  }, true);
  addEventListener("resize", () => { if (lens.classList.contains("is-open")) fill(0); });

  box.querySelector(".store-nav--prev").addEventListener("click", () => go(-1));
  box.querySelector(".store-nav--next").addEventListener("click", () => go(1));
  paint();
})();
