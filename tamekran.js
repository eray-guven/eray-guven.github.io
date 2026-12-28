/* ==========================================================================
   VİDEO OYNATICI (tamekran.js) — tarayıcının oynatıcısı yerine sitenin tasarımında kontroller
   --------------------------------------------------------------------------
   - controls'lu her video (sonradan eklenenler ve controls'u sonradan açılanlar dahil) bir .vp kabına alınır,
     tarayıcının kontrolleri kapatılır, yerine: oynat/duraklat · süre · ilerleme çubuğu · ses · tam ekran.
   - Tam ekranda kap (video + kontroller) tam ekran olur; sol üstte soluk "ESC · Tam ekrandan çık" ipucu
     açılışta ve tuşa basınca / fare kıpırdayınca / dokununca belirir. Dokunmatikte ipucu çıkış düğmesidir.
   - Oynarken bir süre dokunulmazsa kontroller gizlenir.
   - Kısayollar (oynatıcı seçiliyken): boşluk/K oynat · ← → 5 sn · ↑ ↓ ses · M sessiz · F tam ekran.
   - iPhone'da tam ekran düğmesi videonun kendi tam ekranını açar (orada kap tam ekran olamıyor).
   ========================================================================== */
(() => {
  const tr = (s) => (window.I18N ? window.I18N.T(s) : s);
  const kapTamEkran = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const tamEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const gir = (el) => (el.requestFullscreen ? el.requestFullscreen() : el.webkitRequestFullscreen());
  const cik = () => (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen());
  const dokunmatik = () => matchMedia("(pointer: coarse)").matches;
  const sure = (s) => {
    if (!isFinite(s) || s < 0) s = 0;
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60);
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0");
  };
  const IK = {
    oynat: '<path d="M8 5.5v13l11-6.5z"/>',
    dur: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>',
    ses: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="vp__dalga" d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11"/>',
    sessiz: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="vp__dalga" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>',
    tam: '<path class="vp__cizgi" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    kucuk: '<path class="vp__cizgi" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  };
  // bazı cihazlarda (iPhone) video ses düzeyi koddan değiştirilemez: orada yalnızca sessiz aç/kapa
  const SES_AYAR = (() => { try { const a = document.createElement("video"); a.volume = 0.5; return a.volume === 0.5; } catch (e) { return false; } })();
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg>`;

  function hazirla(v) {
    if (v.dataset.vp || !v.controls) return;
    v.dataset.vp = "1";
    v.controls = false; v.removeAttribute("controls");
    v.disablePictureInPicture = false;

    const kap = document.createElement("div");
    kap.className = "vp"; kap.tabIndex = -1;
    kap.innerHTML = `
      <div class="vp__bar">
        <button type="button" class="vp__btn vp__play"></button>
        <span class="vp__time"><b>0:00</b> / <i>0:00</i></span>
        <div class="vp__seek"><span class="vp__buf"></span><span class="vp__fill"></span>
          <input class="vp__range" type="range" min="0" max="1000" step="1" value="0"></div>
        <div class="vp__ses">
          <button type="button" class="vp__btn vp__mute"></button>
          <div class="vp__panel"><input class="vp__vol" type="range" min="0" max="1" step="0.05" value="1"><span class="vp__yuzde">100%</span></div>
        </div>
        <button type="button" class="vp__btn vp__fs"></button>
      </div>
      <button type="button" class="vp__orta"></button>
      <button type="button" class="vp__esc"></button>`;
    v.before(kap); kap.prepend(v);
    const q = (s) => kap.querySelector(s);
    const bPlay = q(".vp__play"), bMute = q(".vp__mute"), bFs = q(".vp__fs"), bEsc = q(".vp__esc"), bOrta = q(".vp__orta");
    const tNow = q(".vp__time b"), tAll = q(".vp__time i"), rSeek = q(".vp__range"), rVol = q(".vp__vol");
    const fill = q(".vp__fill"), buf = q(".vp__buf"), sesKutu = q(".vp__ses"), yuzde = q(".vp__yuzde");
    // sesi olmayan video (data-sessiz): ses düğmesi pasif, üstüne gelince "Bu videoda ses yok"
    const sesYok = v.hasAttribute("data-sessiz");
    kap.classList.toggle("is-sessiz", sesYok);

    const tam = () => tamEl() === kap;
    function yaz() {
      const oyn = !v.paused && !v.ended;
      bPlay.innerHTML = svg(oyn ? "dur" : "oynat"); bPlay.setAttribute("aria-label", tr(oyn ? "Duraklat" : "Oynat"));
      const sessiz = sesYok || v.muted || v.volume === 0;
      bMute.innerHTML = svg(sessiz ? "sessiz" : "ses");
      bMute.setAttribute("aria-label", tr(sesYok ? "Bu videoda ses yok" : sessiz ? "Sesi aç" : "Sesi kapat"));
      bMute.title = sesYok ? tr("Bu videoda ses yok") : "";
      bMute.disabled = sesYok;
      const sv = v.muted ? 0 : v.volume;
      rVol.style.setProperty("--v", sv * 100 + "%"); yuzde.textContent = Math.round(sv * 100) + "%";
      bFs.innerHTML = svg(tam() ? "kucuk" : "tam"); bFs.setAttribute("aria-label", tr(tam() ? "Tam ekrandan çık" : "Tam ekran"));
      rSeek.setAttribute("aria-label", tr("Video konumu")); rVol.setAttribute("aria-label", tr("Ses düzeyi"));
      bEsc.innerHTML = dokunmatik() ? "✕ <span></span>" : "<b>ESC</b> <span></span>";
      bEsc.querySelector("span").textContent = tr("Tam ekrandan çık");
      rVol.value = v.muted ? 0 : v.volume;
      kap.classList.toggle("is-playing", oyn);
      bOrta.innerHTML = svg("oynat"); bOrta.setAttribute("aria-label", tr("Oynat")); bOrta.tabIndex = oyn ? -1 : 0;
    }
    let surukle = false;
    // Performans: her karede DEĞİL, yalnızca video zamanı güncellenince (sn'de ~4 kez) çalışır ve yalnızca
    // değişen şeyi yazar. Çubuk dolgusu width yerine transform ile (sayfayı yeniden yerleştirmez); arada
    // CSS geçişi (transition) akıcı ilerletir. Her karede yazmak videoyu kasıyordu.
    let sonNow = "", sonAll = "", sonP = -1, sonB = -1;
    function ilerleme() {
      const d = v.duration || 0, p = d ? v.currentTime / d : 0;
      if (!surukle) rSeek.value = Math.round(p * 1000);
      const fp = surukle ? rSeek.value / 1000 : p;
      if (Math.abs(fp - sonP) > 0.0002) { sonP = fp; fill.style.transform = `scaleX(${fp.toFixed(5)})`; }
      const n = sure(surukle ? fp * d : v.currentTime), a = sure(d);
      if (n !== sonNow) tNow.textContent = sonNow = n;
      if (a !== sonAll) tAll.textContent = sonAll = a;
      let b = 0; for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + 0.5) b = Math.max(b, v.buffered.end(i));
      const bp = d ? b / d : 0;
      if (Math.abs(bp - sonB) > 0.002) { sonB = bp; buf.style.transform = `scaleX(${bp.toFixed(4)})`; }
    }
    ["play", "pause", "ended", "volumechange"].forEach((t) => v.addEventListener(t, () => { yaz(); uyan(); }));
    ["timeupdate", "durationchange", "progress", "loadedmetadata", "seeked"].forEach((t) => v.addEventListener(t, ilerleme));

    // kontrollerin gizlenmesi: oynarken 2.5 sn hareketsizlikte
    let bos = 0;
    function uyan() {
      kap.classList.remove("is-idle"); clearTimeout(bos);
      if (tam()) kap.classList.add("is-ipucu");
      bos = setTimeout(() => { sesKutu.classList.remove("is-acik"); if (!v.paused && !surukle && !kap.contains(document.activeElement && document.activeElement.closest(".vp__bar"))) kap.classList.add("is-idle"); kap.classList.remove("is-ipucu"); }, 2500);
    }
    kap.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") uyan(); });
    kap.addEventListener("pointerleave", () => { if (!v.paused && !tam()) { clearTimeout(bos); kap.classList.add("is-idle"); } });

    const oynatDurdur = () => { if (v.paused || v.ended) v.play().catch(() => {}); else v.pause(); };
    bPlay.addEventListener("click", oynatDurdur);
    // ortadaki saydam büyük oynat düğmesi (video duraklatılmışken görünür)
    bOrta.addEventListener("click", () => { oynatDurdur(); uyan(); });
    // videoya tıklama: farede oynat/duraklat; dokunmatikte kontroller gizliyse önce onları gösterir
    v.addEventListener("click", (e) => {
      if (e.pointerType === "touch" || (dokunmatik() && !e.pointerType)) { if (kap.classList.contains("is-idle")) { uyan(); return; } }
      oynatDurdur(); uyan();
    });
    v.addEventListener("dblclick", (e) => { e.preventDefault(); tamEkran(); });

    rSeek.addEventListener("input", () => { surukle = true; kap.classList.add("is-surukle"); ilerleme(); uyan(); });
    rSeek.addEventListener("change", () => { if (v.duration) v.currentTime = (rSeek.value / 1000) * v.duration; surukle = false; kap.classList.remove("is-surukle"); ilerleme(); });
    rVol.addEventListener("input", () => { v.volume = +rVol.value; v.muted = v.volume === 0; uyan(); });
    const sessizDegis = () => { if (v.muted || v.volume === 0) { v.muted = false; if (v.volume === 0) v.volume = 0.6; } else v.muted = true; };
    // farede: ses düğmesi sessize alır/açar, yanındaki kaydırıcı her zaman görünür.
    // dokunmatikte: ses düğmesi kaydırıcılı küçük bir panel açar (panelde yüzde yazar); panel açıkken düğmeye
    // tekrar basmak sessize alır/açar. Ses düzeyi değiştirilemeyen cihazlarda (iPhone) düğme doğrudan sessize alır.
    bMute.addEventListener("click", () => {
      if (sesYok) return;
      if (dokunmatik() && SES_AYAR && !sesKutu.classList.contains("is-acik")) { sesKutu.classList.add("is-acik"); uyan(); return; }
      sessizDegis(); uyan();
    });
    addEventListener("pointerdown", (e) => { if (!sesKutu.contains(e.target)) sesKutu.classList.remove("is-acik"); }, true);

    function tamEkran() {
      if (tam()) { cik(); return; }
      if (kapTamEkran) Promise.resolve(gir(kap)).catch(() => {});
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); // iPhone
    }
    bFs.addEventListener("click", tamEkran);
    bEsc.addEventListener("click", () => { if (tam()) cik(); });
    const fsDegisti = () => { yaz(); if (tam()) { kap.classList.add("is-ipucu"); uyan(); kap.focus({ preventScroll: true }); } else kap.classList.remove("is-ipucu"); };
    document.addEventListener("fullscreenchange", fsDegisti);
    document.addEventListener("webkitfullscreenchange", fsDegisti);

    // kısayollar: oynatıcı seçiliyken; sunum/galeri ok tuşları tetiklenmesin
    kap.addEventListener("keydown", (e) => {
      if (e.target === rSeek || e.target === rVol) { if (e.key.startsWith("Arrow")) { e.stopPropagation(); } return; }
      const k = e.key.toLowerCase(); let ok = true;
      if (k === " " || k === "k") { if (e.target.tagName === "BUTTON" && k === " ") return; oynatDurdur(); }
      else if (k === "arrowright") v.currentTime = Math.min(v.duration || 0, v.currentTime + 5);
      else if (k === "arrowleft") v.currentTime = Math.max(0, v.currentTime - 5);
      else if (k === "arrowup" && !sesYok) { v.muted = false; v.volume = Math.min(1, v.volume + 0.1); }
      else if (k === "arrowdown" && !sesYok) v.volume = Math.max(0, v.volume - 0.1);
      else if (k === "m") bMute.click();
      else if (k === "f") tamEkran();
      else ok = false;
      if (ok) { e.preventDefault(); e.stopPropagation(); uyan(); }
    });
    ["keydown", "pointerdown"].forEach((t) => addEventListener(t, () => { if (tam()) uyan(); }, { passive: true }));
    document.addEventListener("langchange", yaz);
    yaz(); ilerleme();
  }

  // tam ekrandayken Esc yalnızca tam ekrandan çıkarsın; arkadaki sunum/galeri penceresi kapanmasın
  addEventListener("keydown", (e) => {
    const t = tamEl();
    if (e.key !== "Escape" || !t || !t.classList || !t.classList.contains("vp")) return;
    e.preventDefault(); e.stopImmediatePropagation(); cik();
  }, true);

  document.querySelectorAll("video[controls]").forEach(hazirla);
  // sonradan eklenen videolar (proje galerisi, oyun fragmanları) ve controls'u sonradan açılanlar
  new MutationObserver((ms) => ms.forEach((m) => {
    if (m.type === "attributes") { if (m.target.tagName === "VIDEO") hazirla(m.target); return; }
    m.addedNodes.forEach((n) => {
      if (n.nodeType !== 1) return;
      if (n.tagName === "VIDEO") hazirla(n); else if (n.querySelectorAll) n.querySelectorAll("video").forEach(hazirla);
    });
  })).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["controls"] });
})();
