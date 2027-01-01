/* ==========================================================================
   ERAY GÜVEN · Portfolio Interactive Engine (main.js)
   ========================================================================== */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad = (n, l = 4) => String(Math.max(0, Math.round(n))).padStart(l, "0");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  document.documentElement.classList.add("js");
  // Dil (lang.js): T("Türkçe metin") → seçili dildeki karşılığı · L("türkçe", "english") → seçili olan
  const I18 = window.I18N || { lang: "tr", T: (s) => s, L: (a) => a };
  const T = (s) => I18.T(s), L = (tr, en) => I18.L(tr, en);
  const onLang = (fn) => document.addEventListener("langchange", fn);

  /* ------------------------------------------------------------------------
1. BOOT + LOADER
     ------------------------------------------------------------------------ */
  // Sayfa her açıldığında/yenilendiğinde en üstten (giriş) başlasın:
  // tarayıcının kaydırma hatırlamasını kapat, adresteki #bölüm ekini temizle
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  scrollTo(0, 0);
  addEventListener("load", () => scrollTo(0, 0));

  /* Görsel/video koruması (caydırıcı): sağ tık menüsü ve sürükleyip bırakma kapalı. */
  ["contextmenu", "dragstart"].forEach((type) => addEventListener(type, (e) => {
    if (e.target.closest && e.target.closest("img, video, svg image, .hero__render-stage, .shot__media")) e.preventDefault();
  }, true));

  const loader = $("#loader");
  const onReady = [];

  let loaderDone = false;
  function finishLoader() {
    if (!loader || loaderDone) return;
    loaderDone = true;
    loader.classList.add("is-done");
    setTimeout(() => loader.remove(), 800);
    onReady.forEach((fn) => fn());
  }

  if (reduced || !loader) {
    if (loader) loader.remove();
    setTimeout(() => onReady.forEach((fn) => fn()), 30);
  } else {
    // Logo, su halkalarının içinden aşağıdan yukarı yükselir; sayaç yüzde
    const lf = $("#loaderFrame"), lb = $("#loaderBar"), rise = $(".loader__arm");
    // önce yalnızca su kıpırdar (WAIT), sonra kol yükselir
    // Dijital izler: rozetin kenarından dışa doğru devre hatları (arka plandaki kablo ağı gibi:
    // düz koşar, 45° döner, ucunda halka). Yükleme ilerledikçe her hat kendi sırasıyla uzar.
    const traces = [];
    (() => {
      const ld = $("#loader"), badge = $("#loaderBar");
      if (!ld || !badge) return;
      // innerWidth kaydırma çubuğunu da sayar; SVG ise loader'ın gerçek genişliğinde çizilir.
      // Fark olursa çizim küçülüp kayar ve hatlar halkaların üstüne biner → loader ölçüsünü kullan
      const NS = "http://www.w3.org/2000/svg", W = ld.clientWidth, H = ld.clientHeight;
      const b = badge.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2, R0 = b.width / 2 * (172 / 170); // dış yayın (r=163) biraz dışından başla
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "loader__traces"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const rnd = (a, c) => a + (c - a) * Math.random();
      const N = W < 600 ? 10 : 16;
      for (let i = 0; i < N; i++) {
        // hatlar rozetin her yönüne eşit aralıkla dağılır
        const a = ((i + 0.5) / N) * Math.PI * 2 + rnd(-0.1, 0.1);
        let x = cx + Math.cos(a) * R0, y = cy + Math.sin(a) * R0;
        const pts = [[x, y]];
        // 1) 45°'ye yuvarlanmış dışa doğru yön
        const s = Math.round(a / (Math.PI / 4)) * (Math.PI / 4);
        let dx = Math.round(Math.cos(s)), dy = Math.round(Math.sin(s));
        // ekranın içinde kal: hat, kenarlara 18px'ten fazla yaklaşmayacak kadar kısaltılır
        const M = 18;
        const go = (len) => {
          if (dx > 0) len = Math.min(len, W - M - x); else if (dx < 0) len = Math.min(len, x - M);
          if (dy > 0) len = Math.min(len, H - M - y); else if (dy < 0) len = Math.min(len, y - M);
          len = Math.max(len, 0); x += dx * len; y += dy * len; pts.push([x, y]);
        };
        // çapraz yöndekiler biraz daha uzun çaprazda kalır
        go(dx && dy ? rnd(30, 60) : rnd(18, 46));
        // 2) en yakın eksene dön (yatay/dikey), uzun koş
        if (dx && dy) { if (Math.abs(Math.cos(a)) > Math.abs(Math.sin(a))) dy = 0; else dx = 0; }
        go(rnd(50, 170));
        // 3) bazen 45° pahla kıvrılıp tekrar düz devam et
        if (Math.random() < 0.6) {
          const side = Math.random() < 0.5 ? 1 : -1;
          const ox = dx, oy = dy;
          dx = ox || side; dy = oy || side; go(rnd(14, 30) / 1.414);
          dx = ox; dy = oy; go(rnd(30, 120));
        }
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L"));
        path.setAttribute("pathLength", "100");
        const end = document.createElementNS(NS, "circle");
        end.setAttribute("cx", x.toFixed(1)); end.setAttribute("cy", y.toFixed(1)); end.setAttribute("r", "3.5");
        // 4 renk, sırayla: mercan, turuncu, şeftali + "Güven" yazısının koyu dış hattı
        const COLS = ["#f0535a", "#ff6a13", "#f3a482", "#2b2623"];
        const col = COLS[i % COLS.length];
        path.style.stroke = col; end.style.stroke = col;
        svg.append(path, end);
        traces.push({ path, end, s: rnd(0.05, 0.45), d: rnd(0.35, 0.5) });
      }
      ld.prepend(svg);
    })();
    let t0 = 0; const dur = 2300, WAIT = 0.24; // t0: ilk kare çizilince başlar (sayfa betiği çalışırken donan süre yükleme çubuğundan sayılmasın)
    // yavaş başlayıp hızlanan yükseliş (%80'de biraz yukarı taşar), sonra yerine oturur
    const ease = (x) => x < 0.8 ? 1.04 * (0.5 - 0.5 * Math.cos(Math.PI * x / 0.8)) : 1.04 - 0.04 * ((x - 0.8) / 0.2);
    // İlerleme kare kare birikir; tek karede en fazla 34 ms sayılır. Telefon sayfayı yerleştirirken bir kare
    // uzun sürerse çizgi/kol ileri SIÇRAMAZ, kaldığı yerden akıcı devam eder (kasma hissi olmaz).
    let prog = 0, tl = 0;
    const tick = (t) => {
      if (!t0) t0 = t;
      prog += Math.min(34, tl ? t - tl : 0); tl = t;
      const p = clamp(prog / dur, 0, 1), e = ease(clamp((p - WAIT) / (1 - WAIT), 0, 1));
      if (lf) lf.textContent = String(Math.round(p * 100)).padStart(3, "0") + "%";
      if (lb) lb.style.setProperty("--lp", p.toFixed(4)); // dış çizgi (ve ucundaki nokta) saat yönünde dolar
      traces.forEach((tr) => { // devre hatları uzar; hat bitince ucundaki halka belirir
        const q = clamp((p - tr.s) / tr.d, 0, 1);
        tr.path.style.strokeDashoffset = (100 * (1 - q)).toFixed(2);
        tr.end.classList.toggle("is-on", q >= 1);
      });
      if (rise) rise.style.setProperty("--p", e.toFixed(4));
      if (loaderDone) return;
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(finishLoader, 280); // kol yerine oturduktan sonra kısa bir duruş
    };
    requestAnimationFrame(tick);
    // Açılış sırasında ekrana dokunulursa / tıklanırsa / kaydırılırsa / tuşa basılırsa animasyon beklemeden biter
    const skip = () => { finishLoader(); ["pointerdown", "touchstart", "wheel", "keydown"].forEach((t) => removeEventListener(t, skip, true)); };
    ["pointerdown", "touchstart", "wheel", "keydown"].forEach((t) => addEventListener(t, skip, { capture: true, passive: true }));
  }

  /* ------------------------------------------------------------------------
2. TOP BAR + MOBILE MENU
     ------------------------------------------------------------------------ */
  const top = $("#top"), nav = $("#nav"), menuBtn = $("#menuBtn");
  const setMenu = (open) => {
    if (!nav || !top || !menuBtn) return;
    nav.classList.toggle("is-open", open);
    top.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  if (menuBtn) menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));

  /* ------------------------------------------------------------------------
3. REVEALS + COUNTERS
     ------------------------------------------------------------------------ */
  const counters = new WeakSet();
  function runCounter(el) {
    if (counters.has(el)) return;
    counters.add(el);
    const to = +el.dataset.count, from = +(el.dataset.from || 0);
    if (reduced) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1200;
    const step = (t) => {
      const p = clamp((t - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(lerp(from, to, e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function startReveals() {
    const io = new IntersectionObserver((entries) => {
      let i = 0;
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        el.style.setProperty("--d", (i++ * 0.06).toFixed(2) + "s");
        el.classList.add("in");
        $$("[data-count]", el).forEach(runCounter);
        io.unobserve(el);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    $$(".reveal").forEach((el) => io.observe(el));
  }
  onReady.push(startReveals);

  /* ------------------------------------------------------------------------
4. SMOOTH ANCHORS & SPRING LETTERS
     ------------------------------------------------------------------------ */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    setMenu(false);
    stopPlay();
    const y = id === "hero" ? 0 : target.getBoundingClientRect().top + scrollY - 12;
    scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  });

  const springs = (() => {
    let chars = [];
    const split = (el) => { // harfleri ayr\u0131 span'lere b\u00F6l (dil de\u011Fi\u015Fince yeniden)
      if (el.dataset.src == null) el.dataset.src = el.textContent.trim();
      chars = chars.filter((c) => !el.contains(c.el));
      el.textContent = "";
      [...T(el.dataset.src)].forEach((ch) => {
        const s = document.createElement("span");
        s.className = "spring-ch";
        s.textContent = ch === " " ? "\u00A0" : ch;
        el.appendChild(s);
        chars.push({ el: s, y: 0, vy: 0, r: 0, vr: 0 });
      });
    };
    $$("[data-spring]").forEach(split);
    onLang(() => $$("[data-spring]").forEach((el) => { if (T(el.dataset.src) !== el.textContent) split(el); }));

    // Oynar harfler = müzik aleti (marimba gibi): soldan sağa her harf bir üst nota.
    // Aynı başlıktaki tüm harfler tek dizi sayılır ("Eray Güven" boyunca yükselen bir gam).
    let noteCh = null, noteT = 0;
    $$("[data-spring]").forEach((el) => el.addEventListener("pointerover", (e) => {
      const ch = e.target.closest(".spring-ch");
      if (!ch || ch === noteCh || !ch.textContent.trim()) return;
      noteCh = ch;
      const now = performance.now(); if (now - noteT < 70) return; noteT = now; // çok hızlı geçişte yığılmasın
      const all = [...(ch.closest("h1, h2") || el).querySelectorAll(".spring-ch")].filter((c) => c.textContent.trim());
      if (window.__sfx) window.__sfx.play("note", all.indexOf(ch));
    }));
    $$("[data-spring]").forEach((el) => el.addEventListener("pointerleave", () => { noteCh = null; }));
    // Dokunmatik: parmak harflerin üstünden kayarken de her yeni harf notasını çalar (melodi duyulsun).
    // (pointerover parmakta yalnızca dokunulan ilk harfte gelir; bu yüzden parmağın altındaki harfe bakılır)
    addEventListener("touchmove", (e) => {
      const p = e.touches[0]; if (!p) return;
      const at = document.elementFromPoint(p.clientX, p.clientY);
      const ch = at && at.closest && at.closest("[data-spring] .spring-ch");
      if (!ch || ch === noteCh || !ch.textContent.trim()) { if (!ch) noteCh = null; return; }
      noteCh = ch;
      const now = performance.now(); if (now - noteT < 70) return; noteT = now;
      const all = [...(ch.closest("h1, h2") || ch.closest("[data-spring]")).querySelectorAll(".spring-ch")].filter((c) => c.textContent.trim());
      if (window.__sfx) window.__sfx.play("note", all.indexOf(ch));
    }, { passive: true });
    addEventListener("touchend", () => { noteCh = null; }, { passive: true });

    // "Güven": aynı anda yalnızca bir harf turuncu dolsun
    $$(".line--outline").forEach((line) => {
      let lit = null;
      line.addEventListener("pointerover", (e) => {
        // parmakla dokunmada renk değişmesin (dokunuşta tek harf yanıp kalıyordu); fare ve kalemde kalsın
        if (e.pointerType === "touch") return;
        const ch = e.target.closest(".spring-ch");
        if (!ch || ch === lit) return;
        if (lit) lit.classList.remove("is-lit");
        lit = ch;
        ch.classList.add("is-lit");
      });
      line.addEventListener("pointerleave", () => {
        if (lit) lit.classList.remove("is-lit");
        lit = null;
      });
    });

    let running = false, last = { x: 0, y: 0 }, prevT = 0, acc = 0;
    function loop(now) {
      let energy = 0;
      acc += Math.min(0.1, (now - (prevT || now)) / 1000);
      prevT = now;
      let steps = 0;
      while (acc >= 1 / 60 && steps < 8) {
        acc -= 1 / 60;
        steps++;
        for (const c of chars) {
          c.vy += -c.y * 0.12; c.vy *= 0.8; c.y += c.vy;
          c.vr += -c.r * 0.1; c.vr *= 0.82; c.r += c.vr;
        }
      }
      for (const c of chars) {
        const st = clamp(Math.abs(c.vy) * 0.012, 0, 0.25);
        c.el.style.transform = `translateY(${c.y.toFixed(2)}px) rotate(${c.r.toFixed(2)}deg) scale(${(1 - st * 0.5).toFixed(3)}, ${(1 + st).toFixed(3)})`;
        energy += Math.abs(c.y) + Math.abs(c.vy) + Math.abs(c.r) + Math.abs(c.vr);
      }
      if (energy > 0.05) requestAnimationFrame(loop);
      else { running = false; prevT = 0; acc = 0; chars.forEach((c) => (c.el.style.transform = "")); }
    }
    const kick = () => { if (!running) { running = true; prevT = 0; requestAnimationFrame(loop); } };

    // fare: imleç harflerin yanından geçince yaylanırlar · dokunmatik: parmak harflerin üstünden kayınca ya da dokununca
    const poke = (x, y, dx, dy) => {
        let hit = false;
        for (const c of chars) {
          const r = c.el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) continue;
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          const d = Math.hypot(x - cx, y - cy), R = Math.max(85, r.height * 0.7);
          if (d < R) {
            const f = 1 - d / R;
            c.vy += clamp(dy, -40, 40) * 0.35 * f;
            c.vr += clamp(dx, -40, 40) * 0.18 * f;
            hit = true;
          }
        }
        if (hit) kick();
    };
    if (!reduced && finePointer) {
      addEventListener("pointermove", (e) => {
        const dx = e.clientX - last.x, dy = e.clientY - last.y;
        last = { x: e.clientX, y: e.clientY };
        if (Math.abs(dx) + Math.abs(dy) < 1) return;
        poke(e.clientX, e.clientY, dx, dy);
      }, { passive: true });
    }
    if (!reduced) {
      // dokunmatik: kaydırmayı engellemez (pasif dinleyici); parmak kaydıkça harfler sallanır
      let tl = null;
      addEventListener("touchstart", (e) => {
        const p = e.touches[0]; if (!p) return;
        tl = { x: p.clientX, y: p.clientY };
        // harfe dokununca küçük bir zıplama
        const ch = e.target.closest && e.target.closest(".spring-ch");
        const c = ch && chars.find((q) => q.el === ch);
        if (c) { c.vy -= 9; c.vr += (Math.random() < 0.5 ? -1 : 1) * 5; kick(); }
      }, { passive: true });
      addEventListener("touchmove", (e) => {
        const p = e.touches[0]; if (!p || !tl) return;
        const dx = p.clientX - tl.x, dy = p.clientY - tl.y;
        tl = { x: p.clientX, y: p.clientY };
        if (Math.abs(dx) + Math.abs(dy) >= 1) poke(p.clientX, p.clientY, dx, dy);
      }, { passive: true });
      addEventListener("touchend", () => { tl = null; }, { passive: true });
    }

    function drop() {
      if (reduced) return;
      $$(".hero__title .spring-ch").forEach((s, i) => {
        const c = chars.find((x) => x.el === s);
        if (!c) return;
        c.y = -window.innerHeight * 0.25 - i * 20;
        c.vy = 0;
        c.r = (i % 2 ? 1 : -1) * (6 + i * 1.5);
        s.style.transform = `translateY(${c.y}px)`;
      });
      setTimeout(kick, 50);
    }
    return { drop };
  })();
  onReady.unshift(springs.drop);

  /* Kart önizleme videoları: açılış perdesi bitince ve kart ekranda görününce oynar, çıkınca durur.
     (Telefonda açılış animasyonu sırasında video indirip çözmek animasyonu kasıyordu.) */
  onReady.push(() => {
    const vids = $$("video[data-otomatik]");
    if (!vids.length) return;
    const go = (v) => { v.preload = "auto"; const p = v.play(); if (p) p.catch(() => {}); };
    if (!("IntersectionObserver" in window)) { vids.forEach(go); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? go(e.target) : e.target.pause())), { rootMargin: "200px 0px" });
    vids.forEach((v) => io.observe(v));
  });

  /* ------------------------------------------------------------------------
5. PAGE TIMELINE HUD
     ------------------------------------------------------------------------ */
  // Bölümler oyundaki "stage"ler gibi: alt çubukta her biri bir sequencer şeridi.
  // (başlıklardaki ilerleme ölçeri "037%" kaldırıldı)
  const tb = $("#timebar"), ruler = $("#tbRuler"), head = $("#tbHead"), headNum = $("#tbHeadNum");
  const hudFrame = $("#hudFrame"), hudObj = $("#hudObj");
  const tbFrame = $("#tbFrame"), tbShot = $("#tbShot"), tbKeys = $("#tbKeys");
  const navLinks = $$(".nav a");
  const sections = $$("[data-key]");
  const pad3 = (n) => String(Math.round(n)).padStart(3, "0");
  const stageNo = (i) => String(i).padStart(2, "0");
  const questLabel = (k) => `${T("GÖREV")} ${k.no}`; // tek tip görev etiketi: GÖREV 00 (giriş) … GÖREV 07 · EN: QUEST
  let keys = [], maxScroll = 1;

  function measure() {
    if (!ruler || !tbKeys) return;
    maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    // Bölüm, üst kenarı ekranın %40 hizasına gelince aktif olur (ekranda görünen
    // başlıkla alt çubuk uyumlu gitsin diye).
    const LINE = innerHeight * 0.4;
    keys = sections.map((s, i) => {
      const top = s.getBoundingClientRect().top + scrollY;
      return {
        el: s, name: s.dataset.key, no: stageNo(i), top, mark: "◆",
        p: i === 0 ? 0 : clamp((top - LINE) / maxScroll, 0, 1),
      };
    });
    // sona yakın bölümler aynı noktaya yığılmasın
    for (let i = 1; i < keys.length; i++) keys[i].p = Math.max(keys[i].p, Math.min(1, keys[i - 1].p + 0.01));
    keys.forEach((k, i) => { k.end = keys[i + 1] ? keys[i + 1].p : 1; });
    // Şerit genişlikleri: kısa (sondaki) bölümler de görünsün diye en az %7;
    // oynatma kafası şeritlere göre parça parça eşlenir.
    const ws = keys.map((k) => Math.max(0.1, k.end - k.p)), sum = ws.reduce((a, b) => a + b, 0);
    let acc = 0;
    keys.forEach((k, i) => { k.dl = acc; k.dw = ws[i] / sum; acc += k.dw; });

    tbKeys.innerHTML = "";
    keys.forEach((k) => {
      const b = document.createElement("button");
      b.className = "tb-strip" + (window.__quests && window.__quests.has(keys.indexOf(k)) ? " is-done" : "");
      b.type = "button";
      b.style.left = k.dl * 100 + "%";
      b.style.width = k.dw * 100 + "%";
      b.title = `${questLabel(k)} · ${T(k.name)}`;
      b.innerHTML = `<span class="tb-strip__fill"></span><span class="tb-strip__lbl"><b>${k.no}</b><span>${T(k.name)}</span></span>`;
      b.addEventListener("pointerdown", (e) => e.stopPropagation());
      b.addEventListener("click", () => {
        stopPlay();
        // başlık üst menünün hemen altına gelsin
        const y = k.p ? Math.min(maxScroll, Math.max(k.p * maxScroll + 2, k.top - 80)) : 0;
        scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
      });
      k.btn = b;
      tbKeys.appendChild(b);
    });
    update();
  }

  // sayfa ilerlemesi (0–1) ↔ çubuktaki konum (0–1)
  function toBar(p) {
    for (const k of keys) if (p < k.end || k === keys[keys.length - 1]) {
      const l = k.end > k.p ? clamp((p - k.p) / (k.end - k.p), 0, 1) : 1;
      return k.dl + l * k.dw;
    }
    return p;
  }
  function fromBar(x) {
    for (const k of keys) if (x <= k.dl + k.dw || k === keys[keys.length - 1]) {
      const l = clamp((x - k.dl) / k.dw, 0, 1);
      return k.p + l * (k.end - k.p);
    }
    return x;
  }

  let ticking = false;
  let navLock = false, navIdle = 0; // menü tıklama kilidi (aşağıda)
  function update() {
    ticking = false;
    const p = clamp(scrollY / maxScroll, 0, 1);
    if (head) head.style.left = toBar(p) * 100 + "%";
    if (headNum) headNum.textContent = Math.round(p * 100) + "%";
    if (tbFrame) tbFrame.textContent = pad3(p * 100);
    if (ruler) ruler.setAttribute("aria-valuenow", Math.round(p * 100));

    let cur = keys[0];
    for (const k of keys) {
      if (p + 0.002 >= k.p) cur = k;
      const local = k.end > k.p ? clamp((p - k.p) / (k.end - k.p), 0, 1) : (p >= k.p ? 1 : 0);
      if (k.btn) k.btn.style.setProperty("--f", local.toFixed(4));
    }
    keys.forEach((k) => k.btn && k.btn.classList.toggle("is-cur", k === cur));
    if (cur && tbShot) {
      tbShot.textContent = `${cur.mark} ${questLabel(cur)} · ${T(cur.name)}`;
      if (hudObj) hudObj.textContent = T(cur.name);
      // sol üst HUD: hangi görevde olunduğu (ör. "◆ QUEST 02")
      if (hudFrame) hudFrame.textContent = `${cur.mark} ${questLabel(cur)}`;
      // menüden tıklanıp kayarken aradaki bölümler sırayla yanmasın: hedef kilitliyken dokunma
      if (!navLock) navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + cur.el.id));
    }
  }

  // Menü tıklaması: hedef bağlantı anında seçilir, kaydırma bitene kadar (120 ms hareketsizlik) kilitli kalır
  const releaseNav = () => { navLock = false; update(); };
  navLinks.forEach((a) => a.addEventListener("click", () => {
    navLock = true;
    navLinks.forEach((b) => b.classList.toggle("is-active", b === a));
    clearTimeout(navIdle); navIdle = setTimeout(releaseNav, 400); // kaydırma hiç başlamazsa da kilit açılsın
  }));
  addEventListener("scroll", () => {
    if (navLock) { clearTimeout(navIdle); navIdle = setTimeout(releaseNav, 120); }
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  let mt; addEventListener("resize", () => { clearTimeout(mt); mt = setTimeout(measure, 150); });
  addEventListener("load", measure);
  onLang(measure);
  measure();

  function scrubTo(clientX) {
    const r = ruler.getBoundingClientRect();
    const x = clamp((clientX - r.left) / r.width, 0, 1);
    scrollTo(0, (keys.length ? fromBar(x) : x) * maxScroll);
  }
  if (ruler) {
    ruler.addEventListener("pointerdown", (e) => {
      stopPlay();
      ruler.setPointerCapture(e.pointerId);
      scrubTo(e.clientX);
      const mv = (ev) => scrubTo(ev.clientX);
      const up = () => { ruler.removeEventListener("pointermove", mv); ruler.removeEventListener("pointerup", up); };
      ruler.addEventListener("pointermove", mv);
      ruler.addEventListener("pointerup", up);
    });
  }

  const speeds = [0.5, 1, 2];
  let speedI = 1, playing = false, playPos = 0, playLast = 0;
  const BASE = 130;

  function playLoop(t) {
    if (!playing) return;
    const dt = Math.min(0.05, (t - playLast) / 1000);
    playLast = t;
    if (Math.abs(scrollY - playPos) > 4) playPos = scrollY;
    playPos += BASE * speeds[speedI] * dt;
    if (playPos >= maxScroll) { scrollTo(0, maxScroll); stopPlay(); toast(T("Tüm görevler tamamlandı · %100")); return; }
    scrollTo(0, playPos);
    requestAnimationFrame(playLoop);
  }
  function startPlay() {
    if (playing) return;
    if (scrollY >= maxScroll - 2) scrollTo(0, 0);
    playing = true; playPos = scrollY; playLast = performance.now();
    if (tb) tb.classList.add("is-playing");
    requestAnimationFrame(playLoop);
  }
  function stopPlay() {
    if (!playing) return;
    playing = false;
    if (tb) tb.classList.remove("is-playing");
  }
  if ($("#tbPlay")) $("#tbPlay").addEventListener("click", () => (playing ? stopPlay() : startPlay()));
  if ($("#tbSpeed")) $("#tbSpeed").addEventListener("click", (e) => {
    speedI = (speedI + 1) % speeds.length;
    e.currentTarget.textContent = speeds[speedI] + "×";
  });
  addEventListener("wheel", stopPlay, { passive: true });

  /* ------------------------------------------------------------------------
6. PRODUCTION DOPESHEET
     ------------------------------------------------------------------------ */
  (() => {
    const sheet = $("#sheet");
    if (!sheet) return;
    const ym = (s) => { const [y, m] = s.split("-").map(Number); return y * 12 + (m - 1); };
    const d = new Date(), now = d.getFullYear() * 12 + d.getMonth() + d.getDate() / 31;
    const from = ym(sheet.dataset.from), to = Math.max(ym(sheet.dataset.to), Math.ceil(now) + 2), span = to - from;
    const pct = (m) => ((m - from) / span) * 100;

    const rulerEl = $("#sheetRuler");
    for (let m = Math.ceil(from / 12) * 12; m < to; m += 12) {
      const y = document.createElement("span");
      y.className = "yr"; y.style.left = pct(m) + "%"; y.textContent = "'" + String(m / 12).slice(2);
      rulerEl.appendChild(y);
    }
    $("#sheetNow").style.left = `calc(var(--label-w) + (100% - var(--label-w)) * ${pct(now) / 100})`;

    $$(".track", sheet).forEach((tr, i) => {
      const s = ym(tr.dataset.start), e = tr.dataset.end === "now" ? now : ym(tr.dataset.end) + 1;
      if (tr.dataset.end === "now") tr.classList.add("is-now");
      const bar = $(".track__bar", tr);
      bar.style.setProperty("--s", pct(s) + "%");
      bar.style.setProperty("--w", Math.max(1.2, pct(e) - pct(s)) + "%");
      bar.style.setProperty("--td", (0.15 + i * 0.09).toFixed(2) + "s");

      const body = $(".track__body", tr), inner = document.createElement("div");
      inner.className = "track__inner";
      while (body.firstChild) inner.appendChild(body.firstChild);
      body.appendChild(inner);

      const btn = $(".track__head", tr);
      const toggle = () => {
        const open = !tr.classList.contains("is-open");
        tr.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
        setTimeout(measure, 520);
      };
      // fareli cihazlarda üzerine gelince açılır, çekilince kapanır (tıklama devre dışı); dokunmatikte tıklayınca açılır
      const hoverable = matchMedia("(hover: hover) and (pointer: fine)");
      const setOpen = (open) => {
        if (tr.classList.contains("is-open") === open) return;
        tr.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
        setTimeout(measure, 520);
      };
      // yalnızca soldaki başlığın üzerine gelince açılır; başlık ve açılan yazı dışına çıkınca kapanır (çizelge alanı açmaz)
      const txt = $(".track__body", tr);
      btn.addEventListener("mouseenter", () => { if (hoverable.matches) setOpen(true); });
      [btn, txt].forEach((el) => el.addEventListener("mouseleave", (e) => {
        const to = e.relatedTarget;
        if (hoverable.matches && !(to && (btn.contains(to) || txt.contains(to)))) setOpen(false);
      }));
      const tap = () => { if (!hoverable.matches) toggle(); };
      btn.addEventListener("click", tap);
      $(".track__lane", tr).addEventListener("click", tap);
    });
  })();

  /* ------------------------------------------------------------------------
7a. ARAÇ PANELİ: 5'li puan noktaları (dolu / yarım / boş), CV'deki gibi
     ------------------------------------------------------------------------ */
  $$(".tool[data-level]").forEach((tool, n) => {
    const lv = parseFloat(tool.dataset.level) || 0, box = $(".tool__dots", tool);
    if (!box) return;
    for (let k = 1; k <= 5; k++) {
      const d = document.createElement("i");
      d.className = k <= lv ? "is-full" : (k - 0.5 <= lv ? "is-half" : "");
      d.style.setProperty("--d", (n * 0.06 + k * 0.07).toFixed(2) + "s");
      box.appendChild(d);
    }
  });

  /* ------------------------------------------------------------------------
7b. ARAÇLAR: araç kartları ızgarası (logo + ad + kullanım alanı); tıklanan aracın beceri kartı sağda açılır
    TOOLS listesini düzenleyerek araç/beceri ekleyebilirsin (sıra = ekrandaki sıra).
      cat    : kartta adın altında görünen kısa kullanım alanı
      lv     : "main" ana aracım · "used" projelerde kullandım · "learn" öğreniyorum
      tags   : seviyesiz odak alanları (çubuksuz etiket olarak görünür), ör. ["Anatomi", "Planlama"]
      skills : [ad, seviye, geliştiriyor?]  seviye 6 parçadan dolu olan:
               2 Başlangıç · 3 Başlangıç–Orta · 4 Orta · 5 Orta–İleri · 6 İleri · null = henüz eklenmedi
     ------------------------------------------------------------------------ */
  const LV_TXT = { 1: "Başlangıç", 2: "Başlangıç", 3: "Başlangıç–Orta", 4: "Orta", 5: "Orta–İleri", 6: "İleri" };
  const LV_NAME = { main: "Ana aracım", used: "Projelerde kullandım", learn: "Öğreniyorum" };
  const TOOLS = [
    { id: "blender", name: "Blender", cat: "3D model · animasyon", lv: "main", logo: "icons/blender.svg", bg: "#ea7600", fg: "#fff", note: "Ana 3D aracım: modelleme, doku, rig, animasyon, render ve Grease Pencil.",
      skills: [["Modelleme", 5], ["Texture Paint (UCUPaint)", 4], ["Render (ışık & kamera)", 4], ["Grease Pencil", 4], ["Rig", 3, true], ["Animasyon", 3], ["Shader", 2]] },
    { id: "nomad", name: "Nomad Sculpt", cat: "Dijital heykel", lv: "main", mono: "Ns", bg: "linear-gradient(135deg,#f4b6a6,#a35d8c)", note: "Stilize dijital heykel.", skills: [],
      tags: ["Anatomi", "Stilize karakter", "Form & silüet", "Yüz ve ifade", "Yüzey detayı"] },
    { id: "bambu", name: "Bambu Studio", cat: "3D baskı", lv: "main", logo: "icons/bambulab.svg", bg: "#00ae42", fg: "#fff", note: "Modelleri 3D baskıyla fiziksel ürüne dönüştürüyorum.",
      skills: [["Bambu Studio", 4]],
      tags: ["Ölçülü çalışma", "Baskıya uygun STL", "3D fiziksel çıktı"] },
    { id: "procreate", name: "Procreate", cat: "Çizim · konsept", lv: "used", mono: "Pc", bg: "linear-gradient(135deg,#1d1d1f,#3a3340)", grad: "linear-gradient(135deg,#ffb347,#e8467c 55%,#7a5cff)", note: "Konsept ve eskiz çizimleri.", skills: [["Procreate", 4]],
      tags: ["Concept art", "Fikir geliştirme", "Planlama"] },
    { id: "illustrator", name: "Adobe Illustrator", cat: "Vektör · tipografi", lv: "used", logo: "icons/adobeillustrator.svg", bg: "#330000", fg: "#ff9a00", note: "Çıkartma, vektör ve tipografi.", skills: [["Illustrator", 4]] },
    { id: "audition", name: "Adobe Audition", cat: "Ses düzenleme", lv: "learn", logo: "icons/adobeaudition.svg", bg: "#00005b", fg: "#9999ff", note: "Müzik ve ses düzenleme.", skills: [["Audition", 2]] },
    { id: "substance", name: "Substance Painter", cat: "PBR doku", lv: "learn", mono: "Pt", bg: "linear-gradient(135deg,#12301a,#071a0c)", fg: "#b8f04a", note: "PBR doku boyama.", skills: [["Substance Painter", 2]] },
    { id: "unity", name: "Unity", cat: "Oyun motoru", lv: "learn", logo: "icons/unity.svg", bg: "#222", fg: "#fff", note: "Oyun mekanikleri.", skills: [["Unity", 3]] },
    { id: "unreal", name: "Unreal Engine 5.8", cat: "Oyun motoru · level", lv: "used", logo: "icons/unrealengine.svg", bg: "#0e1128", fg: "#fff", note: "Level design ve sahne kurulumu.", skills: [["Unreal Engine", 3]] },
    // yapay zekâ araçları
    { id: "claude", name: "Claude", cat: "Yapay zekâ · kod & web", lv: "used", logo: "icons/claude.svg", bg: "#f4ede4", fg: "#d97757", note: "Web sitesi geliştirme, kod yazma ve iş akışını hızlandırma.", skills: [] },
    { id: "gemini", name: "Gemini", cat: "Yapay zekâ · araştırma", lv: "used", logo: "icons/gemini.svg", bg: "linear-gradient(135deg,#1c2b5a,#0b1024)", fg: "#8ab4f8", note: "Araştırma, fikir geliştirme ve referans toplama.", skills: [] },
    { id: "meshy", name: "Meshy AI", cat: "Yapay zekâ · 3D taslak", lv: "used", mono: "M", bg: "#111", fg: "#c6f432", note: "Yapay zekâ ile hızlı 3D taslak ve referans model üretimi.", skills: [] },
  ];

  function toolLogo(t, big) {
    const s = document.createElement("span");
    s.className = "tc__logo" + (t.mono ? " tc__logo--mono" : "") + (big ? " tc__logo--big" : "");
    s.style.setProperty("--bg", t.bg);
    if (t.logo) { s.style.setProperty("--logo", `url(${t.logo})`); s.style.setProperty("--fg", t.fg || "#fff"); }
    else {
      const i = document.createElement("i"); i.textContent = t.mono;
      if (t.grad) { i.style.background = t.grad; i.style.webkitBackgroundClip = "text"; i.style.backgroundClip = "text"; i.style.color = "transparent"; }
      else if (t.fg) i.style.color = t.fg;
      s.append(i);
    }
    return s;
  }
  function skillRow(name, lv, grow, n) {
    const li = document.createElement("li"); li.className = "sk";
    const head = document.createElement("div"); head.className = "sk__head";
    const nm = document.createElement("span"); nm.className = "sk__name"; nm.textContent = T(name);
    const tag = document.createElement("span"); tag.className = "sk__lv mono" + (lv ? "" : " is-empty"); tag.textContent = lv ? T(LV_TXT[lv]) : T("Eklenecek");
    head.append(nm, tag);
    if (grow) { const g = document.createElement("span"); g.className = "sk__grow mono"; g.textContent = T("↗ Geliştiriyorum"); head.append(g); }
    const bar = document.createElement("span"); bar.className = "sk__bar";
    bar.setAttribute("role", "img"); bar.setAttribute("aria-label", lv ? T(LV_TXT[lv]) + (grow ? T(", geliştiriyorum") : "") : T("Seviye henüz eklenmedi"));
    for (let k = 1; k <= 6; k++) {
      const c = document.createElement("i");
      if (lv && k <= lv) c.className = "is-on";
      else if (lv && grow && k === lv + 1) c.className = "is-next";
      c.style.setProperty("--d", (n * 0.06 + k * 0.05).toFixed(2) + "s");
      bar.append(c);
    }
    li.append(head, bar);
    return li;
  }

  (() => {
    const rows = $("[data-studio-rows]"), detail = $("[data-studio-detail]");
    if (!rows || !detail) return;
    if ($("#studio") && $("#studio").classList.contains("studio--select")) return; // yeni karakter seçme ekranı aşağıda (7c)
    const chips = {};
    TOOLS.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "tl"; b.dataset.tool = t.id;
      b.setAttribute("aria-pressed", "false");
      const info = document.createElement("span"); info.className = "tl__info";
      const nm = document.createElement("span"); nm.className = "tl__name"; nm.textContent = t.name;
      const cat = document.createElement("span"); cat.className = "tl__cat mono"; cat.textContent = T(t.cat || "");
      const arr = document.createElement("span"); arr.className = "tl__arr"; arr.setAttribute("aria-hidden", "true"); arr.textContent = "→";
      info.append(nm, cat);
      b.append(toolLogo(t), info, arr);
      chips[t.id] = b; b._cat = cat;
      rows.append(b);
    });

    let cur = null;
    function show(id) {
      const t = TOOLS.find((x) => x.id === id);
      if (!t || cur === id) return;
      cur = id;
      Object.entries(chips).forEach(([k, b]) => { b.classList.toggle("is-on", k === id); b.setAttribute("aria-pressed", String(k === id)); });
      detail.innerHTML = "";
      const card = document.createElement("div"); card.className = "sd";
      const head = document.createElement("div"); head.className = "sd__head";
      const ttl = document.createElement("div");
      ttl.innerHTML = `<h3></h3><span class="lv lv--${t.lv}">${T(LV_NAME[t.lv])}</span>`;
      ttl.querySelector("h3").textContent = t.name;
      head.append(toolLogo(t, true), ttl);
      const note = document.createElement("p"); note.className = "sd__note"; note.textContent = T(t.note || "");
      card.append(head, note);
      const rated = (t.skills || []).filter(Array.isArray); // [ad, seviye] → çubuklu satır
      const tags = t.tags || [];                            // seviyesiz odak alanları → etiket
      if (rated.length) {
        const lbl = document.createElement("span"); lbl.className = "sd__lbl mono"; lbl.textContent = T("BECERİ SEVİYELERİ");
        const ul = document.createElement("ul"); ul.className = "sd__skills";
        rated.forEach(([n, lv, grow], k) => ul.append(skillRow(n, lv, grow, k)));
        const sc = document.createElement("div"); sc.className = "sd__scale mono"; sc.innerHTML = ["BAŞLANGIÇ", "ORTA", "İLERİ"].map((x) => `<i>${T(x)}</i>`).join("");
        card.append(lbl, ul, sc);
      }
      if (tags.length) {
        const lbl = document.createElement("span"); lbl.className = "sd__lbl mono"; lbl.textContent = T("ODAK ALANLARI");
        const ul = document.createElement("ul"); ul.className = "sd__tags";
        tags.forEach((n) => { const li = document.createElement("li"); li.textContent = T(n); ul.append(li); });
        card.append(lbl, ul);
      }
      if (!rated.length && !tags.length) {
        const lbl = document.createElement("span"); lbl.className = "sd__lbl mono"; lbl.textContent = T("BECERİ SEVİYELERİ");
        card.append(lbl);
        const em = document.createElement("p"); em.className = "sd__empty"; em.textContent = T("Bu araç için beceri seviyeleri yakında eklenecek.");
        card.append(em);
      }
      detail.append(card);
      requestAnimationFrame(() => card.classList.add("is-in"));
    }
    Object.values(chips).forEach((b) => {
      b.addEventListener("click", () => {
        show(b.dataset.tool);
        // dar ekranda detay kartı listenin altında: görünmüyorsa ona kaydır
        if (innerWidth <= 900) {
          const r = detail.getBoundingClientRect();
          if (r.top > innerHeight - 120 || r.bottom < 0) scrollTo({ top: r.top + scrollY - 80, behavior: reduced ? "auto" : "smooth" }); // üst menünün altında kalsın
        }
      });
    });
    show("blender");
    onLang(() => { // dil değişince: kart alt yazıları + açık detay kartı
      Object.values(chips).forEach((b) => { const t = TOOLS.find((x) => x.id === b.dataset.tool); b._cat.textContent = T(t.cat || ""); });
      const id = cur; cur = null; show(id);
    });
  })();

  /* ------------------------------------------------------------------------
7c. ARAÇ SEÇ — oyunlardaki karakter seçme ekranı gibi
    Solda: büyük eğik ad, kullanım alanı, seviye rozeti, USTALIK yıldızları, not, beceriler
    Ortada: seçilen aracın dev logosu (arkasında dış hatlı ad, altında ışık zemini)
    Solda: kavis çizen eğik karolar (satır = Ana araçlar / Projelerde / Öğreniyorum) · yalnızca yapı alındı, "seç/onayla" yok
    Ok tuşlarıyla gezilir. Eski ızgara yerleşimine dönmek için index.html'de
    #studio'dan "studio--select" sınıfını kaldır.
     ------------------------------------------------------------------------ */
  (() => {
    const studio = $("#studio");
    if (!studio || !studio.classList.contains("studio--select")) return;
    const rows = $("[data-studio-rows]", studio), detail = $("[data-studio-detail]", studio);
    const hero = $("[data-studio-hero]", studio);
    // ustalık yıldızı (5 üzerinden): t.stars varsa o, yoksa seviyeye göre
    const STARS = { main: 4, used: 3, learn: 2 };
    const GROUPS = [["main", "ANA ARAÇLAR"], ["used", "PROJELERDE"], ["learn", "ÖĞRENİYORUM"]];
    const order = GROUPS.flatMap(([lv]) => TOOLS.filter((t) => t.lv === lv));
    const tiles = [];

    /* Karolar: dikey seçici şerit. Seçilen satır ortaya kayar ve önde durur; üstündekiler ve altındakiler
       uzaklaştıkça küçülür ve soluklaşır (data-d = seçilene uzaklık). Sıra: ana araçlar → projelerde → öğreniyorum */
    const COLS = 1; // ↑ ↓ bir satır gezer
    rows.innerHTML = "";
    const track = document.createElement("div"); track.className = "ss-track"; rows.append(track);
    order.forEach((t, k) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "tl ss-tile"; b.dataset.tool = t.id;
      b.setAttribute("aria-pressed", "false");
      b.style.setProperty("--d", (k * 0.03).toFixed(3) + "s");
      const name = document.createElement("span"); name.className = "ss-tile__name"; name.lang = "en"; name.textContent = t.name;
      b.append(toolLogo(t), name);
      tiles.push(b); track.append(b);
    });

    let cur = -1;
    function stars(t) {
      const n = t.stars || STARS[t.lv] || 3;
      return Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? "is-on" : ""}">★</i>`).join("");
    }
    function show(i, focus) {
      if (i < 0 || i >= order.length || i === cur) { if (focus && tiles[i]) tiles[i].focus(); return; }
      cur = i;
      const t = order[i];
      tiles.forEach((b, k) => {
        b.classList.toggle("is-on", k === i); b.setAttribute("aria-pressed", String(k === i));
        b.dataset.d = String(Math.min(Math.abs(k - i), 4)); // 0 = seçili … 4+ = en soluk
      });
      rows.style.setProperty("--cur", i); // şerit seçileni ortaya getirir
      if (focus) tiles[i].focus();
      studio.style.setProperty("--tool-bg", t.bg);
      document.dispatchEvent(new CustomEvent("toolshow", { detail: t.id })); // görev 05 ilerlemesi

      // orta: dev logo
      // (ortadaki dev logo kaldırıldı; data-studio-hero varsa yine doldurulur)
      if (hero) {
        hero.innerHTML = "";
        const plate = document.createElement("div"); plate.className = "ss-hero__plate";
        plate.append(toolLogo(t, true));
        const floor = document.createElement("span"); floor.className = "ss-hero__floor";
        hero.append(plate, floor);
      }

      // sağ: bilgiler — ad, kullanım alanı, tek satırda seviye + yıldızlar, not, beceriler
      detail.innerHTML = "";
      const box = document.createElement("div"); box.className = "ss-info";
      box.innerHTML =
        `<h3 class="ss-info__name" lang="en"></h3>` +
        `<span class="ss-info__cat mono"></span>` +
        `<div class="ss-info__meta"><span class="lv lv--${t.lv}">${T(LV_NAME[t.lv])}</span>` +
        `<span class="ss-stars" title="${T("USTALIK")}" aria-label="${T("USTALIK")} ${t.stars || STARS[t.lv]} / 5">${stars(t)}</span></div>` +
        `<p class="ss-info__note"></p>`;
      box.querySelector(".ss-info__name").textContent = t.name;
      box.querySelector(".ss-info__cat").textContent = T(t.cat || "");
      box.querySelector(".ss-info__note").textContent = T(t.note || "");
      const rated = (t.skills || []).filter(Array.isArray), tags = t.tags || [];
      if (rated.length) {
        const ul = document.createElement("ul"); ul.className = "sd__skills ss-info__skills";
        rated.forEach(([n, lv, grow], k) => ul.append(skillRow(n, lv, grow, k)));
        box.append(ul);
      }
      if (tags.length) {
        const ul = document.createElement("ul"); ul.className = "sd__tags ss-info__tags";
        tags.forEach((n) => { const li = document.createElement("li"); li.textContent = T(n); ul.append(li); });
        box.append(ul);
      }
      detail.append(box);
      // yeniden tetiklenen giriş animasyonu
      studio.classList.remove("is-swap"); void studio.offsetWidth; studio.classList.add("is-swap");
    }

    tiles.forEach((b, k) => { // eslint: k burada karo sırası
      b.addEventListener("click", () => show(k));
      b.addEventListener("keydown", (e) => {
        const mv = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLS, ArrowUp: -COLS }[e.key]; // ↑ ↓ (ve ← →) listede bir satır
        if (mv == null) return;
        e.preventDefault();
        const n = clamp(k + mv, 0, order.length - 1);
        if (n !== k) { show(n, true); window.__sfx && window.__sfx.play("select"); }
      });
    });

    // fare tekerleği: liste üzerinde yukarı/aşağı bir araç gezer.
    // Liste başına/sonuna gelince, tekerleği çevirmeye DEVAM ettiğin sürece sayfa kaymaz (hızlı gezerken
    // yanlışlıkla sayfa kaçmasın). Tekerleği bırakıp (~0,4 sn) yeniden çevirince sayfa normal kayar. Tıklama gerekmez.
    // Sayfa kaymasın diye: tekerlek hareketi yalnızca panel ekranın ORTASINA geldiğinde listeyi gezer;
    // panel kenarlardayken (veya hareket sayfa kayarken başladıysa) sayfa serbestçe kayar.
    // MIKNATIS: kaydırma, Araçlar bölümünün yakınında durunca sayfa başlık + paneli ekrana ortalar.
    // Her yaklaşmada yalnızca BİR kez çalışır; bölümden iyice uzaklaşınca yeniden kurulur (kaçmak isteyeni tutmaz).
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const head = $(".sec-head", studio.closest("section"));
      let idle = 0, armed = true, held = false;
      const snap = () => {
        if (held) return;
        const top = ($(".top") || {}).offsetHeight || 0;
        const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tb-h")) || 0;
        const avail = innerHeight - top - bar;
        const s = studio.getBoundingClientRect();
        const h = head ? head.getBoundingClientRect() : s;
        // başlık + panel sığıyorsa ikisi birlikte, sığmıyorsa yalnızca panel ortalanır
        const a = s.bottom - h.top <= avail ? h.top : s.top;
        const delta = (a + s.bottom) / 2 - (top + avail / 2);
        const dist = Math.abs(delta);
        if (dist > innerHeight * 0.34) { armed = true; return; }
        if (!armed) return;
        armed = false;
        if (dist > 3) scrollTo({ top: scrollY + delta, behavior: reduced ? "auto" : "smooth" });
      };
      addEventListener("scroll", () => { clearTimeout(idle); idle = setTimeout(snap, 160); }, { passive: true });
      addEventListener("pointerdown", () => { held = true; });
      addEventListener("pointerup", () => { held = false; });
    }
    let wAcc = 0, wLast = 0, wSeen = 0, wGrab = false;
    rows.addEventListener("wheel", (e) => {
      const dir = Math.sign(e.deltaY);
      if (!dir) return;
      const now = performance.now();
      const fresh = now - wSeen > 400; // önceki tekerlek hareketinden beri ara verildi mi (yeni hareket)
      wSeen = now;
      if (fresh) {
        const r = studio.getBoundingClientRect();
        wGrab = Math.abs((r.top + r.height / 2) - innerHeight / 2) < innerHeight * 0.14;
      }
      if (!wGrab) return;
      const n = cur + dir;
      if (n < 0 || n >= order.length) { // uçtayız
        wAcc = 0;
        if (fresh) return; // yeni hareket: sayfa kaysın
        e.preventDefault(); // süren hareket: yutulur
        return;
      }
      e.preventDefault();
      wAcc += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY; // satır modundaki fareler
      if (Math.abs(wAcc) < 30 || now - wLast < 70) return; // eşik düşük: hızlı çevirince art arda geçer
      wAcc = 0; wLast = now;
      show(n); window.__sfx && window.__sfx.play("select");
    }, { passive: false });
    show(0);
    onLang(() => {
      const i = cur; cur = -1; show(i);
    });
  })();

  /* ------------------------------------------------------------------------
7. SKILL CURVES
     ------------------------------------------------------------------------ */
  $$(".curve[data-curve]").forEach((svg, n) => {
    const pts = svg.dataset.curve.split(" ").map((p) => p.split(",").map(Number));
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], dx = (x1 - x0) * 0.45;
      d += ` C${x0 + dx},${y0} ${x1 - dx},${y1} ${x1},${y1}`;
    }
    const path = svg.querySelector("path");
    path.setAttribute("d", d); path.id = "cv" + n;
    const NS = "http://www.w3.org/2000/svg";
    pts.forEach(([x, y]) => {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 2.6);
      svg.appendChild(c);
    });
    const len = path.getTotalLength();
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
    path.style.transition = "stroke-dashoffset 1.4s cubic-bezier(.65,0,.35,1) .2s";
    const card = svg.closest(".reveal");
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { path.style.strokeDashoffset = 0; io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(card || svg);
  });

  /* ------------------------------------------------------------------------
8. PLAYABLE GAME STAGE (HELLHOUND + SANAL HATIRA + WEBGL + MINI DEMO)
     ------------------------------------------------------------------------ */
  // Fragman vitrinindeki oyunlar (bkz. loadGameSlot). Metinlerde <b> kullanılabilir.
  const SHOWCASES = {
    "sanal-hatira": {
      title: "Sanal Hatıra",
      kicker: "ÇEVRESEL ANLATI · YÜRÜME SİMÜLASYONU",
      quote: "Seninle oynadığım en güzel oyundu.",
      desc: "Geçmişten bugüne değişen mahalle kültürünü ve çocukların oyun alışkanlıklarını anlatan bir yürüme simülasyonu. Oyunda hiç metin ya da diyalog yok; hikâyeyi mekânlar, atmosfer ve etkileşimler anlatıyor. Eski mahallenin sıcaklığıyla bugünün ekran başındaki yalnızlığı arasındaki farkı oyuncuya düşündürüyor.",
      role: "Tasarımcı",
      team: "Geliştirme: Enes Demir, Harun Şahin<br>Tasarım: <b>Eray Güven</b>, Yusuf Eren Savaş<br>Danışman: Dr. Öğr. Üyesi Ege Verim",
      school: "İstanbul Topkapı Üniversitesi · Dijital Oyun Tasarımı",
      video: "sanal-hatira/fragman.mp4", poster: "sanal-hatira/kapak.webp",
      itch: "https://sanalhatira.itch.io/sanal-hatira",
      yz: "Yapımında yapay zekâ kullanıldı. Oyun tasarımı kararları, yönlendirme ve seçimler ekibe ait.", // yapay zekâ kullanımı açıklaması (sekmede "YZ" rozeti de var)
    },
    "marti-kaptan": {
      title: "Martı Kaptan",
      kicker: "UNITY · SEAGULL STUDIO",
      award: "Okul projelerinde 1.",
      quote: "", desc: "", role: "", team: "", // itch.io sayfası yayına girince / Eray bilgileri verince doldurulacak
      school: "İstanbul Topkapı Üniversitesi · Dijital Oyun Tasarımı",
      video: "marti-kaptan/fragman.mp4", poster: "marti-kaptan/kapak.webp",
      itch: "https://eray-guven.itch.io/mart-kaptan",
    },
  };
  let activeMiniGame = null;
  let gameFocusActive = false;
  const viewport = $("#gameViewport");
  const stageTitle = $("#stageTitle");
  const stageHint = $("#stageHint");

  // Oyun odaktayken yön tuşlarının ana sayfayı kaydırmasını engelle
  addEventListener("keydown", (e) => {
    if (gameFocusActive && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }
  }, { passive: false });

  document.addEventListener("click", (e) => {
    if (viewport && !viewport.contains(e.target)) {
      gameFocusActive = false;
    }
  });

  function stopMiniGame() {
    if (activeMiniGame) {
      cancelAnimationFrame(activeMiniGame.raf);
      activeMiniGame = null;
    }
  }

  let curSlot = null;
  // Sekmelerdeki yapay zekâ rozeti ("YZ" / "AI")
  const yzRozet = () => $$("[data-yz]").forEach((r) => { r.textContent = T("YZ"); r.title = T("Yapay zekâ destekli"); });
  yzRozet(); onLang(yzRozet);
  // HELLHOUND sekmesinin yazıları (dil değişince oyun yeniden yüklenmeden güncellenir)
  function hellhoundTexts() {
    stageTitle.textContent = "ACTIVE_BUILD // HELLHOUND (20 LEVELS)";
    stageHint.textContent = T("KONTROLLER: Space: Oyna, Devam Et · Yön Tuşları veya WASD: Hareket · Z: Geri Al · R: Bölümü Yenile · Esc: Menü");
    const set = (sel, txt) => { const el = $(sel, viewport); if (el) el.textContent = T(txt); };
    set("[data-hh=kicker]", "BULMACA OYUNU · 20 SEVİYE");
    set("[data-hh=text]", "Kontrolleri kilitlemek ve yön tuşlarıyla sayfayı kaydırmadan doğrudan oynamak için tıkla.");
    set("#focusHellhoundBtn", "OYUNU BAŞLAT (FOCUS) ▶");
    set("[data-hh=itch]", "itch.io'da İncele ↗");
    const fr = $("#hellhoundFrame", viewport); if (fr) fr.title = T("HELLHOUND Oyunu");
  }
  // Şahkart bilgisayarda ~830px yükseklik istiyor. Sahne ekrana sığacak kadar kısaltılır; oyun içeride tam boyunda
  // kalıp orantılı küçültülür (içinde kaydırma gerekmez). Telefonda ve tam ekranda küçültme yok.
  const SK_IC = 830;
  function skBoyut() {
    if (!viewport.classList.contains("is-uzun") || !matchMedia("(pointer: fine)").matches) {
      viewport.style.removeProperty("--sk-h"); viewport.style.removeProperty("--sk-s"); return;
    }
    if (document.fullscreenElement) return;
    const stage = viewport.closest(".game-stage") || viewport;
    const vr = viewport.getBoundingClientRect();
    const z = vr.height / (viewport.offsetHeight || 1) || 1; // sayfa küçültmesi (--page-zoom)
    const top = $("#top"), tb = $("#timebar");
    const ust = top ? top.getBoundingClientRect().height : 0, alt = tb ? tb.getBoundingClientRect().height : 0;
    const ek = stage.getBoundingClientRect().height - vr.height; // sekmeler, başlık ve alt çubuk
    const bos = innerHeight - ust - alt - ek - 24;
    const h = Math.max(420, Math.min(SK_IC, bos / z));
    viewport.style.setProperty("--sk-h", Math.round(h) + "px");
    viewport.style.setProperty("--sk-s", (h / SK_IC).toFixed(4));
  }
  addEventListener("resize", () => { if (viewport) skBoyut(); }, { passive: true });

  // Şahkart sekmesinin yazıları
  function sahkartTexts() {
    stageTitle.textContent = "ACTIVE_BUILD // ŞAHKART (" + (I18.lang === "en" ? "CARD CHESS" : "KARTLI SATRANÇ") + ")";
    stageHint.textContent = T("KONTROLLER: Taşı tıkla ya da sürükle · Bilgisayara karşı ya da davet linkiyle arkadaşınla oyna · Tam ekran için sağdaki düğme");
    const fr = $("#sahkartFrame", viewport); if (fr) fr.title = T("Şahkart Oyunu");
  }
  onLang(() => {
    if (!curSlot) return;
    if (curSlot === "hellhound") hellhoundTexts();
    else if (curSlot === "sahkart" && $("#sahkartFrame", viewport)) sahkartTexts(); // oynanan oyun baştan yüklenmesin
    else loadGameSlot(curSlot);
  });

  function loadGameSlot(slot) {
    curSlot = slot;
    stopMiniGame();
    gameFocusActive = false;
    $$("[data-game]").forEach((btn) => {
      const on = btn.dataset.game === slot;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-selected", String(on));
    });

    // Şahkart: ayrı repoda yayınlanan kartlı satranç. Önce tanıtım (.sh vitrini), "Oyunu Başlat" ile sahnede iframe.
    // (Bu repoda "sahkart" klasörü AÇMA: oyunun adresiyle çakışır. Oyun tam adresinden açılır.)
    viewport.classList.remove("is-uzun");
    if (slot === "sahkart") {
      const SK = "https://eray-guven.github.io/sahkart/";
      sahkartTexts();
      viewport.innerHTML = `
        <div class="sh">
          <div class="sh__media">
            <div class="sh__screen sh__screen--sk"><img src="${SK}onizleme.jpg" alt="${T("Şahkart oyunundan bir görüntü")}" loading="lazy"></div>
          </div>
          <div class="sh__info">
            <span class="sh__kicker mono">${T("KARTLI SATRANÇ · TARAYICI VE ANDROID")}</span>
            <h3 class="sh__title">Şahkart</h3>
            <p class="sh__desc">${T("Kartlarla oynanan satranç. Taşını koru, ışınla ya da at gibi sıçrat. Klasik dışında Piyon savaşı, Piyon ordusu, Tepenin şahı, Üç şah ve Karışık türleri var. Bilgisayara karşı üç seviye.")}</p>
            <p class="sh__yz"><b>${T("YZ")}</b>${T("Yapay zekâ ile üretildi. Oyun tasarımı, sanat yönü, referanslar ve tüm kararlar bana ait; kodu ve görselleri yönlendirmelerimle yapay zekâ üretti.")}</p>
            <div class="sk-dugmeler">
              <button type="button" class="btn btn--key btn--sm" id="sahkartBaslat">${T("Oyunu Başlat ▶")}</button>
              <a class="btn btn--sel btn--sm" href="${SK}Sahkart.apk" download rel="noopener">${T("Android için İndir ↓")}</a>
            </div>
          </div>
        </div>`;
      $("#sahkartBaslat", viewport).addEventListener("click", () => {
        viewport.classList.remove("is-showcase"); viewport.classList.add("is-uzun");
        skBoyut();
        // oyun farenin tam altında açılır: fare kıpırdamadan site bunu anlayamaz, imleç ortada donup kalıyordu → gizle
        if (window.__imlec) window.__imlec.hide();
        viewport.innerHTML = `<iframe id="sahkartFrame" src="${SK}" title="${T("Şahkart Oyunu")}" allow="autoplay; fullscreen; clipboard-write; web-share" allowfullscreen></iframe>`;
        const fr = $("#sahkartFrame", viewport);
        fr.addEventListener("load", () => {
          try {
            fr.contentWindow.focus();
            // oyunun kendi kaydırma çubuğu sahnede görünmesin (kaydırma çalışmaya devam eder; aynı sitede olduğu için erişilebilir)
            const d = fr.contentDocument, w = fr.contentWindow, s = d.createElement("style");
            s.textContent = "html,body{scrollbar-width:none;-ms-overflow-style:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none;width:0;height:0}" +
              "html.site-imlec,html.site-imlec *{cursor:none!important}";
            d.head.appendChild(s);
            // Sitenin hedef imleci oyunun içinde de çalışsın: oyundaki fare hareketi siteye aktarılır
            // (iframe içindeki fareyi site kendiliğinden göremez). Tam ekranda sitenin imleci görünmediği için oyunun kendi imleci kalır.
            const imlecSinif = () => d.documentElement.classList.toggle("site-imlec",
              document.documentElement.classList.contains("has-cursor") && !document.fullscreenElement);
            imlecSinif();
            document.addEventListener("fxchange", imlecSinif);
            document.addEventListener("fullscreenchange", imlecSinif);
            const disari = (e) => {
              const r = fr.getBoundingClientRect(), k = r.width / w.innerWidth;
              return { clientX: r.left + e.clientX * k, clientY: r.top + e.clientY * k };
            };
            const SECILI = "a, button, [role='button'], [role='tab'], input, select, label, [draggable='true'], [data-kare], .kart";
            d.addEventListener("pointermove", (e) => {
              if (e.pointerType !== "mouse" || !fr.isConnected) return;
              window.dispatchEvent(new PointerEvent("pointermove", { ...disari(e), pointerType: "mouse", bubbles: true }));
            }, { passive: true });
            d.addEventListener("pointerover", (e) => { if (window.__imlec) window.__imlec.hover(!!(e.target.closest && e.target.closest(SECILI))); });
            d.addEventListener("pointerdown", () => window.__imlec && window.__imlec.down(true));
            d.addEventListener("pointerup", () => window.__imlec && window.__imlec.down(false));
          } catch (e) {}
        });
      });
    }

    if (slot === "hellhound") {
      viewport.innerHTML = `
        <iframe id="hellhoundFrame" src="hellhound.html" loading="lazy" title="HELLHOUND Oyunu" allow="autoplay" allowfullscreen></iframe>
        <div id="hellhoundFocusLock" style="position:absolute; inset:0; background:rgba(28,26,25,0.72); backdrop-filter:blur(3px); display:grid; place-items:center; text-align:center; padding:24px; z-index:4;">
          <div>
            <span class="mono" data-hh="kicker" style="color:var(--sel); display:block; margin-bottom:6px;">BULMACA OYUNU · 20 SEVİYE</span>
            <h3 style="color:#fff; font-size:28px; margin-bottom:10px;">🔥 HELLHOUND 🔥</h3>
            <p data-hh="text" style="color:#ede6e1; font-size:14.5px; max-width:440px; margin:0 auto 18px;">Kontrolleri kilitlemek ve yön tuşlarıyla sayfayı kaydırmadan doğrudan oynamak için tıkla.</p>
            <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
              <button type="button" class="btn btn--key btn--sm" id="focusHellhoundBtn">OYUNU BAŞLAT (FOCUS) ▶</button>
              <a class="btn btn--sel btn--sm" data-hh="itch" lang="en" href="https://eray-guven.itch.io/hellhound" target="_blank" rel="noopener">itch.io'da İncele ↗</a>
            </div>
          </div>
        </div>
      `;
      hellhoundTexts();
      const focusBtn = $("#focusHellhoundBtn");
      const lockEl = $("#hellhoundFocusLock");
      const frameEl = $("#hellhoundFrame");
      if (focusBtn && lockEl && frameEl) {
        focusBtn.addEventListener("click", () => {
          lockEl.style.display = "none";
          gameFocusActive = true;
          frameEl.focus();
          if (frameEl.contentWindow) frameEl.contentWindow.focus();
        });
      }
    }

    // Fragman vitrini: oyun tarayıcıda oynanmaz; fragman + künye + itch.io bağlantısı.
    // Yeni oyun eklemek için SHOWCASES'e bir kayıt ekle ve index.html'e aynı data-game ile sekme koy.
    // Boş bırakılan alanlar (award, quote, desc, role, team) ekranda hiç görünmez.
    const show = SHOWCASES[slot];
    viewport.classList.toggle("is-showcase", !!show || slot === "sahkart");
    if (show) {
      stageTitle.textContent = `ACTIVE_BUILD // ${show.title.toLocaleUpperCase(I18.lang)} (ITCH.IO)`;
      stageHint.textContent = T("Fragman · Oyunu itch.io sayfasından indirip oynayabilirsin.");
      const meta = [show.team && [T("EKİP"), T(show.team)], show.school && [T("OKUL"), T(show.school)]].filter(Boolean);
      viewport.innerHTML = `
        <div class="sh">
          <div class="sh__media">
            <div class="sh__screen"><video src="${show.video}" poster="${show.poster}" playsinline preload="metadata" aria-label="${L(show.title + " fragmanı", show.title + " trailer")}"></video><button type="button" class="sh__play" aria-label="${L(show.title + " fragmanını oynat", "Play the " + show.title + " trailer")}"></button></div>
          </div>
          <div class="sh__info">
            ${show.kicker ? `<span class="sh__kicker mono">${T(show.kicker)}</span>` : ""}
            <h3 class="sh__title">${show.title}</h3>
            ${show.award ? `<span class="sh__award"><i aria-hidden="true">🏆</i>${T(show.award)}</span>` : ""}
            ${show.quote ? `<p class="sh__quote">“${T(show.quote)}”</p>` : ""}
            ${show.desc ? `<p class="sh__desc">${T(show.desc)}</p>` : ""}
            ${show.yz ? `<p class="sh__yz"><b>${T("YZ")}</b>${T(show.yz)}</p>` : ""}
            ${show.role ? `<div class="sh__role"><span class="mono">${T("ROLÜM")}</span><b>${T(show.role)}</b></div>` : ""}
            ${meta.length ? `<dl class="sh__meta">${meta.map(([k, v]) => `<dt class="mono">${k}</dt><dd>${v}</dd>`).join("")}</dl>` : ""}
            <a class="btn btn--key btn--sm sh__cta" lang="en" href="${show.itch}" target="_blank" rel="noopener">${T("itch.io'da İncele ↗")}</a>
          </div>
        </div>
      `;
      // Ortadaki büyük oynat düğmesi: basınca video başlar ve normal kontroller açılır; durunca/bitince geri gelir
      const scr = $(".sh__screen", viewport), vid = $("video", scr), pb = $(".sh__play", scr);
      pb.addEventListener("click", () => { vid.controls = true; vid.play(); });
      vid.addEventListener("play", () => scr.classList.add("is-playing"));
      vid.addEventListener("pause", () => scr.classList.remove("is-playing"));
      vid.addEventListener("ended", () => scr.classList.remove("is-playing"));
    }

    if (slot === "webgl-slot") {
      stageTitle.textContent = "ACTIVE_BUILD // UNITY WEBGL SLOT";
      stageHint.textContent = T("Unity WebGL build klasörünü 'webgl-build' adıyla proje klasörüne koyup burada çalıştırabilirsin.");
      viewport.innerHTML = `
        <div class="game-stage__placeholder">
          <span class="mono" style="color:var(--sel);">UNITY WEBGL IFRAME SLOT</span>
          <h3>${T("Oyun Yerleştirmeye Hazır Alan")}</h3>
          <p>${L(`Unity'de <b>File &gt; Build Settings &gt; WebGL</b> ile çıktı aldığın klasörü proje içine koyup <code>&lt;iframe src="webgl-build/index.html"&gt;</code> etiketiyle doğrudan burada çalıştırabilirsin.`, `Export a build from Unity with <b>File &gt; Build Settings &gt; WebGL</b>, put the folder in the project and run it right here with an <code>&lt;iframe src="webgl-build/index.html"&gt;</code> tag.`)}</p>
          <button class="btn btn--key btn--sm" id="launchDemoBtn2">${T("Cyber Dash Demosunu Başlat ▶")}</button>
        </div>
      `;
      const btn2 = $("#launchDemoBtn2");
      if (btn2) btn2.addEventListener("click", () => loadGameSlot("mini-demo"));
    }

    if (slot === "mini-demo") {
      stageTitle.textContent = "ACTIVE_BUILD // CYBER DASH (PLAYABLE DEMO)";
      stageHint.textContent = T("KONTROLLER: Zıplamak için TIKLA veya YUKARI OK (↑) tuşuna bas!");
      viewport.innerHTML = `<canvas id="cyberGameCanvas" style="width:100%; height:100%; display:block; cursor:pointer;"></canvas>`;
      startMiniGame($("#cyberGameCanvas"));
    }
  }

  // Sayfa açıldığında ilk oyun sekmesini yükle
  if (viewport) loadGameSlot("hellhound");

  function startMiniGame(cvs) {
    const ctx = cvs.getContext("2d");
    let W = 0, H = 0;
    function resize() {
      const r = cvs.getBoundingClientRect();
      W = cvs.width = r.width; H = cvs.height = r.height;
    }
    resize();

    const player = { x: 90, y: 0, w: 32, h: 32, vy: 0, grounded: false };
    let obstacles = [], score = 0, speed = 5.5, gameOver = false, frame = 0;
    const groundY = () => H - 54;
    player.y = groundY() - player.h;

    function jump() {
      if (gameOver) {
        obstacles = []; score = 0; speed = 5.5; gameOver = false;
        player.y = groundY() - player.h; player.vy = 0; return;
      }
      if (player.grounded) { player.vy = -13.5; player.grounded = false; }
    }

    cvs.addEventListener("pointerdown", jump);
    const keyHandler = (e) => {
      if (e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); jump(); }
    };
    addEventListener("keydown", keyHandler);

    function loop() {
      if (!document.body.contains(cvs)) { removeEventListener("keydown", keyHandler); return; }
      frame++;
      ctx.fillStyle = "#1c1a19"; ctx.fillRect(0, 0, W, H);
      const gY = groundY();
      ctx.strokeStyle = "#f0535a"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, gY); ctx.lineTo(W, gY); ctx.stroke();

      if (!gameOver) {
        player.vy += 0.68; player.y += player.vy;
        if (player.y >= gY - player.h) { player.y = gY - player.h; player.vy = 0; player.grounded = true; }
        if (frame % Math.max(55, Math.round(95 - speed * 3)) === 0) {
          const h = 26 + Math.random() * 24;
          obstacles.push({ x: W + 20, y: gY - h, w: 22, h });
        }
        obstacles.forEach((o) => { o.x -= speed; });
        obstacles = obstacles.filter((o) => o.x + o.w > -20);
        score += 0.15; speed += 0.0015;
        for (const o of obstacles) {
          if (player.x < o.x + o.w && player.x + player.w > o.x && player.y < o.y + o.h && player.y + player.h > o.y) gameOver = true;
        }
      }

      ctx.fillStyle = "#edc106"; ctx.fillRect(player.x, player.y, player.w, player.h);
      ctx.fillStyle = "#f0535a"; obstacles.forEach((o) => ctx.fillRect(o.x, o.y, o.w, o.h));
      ctx.fillStyle = "#ede5e0"; ctx.font = "700 16px 'Barlow Condensed', sans-serif";
      ctx.fillText(`SCORE: ${Math.floor(score)}`, 20, 32);

      if (gameOver) {
        ctx.fillStyle = "rgba(28, 26, 25, 0.85)"; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#edc106"; ctx.font = "800 26px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(T("SYSTEM HALTED · SKOR:") + " " + Math.floor(score), W / 2, H / 2 - 10);
        ctx.fillStyle = "#ede5e0"; ctx.font = "600 15px 'Barlow Condensed', sans-serif";
        ctx.fillText(T("Yeniden başlamak için ekrana tıkla veya ↑ tuşuna bas"), W / 2, H / 2 + 22);
        ctx.textAlign = "left";
      }
      activeMiniGame = { raf: requestAnimationFrame(loop) };
    }
    activeMiniGame = { raf: requestAnimationFrame(loop) };
  }

  $$("[data-game]").forEach((btn) => btn.addEventListener("click", () => loadGameSlot(btn.dataset.game)));
  $$("[data-select-game]").forEach((link) => link.addEventListener("click", () => loadGameSlot(link.dataset.selectGame)));
  if ($("#fullscreenGameBtn")) {
    // Oyun tam ekrandayken sayfa küçültmesi (--page-zoom) kapatılır: yoksa oyunun içine iki kez binip oyunu küçültüyordu.
    // Tam ekrandan çıkınca küçültme geri gelir ve sayfa aynı yere döner.
    let tamOyunY = 0;
    const tamOyunBitti = () => {
      const fs = document.fullscreenElement || document.webkitFullscreenElement;
      if (fs) return;
      if (!document.documentElement.classList.contains("tam-oyun")) return;
      document.documentElement.classList.remove("tam-oyun");
      const ip = $(".oyun-esc", viewport); if (ip) ip.remove();
      scrollTo(0, tamOyunY);
    };
    document.addEventListener("fullscreenchange", tamOyunBitti);
    document.addEventListener("webkitfullscreenchange", tamOyunBitti);
    $("#fullscreenGameBtn").addEventListener("click", () => {
      // Şahkart tanıtımı açıkken tam ekran: önce oyunu başlat, tanıtım değil oyun büyüsün
      const skBtn = $("#sahkartBaslat", viewport); if (skBtn) skBtn.click();
      tamOyunY = scrollY;
      document.documentElement.classList.add("tam-oyun");
      // tam ekrandan çıkış ipucu: sol üstte soluk "ESC" (dokunmatikte ✕); tıklayınca da çıkar
      let ipucu = $(".oyun-esc", viewport);
      if (!ipucu) {
        ipucu = document.createElement("button"); ipucu.type = "button"; ipucu.className = "oyun-esc";
        ipucu.addEventListener("click", () => { (document.exitFullscreen || document.webkitExitFullscreen).call(document); });
        viewport.appendChild(ipucu);
      }
      ipucu.innerHTML = (matchMedia("(pointer: coarse)").matches ? "✕" : "<b>ESC</b>") + " <span></span>";
      ipucu.querySelector("span").textContent = T("Tam ekrandan çık");
      ipucu.classList.add("is-yeni"); setTimeout(() => ipucu.classList.remove("is-yeni"), 3000);
      const el = viewport;
      const p = el.requestFullscreen ? el.requestFullscreen() : el.webkitRequestFullscreen ? el.webkitRequestFullscreen() : null;
      if (p && p.catch) p.catch(() => tamOyunBitti()); else if (!p && !el.webkitRequestFullscreen) tamOyunBitti();
    });
  }

  /* ------------------------------------------------------------------------
9. TOAST & COPY MAIL
     ------------------------------------------------------------------------ */
  const toastEl = $("#toast");
  let toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }
  if ($("#copyMail")) {
    $("#copyMail").addEventListener("click", async (e) => {
      const v = e.currentTarget.dataset.copy;
      try { await navigator.clipboard.writeText(v); toast(T("E-posta adresi kopyalandı!")); }
      catch { open("https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(v), "_blank", "noopener"); } // kopyalanamazsa Gmail'i yeni sekmede aç
    });
  }
  /* Mağaza haber listesi (notify): ziyaretçinin e-postası FormSubmit'e gönderilir.
     - Eray'a "Yeni kayıt" bildirim maili gelir (içinde ziyaretçinin adresi)
     - Ziyaretçiye otomatik teşekkür maili gider (_autoresponse)
     Not: FormSubmit ilk gönderimde erayguven24@gmail.com'a bir kez "Activate" maili yollar; onaylanınca çalışır. */
  (() => {
    const form = $("#notifyForm");
    if (!form) return;
    const input = $("#notifyEmail"), msg = $("#notifyMsg"), btn = form.querySelector("button[type=submit]");
    const say = (t, cls) => { msg.textContent = T(t); msg.className = "notify__msg" + (cls ? " " + cls : ""); };
    input.addEventListener("input", () => { input.classList.remove("is-bad"); if (msg.classList.contains("is-err")) say(""); });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        input.classList.remove("is-bad"); void input.offsetWidth; input.classList.add("is-bad");
        say("Geçerli bir e-posta adresi yazar mısın?", "is-err"); input.focus(); window.__sfx && window.__sfx.play("err"); return;
      }
      btn.disabled = true; say("Gönderiliyor…");
      try {
        const r = await fetch("https://formsubmit.co/ajax/erayguven24@gmail.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            email,
            _honey: form.elements._honey.value,
            _subject: "3D Mağaza · Yeni haber listesi kaydı" + L("", " (EN)"),
            _template: "table",
            _captcha: "false",
            _autoresponse: L("Merhaba! 3D Mağaza haber listesine katıldığın için teşekkürler. Yeni modeller eklendiğinde bu adrese haber vereceğim. — Eray Güven",
              "Hi! Thanks for joining the 3D Store mailing list. I'll let you know at this address when new models are added. — Eray Güven"),
          }),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || String(j.success) === "false") throw new Error(j.message || r.status);
        say("Teşekkürler! Yeni modeller gelince sana haber vereceğim. ✓", "is-ok"); window.__sfx && window.__sfx.play("ok");
        form.reset();
      } catch (err) {
        say("Şu an gönderilemedi, birazdan tekrar dener misin?", "is-err"); window.__sfx && window.__sfx.play("err");
      } finally { btn.disabled = false; }
    });
  })();
  if ($("#year")) $("#year").textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
10. ÖRNEK GÖRSELLER + PROJE DETAY MODAL SİSTEMİ
     ------------------------------------------------------------------------ */
  function makeSampleArtwork(title, subtitle, c1, c2) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"/></pattern>
      </defs>
      <rect width="960" height="540" fill="url(#g)"/><rect width="960" height="540" fill="url(#grid)"/>
      <polygon points="480,110 610,240 480,370 350,240" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="3"/>
      <text x="480" y="430" fill="#ffffff" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-size="30" font-weight="bold" text-anchor="middle">${title}</text>
      <text x="480" y="465" fill="rgba(255,255,255,0.85)" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-size="18" text-anchor="middle">${subtitle}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  // Gerçek görsel yoksa (dosya henüz eklenmediyse) yerine üretilen kapak
  const sampleCovers = {
    "kapak.jpg": makeSampleArtwork("TATLI KABUS", "3D KISA ANİMASYON · BİTİRME FİLMİ", "#2a1e24", "#f0535a"),
    "hero-robot.jpg": makeSampleArtwork("SCI-FI MECHA", "BLENDER · UCUPAINT · UDIM PBR", "#1c1a19", "#f0535a")
  };

  $$("img").forEach((img) => {
    const src = img.getAttribute("src") || "";
    const fileName = src.split("/").pop();
    if (sampleCovers[fileName]) {
      const fallback = () => { img.src = sampleCovers[fileName]; };
      img.addEventListener("error", fallback, { once: true });
      if (img.complete && img.naturalWidth === 0) fallback();
    }
  });

  // Proje detayları: kartlardaki data-project ile eşleşir.
  // img: gerçek görselin yolu · fallback: dosya yoksa gösterilecek üretilmiş kapak
  const projectDetails = {
    "tatli-kabus": {
      code: "İNCELEYİCİ // 01",
      category: "3D KISA ANİMASYON · BİTİRME FİLMİ",
      date: "2026",
      title: "Tatlı Kabus",
      sub: "İstanbul Topkapı Üniversitesi Animasyon Bölümü Bitirme Projesi",
      desc: "Karakter modelleme, iskelet/rig kurulumu, sahne atmosferi, kamera kurgusu ve animasyon süreçlerinin tamamını kapsayan 3D kısa animasyon filmi.",
      img: "tatli-kabus/kapak.jpg", fallback: "kapak.jpg",
      specs: [
        { k: "Yazılım", v: "Blender · Adobe Audition" },
        { k: "Tür", v: "3D Kısa Film" },
        { k: "Kapsam", v: "Model · Rig · Animasyon · Işık" }
      ],
      actions: [
        { label: "LinkedIn'de Gör ↗", href: "https://www.linkedin.com", external: true }
      ]
    },
    "mecha": {
      code: "İNCELEYİCİ // 02",
      category: "3D ASSET · PBR PIPELINE",
      date: "2026",
      title: "Mecha Robot",
      sub: "Hard-Surface Modelleme & UDIM Doku Katmanlama",
      desc: "Blender'da modellenip UCUPaint ile UDIM kanalları, kenar aşınma maskeleri ve özel uyarı çıkartmaları hazırlanan oyuna hazır mecha modeli.",
      img: "Mecha.png", fallback: "hero-robot.jpg", contain: true,
      specs: [
        { k: "Yazılımlar", v: "Yakında" } /* eskisi: Blender · UCUPaint · Illustrator */,
        { k: "Shader", v: "Yakında" } /* eskisi: UDIM PBR */
      ],
      actions: [
        { label: "Büyüt & İncele ⤢", href: "#hero", primary: true, inspect: true },
        { label: "ArtStation'da İncele ↗", href: "https://www.artstation.com/eraygvn", external: true }
      ]
    }
  };

  /* Grease Pencil KLASÖRÜ: kart tıklanınca önce çalışmalar listelenir, biri seçilince onun galerisi açılır.
     Yeni çalışma eklemek için GP_PROJECTS'e bir nesne ekle:
       { title, kind, desc, cover, items: [...] }
     items içindeki her satır:
       src     : görsel (.jpg/.png/.webp) veya video (.mp4/.webm) yolu, ör. "grease-pencil/yuruyus.mp4"
       poster  : (video için) kapak/küçük resim olarak gösterilecek görsel
       compare : [alttaki görsel, üstteki görsel, sol etiket, sağ etiket] → sürüklenebilir karşılaştırma */
  const GP_ROBOT = [
    { title: "Örümcek Robot · 360° Tur", desc: "Grease Pencil Line Art ile çizgi film görünümü verilen robotun etrafında dönen tanıtım animasyonu.", meta: "TURNTABLE · 10 SN", src: "grease-pencil/robot-animasyon.mp4", poster: "grease-pencil/robot-cizgili.webp" },
    { title: "Çizgisiz ↔ Çizgili", desc: "Çizgiyi sürükle: solda düz render, sağda Grease Pencil Line Art eklenmiş hâli.", meta: "LINE ART · ÖNCE / SONRA", compare: ["grease-pencil/robot-cizgili.webp", "grease-pencil/robot-cizgisiz.webp", "ÇİZGİSİZ", "LINE ART"] },
    { title: "Örümcek Robot", desc: "Sıcak arka plan, el çizimi çatlak ve çim detaylarıyla final render.", meta: "FİNAL RENDER", src: "grease-pencil/robot-cizgi.webp" },
    { title: "Yakın Plan", desc: "Gövde ve bacak mekanizmasındaki çizgi detayları yakından.", meta: "DETAY", src: "grease-pencil/robot-yakin.webp" },
    { title: "Renk Varyasyonu", desc: "Aynı model ve çizgilerle farklı bir renk paleti denemesi.", meta: "RENK DENEMESİ", src: "grease-pencil/robot-renk-varyasyonu.webp" },
    { title: "Tel Kafes", desc: "Modelin topolojisi: çizgi ve renklerin altındaki poligon yapısı.", meta: "WIREFRAME", src: "grease-pencil/robot-tel-kafes.webp" },
  ];
  const GP_KILIC = [
    { title: "Alevli Kılıç · Sahne", desc: "Devrilmiş dev robot kafasına saplanmış büyülü kılıç: alev efekti Grease Pencil ile çizildi, sahne toon görünümde render edildi.", meta: "SAHNE ANİMASYONU · 13 SN", src: "grease-pencil/kilic-sahne.mp4", poster: "grease-pencil/kilic-sahne-kapak.webp" },
    { title: "Alev Animasyonu", desc: "Kırmızı fonda dönen kılıç ve kare kare canlanan Grease Pencil alevleri.", meta: "EFEKT · 12 SN", src: "grease-pencil/kilic-alev.mp4", poster: "grease-pencil/kilic-alev-kapak.webp" },
    { title: "Parçalar · Düz ↔ Alev Dokusu", desc: "Çizgiyi sürükle: solda kılıcın ayrılmış parçaları düz renkte, sağda alev dokusu ve Grease Pencil alev katmanı eklenmiş hâli.", meta: "VFX · ÖNCE / SONRA", compare: ["grease-pencil/kilic-parcalar-alevli.webp", "grease-pencil/kilic-parcalar.webp", "DÜZ RENK", "ALEV DOKUSU"] },
    { title: "Model ↔ Tel Kafes", desc: "Çizgiyi sürükle: solda sahnenin düz modeli, sağda altındaki poligon yapısı.", meta: "MODEL · WIREFRAME", compare: ["grease-pencil/kilic-tel-kafes.webp", "grease-pencil/kilic-model.webp", "MODEL", "TEL KAFES"] },  ];
  const GP_PROJECTS = [
    { title: "Örümcek Robot", kind: "LINE ART · TOON RENDER", desc: "3D robotu Grease Pencil Line Art ile çizgi film görünümüne taşıdığım çalışma: 360° tur, önce/sonra, renk denemesi ve tel kafes.", cover: "grease-pencil/robot-kapak.webp", items: GP_ROBOT },
    { title: "Alevli Kılıç", kind: "ALEV EFEKTİ · TOON SAHNE", desc: "Robot kafasına saplanmış büyülü kılıç: Grease Pencil ile çizilmiş alevler, sahne animasyonu, VFX parçaları ve tel kafes.", cover: "grease-pencil/kilic-sahne-kapak.webp", stack: "grease-pencil/kilic-yigin.webp", items: GP_KILIC },
  ];
  const GP_SOON = 1; // klasörde "yakında" olarak gösterilecek boş yer sayısı (yeni çalışmalar eklenince azalt)
  GP_PROJECTS.forEach((p) => p.items.forEach((w) => { w.cover = w.poster || (w.compare ? w.compare[0] : w.src); }));

  const modal = $("#projectModal");
  let modalKey = null;
  onLang(() => { if (modal && modal.classList.contains("is-open") && modalKey) openProjectModal(modalKey); });
  function openProjectModal(key) {
    const p = projectDetails[key];
    if (!p || !modal) return;
    modalKey = key;
    $("#modalShotCode").textContent = T(p.code);
    $("#modalCategory").textContent = T(p.category);
    $("#modalDate").textContent = p.date;
    $("#modalTitle").textContent = T(p.title);
    $("#modalSub").textContent = T(p.sub);
    $("#modalDesc").textContent = T(p.desc);

    const modalImg = $("#modalImg");
    modalImg.onerror = () => { modalImg.onerror = null; modalImg.src = sampleCovers[p.fallback]; };
    modalImg.src = p.img;
    modalImg.classList.toggle("is-contain", !!p.contain);

    $("#modalSpecs").innerHTML = p.specs.map((s) => `<div class="modal__spec-item"><span>${T(s.k)}</span><b>${T(s.v)}</b></div>`).join("");
    $("#modalActions").innerHTML = p.actions.map((a) => {
      const cls = a.primary ? "btn btn--key btn--sm" : "btn btn--ghost btn--sm";
      const ext = a.external ? `target="_blank" rel="noopener"` : "";
      const slot = a.gameSlot ? `data-modal-game="${a.gameSlot}"` : "";
      const insp = a.inspect ? "data-modal-inspect" : "";
      return `<a class="${cls}" href="${a.href}" ${ext} ${slot} ${insp}>${T(a.label)}</a>`;
    }).join("");

    $$("[data-modal-game]", modal).forEach((el) => {
      el.addEventListener("click", () => { closeProjectModal(); loadGameSlot(el.dataset.modalGame); });
    });
    $$("[data-modal-inspect]", modal).forEach((el) => {
      el.addEventListener("click", (e) => { e.preventDefault(); closeProjectModal(); if (window.__openInspect) window.__openInspect(); });
    });

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  $$(".shots .shot[data-project]").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      openProjectModal(card.dataset.project);
    });
  });
  // Üretim hattındaki "kanıt" bağlantıları (ör. Mecha) ilgili proje penceresini açar
  $$("[data-project-open]").forEach((el) => el.addEventListener("click", (e) => { e.preventDefault(); openProjectModal(el.dataset.projectOpen); }));
  $$("[data-close-modal]").forEach((el) => el.addEventListener("click", closeProjectModal));
  addEventListener("keydown", (e) => { if (e.key === "Escape") { setMenu(false); closeProjectModal(); closeGallery(); closeDeck(); } });

  /* ------------------------------------------------------------------------
10a. PROJE SUNUMLARI (slayt): Tatlı Kabus, Maden Araştırma Üssü…
     Her .tk öğesi bağımsız bir sunumdur. Açmak için karta
     data-deck-open="<sunum id>" verilir. Ok tuşları / kaydırma / noktalar.
     ------------------------------------------------------------------------ */
  // Wheel olayı touchpad'den mi geliyor? (fare tekerleği: satır modunda ya da büyük, tam sayı,
  // yalnızca dikey adımlar · touchpad: yatay bileşen, küçük ya da kesirli değerler). Bir kez touchpad
  // görülünce kısa süre öyle sayılır (tek bir hareketin içinde karar değişmesin).
  let tpUntil = 0;
  function isTouchpad(e) {
    const now = performance.now();
    if (e.deltaMode !== 0) { tpUntil = 0; return false; }
    const dy = Math.abs(e.deltaY);
    if (e.deltaX !== 0 || !Number.isInteger(e.deltaY) || (dy > 0 && dy < 40)) tpUntil = now + 600;
    else if (dy >= 50 && now > tpUntil) return false;
    return now < tpUntil;
  }

  // Fare tekerleği / touchpad ile adım adım geçiş (sunumlar + Grease Pencil galerisi).
  /* 3D Mağaza vitrini: döngüsel 3'lü; oklar, yan kartlar ve tekerlek sonsuz döner. */
  (() => {
    const track = $("#storeTrack");
    if (!track) return;
    const box = track.parentElement, cards = [...track.children], n = cards.length;
    let at = Math.max(0, cards.findIndex((c) => c.classList.contains("store-item--live")));
    const paint = () => cards.forEach((c, i) => {
      let d = (i - at + n) % n;
      if (d > n / 2) d -= n;
      c.style.setProperty("--d", d);
      c.classList.toggle("is-mid", d === 0);
      c.classList.toggle("is-off", Math.abs(d) > 1);
    });
    const go = (step) => { at = (at + step + n) % n; paint(); window.__sfx && window.__sfx.play("select"); };
    $(".store-nav--prev", box).addEventListener("click", () => go(-1));
    $(".store-nav--next", box).addEventListener("click", () => go(1));
    cards.forEach((c, i) => c.addEventListener("click", (e) => {
      if (i === at) return;
      e.preventDefault();
      go(c.style.getPropertyValue("--d") > 0 ? 1 : -1);
    }));
    paint();

    // Fare vitrinin üstündeyken sayfa kaymaz; tekerlek kartları sonsuz döndürür
    // (yukarı: yeni kart sağdan, aşağı: soldan gelir). Sayfayı kaydırmak için vitrinin dışına çıkmak yeter.
    // Kaydırma sayfada başladıysa (vitrin imlecin altına sonradan geldiyse) sayfa kaymaya devam eder.
    let acc = 0, last = 0, seen = 0, inside = false;
    addEventListener("wheel", (e) => {
      const now = performance.now();
      if (now - seen > 400) inside = box.contains(e.target);
      seen = now;
    }, { capture: true, passive: true });
    box.addEventListener("wheel", (e) => {
      if (!inside || e.ctrlKey) return;
      e.preventDefault();
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const d = e.deltaMode === 1 ? raw * 40 : raw;
      if (Math.sign(d) !== Math.sign(acc)) acc = 0;
      acc += d;
      const now = performance.now();
      if (Math.abs(acc) < 30 || now - last < 160) return;
      const dir = acc < 0 ? 1 : -1;
      acc = 0; last = now; go(dir);
    }, { passive: false });
  })();

  // Bir hareket = bir adım: touchpad'in art arda gelen küçük olayları birikir; geçişten sonra
  // hareket tamamen durana (kısa bir boşluk olana) kadar yeni adım atılmaz (atalet kaydırması iki slayt atlatmasın).
  function wheelStepper(active, step, scrollSel) {
    let acc = 0, last = 0, lock = 0, block = false;
    return (e) => {
      if (!active()) return;
      if (scrollSel) { // içi kaydırılabilen bir metin alanındaysa (dar ekran) önce o kaysın
        const sc = e.target.closest && e.target.closest(scrollSel);
        if (sc && sc.scrollHeight > sc.clientHeight + 2) {
          const atTop = sc.scrollTop <= 0, atEnd = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2;
          if ((e.deltaY > 0 && !atEnd) || (e.deltaY < 0 && !atTop)) return;
        }
      }
      e.preventDefault();
      const now = performance.now(), gap = now - last;
      last = now;
      if (now < lock || (block && gap < 180)) return;
      block = false;
      if (gap > 250) acc = 0;
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      acc += e.deltaMode === 1 ? d * 30 : d;
      if (Math.abs(acc) < 60) return;
      step(acc > 0 ? 1 : -1);
      acc = 0; lock = now + 1000; block = true; // geçiş animasyonu (~1 sn) bitmeden yeni geçiş yok
    };
  }

  const decks = [];
  function makeDeck(deck) {
    const slides = $$(".tk-slide", deck);
    const track = $(".tk__track", deck);
    const idxEl = $("[data-tk-index]", deck), lblEl = $("[data-tk-label]", deck);
    const videos = $$("video", deck);
    let i = 0, lastFocus = null;

    function go(n) {
      i = clamp(n, 0, slides.length - 1);
      track.style.transform = `translateX(${-i * 100}%)`;
      slides.forEach((s, k) => { s.classList.toggle("is-on", k === i); s.setAttribute("aria-hidden", String(k !== i)); });
      if (idxEl) idxEl.textContent = String(i + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
      if (lblEl) lblEl.textContent = T(slides[i].dataset.label || "");
      $$(".tk__dot", deck).forEach((d, k) => d.setAttribute("aria-label", L((k + 1) + ". slayt: ", "Slide " + (k + 1) + ": ") + T(slides[k].dataset.label || "")));
      $$(".tk__dot", deck).forEach((d, k) => { d.classList.toggle("is-on", k === i); d.setAttribute("aria-selected", String(k === i)); });
      $(".tk__nav--prev", deck).disabled = i === 0;
      $(".tk__nav--next", deck).disabled = i === slides.length - 1;
      videos.forEach((v) => { if (!slides[i].contains(v)) v.pause(); }); // başka slayta geçince video dursun
    }
    function open(n = 0) {
      const dots = $(".tk__dots", deck);
      if (!dots.children.length) {
        slides.forEach((s, k) => {
          const b = document.createElement("button");
          b.type = "button"; b.className = "tk__dot"; b.setAttribute("role", "tab");
          b.addEventListener("click", () => go(k));
          dots.appendChild(b);
        });
      }
      lastFocus = document.activeElement;
      deck.classList.add("is-open"); deck.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      go(n);
      $("[data-tk-close]", deck).focus();
    }
    function close() {
      if (!deck.classList.contains("is-open")) return;
      deck.classList.remove("is-open"); deck.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      videos.forEach((v) => v.pause());
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }

    $("[data-tk-close]", deck).addEventListener("click", close);
    $$("[data-tk-step]", deck).forEach((b) => b.addEventListener("click", () => go(i + Number(b.dataset.tkStep))));
    $$("[data-tk-go]", deck).forEach((b) => b.addEventListener("click", () => {
      const n = Number(b.dataset.tkGo); go(n);
      const v = $("video", slides[n]);
      if (v) { v.preload = "auto"; v.play().catch(() => {}); }
    }));
    addEventListener("keydown", (e) => {
      if (!deck.classList.contains("is-open")) return;
      if (e.target.closest && e.target.closest("video, input")) return; // video/kaydırıcı kendi tuşlarını kullansın
      if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(i + 1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(i - 1); }
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(slides.length - 1);
    });
    // Fare tekerleği / touchpad: aşağı → sonraki, yukarı → önceki slayt.
    // Bir hareket = bir slayt (touchpad'in art arda gelen küçük olayları birikir, geçişten sonra kısa kilit).
    deck.addEventListener("wheel", wheelStepper(
      () => deck.classList.contains("is-open"),
      (dir) => { const n = i + dir; if (n >= 0 && n <= slides.length - 1) go(n); },
      ".tk-text, .tk-roles"), { passive: false });
    let sx = null, sy = null;
    deck.addEventListener("touchstart", (e) => { if (e.target.closest(".tk-compare, video")) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    deck.addEventListener("touchend", (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1));
      sx = null;
    });
    // Karşılaştırma kaydırıcıları (ör. viewport ↔ render)
    $$(".tk-compare", deck).forEach((cmp) => {
      const range = $(".tk-compare__range", cmp);
      const set = (v) => cmp.style.setProperty("--x", v + "%");
      range.addEventListener("input", () => set(range.value));
      cmp.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse" || e.buttons) return;
        const r = cmp.getBoundingClientRect();
        const v = clamp(((e.clientX - r.left) / r.width) * 100, 0, 100);
        range.value = v; set(v);
      });
    });
    onLang(() => { if (deck.classList.contains("is-open")) go(i); });
    const api = { el: deck, open, close };
    decks.push(api);
    return api;
  }
  $$(".tk").forEach(makeDeck);
  function closeDeck() { decks.forEach((d) => d.close()); }
  $$("[data-deck-open]").forEach((c) => c.addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    const d = decks.find((x) => x.el.id === c.dataset.deckOpen);
    if (d) d.open(0);
  }));

  /* ------------------------------------------------------------------------
10b. GREASE PENCIL KLASÖRÜ: kart → çalışma listesi (klasör) → seçilen çalışmanın galerisi
     ------------------------------------------------------------------------ */
  const gp = $("#gpGallery");
  let gpI = 0, gpLastFocus = null, gpProj = null; // gpProj: açık çalışma (null = klasör görünümü)
  let GP_WORKS = [];
  const isVideo = (s) => /\.(mp4|webm|mov)$/i.test(s);
  const pad2 = (n) => String(n).padStart(2, "0");

  // Kart görünümü: çalışma sayısı + kapaklar (üstte ilk çalışma)
  const gpCount = () => L(GP_PROJECTS.length + " ÇALIŞMA", GP_PROJECTS.length + " WORKS");
  function gpCard() {
  if ($("[data-gp-count]")) $("[data-gp-count]").textContent = gpCount();
  // her kağıtta farklı bir çalışmanın kapağı + adı; çalışma yetmezse "yakında" kağıdı
  $$("[data-gp-slot]").forEach((card) => {
    const p = GP_PROJECTS[Number(card.dataset.gpSlot)];
    if (p) {
      card.innerHTML = `<img alt="" loading="lazy"><span class="gp-stack__tag mono"></span>`;
      $("img", card).src = p.stack || p.cover; // stack: kart yığını için ayrı kırpım (konu öndeki kağıdın altında kalmasın)
      $(".gp-stack__tag", card).textContent = T(p.title);
    } else {
      card.classList.add("gp-stack__card--soon");
      card.innerHTML = `<span class="gp-stack__soon mono"><i>＋</i>${T("YAKINDA")}</span>`;
    }
  });
  }
  gpCard();
  onLang(() => {
    gpCard();
    const box = $("#gpFolder"); if (box) box.innerHTML = ""; // klasör kartları yeni dilde yeniden kurulur
    if (gp && gp.classList.contains("is-open")) { if (gpProj) gpOpenProject(GP_PROJECTS.indexOf(gpProj), gpI); else gpFolder(); }
  });

  // Klasör görünümü: her çalışma bir kart; sonra "yakında" boş yerler
  function gpFolder() {
    if (!gp) return;
    gpProj = null;
    gp.classList.add("is-folder");
    $("#gpView").innerHTML = ""; // açık video varsa durdur
    $("#gpIndex").textContent = L("KLASÖR · ", "FOLDER · ") + gpCount();
    const box = $("#gpFolder");
    if (!box.children.length) {
      GP_PROJECTS.forEach((p, k) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "gpf";
        b.innerHTML = `<span class="gpf__art"><img alt="" loading="lazy"><span class="gpf__count mono"></span></span><span class="gpf__body"><span class="gpf__kind mono"></span><b class="gpf__title"></b><span class="gpf__desc"></span><span class="gpf__cta mono">${T("İNCELE →")}</span></span>`;
        $("img", b).src = p.cover;
        const vids = p.items.filter((w) => w.src && isVideo(w.src)).length, imgs = p.items.length - vids;
        $(".gpf__count", b).textContent = [vids && vids + L(" VİDEO", vids > 1 ? " VIDEOS" : " VIDEO"), imgs && imgs + L(" GÖRSEL", imgs > 1 ? " IMAGES" : " IMAGE")].filter(Boolean).join(" · ");
        $(".gpf__kind", b).textContent = pad2(k + 1) + " · " + T(p.kind);
        $(".gpf__title", b).textContent = T(p.title);
        $(".gpf__desc", b).textContent = T(p.desc);
        b.setAttribute("aria-label", T(p.title) + ", " + $(".gpf__count", b).textContent.toLocaleLowerCase(I18.lang));
        b.addEventListener("click", () => gpOpenProject(k));
        box.append(b);
      });
      for (let s = 0; s < GP_SOON; s++) {
        const d = document.createElement("div"); d.className = "gpf gpf--soon"; d.setAttribute("aria-hidden", "true");
        d.innerHTML = `<span class="gpf__art"><i>＋</i></span><span class="gpf__body"><span class="gpf__kind mono">${pad2(GP_PROJECTS.length + s + 1)} · ${T("YAKINDA")}</span><b class="gpf__title">${T("Yeni çalışma")}</b><span class="gpf__desc">${T("Bu köşeye yeni Grease Pencil işleri ekleniyor.")}</span></span>`;
        box.append(d);
      }
    }
    const first = $(".gpf", box); if (first) first.focus({ preventScroll: true });
  }
  // Seçilen çalışmanın galerisi
  function gpOpenProject(k, i = 0) {
    gpProj = GP_PROJECTS[k]; GP_WORKS = gpProj.items;
    gp.classList.remove("is-folder");
    const th = $("#gpThumbs"); th.innerHTML = "";
    GP_WORKS.forEach((w, j) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "gp__thumb"; b.setAttribute("role", "tab");
      b.setAttribute("aria-label", T(w.title));
      const im = new Image(); im.alt = ""; im.loading = "lazy"; im.src = w.cover;
      b.append(im);
      if (w.src && isVideo(w.src)) { const v = document.createElement("span"); v.className = "gp__thumb-vid"; v.textContent = "▶"; b.append(v); }
      b.addEventListener("click", () => gpShow(j));
      th.appendChild(b);
    });
    gpShow(i);
    $("[data-gp-back]", gp).focus({ preventScroll: true });
  }

  function gpShow(i) {
    if (!gp || !gpProj || !GP_WORKS.length) return;
    gpI = (i + GP_WORKS.length) % GP_WORKS.length;
    const w = GP_WORKS[gpI], view = $("#gpView");
    view.innerHTML = "";
    let el;
    if (w.compare) { // sürüklenebilir önce/sonra karşılaştırması (sunumlardaki .tk-compare ile aynı yapı)
      const [under, top] = w.compare, l = T(w.compare[2]), r = T(w.compare[3]);
      el = document.createElement("div"); el.className = "tk-compare gp__compare"; el.style.setProperty("--x", "50%");
      el.innerHTML = `<img alt=""><img class="tk-compare__top" alt=""><span class="tk-compare__lbl tk-compare__lbl--l mono"></span><span class="tk-compare__lbl tk-compare__lbl--r mono"></span><input class="tk-compare__range" type="range" min="0" max="100" value="50"><span class="tk-compare__handle" aria-hidden="true"></span>`;
      const [i1, i2] = el.querySelectorAll("img");
      i1.addEventListener("load", () => { if (i1.naturalHeight) el.style.setProperty("--ar", i1.naturalWidth / i1.naturalHeight); });
      i1.src = under; i2.src = top; i1.alt = T(w.title) + " · " + r; i2.alt = T(w.title) + " · " + l;
      el.querySelector(".tk-compare__lbl--l").textContent = l; el.querySelector(".tk-compare__lbl--r").textContent = r;
      const range = el.querySelector(".tk-compare__range"); range.setAttribute("aria-label", L(l + " ve " + r + " karşılaştırma", l + " and " + r + " comparison"));
      const set = (v) => el.style.setProperty("--x", v + "%");
      range.addEventListener("input", () => set(range.value));
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse" || e.buttons) return;
        const b = el.getBoundingClientRect(), v = clamp(((e.clientX - b.left) / b.width) * 100, 0, 100);
        range.value = v; set(v);
      });
    } else if (isVideo(w.src)) {
      el = document.createElement("video");
      Object.assign(el, { src: w.src, poster: w.cover, controls: true, loop: true, muted: true, playsInline: true, autoplay: true });
    } else {
      el = new Image(); el.alt = T(w.title); el.src = w.src;
    }
    view.appendChild(el);
    $("#gpName").textContent = T(w.title);
    $("#gpDesc").textContent = T(w.desc);
    $("#gpMeta").textContent = T(w.meta);
    $("#gpIndex").textContent = T(gpProj.title).toLocaleUpperCase(I18.lang) + " · " + pad2(gpI + 1) + " / " + pad2(GP_WORKS.length);
    $$(".gp__thumb", gp).forEach((t, k) => { t.classList.toggle("is-on", k === gpI); t.setAttribute("aria-selected", String(k === gpI)); });
  }
  // Kart (veya araçlar bölümündeki "Galeri" bağlantısı) → önce klasör açılır
  function openGallery() {
    if (!gp) return;
    gpLastFocus = document.activeElement;
    gp.classList.add("is-open"); gp.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    gpFolder();
  }
  function closeGallery() {
    if (!gp || !gp.classList.contains("is-open")) return;
    gp.classList.remove("is-open"); gp.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    $("#gpView").innerHTML = ""; // videoyu durdur
    gpProj = null;
    if (gpLastFocus) gpLastFocus.focus({ preventScroll: true });
  }
  $$("[data-gp-open]").forEach((c) => c.addEventListener("click", (e) => { if (!e.target.closest("a")) openGallery(); }));
  if (gp) {
    $("[data-gp-close]", gp).addEventListener("click", closeGallery);
    $("[data-gp-back]", gp).addEventListener("click", gpFolder);
    $$("[data-gp-step]", gp).forEach((b) => b.addEventListener("click", () => gpShow(gpI + Number(b.dataset.gpStep))));
    gp.addEventListener("click", (e) => { if (e.target === gp || e.target.classList.contains("gp__stage")) closeGallery(); });
    addEventListener("keydown", (e) => {
      if (!gp.classList.contains("is-open") || !gpProj) return;
      if (e.key === "ArrowRight") gpShow(gpI + 1);
      else if (e.key === "ArrowLeft") gpShow(gpI - 1);
      else if (e.key === "Backspace") { e.preventDefault(); gpFolder(); }
    });
    // fare tekerleği: açık çalışmada önceki / sonraki iş (klasör görünümünde sayfa normal kayar)
    gp.addEventListener("wheel", wheelStepper(() => gp.classList.contains("is-open") && !!gpProj, (dir) => gpShow(gpI + dir)), { passive: false });
    // dokunmatik kaydırma (karşılaştırma kaydırıcısında ve klasörde devre dışı)
    let sx = null;
    gp.addEventListener("touchstart", (e) => { sx = (!gpProj || e.target.closest(".tk-compare, video")) ? null : e.touches[0].clientX; }, { passive: true });
    gp.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) gpShow(gpI + (dx < 0 ? 1 : -1)); sx = null; });
  }

  /* ------------------------------------------------------------------------
11. AHTAPOT İMLEÇ: logodaki vantuz şeklinde imleç + arkasında sağ/sol dizilen,
    silinen vantuz izleri. Tüm sitede çalışır; FX düğmesi açar/kapatır. Dokunmatik ve
    "hareketi azalt" kullanıcılarında sistem imleci kalır.
     ------------------------------------------------------------------------ */
  (() => {
    const toggleBtn = $("#fxToggle");
    const capable = finePointer && !reduced;
    // FX: vantuz izi açık / kapalı. Seçim tarayıcıda hatırlanır.
    const MODES = ["vantuz", "off"];
    const MODE_TXT = { vantuz: "FX: AÇIK", off: "FX: KAPALI" };
    const MODE_TOAST = { vantuz: "İmleç izi açıldı", off: "İmleç izi kapatıldı" };
    let mode = "vantuz";
    try { if (localStorage.getItem("fxMode") === "off") mode = "off"; } catch (e) {}
    let fxOn = mode !== "off";

    const cvs = document.createElement("canvas");
    cvs.className = "cursor-fx";
    cvs.setAttribute("aria-hidden", "true");
    const dot = document.createElement("div");
    dot.className = "cursor-dot is-hidden";
    dot.setAttribute("aria-hidden", "true");
    document.body.append(cvs, dot);
    const ctx = cvs.getContext("2d");

    let W = 0, H = 0, dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cvs.width = W * dpr; cvs.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    addEventListener("resize", resize);

    onLang(() => sync());
    function sync() {
      fxOn = mode !== "off";
      const active = fxOn && capable;
      document.documentElement.classList.toggle("has-cursor", active);
      if (!active) { ghosts.length = 0; dot.classList.add("is-hidden"); }
      if (toggleBtn) {
        toggleBtn.textContent = T(MODE_TXT[mode]);
        toggleBtn.classList.toggle("is-on", fxOn);
        toggleBtn.setAttribute("aria-pressed", String(fxOn));
        toggleBtn.setAttribute("title", T("İmleç izini aç/kapat"));
      }
      document.dispatchEvent(new CustomEvent("fxchange", { detail: { on: fxOn, mode } }));
    }
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
        ghosts.length = 0; last = null;
        try { localStorage.setItem("fxMode", mode); } catch (e) {}
        sync();
        toast(T(MODE_TOAST[mode]));
      });
    }

    // Ahtapot vantuzu izi: kolun iki sırası gibi, hareket yönüne dik olarak sağ/sol dönüşümlü
    const ghosts = [];
    const GAP = 22, LIFE = 800; // vantuzlar arası mesafe (px) ve iz süresi (ms)
    let last = null, side = 1;
    const INTERACTIVE = "a, button, [role='button'], [role='tab'], [role='slider'], .shot, .track__head, .tb-strip, input, select, textarea, label";

    addEventListener("pointermove", (e) => {
      if (!capable || !fxOn || e.pointerType !== "mouse") return;
      const x = e.clientX, y = e.clientY;
      dot.style.transform = `translate(${x}px, ${y}px)`;
      dot.classList.remove("is-hidden");
      // açılış ekranı sürerken vantuz izi bırakma (rozet ve hatların üstüne binmesin)
      if (loader && !loader.classList.contains("is-done")) { last = { x, y }; return; }
      if (!last) { last = { x, y }; return; }
      let dx = x - last.x, dy = y - last.y, d = Math.hypot(dx, dy);
      const now = performance.now();
      while (d >= GAP) {
        const ux = dx / d, uy = dy / d;
        last = { x: last.x + ux * GAP, y: last.y + uy * GAP };
        side = -side;
        // tek sıra: bir sağa bir sola hafif kayık; boyut ve yön rastgele (organik)
        const off = side * (1.5 + Math.random() * 2.5);
        ghosts.push({ x: last.x - uy * off, y: last.y + ux * off, a: Math.random() * Math.PI, s: 0.6 + Math.random() * 0.75, t: now });
        dx = x - last.x; dy = y - last.y; d = Math.hypot(dx, dy);
      }
      if (ghosts.length > 34) ghosts.splice(0, ghosts.length - 34);
    }, { passive: true });

    document.addEventListener("pointerover", (e) => {
      dot.classList.toggle("is-hover", !!(e.target.closest && e.target.closest(INTERACTIVE)));
    });
    addEventListener("pointerdown", () => dot.classList.add("is-down"));
    addEventListener("pointerup", () => dot.classList.remove("is-down"));
    // oyun iframe'i (Şahkart) içindeki fare için: üstüne gelme / basma durumunu dışarıdan ayarlama
    window.__imlec = {
      hover: (v) => dot.classList.toggle("is-hover", v), down: (v) => dot.classList.toggle("is-down", v),
      hide: () => { dot.classList.add("is-hidden"); dot.classList.remove("is-hover", "is-down"); last = null; },
    };
    // Bir iframe'e tıklanınca (odak oyuna geçince) site fareyi göremez: imleç orada donmasın
    addEventListener("blur", () => { if (document.activeElement && document.activeElement.tagName === "IFRAME") window.__imlec.hide(); });
    // Sayfadan (veya oyun iframe'ine) çıkınca gizle
    document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) { dot.classList.add("is-hidden"); last = null; } });
    // Fare bir iframe'e (oyun) girince site fareyi göremez: imleç kenarda donup kalmasın, gizlensin.
    // Oyun aynı sitedeyse (Şahkart) içerideki hareket siteye aktarılır ve imleç yeniden görünür; değilse oyunun kendi imleci kalır.
    document.addEventListener("pointerover", (e) => { if (e.target && e.target.tagName === "IFRAME") { dot.classList.add("is-hidden"); last = null; } });

    // Logodaki vantuz: krem dolgu, bordo dış hat, içte yarık gibi ince bir halka
    function sucker(g, age) {
      const a = 1 - age, k = g.s * (1 - age * 0.45);
      const rx = 5.9 * k, ry = 5.2 * k; // yuvarlağa yakın, hafif oval
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.a);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(248, 228, 201, ${(a * 0.85).toFixed(3)})`; ctx.fill();
      ctx.lineWidth = 1.3; ctx.strokeStyle = `rgba(125, 20, 48, ${(a * 0.8).toFixed(3)})`; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.46, ry * 0.42, 0, 0, Math.PI * 2);
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(125, 20, 48, ${(a * 0.65).toFixed(3)})`; ctx.stroke();
      ctx.restore();
    }
    function render(now) {
      ctx.clearRect(0, 0, W, H);
      for (let i = ghosts.length - 1; i >= 0; i--) {
        const g = ghosts[i], age = (now - g.t) / LIFE;
        if (age >= 1) { ghosts.splice(i, 1); continue; }
        sucker(g, age);
      }
      requestAnimationFrame(render);
    }
    if (capable) requestAnimationFrame(render);
    sync();
  })();

  /* ------------------------------------------------------------------------
12. HERO RENDER: SÜRÜKLE-EĞ + İNCELEYİCİ (yakınlaştır / gez)
     ------------------------------------------------------------------------ */
  (() => {
    const stage = $("#renderStage");
    const box = $("#inspect");
    if (!stage || !box) return;

    /* --- 12a. Sahnede 3B eğme --- */
    const tilt = (rx, ry) => { stage.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`; };
    let drag = null;

    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
      stage.setPointerCapture(e.pointerId);
      stage.classList.remove("is-hovering");
      stage.classList.add("is-dragging");
    });
    stage.addEventListener("pointermove", (e) => {
      if (drag && e.pointerId === drag.id) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
        tilt(clamp(-dy * 0.18, -20, 20), clamp(dx * 0.28, -42, 42));
        return;
      }
      // Fare ile üzerinde gezinirken hafif "canlı" eğim
      if (!finePointer || reduced || e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      stage.classList.add("is-hovering");
      tilt(-ny * 8, nx * 12);
    });
    const endDrag = (e, cancelled) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasClick = !cancelled && drag.moved < 6;
      drag = null;
      stage.classList.remove("is-dragging", "is-hovering");
      stage.style.transform = ""; // yay geçişiyle (ease-over) yerine oturur
      if (wasClick) openInspect();
    };
    stage.addEventListener("pointerup", (e) => endDrag(e, false));
    stage.addEventListener("pointercancel", (e) => endDrag(e, true));
    stage.addEventListener("pointerleave", () => {
      if (drag) return;
      stage.classList.remove("is-hovering");
      stage.style.transform = "";
    });
    stage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openInspect(); }
    });
    // Touchpad: robotun üstünde iki parmakla YATAY kaydırma → robot döner (sürüklemenin karşılığı).
    // Dikey kaydırma sayfayı kaydırmaya devam eder; parmak kalkınca robot yerine oturur.
    let wRy = 0, wRest;
    stage.addEventListener("wheel", (e) => {
      if (drag || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.ctrlKey) return;
      e.preventDefault(); // (Mac'te yatay kaydırmanın "geri git" hareketini de engeller)
      wRy = clamp(wRy - e.deltaX * 0.25, -42, 42);
      stage.classList.remove("is-hovering");
      stage.classList.add("is-dragging");
      tilt(0, wRy);
      clearTimeout(wRest);
      wRest = setTimeout(() => { wRy = 0; stage.classList.remove("is-dragging"); stage.style.transform = ""; }, 260);
    }, { passive: false });

    /* --- 12b. İnceleyici: yakınlaştır / gez / iki parmak --- */
    const view = $("#inspectView"), img = $("#inspectImg"), pct = $("#inspectPct");
    const MIN = 1, MAX = 5;
    let s = 1, x = 0, y = 0;
    const pointers = new Map();
    let pinch = null, pan = null, lastFocus = null, sw = null;

    function limit() {
      const maxX = Math.max(0, (img.offsetWidth * s - view.clientWidth) / 2 + view.clientWidth * 0.2);
      const maxY = Math.max(0, (img.offsetHeight * s - view.clientHeight) / 2 + view.clientHeight * 0.2);
      if (s <= 1) { x = 0; y = 0; } else { x = clamp(x, -maxX, maxX); y = clamp(y, -maxY, maxY); }
    }
    function apply(animate) {
      limit();
      view.classList.toggle("is-animating", !!animate);
      img.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
      pct.textContent = Math.round(s * 100) + "%";
    }
    // (cx, cy): görünüm merkezine göre odak noktası; o nokta ekranda sabit kalır
    function zoomTo(ns, cx = 0, cy = 0, animate = false) {
      ns = clamp(ns, MIN, MAX);
      x = cx - (cx - x) * (ns / s);
      y = cy - (cy - y) * (ns / s);
      s = ns;
      apply(animate);
    }
    const centerOf = (cx, cy) => {
      const r = view.getBoundingClientRect();
      return [cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)];
    };

    // Aynı inceleyici farklı görsellerle açılabilir (robot render'ı, logo…)
    // (işaretleme bozulsa bile sayfanın geri kalanı çalışsın diye boş öğeye düşer)
    const title = $(".inspect__title", box) || $(".inspect__title") || document.createElement("span");
    // (yazılar Türkçe tutulur, açılırken seçili dile çevrilir)
    const DEF = { src: img.getAttribute("src"), alt: "Mecha robot, yakın inceleme", title: "İNCELEYİCİ // UNIT_01 · MECHA", label: "Mecha robot inceleyici" };
    let curOpt = DEF;
    const inspTexts = () => { img.alt = T(curOpt.alt); title.textContent = T(curOpt.title); box.setAttribute("aria-label", T(curOpt.label)); };
    onLang(() => { if (box.classList.contains("is-open")) inspTexts(); });
    // opt.nav(yön) verilirse birden çok görsel vardır: oklar, ← → tuşları ve yatay kaydırma onu çağırır;
    // opt.count ("3 / 6") sayaçta yazar. Açıkken tekrar çağrılınca yalnızca görsel değişir.
    const count = $(".inspect__count", box);
    function openInspect(opt) {
      const o = opt && opt.src ? opt : DEF;
      if (img.getAttribute("src") !== o.src) img.src = o.src;
      curOpt = o; inspTexts();
      box.classList.toggle("is-logo", o !== DEF && !!o.logo);
      box.classList.toggle("has-nav", !!o.nav);
      if (count) count.textContent = o.count || "";
      if (box.classList.contains("is-open")) { s = 1; x = 0; y = 0; apply(false); return; }
      lastFocus = document.activeElement;
      s = 1; x = 0; y = 0; apply(false);
      box.classList.add("is-open");
      box.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      $("[data-inspect-close]", box).focus();
    }
    window.__openInspect = openInspect; // proje penceresindeki "Büyüt & İncele" için
    function closeInspect() {
      if (!box.classList.contains("is-open")) return;
      box.classList.remove("is-open", "has-nav");
      box.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      pointers.clear(); pinch = null; pan = null;
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }

    // Header'daki logo karosuna tıklayınca logo büyür (linkin kendisi başa dönmeye devam eder)
    $$(".brand__logo, [data-logo-inspect]").forEach((logo) => logo.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      openInspect({ src: "Logo.png", alt: "Eray Güven logosu: kalem tutan ahtapot kolu", title: "İNCELEYİCİ // LOGO", label: "Logo inceleyici", logo: true });
    }));

    // Fare tekerleği → yakınlaş. Touchpad (Mac dahil): iki parmakla sıkıştır → yakınlaş,
    // iki parmakla kaydır → görselde gez. (Sıkıştırma tarayıcıya ctrlKey'li wheel olarak gelir.)
    view.addEventListener("wheel", (e) => {
      e.preventDefault();
      const [cx, cy] = centerOf(e.clientX, e.clientY);
      if (e.ctrlKey) { zoomTo(s * Math.exp(-e.deltaY * 0.01), cx, cy); return; } // sıkıştırma
      if (isTouchpad(e)) { x -= e.deltaX; y -= e.deltaY; apply(false); return; } // iki parmakla kaydırma
      zoomTo(s * Math.exp(-e.deltaY * 0.0015), cx, cy);
    }, { passive: false });
    // Safari (Mac) sıkıştırmayı ayrı "gesture" olaylarıyla gönderir
    let gS = 1;
    view.addEventListener("gesturestart", (e) => { e.preventDefault(); gS = s; });
    view.addEventListener("gesturechange", (e) => {
      e.preventDefault();
      const [cx, cy] = centerOf(e.clientX, e.clientY);
      zoomTo(gS * e.scale, cx, cy);
    });
    view.addEventListener("gestureend", (e) => e.preventDefault());

    view.addEventListener("dblclick", (e) => {
      const [cx, cy] = centerOf(e.clientX, e.clientY);
      zoomTo(s > 1.05 ? 1 : 2, cx, cy, true);
    });

    view.addEventListener("pointerdown", (e) => {
      view.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s };
        pan = null;
      } else if (pointers.size === 1) {
        pan = { x: e.clientX, y: e.clientY, ox: x, oy: y };
        sw = { x: e.clientX, y: e.clientY, s };
        view.classList.add("is-dragging");
      }
    });
    view.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const [cx, cy] = centerOf((a.x + b.x) / 2, (a.y + b.y) / 2);
        zoomTo(pinch.s * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.d), cx, cy);
      } else if (pan) {
        x = pan.ox + (e.clientX - pan.x);
        y = pan.oy + (e.clientY - pan.y);
        apply(false);
      }
    });
    const release = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (pointers.size === 1) {
        const [p] = [...pointers.values()];
        pan = { x: p.x, y: p.y, ox: x, oy: y };
      } else if (pointers.size === 0) {
        pan = null;
        view.classList.remove("is-dragging");
        // yakınlaştırılmamışken yatay kaydırma: sonraki / önceki görsel
        if (sw && e.type === "pointerup" && curOpt.nav && sw.s <= 1.05 && s <= 1.05) {
          const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) curOpt.nav(dx < 0 ? 1 : -1);
        }
      }
      if (pointers.size !== 1) sw = null;
    };
    view.addEventListener("pointerup", release);
    view.addEventListener("pointercancel", release);

    $$("[data-zoom]", box).forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.zoom;
      if (k === "reset") { s = 1; x = 0; y = 0; apply(true); }
      else zoomTo(k === "in" ? s * 1.4 : s / 1.4, 0, 0, true);
    }));
    $("[data-inspect-close]", box).addEventListener("click", closeInspect);
    $$("[data-inspect-nav]", box).forEach((b) => b.addEventListener("click", () => { if (curOpt.nav) curOpt.nav(Number(b.dataset.inspectNav)); }));
    $$("[data-inspect-nav]", box).forEach((b) => b.addEventListener("pointerdown", (e) => e.stopPropagation()));

    // Açıkken klavye kısayolları yalnızca inceleyiciye gider (zaman çizelgesi vb. tetiklenmez)
    addEventListener("keydown", (e) => {
      if (!box.classList.contains("is-open")) return;
      if (e.key === "Escape") { closeInspect(); }
      else if (e.key === "+" || e.key === "=") zoomTo(s * 1.4, 0, 0, true);
      else if (e.key === "-" || e.key === "_") zoomTo(s / 1.4, 0, 0, true);
      else if (e.key === "0") { s = 1; x = 0; y = 0; apply(true); }
      else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && curOpt.nav) curOpt.nav(e.key === "ArrowRight" ? 1 : -1);
      else if (e.key === "Tab") {
        const f = $$("button", box);
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 + f.length : 1)) % f.length].focus();
        return;
      } else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);
  })();

  /* ------------------------------------------------------------------------
12b. BÖLÜM BAŞLIKLARI: Orbitron Black + "silinen yankı" kopyaları.
     Metin Türkçe kurallarla büyük harfe çevrilir. (Orbitron'da İ/Ş/Ğ yok;
     site İngilizceye çevrileceği için bunlar için ek düzeltme yapılmıyor.)
     ------------------------------------------------------------------------ */
  (() => {
    const heads = $$(".sec-head h2");
    if (!heads.length) return;
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const src = heads.map((h) => h.textContent.trim()); // Türkçe asıl metin (lang.js bunlara dokunmaz)
    const render = () => heads.forEach((h, i) => {
      const txt = T(src[i]).toLocaleUpperCase(I18.lang === "en" ? "en" : "tr-TR"), html = esc(txt);
      h.setAttribute("aria-label", txt);
      h.innerHTML =
        `<span class="echo-main" aria-hidden="true">${html}</span>` +
        `<span class="echo echo--1" aria-hidden="true">${html}</span>` +
        `<span class="echo echo--2" aria-hidden="true">${html}</span>`;
    });
    render(); onLang(render);
  })();

  /* ------------------------------------------------------------------------
13. DEVRE ÇİZGİLERİ: her bölüme tohumlu-rastgele hat + köşe işaretleri
     (aynı bölüm her yüklemede aynı görünür, bölümler birbirine benzemez)
     ------------------------------------------------------------------------ */
  (() => {
    const NS = "http://www.w3.org/2000/svg";

    // Köşe işaretleri (portfolyodaki ▬▬ ▪ · ■◘■ · dikey ▪▮▪▪)
    const MARKS = {
      bar:  { w: 58, h: 6,  svg: `<rect class="mk" width="42" height="6"/><rect class="mk" x="50" width="8" height="6"/>` },
      // ■ [◉] ■ (portfolyodaki birebir): kare · oyuk halkalı dikdörtgen · kare.
      // Orta parça even-odd dolgu: dikdörtgen − dış daire + iç daire = oyuk halka.
      chip:  { w: 44, h: 10, svg: `<rect class="mk" width="10" height="10"/><path class="mk" fill-rule="evenodd" d="M12 0h20v10h-20z M17 5a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z M18.2 5a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0 -7.6 0z"/><rect class="mk" x="34" width="10" height="10"/>` },
      chipV: { w: 10, h: 44, svg: `<rect class="mk" width="10" height="10"/><path class="mk" fill-rule="evenodd" d="M0 12h10v20h-10z M0 22a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z M1.2 22a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0 -7.6 0z"/><rect class="mk" y="34" width="10" height="10"/>` },
      vert: { w: 6,  h: 60, svg: `<rect class="mk" width="6" height="6"/><rect class="mk" y="12" width="6" height="30"/><rect class="mk" y="48" width="6" height="6"/><rect class="mk" y="58" width="6" height="2"/>` }
    };

    // Bölüm sırasına göre köşe işaretleri. Kural: bir bölümün alt köşesindeki
    // işaretin hemen altına (sonraki bölümün aynı taraftaki üst köşesine) işaret
    // gelmez; böylece sınırın iki yanında tekrar oluşmaz. Dikey işaret en fazla 2 kez.
    // ■◯■ işareti bazı köşelerde yatay (chip), bazılarında dikey (chipV).
    const MARK_PLAN = [
      [["tr", "bar"], ["bl", "chipV"]],  // Hakkımda
      [["tr", "chip"], ["br", "bar"]],   // Projeler
      [["tl", "chipV"]],                 // Oyun Sahnesi
      [["tr", "bar"], ["bl", "chip"]],   // Geçmiş (zaman çizelgesi)
      [["bl", "chipV"]],                 // Araçlar (sağ altta olunca Mağaza'nın sağ üstündeki ▬▬ ile üst üste biniyordu)
      [["tr", "bar"]],                   // 3D Mağaza
      [["tl", "chip"], ["br", "vert"]]   // İletişim
    ];

    function build(sec, idx) {
      const W = sec.clientWidth, H = sec.clientHeight;
      if (!W || !H) return;
      const out = [];

      // (Kablolar artık sayfa geneli tek katmanda çiziliyor; bkz. 14. bölüm)
      // Köşe işaretleri: sayfa genelinde planlı dağılım; art arda tekrar etmez,
      // dikey işaret seyrek kalır
      (MARK_PLAN[idx] || []).forEach(([c, type]) => {
        const m = MARKS[type];
        const inset = 22;
        const x = c[1] === "l" ? inset : W - inset - m.w;
        const y = c[0] === "t" ? inset : H - inset - m.h;
        out.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${m.svg}</g>`);
      });

      let svg = sec.querySelector(":scope > svg.circuit");
      if (!svg) {
        svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "circuit");
        svg.setAttribute("aria-hidden", "true");
        sec.prepend(svg);
      }
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.innerHTML = out.join("");
    }

    const secs = $$(".section");
    const last = new Map();
    const ro = new ResizeObserver((entries) => {
      entries.forEach((e) => {
        const sec = e.target, W = sec.clientWidth, H = sec.clientHeight;
        const prev = last.get(sec);
        if (prev && prev[0] === W && prev[1] === H) return;
        last.set(sec, [W, H]);
        build(sec, secs.indexOf(sec));
      });
    });
    secs.forEach((s) => ro.observe(s));
  })();

  /* ------------------------------------------------------------------------
14. KABLO AĞI: hero'nun altından sayfa sonuna kadar kesintisiz devre hatları.
    Yatay/dikey koşar, 45° pahla döner, bölüm sınırlarından geçer.
    Doluluk ızgarası sayesinde hatlar üst üste binmez/kesişmez. Tohumlu: her
    yüklemede aynı düzen.
     ------------------------------------------------------------------------ */
  (() => {
    const main = $("main"), hero = $("#hero");
    if (!main || !hero) return;
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "bg-circuit");
    svg.setAttribute("aria-hidden", "true");
    main.prepend(svg);

    const seeded = (seed) => () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    function build() {
      const top = hero.offsetHeight;
      const W = main.clientWidth, H = main.scrollHeight - top;
      if (W < 50 || H < 50) return;
      svg.style.top = top + "px";
      svg.style.height = H + "px";
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

      const r = seeded(20261127);
      const R = (a, b) => a + (b - a) * r();
      const CELL = 22;
      const occ = new Set();
      const key = (x, y) => Math.floor(x / CELL) + "," + Math.floor(y / CELL);

      // Bir doğru parçasını örnekle; dolu hücreye çarparsa çarpmadan önceki noktayı döndür
      function walk(x0, y0, x1, y1, own) {
        const len = Math.hypot(x1 - x0, y1 - y0), steps = Math.max(1, Math.ceil(len / 6));
        let lastOk = [x0, y0];
        for (let i = 1; i <= steps; i++) {
          const t = i / steps, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
          const k = key(x, y);
          if (occ.has(k) && !own.has(k)) return { hit: true, pt: lastOk };
          lastOk = [x, y];
        }
        return { hit: false, pt: [x1, y1] };
      }
      function mark(x0, y0, x1, y1, own) {
        const len = Math.hypot(x1 - x0, y1 - y0), steps = Math.max(1, Math.ceil(len / 6));
        for (let i = 0; i <= steps; i++) {
          const t = i / steps, k = key(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
          occ.add(k); own.add(k);
        }
      }

      // Metin bloklarını "dolu" say: hatlar yazıların içinden geçmesin
      const mr = main.getBoundingClientRect();
      $$(".sec-head, .sec-lede, .about__text, .contact__title, .contact__mail, .contact__grid, .foot").forEach((el) => {
        const b = el.getBoundingClientRect(), pad = 14;
        const x0 = b.left - mr.left - pad, x1 = b.right - mr.left + pad;
        const y0 = b.top - mr.top - top - pad, y1 = b.bottom - mr.top - top + pad;
        for (let yy = y0; yy <= y1; yy += CELL / 2)
          for (let xx = x0; xx <= x1; xx += CELL / 2) occ.add(key(xx, yy));
      });
      // Bölüm köşelerindeki işaretleri (§13: köşeden 22px içeride, en büyüğü 60px) de "dolu" say:
      // kablolar ▮ / ■◉■ / ▬▬ işaretlerinin üstünden geçmesin
      const CZ = 104;
      $$(".section").forEach((sec) => {
        const b = sec.getBoundingClientRect();
        const L = b.left - mr.left, Rt = b.right - mr.left, T = b.top - mr.top - top, B = b.bottom - mr.top - top;
        [[L, T], [Rt - CZ, T], [L, B - CZ], [Rt - CZ, B - CZ]].forEach(([x0, y0]) => {
          for (let yy = y0; yy <= y0 + CZ; yy += CELL / 2)
            for (let xx = x0; xx <= x0 + CZ; xx += CELL / 2) occ.add(key(xx, yy));
        });
      });

      const paths = [], accents = [], vias = [];
      // Yoğunluk: ölçülü (abartmadan)
      const count = Math.round(clamp((H / 340) * Math.sqrt(W / 1440), 5, 22));

      for (let n = 0; n < count; n++) {
        const own = new Set();
        const fromLeft = r() < 0.5;
        let x = fromLeft ? 0 : W, y = Math.round(R(40, H - 40));
        if (occ.has(key(fromLeft ? 2 : W - 2, y))) continue;
        let head = "h", dx = fromLeft ? 1 : -1, dy = 1;
        const pts = [[x, y]];
        const segs = 3 + Math.floor(r() * 5);
        let ended = false;

        for (let s = 0; s < segs && !ended; s++) {
          let nx = x, ny = y;
          if (head === "h") nx = x + dx * R(70, 360);
          else ny = y + dy * R(90, 520);
          ny = clamp(ny, 10, H - 10);

          const res = walk(x, y, nx, ny, own);
          let [ex, ey] = res.pt;
          // Kısa vurgu: uzun yatay parçaların ortasına kalın küçük çizgi
          if (head === "h" && !res.hit && Math.abs(ex - x) > 160 && r() < 0.45) {
            const mx = x + (ex - x) * R(0.35, 0.65);
            accents.push(`M${mx.toFixed(1)} ${ey.toFixed(1)} h${(14 * dx).toFixed(0)}`);
          }
          mark(x, y, ex, ey, own);
          x = ex; y = ey; pts.push([x, y]);
          if (res.hit) { ended = true; vias.push([x, y]); break; }
          if (x <= 0 || x >= W) { ended = true; break; } // sayfa dışına çıktı

          // 45° pah ile dön
          const c = R(14, 38);
          if (head === "h") { dy = r() < 0.72 ? 1 : -1; head = "v"; }
          else { dx = r() < 0.5 ? 1 : -1; head = "h"; }
          const cx = x + dx * c, cy = clamp(y + dy * c, 10, H - 10);
          const cr = walk(x, y, cx, cy, own);
          mark(x, y, cr.pt[0], cr.pt[1], own);
          x = cr.pt[0]; y = cr.pt[1]; pts.push([x, y]);
          if (cr.hit) { ended = true; vias.push([x, y]); break; }
        }
        if (!ended) vias.push([x, y]);
        if (pts.length < 3) continue;
        paths.push("M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L"));
      }

      svg.innerHTML =
        paths.map((d) => `<path d="${d}"/>`).join("") +
        accents.map((d) => `<path class="acc" d="${d}"/>`).join("") +
        vias.filter(([vx]) => vx > 4 && vx < W - 4).map(([vx, vy]) => `<circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="2.4"/>`).join("");
    }

    // Devre arka planı açılış ekranı bittikten sonra çizilir: yükleme animasyonu takılmasın
    let raf = 0, lastSize = "", ready = false;
    onReady.push(() => setTimeout(() => { ready = true; schedule(); }, 750));
    const schedule = () => {
      if (!ready) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const size = main.clientWidth + "x" + main.scrollHeight + "x" + hero.offsetHeight;
        if (size === lastSize) return;
        lastSize = size;
        build();
      });
    };
    new ResizeObserver(schedule).observe(main);
    schedule();
  })();

  /* ------------------------------------------------------------------------
14b. SES: üst menüdeki "SES" düğmesiyle açılır (varsayılan KAPALI, tercih hatırlanır).
     Sesler dosyasız, Web Audio ile anında üretilir. Tarayıcılar sesi ancak bir
     tıklamadan sonra çalmaya izin verdiği için ses motoru ilk etkileşimde başlatılır.
     Kullanım: sfx.play("bip") · ileride müzik de aynı düğmeye bağlanacak.
     ------------------------------------------------------------------------ */
  const sfx = (() => {
    let ac = null, master = null, ui = null, out = null, on = false; // out: o an çalan sesin gideceği kanal
    on = true; // ses varsayılan AÇIK; ziyaretçi kapatırsa tercihi hatırlanır
    try { on = localStorage.getItem("sound") !== "0"; } catch (e) {}
    // tarayıcı sayfada bir tıklama/tuş görmeden ses motorunu başlatmaya izin vermez
    const activated = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
    function ensure() {
      if (ac) { if (ac.state !== "running" && activated()) ac.resume().catch(() => {}); return ac; }
      if (!activated()) return null; // henüz etkileşim yok: askıda kalan bir ses motoru oluşturma
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0.32; master.connect(ac.destination); // genel ses (robot bu seviyede)
      ui = ac.createGain(); ui.gain.value = 1.85; ui.connect(master); // arayüz sesleri robottan biraz daha yüksek
      return ac;
    }
    // ilk tıklama/dokunuşta ses motorunu hazırla (ses açıksa)
    // (pointerdown bazı tarayıcılarda yeterli sayılmıyor; click/pointerup/keydown asıl izni verir)
    ["pointerup", "click", "keydown", "touchend"].forEach((ev) => addEventListener(ev, () => { if (on) ensure(); }, { capture: true, passive: true }));

    // tek ton: frekans (to ile kaydırma), süre, dalga türü, ses, gecikme
    function tone(f, dur, { to, type = "sine", vol = 0.5, delay = 0, attack = 0.005, vib = 0 } = {}) {
      const t0 = ac.currentTime + delay;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t0);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
      if (vib) { // titreme (baş dönmesi gibi)
        const l = ac.createOscillator(), lg = ac.createGain();
        l.frequency.value = 9; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur);
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(out || master); o.start(t0); o.stop(t0 + dur + 0.02);
    }
    // kısa filtreli gürültü: metal ayak tıkırtısı
    let noiseBuf = null;
    function tick(vol = 0.12, freq = 3200, delay = 0) {
      if (!noiseBuf) {
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.05, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      }
      const t0 = ac.currentTime + delay;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noiseBuf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 6; g.gain.value = vol;
      s.connect(f); f.connect(g); g.connect(out || master); s.start(t0); s.stop(t0 + 0.05);
    }
    // synth "pluck": iki hafif detune testere dalga + hızla kapanan lowpass filtre (synthwave/cyberpunk tınısı)
    function pluck(f, { vol = 0.05, dur = 0.5, delay = 0, bright = 3200 } = {}) {
      const t0 = ac.currentTime + delay;
      const flt = ac.createBiquadFilter(), g = ac.createGain();
      flt.type = "lowpass"; flt.Q.value = 7;
      flt.frequency.setValueAtTime(bright, t0); flt.frequency.exponentialRampToValueAtTime(Math.max(180, f * 0.9), t0 + dur * 0.6);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      [-7, 7].forEach(c => { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = c; o.connect(flt); o.start(t0); o.stop(t0 + dur + 0.02); });
      flt.connect(g); g.connect(out || master);
    }
    // FM "cam" tonu: sinüs taşıyıcı + oransız modülatör, modülasyon hızla söner → temiz, metalik-cam, fütüristik cihaz sesi
    function fm(f, { vol = 0.05, dur = 0.3, ratio = 3.5, index = 2.2, delay = 0, glide = 1.02 } = {}) {
      const t0 = ac.currentTime + delay;
      const c = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
      c.type = "sine"; m.type = "sine";
      c.frequency.setValueAtTime(f / glide, t0); c.frequency.exponentialRampToValueAtTime(f, t0 + 0.03); // minik yukarı kayma
      m.frequency.value = f * ratio;
      mg.gain.setValueAtTime(f * index, t0); mg.gain.exponentialRampToValueAtTime(1, t0 + dur * 0.5);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      m.connect(mg); mg.connect(c.frequency); c.connect(g); g.connect(out || master);
      c.start(t0); m.start(t0); c.stop(t0 + dur + 0.02); m.stop(t0 + dur + 0.02);
    }
    const r = (a, b) => a + Math.random() * (b - a);
    const SOUNDS = {
      bip:     () => { tone(1250, 0.07, { type: "square", vol: 0.12 }); tone(1650, 0.07, { type: "square", vol: 0.1, delay: 0.08 }); },
      ask:     () => { tone(700, 0.16, { to: 1300, type: "triangle", vol: 0.28 }); },             // "?"
      step:    () => tick(r(0.05, 0.09), r(2600, 4200)),
      hop:     () => { tone(260, 0.2, { to: 820, type: "sine", vol: 0.45 }); tick(0.12, 1800, 0.26); }, // boing + iniş
      spin:    () => { tone(380, 0.5, { to: 1700, type: "sawtooth", vol: 0.09 }); tone(760, 0.5, { to: 3400, type: "sine", vol: 0.12 }); },
      dance:   () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.12, { type: "triangle", vol: 0.3, delay: i * 0.13 })); },
      shy:     () => { tone(1000, 0.32, { to: 520, type: "sine", vol: 0.25 }); tone(1500, 0.18, { to: 900, type: "sine", vol: 0.12, delay: 0.05 }); },
      dizzy:   () => { tone(620, 0.9, { to: 380, type: "triangle", vol: 0.25, vib: 60 }); },
      sparkle: () => { [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, 0.35, { type: "triangle", vol: 0.16, delay: i * 0.06 })); },
      angry:   () => { tone(110, 0.38, { type: "square", vol: 0.16 }); tone(117, 0.38, { type: "sawtooth", vol: 0.12 }); tone(90, 0.22, { type: "square", vol: 0.14, delay: 0.42 }); },
      summon:  () => { tone(880, 0.12, { type: "sine", vol: 0.3 }); tone(1320, 0.18, { type: "sine", vol: 0.25, delay: 0.1 }); },
      happy:   () => { tone(880, 0.08, { type: "square", vol: 0.1 }); tone(1175, 0.08, { type: "square", vol: 0.1, delay: 0.09 }); tone(1568, 0.14, { type: "square", vol: 0.1, delay: 0.18 }); },
      hello:   () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.11, { type: "square", vol: 0.09, delay: i * 0.1 })); },
      bye:     () => { tone(1175, 0.12, { type: "square", vol: 0.09 }); tone(784, 0.2, { type: "square", vol: 0.09, delay: 0.13 }); },
      sad:     () => { tone(560, 0.55, { to: 300, type: "triangle", vol: 0.25 }); },
      on:      () => { tone(660, 0.1, { type: "sine", vol: 0.3 }); tone(990, 0.16, { type: "sine", vol: 0.3, delay: 0.09 }); },
      // --- arayüz sesleri (robot seslerinden daha yumuşak ve kısa) ---
      hover:   () => tick(0.04, 5200),                                                            // fareyle üstüne gelince çok hafif tık
      // proje kartı üstüne gelme: tık yerine yumuşak, hafif yukarı süzülen sinüs "tuu" (click/nav ailesiyle uyumlu)
      hoverCard: () => {
        tone(587, 0.14, { to: 784, type: "sine", vol: 0.09, attack: 0.012 });
        tone(1175, 0.1, { to: 1568, type: "sine", vol: 0.02, attack: 0.015, delay: 0.015 });
      },
      click:   () => { tone(1400, 0.045, { to: 900, type: "sine", vol: 0.22 }); },  // düğme / bağlantı (üstündeki "çi" tık kaldırıldı: tick(0.05, 4200))
      select:  () => {                                                                               // araç seçme: dijital "veri yüklendi" — iki hızlı pip + parlak onay
        // beğenilen click/nav/open sesleriyle aynı aile: kısa, temiz sinüs "tı-tiu" (yukarı süzülen iki nota)
        tone(1047, 0.06, { type: "sine", vol: 0.2 });
        tone(1319, 0.13, { to: 1568, type: "sine", vol: 0.17, delay: 0.055 });
      },
      open:    () => { tone(420, 0.22, { to: 980, type: "sine", vol: 0.24 }); tone(840, 0.18, { to: 1960, type: "triangle", vol: 0.08, delay: 0.04 }); }, // proje / pencere açılır
      close:   () => { tone(900, 0.18, { to: 380, type: "sine", vol: 0.22 }); },                     // pencere kapanır
      // slayt / galeri ilerler: eski "çi + üçgen dalga" sert geliyordu → click/nav ailesinden yumuşak sinüs "fıı" (yukarı süzülür)
      slide:   () => { tone(880, 0.1, { to: 1175, type: "sine", vol: 0.16, attack: 0.008 }); }, // eski: tick(0.07, 2400); tone(700, 0.07, { to: 1050, type: "triangle", vol: 0.12 })
      nav:     () => { tone(760, 0.06, { type: "sine", vol: 0.2 }); tone(1140, 0.09, { type: "sine", vol: 0.16, delay: 0.06 }); }, // menüden bölüme atla
      // oynar harfler (GÜNCEL): nav/click sesleriyle aynı temiz sinüs — kısa "tın", harf sırasıyla pentatonik yükselir
      note:    (i = 0) => {
        const SC = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637];
        const f = SC[Math.max(0, Math.min(SC.length - 1, i))];
        tone(f, 0.16, { type: "sine", vol: 0.11, attack: 0.006 });
        tone(f * 1.5, 0.1, { type: "sine", vol: 0.025, attack: 0.008, delay: 0.02 }); // çok hafif beşli → parlak ama yumuşak
      },
      // YEDEK 3 — FM cam tonu (beğenilmedi)
      noteFm: (i = 0) => {
        const SC = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637]; // pentatonik, bir oktav yukarıda (daha "cihaz")
        const f = SC[Math.max(0, Math.min(SC.length - 1, i))];
        fm(f, { vol: 0.07, dur: 0.3, index: 1.4 });                              // ana cam tonu
        tone(f * 4, 0.025, { type: "sine", vol: 0.01, attack: 0.002, delay: 0.012 }); // çok tiz dijital pırıltı
        fm(f, { vol: 0.018, dur: 0.22, index: 0.8, delay: 0.11 });              // kısa dijital yankı
      },
      // YEDEK 2 — 80'ler synthwave pluck (beğenilmedi: "fazla 80'ler")
      noteRetro: (i = 0) => {
        const SC = [220, 262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175];
        const f = SC[Math.max(0, Math.min(SC.length - 1, i))];
        pluck(f, { vol: 0.028, dur: 0.45 });                                // ana vuruş
        tone(f * 2, 0.05, { type: "square", vol: 0.005, attack: 0.002 });   // ucunda minik dijital parlama
        pluck(f, { vol: 0.01, dur: 0.35, delay: 0.16, bright: 1800 });     // ekosu (delay)
        pluck(f, { vol: 0.004, dur: 0.3, delay: 0.32, bright: 1200 });     // ekonun ekosu
      },
      // ESKİ harf sesi (yedek, şu an kullanılmıyor): geri dönmek için yukarıdaki "note" ile adını değiştir
      noteSoft: (i = 0) => {
        // huzurlu, yumuşak çan/rüzgâr çanı: bir oktav alçak, sert vuruş yok, yavaşça açılıp uzun söner
        const SC = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319];
        const f = SC[Math.max(0, Math.min(SC.length - 1, i))];
        tone(f, 1.3, { type: "sine", vol: 0.07, attack: 0.03 });               // ana ton
        tone(f * 2, 0.9, { type: "sine", vol: 0.018, attack: 0.04 });          // çok hafif üst tını
        tone(f, 1.1, { type: "sine", vol: 0.025, attack: 0.05, delay: 0.18 }); // uzaktan yankı
      },
      ok:      () => { [784, 1047, 1319].forEach((f, i) => tone(f, 0.14, { type: "triangle", vol: 0.2, delay: i * 0.08 })); }, // başarılı
      err:     () => { tone(330, 0.12, { type: "square", vol: 0.08 }); tone(262, 0.18, { type: "square", vol: 0.08, delay: 0.12 }); } // hata
    };
    let lastStep = 0;
    // arayüz sesleri ayrı kanaldan (ui) çıkar: robotun seviyesi değişmeden bunlar biraz daha yüksek
    const UI = new Set(["hover", "hoverCard", "click", "select", "open", "close", "slide", "nav", "ok", "err", "note", "noteSoft", "noteRetro", "noteFm"]);
    const run = (name, arg) => { out = UI.has(name) ? ui : master; try { SOUNDS[name](arg); } finally { out = null; } };
    return {
      get on() { return on; },
      set(v) { on = v; try { localStorage.setItem("sound", v ? "1" : "0"); } catch (e) {} if (v) ensure(); },
      play(name, arg) {
        if (!on || !SOUNDS[name] || !ensure()) return;
        if (name === "step") { const n = performance.now(); if (n - lastStep < 90) return; lastStep = n; } // hızlı koşuda tıkırtı yığılmasın
        if (ac.state === "running") { run(name, arg); return; }
        // motor henüz uyanıyorsa (ilk tıklama) sesi atlama: uyanınca çal (sürekli/üstüne gelme sesleri hariç)
        if (name !== "step" && name !== "hover" && name !== "hoverCard" && name !== "note" && activated()) ac.resume().then(() => { if (ac.state === "running") run(name, arg); }).catch(() => {});
      }
    };
  })();
  window.__sfx = sfx; // sayfanın üstündeki bölümler (form vb.) de çalabilsin

  /* Arayüz sesleri: tek yerden, tıklanan/üstüne gelinen öğeye göre seçilir.
     Kendi sesi olan öğeler (Scrappy, SES düğmesi) burada atlanır. */
  (() => {
    const SKIP = "#soundToggle, #spiderToggle, .spider-fx, #sketchBox .store-nav, .sketch-lens .store-nav"; // defter okları: sayfa sesi eskiz.js'te
    const RULES = [ // ilk eşleşen kural kazanır
      ["close", "[data-gp-close], [data-alf-close], [data-tk-close], [data-close-modal], .inspect [data-inspect-close], .modal__backdrop"],
      ["slide", "[data-tk-step], [data-gp-step], .tk__dot, .gp__thumb, [data-gp-back], .tk-compare__range"],
      ["open",  "[data-alf-open], [data-deck-open], [data-gp-open], [data-project-open], [data-project], .gpf, [data-logo-inspect], .brand__logo"],
      ["select", ".tl, .tb-strip"],
      ["nav",   ".nav a, a[href^='#']"],
      ["click", "a, button, [role='button'], summary, label[for]"],
    ];
    const pick = (el) => { for (const [n, sel] of RULES) { const m = el.closest(sel); if (m) return [n, m]; } return [null, null]; };
    addEventListener("click", (e) => {
      if (!e.isTrusted || e.target.closest(SKIP)) return;
      const [n] = pick(e.target);
      if (n) sfx.play(n);
      // (boş yere sol tık sesi: damla ve vantuz denendi, ikisi de beğenilmedi → boş tık sessiz)
    }, { capture: true });
    // fareyle üstüne gelme: aynı öğede tekrar çalmaz, sık tekrarı sınırlı
    if (finePointer) {
      let lastEl = null, lastT = 0;
      addEventListener("pointerover", (e) => {
        if (e.pointerType !== "mouse") return;
        // araç kartlarında (.tl) üstüne gelme sesi yok: fareyle gezerken sürekli tıkırdıyordu
        // proje kartının içindeki her şey (bağlantılar dahil) kartın kendisi sayılır: kart başına tek ses
        const t = e.target.closest(".shot") || e.target.closest("a, button, .gpf, .tb-strip");
        if (t && t.closest(".tl")) return;
        if (!t || t === lastEl || t.closest(SKIP) || t.disabled) { if (!t) lastEl = null; return; }
        lastEl = t;
        const now = performance.now(); if (now - lastT < 70) return; lastT = now;
        // düğme/bağlantı üstüne gelme "tık"ı kaldırıldı (ayak sesine benziyordu); geri açmak için: sfx.play(t.matches(".shot") ? "hoverCard" : "hover")
        // proje kartı üstüne gelme sesi de kapatıldı; geri açmak için: if (t.matches(".shot")) sfx.play("hoverCard");
      }, { passive: true });
    }
    // ESC ile açık pencere kapanınca
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.querySelector(".vfs:not([hidden])") && document.querySelector(".gp.is-open, .tk.is-open, .modal.is-open, .inspect.is-open")) sfx.play("close");
    }, { capture: true });
  })();
  (() => { // TEMA düğmesi: açık ↔ karanlık (tercih hatırlanır; ilk uygulama index.html <head> içinde)
    const b = $("#themeToggle"); if (!b) return;
    const meta = $('meta[name="theme-color"]');
    const sync = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      b.setAttribute("aria-pressed", String(dark));
      b.setAttribute("aria-label", T(dark ? "Açık temaya geç" : "Karanlık temaya geç"));
      if (meta) meta.content = dark ? "#1b1715" : "#ede6e1";
    };
    sync(); onLang(sync);
    b.addEventListener("click", () => {
      const dark = document.documentElement.dataset.theme !== "dark";
      if (dark) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme;
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
      sync();
    });
  })();
  (() => { // SES düğmesi
    const b = $("#soundToggle"); if (!b) return;
    const txt = $(".snd-btn__txt", b);
    const sync = () => {
      b.classList.toggle("is-on", sfx.on); b.setAttribute("aria-pressed", String(sfx.on));
      txt.textContent = T(sfx.on ? "SES: AÇIK" : "SES: KAPALI");
      b.setAttribute("aria-label", T(sfx.on ? "Sesleri kapat" : "Sesleri aç"));
    };
    sync(); onLang(sync);
    b.addEventListener("click", () => { sfx.set(!sfx.on); sync(); if (sfx.on) setTimeout(() => sfx.play("on"), 30); });
  })();

  /* ------------------------------------------------------------------------
15. MEKANİK ÖRÜMCEK "SCRAPPY": ekranda serbestçe gezer.
    Üzerine gelince durur ve imlece bakar; tıklayınca zıplar, tepki verir,
    ekran dışına kaçar; birkaç saniye sonra başka bir kenardan geri gelir.
    Bacaklar 2 parçalı IK ile çizilir, çapraz gruplar halinde adım atar.
     ------------------------------------------------------------------------ */
  (() => {
    if (reduced) return;
    const cvs = document.createElement("canvas");
    cvs.className = "spider-fx";
    cvs.setAttribute("aria-hidden", "true");
    document.body.appendChild(cvs);
    const ctx = cvs.getContext("2d");

    let W = 0, H = 0, dpr = 1;
    // Dokunmatik ekran: tuval sayfayla birlikte kayar (position: absolute). Ekrana sabit tuvalde
    // parmakla kaydırınca robot bir kare geriden geliyor, takılıyor gibi görünüyordu.
    const touch = matchMedia("(pointer: coarse)").matches, PAD = touch ? 320 : 0;
    if (touch) cvs.classList.add("is-touch");
    const S = innerWidth < 640 ? 0.8 : 1; // ölçek
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cvs.width = W * dpr; cvs.height = (H + 2 * PAD) * dpr;
      if (touch) { cvs.style.width = W + "px"; cvs.style.height = H + 2 * PAD + "px"; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    addEventListener("resize", resize);

    const C = { body: "#4a423e", plate: "#5c534e", key: "#f0535a", peach: "#f3a482", sun: "#ffc864", cream: "#faf6f3", ink: "#2b2623",
                // Robot çiziminin renkleri
                yel: "#f2c014", yelD: "#d79b0c", yelL: "#f8d653", org: "#f47b20", orgD: "#d9661a", blu: "#7bb8d4", bluD: "#5f9fbd", lite: "#e9f1f4" };
    const TOP = 70, BOTTOM = 66; // üst menü ve alt zaman çizelgesinden uzak dur
    const rnd = (a, b) => a + Math.random() * (b - a);

    const sp = { x: -80, y: 300, a: 0, v: 0, mode: "away", t: 0, timer: 1e9, tx: 0, ty: 0,
                 hop: 0, hopV: 0, blink: 0, bubble: null, look: null, enabled: false };

    // Üstten görünüş (Eray'ın robot çizimi): sp.x/sp.y = gövde merkezi, ileri = +x.
    // 4 bacak: kalça gövde köşelerinde, ayaklar dışarıda. side: -1 sol, +1 sağ.
    const BODY_CY = 0;
    const LEGS = [
      { side: -1, hx:  8, hy: -12, rx:  17, ry: -24, group: 0 }, // ön sol
      { side:  1, hx:  8, hy:  12, rx:  17, ry:  24, group: 1 }, // ön sağ
      { side: -1, hx: -8, hy: -12, rx: -14, ry: -24, group: 1 }, // arka sol
      { side:  1, hx: -8, hy:  12, rx: -14, ry:  24, group: 0 }  // arka sağ
    ];
    const legs = LEGS.map((d) => ({ ...d, fx: 0, fy: 0, sx: 0, sy: 0, ex: 0, ey: 0, st: 1 }));
    const toWorld = (bx, by) => {
      const c = Math.cos(sp.a), s = Math.sin(sp.a);
      return [sp.x + (bx * c - by * s) * S, sp.y + (bx * s + by * c) * S];
    };
    const restOf = (l) => toWorld(l.rx, l.ry);
    const prints = []; // ayak izleri
    function plantFeet() {
      legs.forEach((l) => { const [x, y] = restOf(l); l.fx = l.ex = x; l.fy = l.ey = y; l.st = 1; });
    }

    // Örümcek SAYFA koordinatında yaşar (ekrana sabit değil): sayfa kayınca
    // bulunduğu yerde kalır, içerikle birlikte yukarı kayar.
    const docH = () => document.documentElement.scrollHeight;
    function pickTarget() { // bulunduğu bölgede dolaşır
      sp.tx = clamp(sp.x + rnd(-360, 360), 70, W - 70);
      sp.ty = clamp(sp.y + rnd(-260, 260), 70, docH() - 70);
    }
    function enterFromEdge(near) { // sol/sağ kenardan girer (near: sayfa koordinatı)
      // kendiliğinden dönüşte gittiği kenardan (ve aynı yükseklikten, ekrandaysa) geri gelir
      const ex = sp.exit; sp.exit = null;
      // çağırınca da (düğme / sağ tık) son çıktığı kenardan gelir; hiç çıkmadıysa çağrılan yere yakın kenardan
      const left = ex ? ex.left : near ? near.x < W / 2 : Math.random() < 0.5;
      sp.x = left ? -60 : W + 60;
      const top = scrollY + TOP + 60, bot = scrollY + H - BOTTOM - 60;
      sp.y = near ? near.y : ex && ex.y > top && ex.y < bot ? ex.y : rnd(top, bot);
      pickTarget();
      sp.a = Math.atan2(sp.ty - sp.y, sp.tx - sp.x);
      plantFeet();
      sp.mode = "wander";
    }
    function say(text, dur = 1.4, face = "") { sp.bubble = { text: T(text), t: 0, dur, face }; }

    // Etkileşim: üzerine gel → bak; tıkla → tepki + kaç
    let pointer = { x: -999, y: -999, cx: -999, cy: -999, fine: false };
    let swallowClick = 0, lastTap = null;
    const hit =(x, y, r = 34) => sp.mode !== "away" && Math.hypot(x - sp.x, y - (sp.y - BODY_CY * S)) < r * S;

    // İmleç ekran koordinatında saklanır; her karede sayfa koordinatına çevrilir
    addEventListener("pointermove", (e) => { pointer.cx = e.clientX; pointer.cy = e.clientY; pointer.fine = e.pointerType === "mouse"; }, { passive: true });
    // Çift dokunma (parmak / Apple Pencil / kalem): boş yere → Scrappy koşar · Scrappy'ye → görev menüsü
    let lastDouble = 0, lastType = "mouse";
    function doubleTap(cx, cy, target) {
      if (performance.now() - lastDouble < 600) return true; // aynı çift dokunma iki yoldan gelirse bir kez işle
      lastDouble = performance.now();
      if (hit(cx + scrollX, cy + scrollY, 38)) { swallowClick = lastDouble; if (SCRAPPY_TASKS) openTaskMenu(); return true; }
      // bağlantı, düğme, form, video ve oyun alanındaki çift dokunmalara karışma
      if (target.closest && !target.closest("a, button, input, textarea, select, label, iframe, video, [contenteditable], .game-stage__viewport, .tk, .gp, .modal")) summon(cx, cy);
      return true;
    }
    // Üstte bir pencere açıkken (inceleyici, proje galerisi, sunum, alfabe, eskiz büyüteci…) Scrappy
    // tıklama / çift tıklama / sağ tık / imlece bakma tepkisi vermez, yalnızca arkada gezer.
    const ustEkran = () => !!document.querySelector(".inspect.is-open, .gp.is-open, .tk.is-open, .modal.is-open, .sketch-lens.is-open");
    // bazı tarayıcılar (iPad Safari, kalem) ikinci pointerdown yerine yalnızca dblclick gönderir: yedek yol
    addEventListener("dblclick", (e) => { if (ustEkran()) return; if (sp.enabled && lastType !== "mouse") doubleTap(e.clientX, e.clientY, e.target); }, true);
    addEventListener("pointerdown", (e) => {
      lastType = e.pointerType;
      if (ustEkran()) { lastTap = null; return; }
      if (e.button !== 0) return; // tepkiler yalnızca sol tıkla; sağ tık sadece çağırır
      if (e.target.closest && e.target.closest(".scrappy-menu")) return; // görev menüsüne tıklamak robota dokunmak sayılmasın
      const px = e.clientX + scrollX, py = e.clientY + scrollY;
      // Dokunmatik ekranda sağ tık yok: ÇİFT DOKUNMA onun yerini alır
      //  - boş bir yere çift dokun → Scrappy oraya koşar · Scrappy'ye çift dokun → görev menüsü
      if (e.pointerType !== "mouse" && sp.enabled) {
        const now = performance.now();
        const dbl = lastTap && now - lastTap.t < 480 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 64; // kalemle/parmakla çift dokunma payı geniş
        lastTap = dbl ? null : { t: now, x: e.clientX, y: e.clientY };
        if (dbl && doubleTap(e.clientX, e.clientY, e.target)) return;
      }
      if (!sp.enabled || !hit(px, py, 38)) return;
      swallowClick = performance.now();
      react(px, py);
    }, true);
    // Örümceğe yapılan tıklama alttaki bağlantıyı tetiklemesin
    addEventListener("click", (e) => {
      if (performance.now() - swallowClick < 600) { e.preventDefault(); e.stopPropagation(); swallowClick = 0; }
    }, true);

    // Tıklama tepkileri (ekrandan kaçmaz; tepkiden sonra gezmeye devam eder)
    const REACTIONS = {
      hop:     { dur: 0.75 }, // klasik zıplama + baloncuk
      spin:    { dur: 0.85 }, // kendi etrafında döner: "wee!"
      dance:   { dur: 1.4 },  // sağa sola sallanıp zıplar, kalpler uçar
      shy:     { dur: 1.1 },  // utanır, geri geri gider, yanaklar kızarır
      dizzy:   { dur: 1.2 },  // başı döner, gözler x x
      sparkle: { dur: 0.85 }  // keyframe elmasları saçar
    };
    const particles = [];
    let lastReact = "", clickTimes = [], summonTimes = [];
    const isAngry = () => performance.now() < (sp.angryUntil || 0);
    // Seyrek sinirlenir: kısa sürer, bittikten sonra 12 sn boyunca tekrar sinirlenmez
    const ANGRY_MS = 2200, ANGRY_COOLDOWN = 12000;
    const canGetAngry = () => performance.now() > (sp.angryUntil || 0) + ANGRY_COOLDOWN;
    function getAngry() {
      sp.angryUntil = performance.now() + ANGRY_MS;
      say("", 1.4, "angry"); // yalnızca çizgi kızgın surat
      sfx.play("angry");
    }
    function burstHearts(n) {
      for (let i = 0; i < n; i++) particles.push({ kind: "heart", x: sp.x + rnd(-10, 10), y: sp.y - 14 * S, vx: rnd(-18, 18), vy: rnd(-70, -45), t: 0, life: rnd(0.9, 1.3), s: rnd(3, 4.6) });
    }
    function burstDiamonds(n) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rnd(-0.2, 0.2), sp0 = rnd(70, 120);
        particles.push({ kind: "diamond", x: sp.x, y: sp.y - BODY_CY * S, vx: Math.cos(a) * sp0, vy: Math.sin(a) * sp0, t: 0, life: 0.6, s: rnd(4, 6) });
      }
    }
    function react(px, py) {
      if (sp.mode === "flee" || sp.mode === "away" || sp.mode === "task") return; // görevdeyken tıklama görevi bölmez
      const now = performance.now();
      clickTimes = clickTimes.filter((t) => now - t < 2000); clickTimes.push(now);
      sp.v = 0; sp.blink = 0; sp.t = 0; sp.baseA = sp.a; sp.from = { x: px, y: py };

      // Çok hızlı üst üste tıklanırsa biraz bozulur ve kısa bir mesafe uzaklaşır (ekranda kalır)
      if (clickTimes.length >= 7 && canGetAngry()) {
        clickTimes = [];
        getAngry();
        const ang = Math.atan2(sp.y - py, sp.x - px);
        sp.tx = clamp(sp.x + Math.cos(ang) * 170, 50, W - 50);
        sp.ty = clamp(sp.y + Math.sin(ang) * 170, 70, docH() - 70);
        sp.mode = "come"; sp.annoyed = true;
        return;
      }

      const keys = Object.keys(REACTIONS).filter((k) => k !== lastReact);
      const type = keys[Math.floor(Math.random() * keys.length)];
      lastReact = type;
      sp.mode = "react"; sp.rtype = type;
      sfx.play(type); // her tepkinin kendi sesi (hop, spin, dance, shy, dizzy, sparkle)
      if (type === "hop") { sp.hopV = 210; say(["!", "bip!", "!?", "♥", "bzzt!"][Math.floor(Math.random() * 5)], 0.9); }
      if (type === "spin") { sp.hopV = 120; say("wee!", 0.9); }
      if (type === "dance") { say("♪", 1.3); burstHearts(3); }
      if (type === "shy") { say("///", 1.1); }
      if (type === "dizzy") { say("@_@", 1.2); }
      if (type === "sparkle") { sp.hopV = 160; say("✦", 0.8); burstDiamonds(8); }
      if (type !== "dance" && Math.random() < 0.35) burstHearts(2); // arada kalp
    }
    function startFlee() {
      const fx = sp.fleeFrom ? sp.fleeFrom.x : pointer.x, fy = sp.fleeFrom ? sp.fleeFrom.y : pointer.y;
      let ang = Math.atan2(sp.y - fy, sp.x - fx);
      if (!isFinite(ang)) ang = Math.random() * Math.PI * 2;
      // en yakın yan kenara (sol/sağ) doğru kaç
      const edge = sp.x < W / 2 ? Math.PI : 0;
      ang = Math.atan2(Math.sin(ang) * 0.4, Math.cos(ang) * 0.4 + Math.cos(edge) * 1.4);
      sp.tx = sp.x + Math.cos(ang) * 3000; sp.ty = sp.y + Math.sin(ang) * 3000;
      sp.mode = "flee";
    }

    // Sağ tık: örümcek o noktaya hızla koşar. Bağlantı/görsel/form/oyun alanı ve
    // seçili metinde tarayıcının normal sağ tık menüsü korunur.
    const pings = [];
    addEventListener("contextmenu", (e) => {
      if (!sp.enabled || ustEkran()) return;
      // dokunmatikte basılı tutmak da "contextmenu" gönderir: orada yalnızca ÇİFT DOKUNMA çağırsın
      if ((e.pointerType && e.pointerType !== "mouse") || lastType !== "mouse") return;
      if (e.target.closest && e.target.closest("a, img, input, textarea, select, iframe, video, [contenteditable]")) return;
      if (String(getSelection && getSelection()).trim()) return;
      e.preventDefault();
      // Scrappy'nin tam üstüne sağ tık: görev menüsü (görevler kapalıysa hiçbir şey olmaz)
      if (hit(e.clientX + scrollX, e.clientY + scrollY, 38)) { if (SCRAPPY_TASKS) openTaskMenu(); return; }
      closeTaskMenu();
      summon(e.clientX, e.clientY);
    });
    function summon(x, y) { // x, y: ekran koordinatı → sayfa koordinatına çevrilir
      const tx = clamp(x, 30, W - 30), ty = clamp(y, TOP + 24, H - BOTTOM - 24) + scrollY;
      pings.push({ x: tx, y: ty, t: 0 });
      sfx.play("summon");
      if (sp.mode === "away") enterFromEdge({ x: tx, y: ty });
      if (sp.task) { sp.task = null; cvs.classList.remove("is-above"); } // başka yere çağrılırsa görev iptal
      sp.tx = tx; sp.ty = ty; sp.mode = "come"; sp.t = 0; sp.annoyed = false;
      // Üst üste sağ tıkla çağrılırsa sinirlenir (kızgın surat)
      const now = performance.now();
      summonTimes = summonTimes.filter((t) => now - t < 2500); summonTimes.push(now);
      if (summonTimes.length >= 7 && canGetAngry()) { summonTimes = []; getAngry(); }
      else if (!isAngry()) say("!", 0.6); // sinirliyken tekrar çağırmak süreyi uzatmaz
    }

    /* ---- GÖREVLER: Scrappy'ye sağ tıkla → menüden görev seç → ilgili düğmeye koşup basar.
       Tamamen kapatmak için SCRAPPY_TASKS = false yap (menü ve ipucu bir daha görünmez).
       Yeni görev: TASKS'e { label, el, done } ekle — el: basılacak düğme, done: bitince söylediği söz. ---- */
    const SCRAPPY_TASKS = true;
    const isDark = () => document.documentElement.dataset.theme === "dark";
    const isPlaying = () => !!document.querySelector(".timebar.is-playing");
    const TASKS = [
      { label: () => (isDark() ? "Işığı aç" : "Işığı kapat"), el: () => $("#themeToggle"),
        done: () => (isDark() ? "Işıklar kapandı!" : "Işıklar açıldı!") },
      { label: () => (isPlaying() ? "Animasyonu durdur" : "Animasyonu başlat"), el: () => $("#tbPlay"),
        done: () => (isPlaying() ? "Motor!" : "Kestik!") },
    ];
    let menu = null, menuAt = 0;
    function closeTaskMenu() { if (menu) { menu.remove(); menu = null; } }
    function openTaskMenu() {
      closeTaskMenu();
      if (sp.mode === "flee" || sp.mode === "away") return;
      menu = document.createElement("div");
      menu.className = "scrappy-menu"; menu.setAttribute("role", "menu"); menu.setAttribute("aria-label", T("Scrappy'ye görev ver"));
      menu.innerHTML = `<span class="scrappy-menu__ttl mono">${T("GÖREV VER")}</span>`;
      TASKS.forEach((t) => {
        const b = document.createElement("button");
        b.type = "button"; b.setAttribute("role", "menuitem"); b.textContent = T(t.label());
        b.addEventListener("click", () => startTask(t));
        menu.append(b);
      });
      document.body.append(menu); menuAt = performance.now();
      // robotun sağ üstünde, ekranın içinde kalacak şekilde
      const mw = menu.offsetWidth, mh = menu.offsetHeight;
      menu.style.left = clamp(sp.x - scrollX + 34 * S, 8, W - mw - 8) + "px";
      menu.style.top = clamp(sp.y - scrollY - mh - 10, TOP, H - BOTTOM - mh - 8) + "px";
      sp.v = 0; sp.mode = "idle"; sp.timer = 4; // menü açıkken beklesin
      say("?", 1); sfx.play("ask");
      menu.querySelector("button").focus({ preventScroll: true });
    }
    // menü dışına tıklama, Esc veya sayfa kaydırma menüyü kapatır
    addEventListener("pointerdown", (e) => { if (menu && !menu.contains(e.target) && performance.now() - menuAt > 80) closeTaskMenu(); }, true); // (açtığı dokunuşla hemen kapanmasın)
    addEventListener("keydown", (e) => { if (e.key === "Escape") closeTaskMenu(); });
    addEventListener("scroll", () => closeTaskMenu(), { passive: true });
    function startTask(t) {
      closeTaskMenu();
      sp.task = t; sp.mode = "task"; sp.t = 0; sp.annoyed = false;
      cvs.classList.add("is-above"); // üst menünün / zaman çizelgesinin üstüne çıkabilsin
      say("Tamam!", 0.9); sfx.play("bip");
    }
    function taskTarget() { // hedef düğmenin merkezi (sayfa koordinatı; düğme sabit menüde olsa da her karede yeniden hesaplanır)
      const el = sp.task && sp.task.el();
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (!r.width) return null; // düğme görünmüyor (ör. dar ekranda gizli)
      return { el, x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY };
    }
    function finishTask(el) {
      const t = sp.task; sp.task = null;
      el.click();
      sp.hopV = 170; say(t.done(), 1.8); burstDiamonds(6); sfx.play("happy");
      // düğmeden uzaklaşıp ekranın ortasına dön, sonra menülerin altına geri in
      // sağdaki düğmelerden belirgin biçimde sola çekilsin (konuşma baloncuğu ekrana sığsın)
      sp.tx = clamp(sp.x, 160, W - 240); sp.ty = scrollY + clamp(sp.y - scrollY, TOP + 110, H - BOTTOM - 110);
      sp.mode = "come"; sp.annoyed = true; // varınca sevinmesin, sessizce gezmeye dönsün
      setTimeout(() => cvs.classList.remove("is-above"), 1400);
    }

    // Kov / Çağır butonu (tercih bu tarayıcıda hatırlanır)
    const btn = $("#spiderToggle");
    const btnTxt = btn && $(".spider-btn__txt", btn);
    // Site her açıldığında örümcek KAPALI başlar; yalnızca "ÇAĞIR" ile gelir.
    sp.enabled = false;
    try { localStorage.removeItem("spider"); } catch (e) {} // eski kayıtlı tercihi temizle
    function syncBtn() {
      if (!btn) return;
      btnTxt.textContent = T(sp.enabled ? "KOV" : "ÇAĞIR");
      btn.setAttribute("aria-label", T(sp.enabled ? "Scrappy'yi kov" : "Scrappy'yi çağır"));
      btn.classList.toggle("is-on", sp.enabled); // Scrappy ekrandayken (KOV) renkli, değilken (ÇAĞIR) beyaz — FX/SES ile aynı mantık
      btn.setAttribute("aria-pressed", String(sp.enabled));
    }
    if (!sp.enabled) { sp.mode = "away"; sp.timer = 1e9; }
    syncBtn();
    onLang(() => { syncBtn(); closeTaskMenu(); });
    if (btn) btn.addEventListener("click", () => {
      sp.enabled = !sp.enabled;
      if (sp.enabled) {
        summon(W / 2, (TOP + H - BOTTOM) / 2);
        if (!sp.greeted) { sp.greet = true; sp.greeted = true; } // yalnızca ilk çağrılışta kendini tanıtsın
      } else {
        closeTaskMenu(); sp.task = null; cvs.classList.remove("is-above"); // yarım kalan görev iptal
        // giderken: bazen "bye!", bazen çizgi üzgün surat
        if (sp.mode !== "away") { if (Math.random() < 0.5) { say("bye!", 1.1); sfx.play("bye"); } else { say("", 1.2, "sad"); sfx.play("sad"); } sp.fleeFrom = { x: W / 2, y: sp.y }; startFlee(); }
      }
      syncBtn();
    });

    const turnTo = (target, rate, dt) => {
      let d = target - sp.a;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      sp.a += clamp(d, -rate * dt, rate * dt);
      return Math.abs(d);
    };

    function update(dt) {
      sp.t += dt;
      // zıplama fiziği
      if (sp.hop > 0 || sp.hopV > 0) {
        sp.hopV -= 900 * dt; sp.hop += sp.hopV * dt;
        if (sp.hop <= 0) { sp.hop = 0; sp.hopV = 0; }
      }
      if (sp.bubble) { sp.bubble.t += dt; if (sp.bubble.t > sp.bubble.dur) sp.bubble = null; }
      sp.blink = Math.max(0, sp.blink - dt);

      // Ekranda gezerken ara sıra görev sorar (telefon/tablet/PC). Portfolyodan dikkati dağıtmasın diye
      // seyrek: ilk soru ~3 dk sonra, sonra 4–6 dk'da bir; pencere açıkken, menü açıkken ya da başka
      // bir şey söylerken sormaz.
      if (SCRAPPY_TASKS && sp.enabled && (sp.mode === "wander" || sp.mode === "idle") && !sp.bubble && !menu && !ustEkran()) {
        const now = performance.now();
        if (!sp.askAt) sp.askAt = now + 180000;
        else if (now > sp.askAt && sp.y > scrollY + TOP && sp.y < scrollY + H - BOTTOM) {
          sp.askAt = now + rnd(240000, 360000);
          sp.hoverHintAt = now; // üstünde bekleme ipucuyla üst üste gelmesin
          say(finePointer ? "Bana sağ tıkla, görev ver!" : "Bana çift dokun, görev ver!", 2.8);
          sfx.play("happy");
        }
      }

      const near = pointer.fine && hit(pointer.x, pointer.y, 46);

      switch (sp.mode) {
        case "away":
          sp.timer -= dt;
          if (sp.timer <= 0 && sp.enabled) enterFromEdge();
          return;
        case "wander": {
          if (near) { sp.mode = "look"; sp.t = 0; sp.v = 0; const q = Math.random() < 0.5; say(q ? "?" : "bip", 1.1); sfx.play(q ? "ask" : "bip"); break; }
          const ang = Math.atan2(sp.ty - sp.y, sp.tx - sp.x);
          const off = turnTo(ang, 1.8, dt);
          const want = off > 1.2 ? 15 : 58;
          sp.v += (want - sp.v) * Math.min(1, dt * 3);
          if (Math.hypot(sp.tx - sp.x, sp.ty - sp.y) < 24) { sp.mode = "idle"; sp.timer = rnd(1, 3.2); }
          break;
        }
        case "idle":
          sp.v *= 0.85;
          if (near) { sp.mode = "look"; sp.t = 0; say("?", 1.1); sfx.play("ask"); break; }
          sp.timer -= dt;
          if (sp.timer <= 0) { pickTarget(); sp.mode = "wander"; }
          break;
        case "look": {
          sp.v *= 0.8;
          // imlece doğru yavaşça dön
          turnTo(Math.atan2(pointer.y - sp.y, pointer.x - sp.x), 1.6, dt);
          // imleç üstünde uzun süre (3 sn) bekletilirse görev ipucu verir; en fazla 40 sn'de bir
          if (SCRAPPY_TASKS && sp.t > 3 && !sp.bubble && performance.now() - (sp.hoverHintAt || -1e9) > 40000) {
            sp.hoverHintAt = performance.now();
            say("Bana sağ tıkla, görev ver!", 2.8);
            sfx.play("happy");
          }
          if (!pointer.fine || !hit(pointer.x, pointer.y, 72)) { pickTarget(); sp.mode = "wander"; }
          break;
        }
        case "react": {
          const t = sp.t, r = sp.rtype;
          sp.v = 0;
          if (r === "spin") sp.a = sp.baseA + Math.min(1, t / 0.7) * Math.PI * 2;
          if (r === "dance") {
            sp.a = sp.baseA + Math.sin(t * 16) * 0.45;
            if (sp.hop === 0 && sp.hopV === 0 && t < 1.2) sp.hopV = 95;
            if (Math.random() < dt * 2.2) burstHearts(1);
          }
          if (r === "shy" && t < 0.55) { // geri geri
            sp.x -= Math.cos(sp.a) * 45 * dt; sp.y -= Math.sin(sp.a) * 45 * dt;
          }
          if (r === "dizzy") sp.a = sp.baseA + Math.sin(t * 11) * 0.4 * (1 - t / 1.2);
          if (t > REACTIONS[r].dur) {
            sp.a = r === "spin" ? sp.baseA : sp.a;
            sp.mode = "idle"; sp.timer = rnd(1, 2.2);
          }
          break;
        }
        case "come": { // sağ tıklanan yere hızla koş
          const ang = Math.atan2(sp.ty - sp.y, sp.tx - sp.x);
          const off = turnTo(ang, 8, dt);
          const dist = Math.hypot(sp.tx - sp.x, sp.ty - sp.y);
          const want = off > 1.4 ? 70 : Math.min(520, 100 + dist * 3.5);
          sp.v += (want - sp.v) * Math.min(1, dt * 7);
          if (dist < 14) {
            sp.mode = "idle"; sp.timer = rnd(2, 3.5); sp.v = 0;
            if (sp.annoyed) { sp.annoyed = false; sp.timer = rnd(1, 2); break; }
            if (isAngry()) { sp.hopV = 70; say("", 1.4, "angry"); sfx.play("angry"); break; } // kızgınken sevinmez, ayak vurur
            sp.hopV = 130;
            if (sp.greet) {
              // ilk çağrılış: kendini tanıtır, ardından (ziyaretçi başına bir kez) sağ tık ipucu
              sp.greet = false; sp.timer = rnd(6, 7); say("Selam, ben Scrappy!", 2.6); burstHearts(2); sfx.play("hello");
              let seen = false; try { seen = localStorage.getItem("scrappyHint") === "1"; } catch (e) {}
              if (!seen) setTimeout(() => {
                if (sp.mode === "away") return;
                say(finePointer ? "Sağ tıkla, yanına geleyim!" : "Çift dokun, yanına geleyim!", 3.4);
                try { localStorage.setItem("scrappyHint", "1"); } catch (e) {}
              }, 2700);
            }
            else {
              // görev ipucu: çağırma ipucunu görmüş ziyaretçiye bir kez
              let hint1 = false, hint2 = false;
              try { hint1 = localStorage.getItem("scrappyHint") === "1"; hint2 = localStorage.getItem("scrappyTaskHint") === "1"; } catch (e) {}
              if (SCRAPPY_TASKS && hint1 && !hint2) {
                say(finePointer ? "Bana sağ tıkla, görev ver!" : "Bana çift dokun, görev ver!", 3.4); sfx.play("happy"); sp.timer = rnd(4, 5);
                try { localStorage.setItem("scrappyTaskHint", "1"); } catch (e) {}
              } else { say(["bip!", "♥", "^_^", "bip bip"][Math.floor(Math.random() * 4)], 1.2); sfx.play("happy"); }
            }
          }
          break;
        }
        case "task": { // görevdeki düğmeye koş (düğme sabit menüde olabilir: hedef her karede güncellenir)
          const tg = taskTarget();
          if (!tg) { sp.task = null; cvs.classList.remove("is-above"); sp.mode = "idle"; sp.timer = 1; say("?!", 1); break; }
          const ang = Math.atan2(tg.y - sp.y, tg.x - sp.x);
          const off = turnTo(ang, 8, dt);
          const dist = Math.hypot(tg.x - sp.x, tg.y - sp.y);
          const want = off > 1.4 ? 70 : Math.min(560, 110 + dist * 3.5);
          sp.v += (want - sp.v) * Math.min(1, dt * 7);
          if (dist < 16) { sp.v = 0; finishTask(tg.el); }
          break;
        }
        case "flee": {
          const ang = Math.atan2(sp.ty - sp.y, sp.tx - sp.x);
          turnTo(ang, 9, dt);
          sp.v += (540 - sp.v) * Math.min(1, dt * 6);
          if (sp.x < -90 || sp.x > W + 90 || sp.y < -90 || sp.y > docH() + 90) {
            sp.exit = { left: sp.x < W / 2, y: clamp(sp.y, 0, docH()) }; // nereden çıktı: oradan geri gelecek
            sp.mode = "away"; sp.timer = rnd(3, 6.5); sp.v = 0;
          }
          break;
        }
      }
      sp.x += Math.cos(sp.a) * sp.v * dt;
      sp.y += Math.sin(sp.a) * sp.v * dt;

      // Bacak adımları
      // Adım gövde koordinatında hesaplanır: gövde dönerken havadaki ayak da onunla döner,
      // böylece hızlı dönüş/ani duruşta bacak gövdenin içine ya da karşı tarafa geçmez.
      let dA = sp.a - (sp.prevA ?? sp.a); dA = Math.atan2(Math.sin(dA), Math.cos(dA));
      sp.prevA = sp.a;
      const turning = Math.abs(dA) / Math.max(dt, 1e-3) > 2.5; // rad/sn: hızlı dönüş
      const fast = sp.mode === "flee" || sp.mode === "come" || sp.mode === "task";
      const stepDist = (fast ? 13 : 9) * S, stepDur = fast || turning ? 0.05 : 0.12; // kısa bacak: kısa adım
      const lead = clamp(sp.v * 0.09 / S, -16, 16); // ileri doğru adım payı (gövde birimi)
      const c = Math.cos(sp.a), s = Math.sin(sp.a);
      const toLocal = (x, y) => [((x - sp.x) * c + (y - sp.y) * s) / S, (-(x - sp.x) * s + (y - sp.y) * c) / S];
      // ayağın doğal bölgesi: kendi yanında, ön/arka sırası korunmuş, kalçadan çok uzak değil
      const inZone = (l, lx, ly) => ly * l.side >= 12 && (l.hx > 0 ? lx > 0 && lx < 32 : lx < 0 && lx > -30) && Math.hypot(lx - l.rx, ly - l.ry) < 22;
      const toZone = (l, lx, ly) => [l.hx > 0 ? clamp(lx, 3, 30) : clamp(lx, -28, -3), l.side > 0 ? Math.max(ly, 14) : Math.min(ly, -14)];
      const busy = [false, false];
      legs.forEach((l) => { if (l.st < 1) busy[l.group] = true; });
      legs.forEach((l) => {
        const tlx = l.rx + lead, tly = l.ry; // hedef (gövde koordinatı)
        if (l.st >= 1) {
          const [tx, ty] = toWorld(tlx, tly);
          const far = Math.hypot(tx - l.fx, ty - l.fy);
          const [flx, fly] = toLocal(l.fx, l.fy);
          const lost = !inZone(l, flx, fly); // dönüşte ayak bölgesinden çıktı: sıra beklemeden adım at
          // Normalde çapraz grup sırası beklenir; ayak çok geride kaldıysa beklemeden adım at
          if ((far > stepDist && !busy[1 - l.group]) || far > stepDist * 2.2 || lost) {
            [l.slx, l.sly] = toZone(l, flx, fly); // başlangıcı bölgeye çek: bacak içeri katlanmaz
            l.st = 0; busy[l.group] = true;
          }
        } else {
          l.st = Math.min(1, l.st + dt / stepDur);
          const k = l.st * l.st * (3 - 2 * l.st);
          [l.fx, l.fy] = toWorld(l.slx + (tlx - l.slx) * k, l.sly + (tly - l.sly) * k);
          l.ex = l.fx; l.ey = l.fy;
          if (l.st >= 1) { // ayak yere bastı: iz bırak (ayak sesi kaldırıldı; geri açmak için: sfx.play("step"))
            prints.push({ x: l.fx, y: l.fy, a: sp.a, t: 0 });
            if (prints.length > 90) prints.shift();
          }
        }
      });
    }

    function joint(x, y, r, col) {
      ctx.fillStyle = col; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.1 * S;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Bacak (üstten, önceki tatlı stil): kalçadan ayağa yumuşak koyu yay,
    // ucunda krem yuvarlak pati. Kavis hep bacağın olduğu yana doğru.
    function drawLeg(l) {
      const lift = l.st < 1 ? Math.sin(l.st * Math.PI) : 0;
      const [hx, hy] = toWorld(l.hx, l.hy);
      // Dolanmayı önle: ayağı gövde düzleminde kendi bölgesinde tut
      //  - hep kendi yanında (karşı tarafa geçmez)
      //  - ön bacak önde, arka bacak arkada kalır (aynı taraftakiler çaprazlanmaz)
      const c = Math.cos(sp.a), s = Math.sin(sp.a);
      let lx = ((l.fx - sp.x) * c + (l.fy - sp.y) * s) / S;
      let ly = (-(l.fx - sp.x) * s + (l.fy - sp.y) * c) / S;
      if (ly * l.side < 14) ly = 14 * l.side;
      lx = l.hx > 0 ? clamp(lx, 3, 30) : clamp(lx, -28, -3);
      const len = Math.hypot(lx - l.hx, ly - l.hy), maxLen = 28; // bacak aşırı uzamasın
      if (len > maxLen) { lx = l.hx + (lx - l.hx) / len * maxLen; ly = l.hy + (ly - l.hy) / len * maxLen; }
      let fx = sp.x + (lx * c - ly * s) * S, fy = sp.y + (lx * s + ly * c) * S - lift * 5 * S;
      const nx = -Math.sin(sp.a) * l.side, ny = Math.cos(sp.a) * l.side; // yan yön
      const mx = (hx + fx) / 2, my = (hy - sp.hop + fy) / 2;
      const arch = (5 + lift * 2.5) * S;
      const cx = mx + nx * arch, cy = my + ny * arch - (3 + lift * 4) * S - sp.hop * 0.3;
      ctx.lineCap = "round";
      ctx.strokeStyle = C.body; ctx.lineWidth = 3.4 * S;
      ctx.beginPath(); ctx.moveTo(hx, hy - sp.hop); ctx.quadraticCurveTo(cx, cy, fx, fy); ctx.stroke();
      // yuvarlak krem pati
      ctx.fillStyle = C.cream; ctx.strokeStyle = C.body; ctx.lineWidth = 1.3 * S;
      ctx.beginPath(); ctx.arc(fx, fy, 2.8 * S, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Ayak izleri: yuvarlak pati izi, giderek silinir
    function drawPrints() {
      prints.forEach((p) => {
        const a = 1 - p.t / 2.6;
        ctx.fillStyle = `rgba(43, 38, 35, ${(a * 0.22).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.6 * S, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Kalp yolu (gövde koordinatında, merkez 0,0)
    function heart(cx, cy, s) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.9);
      ctx.bezierCurveTo(cx - s * 1.3, cy + s * 0.1, cx - s * 0.7, cy - s * 0.95, cx, cy - s * 0.3);
      ctx.bezierCurveTo(cx + s * 0.7, cy - s * 0.95, cx + s * 1.3, cy + s * 0.1, cx, cy + s * 0.9);
      ctx.closePath();
    }

    function poly(pts, fill, lw = 1.3) {
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke();
    }
    function rrect(x, y, w, h, r, fill, lw = 1.3) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = lw; ctx.stroke();
    }

    function drawBody() {
      const h = sp.hop, t = sp.t;
      const reacting = sp.mode === "react";
      const dizzy = reacting && sp.rtype === "dizzy";
      const shy = reacting && sp.rtype === "shy";
      const angry = isAngry() && !dizzy;
      const happy = !angry && ((reacting && !dizzy) || (sp.bubble && (sp.bubble.text === "♥" || sp.bubble.text === "^_^")));
      const nowS = performance.now() / 1000;

      // gölge
      ctx.save();
      ctx.translate(sp.x, sp.y + 3 * S); ctx.rotate(sp.a);
      ctx.fillStyle = `rgba(43, 38, 35, ${(0.16 - Math.min(h, 40) * 0.002).toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(0, 0, (19 + h * 0.06) * S, (17 + h * 0.05) * S, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      legs.forEach(drawLeg);

      ctx.save();
      ctx.translate(sp.x, sp.y - h);
      // sallanma: dans/baş dönmesi; yürürken hafif
      let rot = sp.v > 5 ? Math.sin(t * 16) * 0.04 : 0;
      if (reacting && sp.rtype === "dance") rot = Math.sin(t * 16) * 0.16;
      if (dizzy) rot = Math.sin(t * 11) * 0.22 * Math.max(0, 1 - t / 1.2);
      if (angry) rot += Math.sin(nowS * 55) * 0.045; // sinirden titreme
      ctx.rotate(sp.a + rot);
      const bob = sp.v > 5 ? Math.abs(Math.sin(t * 16)) * 0.035 : Math.sin(t * 3) * 0.015;
      const sc = S * (1 + h * 0.003);
      ctx.scale(sc * (1 + bob), sc * (1 + bob));

      // --- Küp gövde (üstten): ileri = +x ---
      rrect(-14, -14, 28, 28, 4.5, C.yel);                     // üst yüz
      // kenar pahı: arka ve yanlarda koyu sarı şerit (küp hacmi)
      ctx.strokeStyle = C.yelD; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-12, 12.2); ctx.lineTo(10, 12.2); ctx.moveTo(-12.2, -11); ctx.lineTo(-12.2, 11); ctx.stroke();
      // turuncu üst panel, ok ucu ileri bakar
      poly([-10, -9, 4, -9, 9.5, 0, 4, 9, -10, 9], C.org, 1.1);
      // üst panelde iki kapsül (ilk hâli 13 birim uzundu → 11); gözler kapsülün ortasında
      [-4.6, 4.6].forEach((cy) => {
        const ex = -1.5, ey = cy;
        rrect(ex - 5.5, cy - 2.7, 11, 5.4, 2.7, angry ? "#ffb08a" : C.yel, 1);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.1; ctx.lineCap = "round";
        if (angry) { // kızgın: beyaz göz + üstünü kesen çatık kaş
          const o = Math.sign(cy); // dış taraf
          ctx.fillStyle = "#fff"; ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.arc(ex, ey, 2.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(ex - 2.4, ey + o * 2.4); ctx.lineTo(ex + 1.6, ey - o * 2.2); ctx.stroke();
          return;
        }
        if (dizzy) { // x
          ctx.beginPath(); ctx.moveTo(ex - 1.5, ey - 1.5); ctx.lineTo(ex + 1.5, ey + 1.5);
          ctx.moveTo(ex - 1.5, ey + 1.5); ctx.lineTo(ex + 1.5, ey - 1.5); ctx.stroke();
          return;
        }
        if (happy) { // mutlu: kısık göz
          ctx.beginPath(); ctx.moveTo(ex - 1, ey - 1.6); ctx.lineTo(ex + 1, ey); ctx.lineTo(ex - 1, ey + 1.6); ctx.stroke();
          return;
        }
        // tamamen beyaz göz (göz bebeği yok, kırpmaz)
        ctx.fillStyle = "#fff"; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(ex, ey, 2.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      // utanınca / mutluyken yanak ışığı
      if (shy || happy) {
        ctx.fillStyle = shy ? "rgba(240, 83, 90, .85)" : "rgba(240, 83, 90, .5)";
        ctx.beginPath(); ctx.ellipse(6.5, -9.5, 1.4, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(6.5, 9.5, 1.4, 2.2, 0, 0, Math.PI * 2); ctx.fill();
      }
      // kızgınken arka köşede atan kırmızı "sinir" işareti
      if (angry) {
        const p = 1 + Math.abs(Math.sin(nowS * 9)) * 0.25;
        ctx.save(); ctx.translate(-7.5, -10.5); ctx.scale(p, p);
        ctx.strokeStyle = "#e8333d"; ctx.lineWidth = 1.3; ctx.lineCap = "round";
        [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sy]) => {
          ctx.beginPath();
          ctx.moveTo(sx * 0.9, sy * 2.6); ctx.quadraticCurveTo(sx * 0.9, sy * 0.9, sx * 2.6, sy * 0.9);
          ctx.stroke();
        });
        ctx.restore();
      }
      // arka kenarda mavi havalandırma ızgarası
      rrect(-13.9, -7, 3.4, 14, 1, C.blu, 1);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 0.6;
      for (let y = -5.5; y < 6; y += 2.4) { ctx.beginPath(); ctx.moveTo(-13.6, y + 1.4); ctx.lineTo(-10.8, y); ctx.stroke(); }
      // yan port (sağ kenar, mavi)
      joint(-2, 13.6, 2.4, C.blu);
      // çizim dokusu
      ctx.strokeStyle = "rgba(43, 38, 35, .5)"; ctx.lineWidth = 0.6;
      [[-11.5, -11.5], [8, 11.6]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.moveTo(x - 1, y - 1); ctx.lineTo(x + 1, y + 1); ctx.moveTo(x - 1, y + 1); ctx.lineTo(x + 1, y - 1); ctx.stroke();
      });
      ctx.restore();
    }

    function drawParticles(dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.t += dt;
        if (p.t > p.life) { particles.splice(i, 1); continue; }
        const k = p.t / p.life, a = 1 - k;
        if (p.kind === "heart") {
          p.x += (p.vx + Math.sin(p.t * 7) * 14) * dt; p.y += p.vy * dt;
          ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = a;
          ctx.fillStyle = C.key; heart(0, 0, p.s * (0.8 + k * 0.4)); ctx.fill();
          ctx.restore();
        } else {
          p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.PI / 4 + k * 2); ctx.globalAlpha = a;
          ctx.fillStyle = k < 0.5 ? C.sun : C.key;
          ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
          ctx.restore();
        }
      }
    }

    function drawPings(dt) {
      for (let i = pings.length - 1; i >= 0; i--) {
        const p = pings[i]; p.t += dt;
        if (p.t > 0.7) { pings.splice(i, 1); continue; }
        // yuvarlak hedef işareti: genişleyen halka + ortada nokta
        const k = p.t / 0.7, r = 4 + k * 12;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.strokeStyle = `rgba(240, 83, 90, ${(1 - k) * 0.85})`; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = `rgba(240, 83, 90, ${(1 - k) * 0.9})`;
        ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // İsim plakası: sürekli değil; imleç üstündeyken, tanışırken ve tıklandıktan
    // sonra birkaç saniye görünür, yumuşakça belirip kaybolur
    // imleç robotun üstünde uzun süre kalırsa ad kısa bir an görünüp kaybolur.
    // Bekleme her seferinde artar: 7,5 sn → 15 sn → 30 sn → sonra hep 30 sn
    const NAME_WAIT = [7.5, 15, 30];
    let nameA = 0, hoverT = 0, nameShows = 0;
    function drawNameplate(dt) {
      const now = performance.now();
      if (hit(pointer.x, pointer.y, 40)) {
        hoverT += dt;
        if (hoverT >= NAME_WAIT[Math.min(nameShows, NAME_WAIT.length - 1)]) { hoverT = 0; nameShows++; sp.nameUntil = now + 2000; }
      } else hoverT = 0;
      const want = now < (sp.nameUntil || 0) ? 1 : 0;
      nameA += (want - nameA) * Math.min(1, dt * 8);
      if (nameA < 0.02) return;
      const label = "SCRAPPY";
      const x = sp.x, y = sp.y + 44 * S + (1 - nameA) * 6; // bacakların altında, gövdeye binmesin
      ctx.save();
      ctx.font = `800 ${Math.round(10.5 * S)}px "Barlow Condensed", "Arial Narrow", sans-serif`; // eskiden Consolas
      const w = ctx.measureText(label).width + 14, h = 15 * S;
      ctx.globalAlpha = nameA * (sp.v > 200 ? 0.55 : 0.95); // hızlı koşarken biraz saydam
      ctx.fillStyle = "#2b2623";
      ctx.beginPath();
      // köşesi kesik HUD etiketi
      const l = x - w / 2, t = y - h / 2, c = 4 * S;
      ctx.moveTo(l + c, t); ctx.lineTo(l + w, t); ctx.lineTo(l + w, t + h - c); ctx.lineTo(l + w - c, t + h); ctx.lineTo(l, t + h); ctx.lineTo(l, t + c); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = C.sun; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(label, x, y + 0.5);
      ctx.restore();
    }

    function drawBubble() {
      const b = sp.bubble;
      if (!b) return;
      const a = Math.min(1, b.t / 0.12) * Math.min(1, (b.dur - b.t) / 0.25);
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.font = `700 ${Math.round(13 * S)}px "Barlow Condensed", "Arial Narrow", sans-serif`; // eskiden Consolas
      const fw = b.face ? 22 * S + (b.text ? 4 : 0) : 0; // çizgi surat (kızgın/üzgün) alanı
      const w = ctx.measureText(b.text).width + 14 + fw, h = 20 * S;
      // baloncuk ekranın içinde kalsın (ör. sağ üstteki tema düğmesine basarken); kuyruk robotu göstermeye devam eder
      // (W kaydırma çubuğunu da sayar → sağ sınır için görünür genişlik kullanılır)
      const VW = document.documentElement.clientWidth || W;
      const x = Math.max(6, Math.min(sp.x + 16 * S, VW - w - 10));
      const y = Math.max(sp.y - 30 * S - sp.hop, scrollY + h + 6);
      const tx = clamp(sp.x + 6 * S, x + 4, x + w - 14); // kuyruk
      ctx.fillStyle = C.cream; ctx.strokeStyle = C.body; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y - h, w, h, 6) : ctx.rect(x, y - h, w, h);
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx + 2, y); ctx.lineTo(tx - 2, y + 6); ctx.lineTo(tx + 8, y); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.cream; ctx.fillRect(tx + 1, y - 1.2, 8, 2.4);
      ctx.fillStyle = b.text === "♥" ? C.key : C.body;
      ctx.textBaseline = "middle";
      if (b.face === "angry") { // >_< tarzı, sadece çizgiyle kızgın surat: \ / kaşlar, > < gözler, ︵ ağız
        const u = S, cx = x + 7 + 11 * u, cy = y - h / 2;
        ctx.strokeStyle = C.body; ctx.lineWidth = 1.5 * u; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath();
        // çatık kaşlar (içe doğru aşağı)
        ctx.moveTo(cx - 9 * u, cy - 6.5 * u); ctx.lineTo(cx - 3 * u, cy - 3.6 * u);
        ctx.moveTo(cx + 9 * u, cy - 6.5 * u); ctx.lineTo(cx + 3 * u, cy - 3.6 * u);
        // sıkılmış gözler  >  <
        ctx.moveTo(cx - 8 * u, cy - 2.2 * u); ctx.lineTo(cx - 4.2 * u, cy - 0.4 * u); ctx.lineTo(cx - 8 * u, cy + 1.4 * u);
        ctx.moveTo(cx + 8 * u, cy - 2.2 * u); ctx.lineTo(cx + 4.2 * u, cy - 0.4 * u); ctx.lineTo(cx + 8 * u, cy + 1.4 * u);
        // ters (aşağı kıvrık) ağız
        ctx.moveTo(cx - 3.4 * u, cy + 6 * u); ctx.quadraticCurveTo(cx, cy + 2.4 * u, cx + 3.4 * u, cy + 6 * u);
        ctx.stroke();
      }
      if (b.face === "sad") { // çizgi üzgün surat: içe yükselen kaşlar, damla gözyaşı, aşağı kıvrık ağız
        const u = S, cx = x + 7 + 11 * u, cy = y - h / 2;
        ctx.strokeStyle = C.body; ctx.lineWidth = 1.5 * u; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 8.5 * u, cy - 3.8 * u); ctx.lineTo(cx - 3.2 * u, cy - 6.2 * u); // sol kaş (içe yukarı)
        ctx.moveTo(cx + 8.5 * u, cy - 3.8 * u); ctx.lineTo(cx + 3.2 * u, cy - 6.2 * u); // sağ kaş
        ctx.moveTo(cx - 7.6 * u, cy - 0.6 * u); ctx.quadraticCurveTo(cx - 5.6 * u, cy + 1.2 * u, cx - 3.6 * u, cy - 0.6 * u); // kapalı gözler
        ctx.moveTo(cx + 3.6 * u, cy - 0.6 * u); ctx.quadraticCurveTo(cx + 5.6 * u, cy + 1.2 * u, cx + 7.6 * u, cy - 0.6 * u);
        ctx.moveTo(cx - 3.4 * u, cy + 6 * u); ctx.quadraticCurveTo(cx, cy + 2.6 * u, cx + 3.4 * u, cy + 6 * u); // aşağı kıvrık ağız
        ctx.stroke();
        ctx.fillStyle = "#5bb5d5"; // gözyaşı
        ctx.beginPath(); ctx.ellipse(cx - 7.4 * u, cy + 3.2 * u, 1.1 * u, 1.6 * u, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.body;
      }
      ctx.fillText(b.text, x + 7 + fw, y - h / 2 + 0.5);
      ctx.restore();
    }

    let prev = 0, cleared = false;
    function frame(now) {
      const dt = Math.min(0.05, (now - (prev || now)) / 1000);
      prev = now;
      pointer.x = pointer.cx + scrollX; pointer.y = pointer.cy + scrollY; // imleç → sayfa koordinatı
      if (ustEkran()) { pointer.x = -9999; pointer.y = -9999; } // pencere açıkken imlece bakmaz / kaçmaz
      update(dt);
      // Scrappy yokken ve ekranda iz/efekt kalmadıysa tuvali bir kez temizleyip çizimi atla (boşuna iş yapmasın)
      const idle = sp.mode === "away" && !prints.length && !pings.length && !particles.length;
      if (idle && cleared) { requestAnimationFrame(frame); return; }
      cleared = idle;
      // tuvalin sayfadaki üst kenarı (sayfa sonunu uzatmasın diye gövde yüksekliğiyle sınırlı)
      const oy = touch ? clamp(scrollY - PAD, 0, Math.max(0, document.body.offsetHeight - H - 2 * PAD)) : scrollY;
      if (touch) cvs.style.top = oy + "px";
      ctx.clearRect(0, 0, W, H + 2 * PAD);
      ctx.save();
      ctx.translate(-scrollX, -oy); // sayfa koordinatından tuvale çiz
      // Ayak izleri: robot ekrandan çıksa da yavaşça silinmeye devam eder
      for (let i = prints.length - 1; i >= 0; i--) { prints[i].t += dt; if (prints[i].t > 2.6) prints.splice(i, 1); }
      drawPrints();
      drawPings(dt);
      // ekran dışındaysa çizme (performans)
      const onScreen = sp.y > scrollY - 120 && sp.y < scrollY + H + 120;
      if (sp.mode !== "away") { if (onScreen) { drawBody(); drawNameplate(dt); drawParticles(dt); drawBubble(); } }
      else particles.length = 0;
      ctx.restore();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* ------------------------------------------------------------------------
16. GÖREVLER + BAŞARIM
    Her bölümün (GÖREV 01–07) bir şartı var; şart tamamlanınca başlıktaki ve alt çubuktaki
    elmas sarıdan yeşile döner. 7 görev bitip sayfanın en altına inilince "BAŞARIM AÇILDI" kartı çıkar.
    İlerleme saklanmaz: sayfa her yenilendiğinde görevler sıfırdan başlar.
    Şartlar:
      01 Karakter Sayfası : bölümde 4 sn vakit geçir
      02 Projeler         : her projeyi (tıklanabilen 4 kart) en az bir kez aç
      03 Oyun Sahnesi     : her oyun sekmesine (3) bir kez bak (açık gelen HELLHOUND baştan sayılır)
      04 Zaman Çizelgesi  : her satırı (5) bir kez aç
      05 Araçlar          : her aracı (12) bir kez seç
      06 3D Mağaza        : bölümde 3 sn vakit geçir
      07 İletişim         : sayfanın en altına (alt bilgiye) in, 1.5 sn kal
     ------------------------------------------------------------------------ */
  (() => {
    const st = { done: [], prog: {}, ach: false };
    try { localStorage.removeItem("quests-v1"); } catch (e) {} // eski kayıtlı ilerlemeyi temizle
    const save = () => {}; // bilerek kaydedilmiyor: her yenilemede sıfırdan başlar
    const done = new Set(st.done);
    window.__quests = done; // alt çubuk şeritleri (measure) de buna bakar

    const SEC = { 1: "about", 2: "work", 3: "play-stage", 4: "dopesheet", 5: "skills", 6: "store", 7: "contact" };
    const need = {
      2: () => $$("#work [data-deck-open], #work [data-project], #work [data-gp-open], #work [data-alf-open]").length,
      3: () => $$("#play-stage [data-game]").length,
      4: () => $$("#dopesheet .track__head").length,
      5: () => $$("#studio .ss-tile").length,
    };
    const tagOf = (n) => { const s = document.getElementById(SEC[n]); return s && $(".stage-tag", s); };
    const tipOf = (n) => {
      if (done.has(n)) return T("Görev tamamlandı ✓");
      const have = (st.prog[n] || []).length, all = need[n] ? need[n]() : 0;
      const TIP = {
        1: T("Görev: bu bölümü incele"), 6: T("Görev: bu bölümü incele"), 7: T("Görev: sayfanın sonuna in"),
        2: T("Görev: her projeyi aç"), 3: T("Görev: her oyuna göz at"), 4: T("Görev: her satırı aç"), 5: T("Görev: her aracı seç"),
      };
      return TIP[n] + (all ? ` · ${have} / ${all}` : "");
    };
    function paint(pop) {
      for (let n = 1; n <= 7; n++) {
        const tag = tagOf(n); if (!tag) continue;
        tag.classList.toggle("is-done", done.has(n));
        tag.title = tipOf(n);
        if (pop === n) { tag.classList.remove("is-pop"); void tag.offsetWidth; tag.classList.add("is-pop"); burst($("b", tag)); }
      }
      $$(".tb-strip").forEach((b, i) => b.classList.toggle("is-done", done.has(i)));
    }
    // yeşile dönüş efekti: elmasın etrafında parlayan halka + dışa saçılan minik yeşil yuvarlaklar
    // (rozet köşe kesimli olduğu için efekt sayfanın üstüne, elmasın ekrandaki konumuna çizilir)
    function burst(el) {
      if (!el || reduced) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return; // ekranda değilse gerek yok
      const w = document.createElement("span"); w.className = "q-burst"; w.setAttribute("aria-hidden", "true");
      w.style.left = r.left + r.width / 2 + "px"; w.style.top = r.top + r.height / 2 + "px";
      const ring = document.createElement("b"); w.append(ring);
      for (let i = 0; i < 12; i++) {
        const d = document.createElement("i");
        const a = (i / 12) * 360 + Math.random() * 18;
        d.style.setProperty("--a", a.toFixed(1) + "deg");
        d.style.setProperty("--dist", (22 + Math.random() * 22).toFixed(1) + "px");
        d.style.setProperty("--sz", (3 + Math.random() * 4).toFixed(1) + "px");
        d.style.setProperty("--dl", (Math.random() * 0.12).toFixed(2) + "s");
        w.append(d);
      }
      document.body.append(w);
      setTimeout(() => w.remove(), 1100);
    }
    function complete(n) {
      if (done.has(n)) return;
      done.add(n); st.done = [...done]; save(); paint(n);
      window.__sfx && window.__sfx.play("sparkle");
      checkAll();
    }
    // başarım kartı sağ üstte (yalnızca tüm görevler bitince)
    function stack() {
      let s = $(".ach-stack");
      if (!s) { s = document.createElement("div"); s.className = "ach-stack"; s.setAttribute("aria-live", "polite"); document.body.append(s); }
      return s;
    }
    function card(cls, html, ms) {
      const el = document.createElement("div");
      el.className = cls; el.setAttribute("role", "status"); el.innerHTML = html;
      stack().append(el);
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
      const out = () => { el.classList.remove("is-in"); el.classList.add("is-out"); setTimeout(() => el.remove(), 600); };
      const tm = setTimeout(out, ms);
      el.addEventListener("click", () => { clearTimeout(tm); out(); });
    }
    function mark(n, id) { // n. görevin ilerlemesine bir öğe ekle (aynı öğe iki kez sayılmaz)
      if (done.has(n)) return;
      const arr = st.prog[n] || (st.prog[n] = []);
      if (!arr.includes(id)) { arr.push(id); save(); }
      if (need[n] && arr.length >= need[n]()) complete(n); else paint();
    }

    // GÖREV 04: zaman çizelgesi satırları fareyle üzerine gelince de açıldığı için hover da sayılır
    addEventListener("mouseover", (e) => {
      if (!e.isTrusted || !e.target.closest) return;
      const head = e.target.closest("#dopesheet .track__head");
      if (head) mark(4, String($$("#dopesheet .track__head").indexOf(head)));
    });

    // tıklama şartları (tek dinleyici, yakalama aşamasında)
    addEventListener("click", (e) => {
      if (!e.isTrusted || !e.target.closest) return;
      const t = e.target;
      let m;
      if ((m = t.closest("#work [data-deck-open], #work [data-project], #work [data-gp-open], #work [data-alf-open]")))
        mark(2, m.dataset.deckOpen || m.dataset.project || ("alfOpen" in m.dataset ? "alf" : "gp"));
      else if ((m = t.closest("#play-stage [data-game]"))) mark(3, m.dataset.game);
      else if ((m = t.closest("#dopesheet .track__head"))) mark(4, String($$("#dopesheet .track__head").indexOf(m)));
    }, { capture: true });
    // araçlar: seçim ekranı her gösterimde "toolshow" yayınlar (ok tuşlarıyla gezmek de sayılır)
    document.addEventListener("toolshow", (e) => mark(5, e.detail));
    const firstTool = $("#studio .ss-tile.is-on"); if (firstTool) mark(5, firstTool.dataset.tool);
    // oyun sahnesi: açılışta zaten açık olan oyun (HELLHOUND) baştan sayılır, diğer ikisine basmak yeterli
    const firstGame = $("#play-stage [data-game].is-on"); if (firstGame) mark(3, firstGame.dataset.game);

    // vakit geçirme şartları: bölüm ekranın büyük kısmındayken süre birikir
    const dwell = { 1: 0, 6: 0 }, inView = {};
    const DWELL = { 1: 4, 6: 3 }; // saniye: 01 Karakter Sayfası, 06 3D Mağaza
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((ents) => ents.forEach((en) => { inView[en.target.dataset.qn] = en.isIntersecting; }), { threshold: 0.35 });
      [1, 6].forEach((n) => { const s = document.getElementById(SEC[n]); if (s) { s.dataset.qn = n; io.observe(s); } });
      setInterval(() => [1, 6].forEach((n) => {
        if (done.has(n) || !inView[n] || document.hidden) return;
        dwell[n] += 0.5; if (dwell[n] >= DWELL[n]) complete(n);
      }), 500);
    }

    // başarım: 7 görev bitti + sayfanın sonu (alt bilgi) görünür
    const foot = $(".foot");
    let footSeen = false;
    if (foot && "IntersectionObserver" in window) {
      // en alta inmek = GÖREV 07 (İletişim) tamam; diğerleri de bittiyse başarım açılır
      // alt bilgi ekranda 1.5 sn kalınca sayılır (hızlıca kaydırıp geçmek yetmez)
      let footTm = 0;
      new IntersectionObserver((ents) => {
        const vis = ents.some((en) => en.isIntersecting);
        clearTimeout(footTm);
        if (vis) footTm = setTimeout(() => { footSeen = true; complete(7); checkAll(); }, 1500);
      }, { threshold: 0.6 }).observe(foot);
    }
    function checkAll() {
      if (st.ach || !footSeen) return;
      for (let n = 1; n <= 7; n++) if (!done.has(n)) return;
      st.ach = true; save(); unlock();
    }
    function unlock() {
      setTimeout(() => { // son elmasın yeşile dönüş efekti görünsün, sonra kart gelsin
        card("ach", `<span class="ach__ico" aria-hidden="true">◆</span><span class="ach__txt"><small>${T("BAŞARIM AÇILDI")}</small>` +
          `<b>${T("Tüm Görevler Tamamlandı")}</b><span>${T("Tüm bölgeler keşfedildi. Teşekkürler!")}</span></span>`, 6500);
        window.__sfx && window.__sfx.play("dance");
      }, 700);
    }

    paint();
    onLang(() => paint());
    addEventListener("load", () => setTimeout(paint, 300)); // alt çubuk şeritleri yeniden kurulunca
  })();
})();