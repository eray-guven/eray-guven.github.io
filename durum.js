/* İŞ DURUMU: yalnızca aşağıdaki tırnak içindeki kelimeyi değiştir.
     "staj-ariyor"  → Öğrenci · Staj arıyor
     "stajda"       → Öğrenci · Staj yapıyor
     "is-ariyor"    → Mezun · İş arıyor
     "calisiyor"    → Çalışıyor · Projelere açık */
const DURUM = "staj-ariyor";

(() => {
  const METIN = {
    "staj-ariyor": "Öğrenci · Staj arıyor",
    "stajda": "Öğrenci · Staj yapıyor",
    "is-ariyor": "Mezun · İş arıyor",
    "calisiyor": "Çalışıyor · Projelere açık"
  };
  document.querySelectorAll("[data-durum]").forEach((el) => { el.textContent = METIN[DURUM] || METIN["staj-ariyor"]; });
})();
