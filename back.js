/* Telefonda geri hareketi / geri tuşu: açık pencere varsa siteden çıkmak yerine onu kapatır. */
(() => {
  const q = (s) => document.querySelector(s);
  // En üstteki pencere önce yazılı: [açık mı?, kapatma düğmesi, kaç adım]
  const layers = [
    ["#inspect", "[data-inspect-close]"],
    ["#sketchZoom", ".sketch-lens__x"],
    ["#tkDeck", "#tkDeck [data-tk-close]"],
    ["#ueDeck", "#ueDeck [data-tk-close]"],
    ["#gpGallery", "[data-gp-close]"],
    ["#alfabe", "[data-alf-close]"],
    ["#projectModal", "[data-close-modal]"],
  ];
  const isOpen = (s) => !!q(s) && q(s).classList.contains("is-open");
  const inProject = () => isOpen("#gpGallery") && !q("#gpGallery").classList.contains("is-folder"); // galeride 2. adım
  const depth = () => layers.filter(([s]) => isOpen(s)).length + (inProject() ? 1 : 0);

  let pushed = 0, ignore = false;
  function sync() {
    // üstte pencere açıkken arkadaki sayfanın animasyonları duraklar (style.css: html.is-ust-acik) → video/animasyon kasmaz
    document.documentElement.classList.toggle("is-ust-acik", layers.some(([s]) => isOpen(s)));
    if (ignore) return;
    const d = depth();
    while (pushed < d) history.pushState({ layer: ++pushed }, "");
    if (pushed > d) { const n = pushed - d; pushed = d; ignore = true; history.go(-n); } // çarpıyla kapatıldı
  }
  addEventListener("popstate", () => {
    if (ignore) { ignore = false; sync(); return; }
    if (!pushed) { // pencere yok: menüden gidilen bir bölüm varsa önceki konuma dön, yoksa tarayıcı normal davranır (siteden çıkar)
      if (navY.length) scrollTo({ top: navY.pop(), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      return;
    }
    pushed--;
    const top = layers.find(([s]) => isOpen(s));
    if (!top) return;
    const btn = q(top[0] === "#gpGallery" && inProject() ? "[data-gp-back]" : top[1]);
    // ESC ile kapatırken çıkan "kapanma" sesi geri hareketinde de çalsın (programla tıklama sessizdir)
    if (window.__sfx) window.__sfx.play("close");
    if (btn) btn.click();
  });
  // Menü / bağlantıyla başka bölüme gidilince eski konum kaydedilir; geri hareketi o konuma döndürür
  const navY = [];
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !e.isTrusted || a.getAttribute("href").length < 2 || pushed) return;
    const id = a.getAttribute("href").slice(1), t = document.getElementById(id);
    if (!t || Math.abs(t.getBoundingClientRect().top - 12) < 80) return; // zaten orada
    if (navY.length >= 20) { navY.shift(); }
    navY.push(scrollY);
    history.pushState({ nav: navY.length }, "");
  });
  const watch = new MutationObserver(sync);
  layers.forEach(([s]) => { if (q(s)) watch.observe(q(s), { attributes: true, attributeFilter: ["class"] }); });
})();
