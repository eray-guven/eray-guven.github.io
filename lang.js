/* ==========================================================================
   DİL (TR / EN) · lang.js — main.js'ten ÖNCE yüklenir
   --------------------------------------------------------------------------
   Nasıl çalışır?
   - Sayfadaki Türkçe metinler olduğu gibi index.html'de kalır (asıl kaynak Türkçe).
   - EN sözlüğü: "Türkçe metin" → "English text". Sayfa açılırken HTML'deki her
     yazı ve aria-label / title / alt / placeholder bu sözlükte aranır; varsa çevrilir.
   - İçinde <b>, <br> gibi etiket olan paragraflar için HTML'de data-i18n="anahtar"
     kullanılır; İngilizcesi EN_HTML[anahtar] içindedir.
   - main.js'te ekrana kodla yazılan metinler T("Türkçe") ile çevrilir (aynı sözlük).
   - Sözlükte karşılığı olmayan metin Türkçe kalır (hata vermez).
   Yeni bir Türkçe metin eklersen: aynı metni EN sözlüğüne de ekle.
   Türkçe metni değiştirirsen: sözlükteki anahtarı da aynen değiştir.
   ========================================================================== */
(() => {
  "use strict";

  const EN = {
    /* ---- sayfa başlığı / açıklama ---- */
    "Eray Güven · 3D Sanatçı & Oyun Tasarımcısı": "Eray Güven · 3D Artist & Game Designer",
    "Eray Güven — İstanbul Topkapı Üniversitesi Animasyon mezunu ve Dijital Oyun Tasarımı öğrencisi. Blender, Unity, Unreal Engine 5.8 ve oynanabilir oyun portfolyosu.":
      "Eray Güven — Animation graduate and Digital Game Design student at Istanbul Topkapı University. Blender, Unity, Unreal Engine 5.8 and a playable game portfolio.",

    /* ---- üst menü ---- */
    "Oyunlara ve işlere geç": "Skip to games and work",
    "Eray Güven, başa dön": "Eray Güven, back to top",
    "// PORTFOLYO": "// PORTFOLIO",
    "Bölümler": "Sections",
    "Hakkımda": "About",
    "Projeler": "Projects",
    "Oyunlar": "Games",
    "Geçmiş": "Timeline",
    "Araçlar": "Tools",
    "Mağaza": "Store",
    "İletişim": "Contact",
    "İmleç izini aç/kapat": "Toggle cursor trail",
    "Sesleri aç/kapat": "Toggle sounds",
    "Scrappy'yi çağır / kov": "Call / shoo Scrappy",
    "Açık / karanlık tema": "Light / dark theme",
    "Menüyü aç": "Open menu",

    /* ---- bölüm adları (alt çubuk + HUD) ---- */
    "Giriş": "Intro",
    "Oyun Sahnesi": "Game Stage",
    "3D Mağaza": "3D Store",

    /* ---- hero ---- */
    "MODEL · RIG · ANİMASYON": "MODEL · RIG · ANIMATION",
    "3D SANATÇI & OYUN TASARIMCISI · İSTANBUL": "3D ARTIST & GAME DESIGNER · ISTANBUL",
    "Dijital Oyun Tasarımı & 3D Sanat": "Digital Game Design & 3D Art",
    "Blender'da oyunlar için optimize edilmiş stilize ve mekanik modeller üretiyor; doku boyama, rigleme ve animasyon süreçlerini yürütüyorum. Modellerimi Unity ve Unreal Engine'e entegre ediyor, 3D baskı ile fiziksel ürünlere dönüştürüyorum.":
      "I create stylized and mechanical models in Blender, optimized for games, and handle texture painting, rigging and animation. I integrate my models into Unity and Unreal Engine, and turn them into physical products with 3D printing.",
    "Projeleri İncele": "View Projects",
    "Portfolyo İndir": "Download Portfolio",
    "CV İndir": "Download CV",
    "Mecha robotu: sürükleyerek eğ, tıklayarak tam ekran incele": "Mecha robot: drag to tilt, click to inspect full screen",
    "Eray Güven'in Blender'da modellediği bilim kurgu mecha robotu": "Sci-fi mecha robot modeled by Eray Güven in Blender",
    "↔ sürükle · tıkla incele": "↔ drag · click to inspect",
    "tamamlanan proje": "completed projects",
    "Oyun, 3D Sahne & Animasyon": "Games, 3D Scenes & Animation",
    "çift anadal (çap)": "double major",
    "Animasyon & Dijital Oyun Tasarımı": "Animation & Digital Game Design",
    "İstanbul Topkapı Üniversitesi": "Istanbul Topkapı University",
    "ana araçlar": "main tools",

    /* ---- hakkımda ---- */
    "Karakter Sayfası": "Character Sheet",
    "SINIF": "CLASS",
    "3D Sanatçı & Oyun Tasarımcısı": "3D Artist & Game Designer",
    "OKUL": "SCHOOL",
    "ANADAL": "MAJOR",
    "Animasyon": "Animation",
    "MEZUN": "GRADUATED",
    "ÇAP": "2ND MAJOR",
    "Dijital Oyun Tasarımı": "Digital Game Design",
    "SÜRÜYOR": "ONGOING",
    "KONUM": "LOCATION",
    "İstanbul, TR": "Istanbul, TR",
    "İlham kaynaklarım": "My inspirations",
    "Sinema en büyük tutkum; sıkı bir Marvel hayranı olmam da buradan geliyor. Korku edebiyatına düşkünüm, özellikle Stephen King ve Lovecraft okumayı seviyorum. Oyunlarda ise çoğunlukla tek oyunculu hikâyeleri tercih ediyorum.":
      "Cinema is my greatest passion, which is also why I'm a devoted Marvel fan. I love horror fiction, especially Stephen King and Lovecraft. In games, I mostly prefer single-player stories.",
    "Boş zamanlarımda Procreate'te çizim yapıyor, Nomad Sculpt'ta body horror tarzında modeller üretiyorum. Çizim benim kaçış noktam; hem zihnimi hem de ruhumu dinlendiriyor.":
      "In my free time I draw in Procreate and sculpt body horror models in Nomad Sculpt. Drawing is my escape; it rests both my mind and my soul.",

    /* ---- projeler ---- */
    "ÖNE ÇIKAN": "FEATURED",
    "01 · 3D KISA ANİMASYON": "01 · 3D SHORT ANIMATION",
    "Bitirme Filmi ·": "Graduation Film ·",
    "Animasyon bölümü bitirme projemiz olan 3D kısa film. Ekip yönetimi dahil, senaryodan müziğe filmin pek çok aşamasında yer aldım.":
      "A 3D short film made as our graduation project in the Animation department. I took part in many stages of the film, from the script to the music, including team management.",
    "DAHİL OLDUĞUM BAŞLIKLAR": "WHAT I WORKED ON",
    "Rig": "Rigging",
    "Karakter Modelleme": "Character Modeling",
    "Obje Modelleme": "Prop Modeling",
    "Takım Yönetimi": "Team Management",
    "Arka Plan Müziği": "Background Music",
    "3D Animasyon": "3D Animation",
    "Senaryo": "Script",
    "Sunumu aç →": "Open presentation →",
    "Bilim kurgu mecha robot": "Sci-fi mecha robot",
    "Kenar aşınma maskeleri ve uyarı çıkartmalarıyla dokulandırılmış, oyuna hazır mecha.": "A game-ready mecha, textured with edge-wear masks and warning decals.",
    "03 · 2D/3D ANİMASYON": "03 · 2D/3D ANIMATION",
    "KOLEKSİYON": "COLLECTION",
    "Grease Pencil Köşesi": "Grease Pencil Corner",
    "Klasör": "Folder",
    "Blender'ın Grease Pencil aracıyla yaptığım çalışmalar: line art, toon render ve el çizimi efektler.": "Work made with Blender's Grease Pencil: line art, toon rendering and hand-drawn effects.",
    "Klasörü aç →": "Open folder →",
    "Terk Edilmiş Sci-Fi Araştırma Üssü": "Abandoned Sci-Fi Research Base",
    "Dijital Oyun Projesi ·": "Digital Game Project ·",
    "Bireysel Level Tasarımı": "Solo Level Design",
    "Modular Sci-Fi ve Chaotic Skies hazır asset paketleriyle kurduğum, oyuncuyu yazı olmadan; landmark, ışık ve mekân düzeniyle yönlendiren bir level.":
      "A level built with the Modular Sci-Fi and Chaotic Skies asset packs that guides the player without any text, using landmarks, lighting and spatial layout.",
    "ODAKLANDIĞIM ALANLAR": "FOCUS AREAS",
    "Işık & Atmosfer": "Lighting & Atmosphere",
    "Parçalanmış Diyarlar, kutu oyunu, yapım aşamasında": "Shattered Realms, board game, in development",
    "GELİŞTİRİLİYOR": "IN DEVELOPMENT",
    "05 · KUTU OYUNU": "05 · BOARD GAME",
    "Parçalanmış Diyarlar": "Shattered Realms",
    "Dijital Oyun Tasarımı ·": "Digital Game Design ·",
    "Yapım Aşamasında": "In Development",
    "Dijital Oyun Tasarımı kapsamında geliştirdiğim ilk kutu oyunu. Proje tamamlandığında ayrıntılarıyla burada yer alacak.":
      "My first board game, developed as part of the Digital Game Design program. Full details will be added here once the project is finished.",
    "Kutu Oyunu": "Board Game",
    "Oyun Tasarımı": "Game Design",

    /* ---- oyun sahnesi ---- */
    "Oyun seçici": "Game selector",
    "04 · Unity WebGL Alanı": "04 · Unity WebGL Slot",
    "Tam Ekran ⛶": "Fullscreen ⛶",
    "KONTROLLER: Space: Oyna, Devam Et · Yön Tuşları veya WASD: Hareket · Z: Geri Al · R: Bölümü Yenile · Esc: Menü":
      "CONTROLS: Space: Play, Continue · Arrow Keys or WASD: Move · Z: Undo · R: Restart Level · Esc: Menu",
    "HELLHOUND Oyunu": "HELLHOUND Game",
    "Şahkart Oyunu": "Şahkart Game",
    "YZ": "AI",
    "Yapay zekâ destekli": "AI-assisted",
    "Yapımında yapay zekâ kullanıldı. Oyun tasarımı kararları, yönlendirme ve seçimler ekibe ait.": "AI was used in its production. The game design decisions, direction and choices belong to the team.",
    "Yapay zekâ ile üretildi. Oyun tasarımı, sanat yönü, referanslar ve tüm kararlar bana ait; kodu ve görselleri yönlendirmelerimle yapay zekâ üretti.": "Made with AI. The game design, art direction, references and every decision are mine; the AI produced the code and visuals under my direction.",
    "KARTLI SATRANÇ · TARAYICI VE ANDROID": "CARD CHESS · BROWSER AND ANDROID",
    "Şahkart oyunundan bir görüntü": "A screenshot from Şahkart",
    "Kartlarla oynanan satranç. Taşını koru, ışınla ya da at gibi sıçrat. Klasik dışında Piyon savaşı, Piyon ordusu, Tepenin şahı, Üç şah ve Karışık türleri var. Bilgisayara karşı üç seviye.": "Chess played with cards. Shield a piece, teleport it or make it leap like a knight. Besides Classic there are Pawn Battle, Pawn Army, King of the Hill, Three-Check and Shuffled modes. Three levels against the computer.",
    "Oyunu Başlat ▶": "Start Game ▶",
    "Android için İndir ↓": "Download for Android ↓",
    "KONTROLLER: Taşı tıkla ya da sürükle · Bilgisayara karşı ya da davet linkiyle arkadaşınla oyna · Tam ekran için sağdaki düğme": "CONTROLS: Click or drag a piece · Play the computer or invite a friend with a link · Fullscreen with the button on the right",
    "BULMACA OYUNU · 20 SEVİYE": "PUZZLE GAME · 20 LEVELS",
    "Kontrolleri kilitlemek ve yön tuşlarıyla sayfayı kaydırmadan doğrudan oynamak için tıkla.": "Click to lock the controls and play right here, without the arrow keys scrolling the page.",
    "OYUNU BAŞLAT (FOCUS) ▶": "START GAME (FOCUS) ▶",
    "itch.io'da İncele ↗": "View on itch.io ↗",
    "Fragman · Oyunu itch.io sayfasından indirip oynayabilirsin.": "Trailer · You can download and play the game from its itch.io page.",
    "EKİP": "TEAM",
    "ROLÜM": "MY ROLE",
    "ÇEVRESEL ANLATI · YÜRÜME SİMÜLASYONU": "ENVIRONMENTAL STORYTELLING · WALKING SIMULATOR",
    "Seninle oynadığım en güzel oyundu.": "It was the best game I ever played with you.",
    "Geçmişten bugüne değişen mahalle kültürünü ve çocukların oyun alışkanlıklarını anlatan bir yürüme simülasyonu. Oyunda hiç metin ya da diyalog yok; hikâyeyi mekânlar, atmosfer ve etkileşimler anlatıyor. Eski mahallenin sıcaklığıyla bugünün ekran başındaki yalnızlığı arasındaki farkı oyuncuya düşündürüyor.":
      "A walking simulator about how neighborhood culture and children's play habits have changed over the years. The game has no text or dialogue; the story is told through places, atmosphere and interactions. It invites the player to reflect on the gap between the warmth of the old neighborhood and today's loneliness in front of screens.",
    "Tasarımcı": "Designer",
    "Geliştirme: Enes Demir, Harun Şahin<br>Tasarım: <b>Eray Güven</b>, Yusuf Eren Savaş<br>Danışman: Dr. Öğr. Üyesi Ege Verim":
      "Development: Enes Demir, Harun Şahin<br>Design: <b>Eray Güven</b>, Yusuf Eren Savaş<br>Advisor: Asst. Prof. Ege Verim",
    "İstanbul Topkapı Üniversitesi · Dijital Oyun Tasarımı": "Istanbul Topkapı University · Digital Game Design",
    "Okul projelerinde 1.": "1st place among school projects",
    "Unity WebGL build klasörünü 'webgl-build' adıyla proje klasörüne koyup burada çalıştırabilirsin.": "Put a Unity WebGL build folder named 'webgl-build' in the project folder to run it here.",
    "Oyun Yerleştirmeye Hazır Alan": "Ready-to-Embed Game Slot",
    "Cyber Dash Demosunu Başlat ▶": "Start the Cyber Dash Demo ▶",
    "KONTROLLER: Zıplamak için TIKLA veya YUKARI OK (↑) tuşuna bas!": "CONTROLS: CLICK or press the UP ARROW (↑) to jump!",
    "SYSTEM HALTED · SKOR:": "SYSTEM HALTED · SCORE:",
    "Yeniden başlamak için ekrana tıkla veya ↑ tuşuna bas": "Click the screen or press ↑ to restart",

    /* ---- zaman çizelgesi ---- */
    "Zaman Çizelgesi": "Timeline",
    "Eğitimim ve projelerim, yıllara göre.": "My education and projects, year by year.",
    "şimdi": "now",
    "Dijital Oyun Tasarımı (ÇAP)": "Digital Game Design (Double Major)",
    "Son Sınıf Öğrencisi": "Senior Student",
    "2026 – Devam Ediyor": "2026 – Present",
    "Unity ile çok oyunculu sistemler ve Unreal Engine 5.8 ile seviye tasarımı üzerine çalışıyor, web tasarımı öğreniyor ve ilk kutu oyunumu geliştiriyorum.":
      "I'm working on multiplayer systems in Unity and level design in Unreal Engine 5.8, learning web design and developing my first board game.",
    "Sanal Hatıra & Sci-Fi Araştırma Üssü": "Sanal Hatıra & Sci-Fi Research Base",
    "Oyun & Seviye Tasarımcısı": "Game & Level Designer",
    "Eki 2026 – Kas 2026": "Oct 2026 – Nov 2026",
    "itch.io'da yayınlanan Sanal Hatıra oyununda tasarımcı olarak yer aldım. Unreal Engine 5.8'de Sci-Fi Araştırma Üssü seviye tasarımını hazırladım.":
      "I was a designer on Sanal Hatıra, a game published on itch.io. I also designed the Sci-Fi Research Base level in Unreal Engine 5.8.",
    "Stajyer · 3D Modelleme": "Intern · 3D Modeling",
    "Eyl 2026 · 1 ay": "Sep 2026 · 1 month",
    "Lighthouse Visual Effects'te 3D modelleme stajı yaptım.": "Completed a 3D modeling internship at Lighthouse Visual Effects.",
    "Kadıköy, İstanbul": "Kadıköy, Istanbul",
    "3D Animatör & Modelleyici": "3D Animator & Modeler",
    "Mar 2026 – Haz 2026": "Mar 2026 – Jun 2026",
    "Animasyon bölümü bitirme filmimiz. Son sınıfın bahar dönemi boyunca karakter modelleme, rigleme ve animasyon üzerinde çalıştım.":
      "Our graduation film for the Animation department. Throughout the spring semester of my senior year, I worked on character modeling, rigging and animation.",
    "Animasyon Lisans Eğitimi": "Bachelor's in Animation",
    "Mezun · İstanbul Topkapı Üniversitesi": "Graduate · Istanbul Topkapı University",
    "Eyl 2022 – Haz 2026": "Sep 2022 – Jun 2026",
    "2D/3D animasyon prensipleri, karakter rigleme, hikaye anlatımı, ses tasarımı ve görsel geliştirme üzerine lisans eğitimi tamamlandı.":
      "Completed a bachelor's degree covering 2D/3D animation principles, character rigging, storytelling, sound design and visual development.",
    "İstanbul, Türkiye": "Istanbul, Türkiye",

    /* ---- araçlar ---- */
    "↖ Araç seçildiğinde beceriler sağda görünür": "↖ Select a tool to see its skills on the right",
    "Başlangıç": "Beginner",
    "Başlangıç–Orta": "Beginner–Intermediate",
    "Orta": "Intermediate",
    "Orta–İleri": "Intermediate–Advanced",
    "İleri": "Advanced",
    "BAŞLANGIÇ": "BEGINNER",
    "ORTA": "INTERMEDIATE",
    "İLERİ": "ADVANCED",
    "Ana aracım": "Main tool",
    "Projelerde kullandım": "Used in projects",
    "Öğreniyorum": "Learning",
    "Eklenecek": "Coming soon",
    "↗ Geliştiriyorum": "↗ Improving",
    ", geliştiriyorum": ", improving",
    "Seviye henüz eklenmedi": "Level not added yet",
    "BECERİ SEVİYELERİ": "SKILL LEVELS",
    /* araç seçme ekranı (main.js §7c) */
    "ARAÇ SEÇ": "SELECT TOOL",
    "USTALIK": "MASTERY",
    "SEÇ": "SELECT",
    "SEÇİLDİ": "SELECTED",
    "ANA ARAÇLAR": "MAIN TOOLS",
    "PROJELERDE": "IN PROJECTS",
    "ÖĞRENİYORUM": "LEARNING",
    "← → ↑ ↓ ile gez · tıkla ve seç": "Browse with ← → ↑ ↓ · click to select",
    "ODAK ALANLARI": "FOCUS AREAS",
    "Bu araç için beceri seviyeleri yakında eklenecek.": "Skill levels for this tool will be added soon.",
    "3D model · animasyon": "3D modeling · animation",
    "Ana 3D aracım: modelleme, doku, rig, animasyon, render ve Grease Pencil.": "My main 3D tool: modeling, texturing, rigging, animation, rendering and Grease Pencil.",
    "Modelleme": "Modeling",
    "Render (ışık & kamera)": "Rendering (lighting & camera)",
    "Dijital heykel": "Digital sculpting",
    "Stilize dijital heykel.": "Stylized digital sculpting.",
    "Anatomi": "Anatomy",
    "Stilize karakter": "Stylized characters",
    "Form & silüet": "Form & silhouette",
    "Yüz ve ifade": "Faces & expressions",
    "Yüzey detayı": "Surface detail",
    "3D baskı": "3D printing",
    "Modelleri 3D baskıyla fiziksel ürüne dönüştürüyorum.": "I turn models into physical products with 3D printing.",
    "Ölçülü çalışma": "Working to measurements",
    "Baskıya uygun STL": "Print-ready STL",
    "3D fiziksel çıktı": "Physical 3D output",
    "Çizim · konsept": "Drawing · concept",
    "Konsept ve eskiz çizimleri.": "Concept art and sketches.",
    "Fikir geliştirme": "Idea development",
    "Planlama": "Planning",
    "Vektör · tipografi": "Vector · typography",
    "Çıkartma, vektör ve tipografi.": "Decals, vector art and typography.",
    "Ses düzenleme": "Audio editing",
    "Müzik ve ses düzenleme.": "Music and audio editing.",
    "PBR doku": "PBR texturing",
    "PBR doku boyama.": "PBR texture painting.",
    "Oyun motoru": "Game engine",
    "Oyun mekanikleri.": "Game mechanics.",
    "Oyun motoru · level": "Game engine · levels",
    "Level design ve sahne kurulumu.": "Level design and scene setup.",
    "Yapay zekâ · kod & web": "AI · code & web",
    "Web sitesi geliştirme, kod yazma ve iş akışını hızlandırma.": "Website development, coding and speeding up my workflow.",
    "Yapay zekâ · araştırma": "AI · research",
    "Araştırma, fikir geliştirme ve referans toplama.": "Research, idea development and gathering references.",
    "Yapay zekâ · 3D taslak": "AI · 3D drafts",
    "Yapay zekâ ile hızlı 3D taslak ve referans model üretimi.": "Quick AI-generated 3D drafts and reference models.",

    /* ---- mağaza ---- */
    "El boyaması kırmızı oyuncak çekme arabası, Cadılar Bayramı bahçesinde": "Hand-painted red toy pull wagon in a Halloween yard",
    "SATIŞTA": "ON SALE",
    "OYUNA HAZIR PROP": "GAME-READY PROP",
    "Klasik Kırmızı Çekme Arabası": "Classic Red Pull Wagon",
    "El boyaması dokulu, oyuna hazır stilize model.": "A game-ready stylized model with hand-painted textures.",
    "MODEL KİTİ": "MODEL KIT",
    "Mecha Parça Kiti": "Mecha Parts Kit",
    "Modüler hard-surface parçalar, UDIM PBR dokularıyla.": "Modular hard-surface parts with UDIM PBR textures.",
    "YAKINDA": "SOON",
    "Geliştirme aşamasında": "Work in progress",
    "Yakında": "Soon",
    "Eskiz inceleyici": "Sketch inspector",
    "İNCELEYİCİ // ESKİZ": "INSPECTOR // SKETCH",
    "KONSEPT": "CONCEPT",
    "KARALAMA": "DOODLE",
    "ÇİZİM": "DRAWING",
    "RENK DENEMESİ": "COLOR STUDY",
    "LOGO TASARIMI": "LOGO DESIGN",
    "Alfabe Tasarımı": "Alphabet Design",
    "Dişli, vida ve kablolardan oluşan bir alfabe. İsmini bu harflerle yazabilirsin.": "An alphabet built from gears, screws and cables. You can type your name with these letters.",
    "06 · HARF TASARIMI": "06 · LETTER DESIGN",
    "26 Harf ·": "26 Letters ·",
    "Tasarım Süreci": "Design Process",
    "Yazmayı dene →": "Try typing →",
    "YAZ": "TYPE",
    "ESKİZLER": "SKETCHES",
    "ALFABE TASARIMI": "ALPHABET DESIGN",
    "Renk seçimi": "Color choice",
    "Beyaz harf, mercan zemin": "White letters on coral",
    "Beyaz harf, gri zemin": "White letters on gray",
    "Kırmızı harf, açık zemin": "Red letters on a light background",
    "İsmini yazmaya başla": "Start typing your name",
    "Kendi klavyenle de yazabilirsin.": "You can also use your own keyboard.",
    "DİJİTAL": "DIGITAL",
    "SADELEŞTİRME": "SIMPLIFYING",
    "SİYAH BEYAZ": "BLACK & WHITE",
    "RENK": "COLOR",
    "Tasarım aşamaları": "Design stages",
    "TEMİZLE": "CLEAR",
    "BOŞLUK": "SPACE",
    "⌫ SİL": "⌫ DELETE",
    "Yazıyı temizle": "Clear the text",
    "Boşluk": "Space",
    "Son harfi sil": "Delete the last letter",
    "Boş": "Empty",
    "Kâğıt üzerinde harf eskizleri": "Letter sketches on paper",
    "İlk dijital çizimler": "First digital drawings",
    "Sadeleştirme": "Simplifying",
    "Siyah beyaz": "Black and white",
    "Renk denemeleri": "Color studies",
    "26 harfin toplu hâli": "All 26 letters together",
    "İNCELEYİCİ // ALFABE": "INSPECTOR // ALPHABET",
    "Alfabe inceleyici": "Alphabet inspector",
    "OYUN POSTERİ": "GAME POSTER",
    "AFİŞ · YILAN YILI TAKVİMİ": "POSTER · YEAR OF THE SNAKE CALENDAR",
    "AFİŞ · AT YILI TAKVİMİ": "POSTER · YEAR OF THE HORSE CALENDAR",
    "TASLAK": "DRAFT",
    "Eskiz ve final karşılaştırma": "Sketch and final comparison",
    "Renk": "Color",
    "ESKİZ": "SKETCH",
    "Karalama Sayfası": "Doodle Page",
    "Çizim Çalışması": "Drawing Study",
    "Eskiz Denemesi": "Sketch Test",
    "Karalama": "Doodles",
    "Aç ▸": "Open ▸",
    "ESKİZ DEFTERİ": "SKETCHBOOK",
    "Çizim": "Drawing",
    "Önceki sayfa": "Previous page",
    "Sonraki sayfa": "Next page",
    "06 · ESKİZ DEFTERİ": "06 · SKETCHBOOK",
    "Çizim ·": "Drawing ·",
    "Hazırlanıyor": "In preparation",
    "Karalamalarım ve bazı çizimlerim.": "My doodles and some of my drawings.",
    "Eskiz Defteri": "Sketchbook",
    "ÇOK YAKINDA": "COMING SOON",
    "PROP PAKETİ": "PROP PACK",
    "Stilize Prop Seti": "Stylized Prop Set",
    "Oyuna hazır, düşük poligonlu stilize objeler.": "Game-ready, low-poly stylized props.",
    "ÜCRETSİZ": "FREE",
    "Balkabağı Fener Seti": "Pumpkin Lantern Set",
    "Cadılar Bayramı temalı, düşük poligonlu fenerler.": "Halloween-themed, low-poly lanterns.",
    "ÇEVRE": "ENVIRONMENT",
    "Sci-Fi Koridor Modülleri": "Sci-Fi Corridor Modules",
    "Birbirine geçen duvar, zemin ve kapı parçaları.": "Snap-together wall, floor and door pieces.",
    "OYUN PARÇASI": "GAME PIECE",
    "Kutu Oyunu Piyonları": "Board Game Pawns",
    "3D baskıya uygun piyon ve zar modelleri.": "3D-printable pawn and dice models.",
    "Low-Poly Doğa Paketi": "Low-Poly Nature Pack",
    "Oyun sahneleri için stilize ağaç, çalı ve kaya.": "Stylized trees, bushes and rocks for game scenes.",
    "Stilize Mini Robot": "Stylized Mini Robot",
    "Basit animasyonlara hazır, rigli küçük robot.": "A small rigged robot, ready for simple animations.",
    "Önceki modeller": "Previous models",
    "Sonraki modeller": "Next models",
    "MATERYAL": "MATERIAL",
    "PBR Materyal Seti": "PBR Material Set",
    "Blender için prosedürel ve dokulu materyaller.": "Procedural and textured materials for Blender.",
    "FIRÇA": "BRUSHES",
    "Grease Pencil Fırçaları": "Grease Pencil Brushes",
    "Çizim ve animasyon için özel fırça paketi.": "A custom brush pack for drawing and animation.",
    "// YENİ MODELLER GELİNCE HABER ALMAK İSTER MİSİN?": "// WANT TO HEAR WHEN NEW MODELS ARRIVE?",
    "e-posta adresin": "your email address",
    "Haber Ver ✉": "Notify Me ✉",
    "Geçerli bir e-posta adresi yazar mısın?": "Could you enter a valid email address?",
    "Gönderiliyor…": "Sending…",
    "Teşekkürler! Yeni modeller gelince sana haber vereceğim. ✓": "Thanks! I'll let you know when new models arrive. ✓",
    "Şu an gönderilemedi, birazdan tekrar dener misin?": "Couldn't send right now. Could you try again in a moment?",

    /* ---- iletişim ---- */
    "Son Kare": "Final Frame",
    "Birlikte yeni dünyalar": "Let's build new worlds",
    "inşa edelim.": "together.",
    "Kopyala": "Copy",
    "E-posta adresi kopyalandı!": "Email address copied!",
    "Logoyu büyüt": "Enlarge logo",
    "Eray Güven logosu": "Eray Güven logo",
    "konum": "location",
    "Oyunları Oyna ↑": "Play the Games ↑",
    "platformlar": "platforms",
    "durum": "status",
    "Öğrenci · Staj arıyor": "Student · Looking for an internship",
    "Öğrenci · Staj yapıyor": "Student · Currently interning",
    "Mezun · İş arıyor": "Graduate · Looking for work",
    "Çalışıyor · Projelere açık": "Employed · Open to projects",
    "Oyun tasarımı ve 3D sanat projeleri için iletişime açık.": "Open to game design and 3D art projects.",
    "belgeler": "documents",
    "Portfolyo İndir (PDF) ↗": "Download Portfolio (PDF) ↗",
    "CV İndir (PDF) ↗": "Download CV (PDF) ↗",
    "GÖREV TAMAMLANDI · tüm görevler bitti": "QUEST COMPLETE · all quests done",
    "GÖREV 00'a dön ↑": "Back to QUEST 00 ↑",
    "GÖREV": "QUEST", /* bölüm etiketleri + alt çubuk */
    /* görev ipuçları + başarım (main.js §16) */
    "Görev tamamlandı ✓": "Quest complete ✓",
    "Görev: bu bölümü incele": "Quest: explore this section",
    "Görev: sayfanın sonuna in": "Quest: reach the end of the page",
    "Görev: her projeyi aç": "Quest: open every project",
    "Görev: her oyuna göz at": "Quest: check out every game",
    "Görev: her satırı aç": "Quest: open every row",
    "Görev: her aracı seç": "Quest: select every tool",
    "BAŞARIM AÇILDI": "ACHIEVEMENT UNLOCKED",
    "Tüm Görevler Tamamlandı": "All Quests Complete",
    "Tüm bölgeler keşfedildi. Teşekkürler!": "All areas explored. Thank you!",

    /* ---- alt çubuk ---- */
    "Sayfa sequencer çubuğu": "Page sequencer bar",
    "Sayfayı oynat (Space)": "Play the page (Space)",
    "Oynat / Duraklat (Space)": "Play / Pause (Space)",
    "Oynatma hızı": "Playback speed",
    "Bölümler arasında gezin": "Navigate between sections",
    "Tüm görevler tamamlandı · %100": "All quests complete · 100%",

    /* ---- pencereler (modal, inceleyici) ---- */
    "Pencereyi kapat": "Close window",
    "ESC · KAPAT ✕": "ESC · CLOSE ✕",
    "İNCELEYİCİ // 02": "INSPECTOR // 02",
    "Hard-Surface Modelleme & UDIM Doku Katmanlama": "Hard-Surface Modeling & UDIM Texture Layering",
    "Blender'da modellenip UCUPaint ile UDIM kanalları, kenar aşınma maskeleri ve özel uyarı çıkartmaları hazırlanan oyuna hazır mecha modeli.":
      "A game-ready mecha modeled in Blender, with UDIM channels, edge-wear masks and custom warning decals prepared in UCUPaint.",
    "Yazılımlar": "Software",
    "İNCELEYİCİ // 01": "INSPECTOR // 01",
    "3D KISA ANİMASYON · BİTİRME FİLMİ": "3D SHORT ANIMATION · GRADUATION FILM",
    "İstanbul Topkapı Üniversitesi Animasyon Bölümü Bitirme Projesi": "Graduation Project, Animation Department, Istanbul Topkapı University",
    "Karakter modelleme, iskelet/rig kurulumu, sahne atmosferi, kamera kurgusu ve animasyon süreçlerinin tamamını kapsayan 3D kısa animasyon filmi.": "A 3D short animated film covering the whole process: character modeling, rigging, scene atmosphere, camera work and animation.",
    "Yazılım": "Software",
    "Tür": "Type",
    "3D Kısa Film": "3D Short Film",
    "Model · Rig · Animasyon · Işık": "Model · Rig · Animation · Lighting",
    "Büyüt & İncele ⤢": "Enlarge & Inspect ⤢",
    "ArtStation'da İncele ↗": "View on ArtStation ↗",
    "LinkedIn'de Gör ↗": "View on LinkedIn ↗",
    "Mecha robot inceleyici": "Mecha robot inspector",
    "İNCELEYİCİ // UNIT_01 · MECHA": "INSPECTOR // UNIT_01 · MECHA",
    "Uzaklaş": "Zoom out",
    "Yakınlaş": "Zoom in",
    "Sıfırla": "Reset",
    "İnceleyiciyi kapat": "Close inspector",
    "Tam ekran": "Full screen",
    "Tam ekrandan çık": "Exit full screen",
    "Oynat": "Play",
    "Duraklat": "Pause",
    "Sesi kapat": "Mute",
    "Sesi aç": "Unmute",
    "Ses düzeyi": "Volume",
    "Bu videoda ses yok": "This video has no sound",
    "Video konumu": "Video position",
    "Önceki görsel": "Previous image",
    "Sonraki görsel": "Next image",
    "Mecha robot, yakın inceleme": "Mecha robot, close-up view",
    "Tekerlek / sıkıştır: yakınlaş · Sürükle / iki parmakla kaydır: gez · Çift tık: 2× · 0: sıfırla": "Wheel / pinch: zoom · Drag / two-finger scroll: pan · Double-click: 2× · 0: reset",
    "Eray Güven logosu: kalem tutan ahtapot kolu": "Eray Güven logo: an octopus arm holding a pen",
    "İNCELEYİCİ // LOGO": "INSPECTOR // LOGO",
    "Logo inceleyici": "Logo inspector",

    /* ---- sunumlar (ortak) ---- */
    "Sunumu kapat": "Close presentation",
    "Önceki slayt": "Previous slide",
    "Sonraki slayt": "Next slide",
    "Slaytlar": "Slides",
    "KAPAK": "COVER",
    "FİLM": "FILM",
    "ATMOSFER": "ATMOSPHERE",
    "KARAKTER": "CHARACTER",
    "YARATIK": "CREATURE",
    "SÜREÇ": "PROCESS",
    "OYNANIŞ": "GAMEPLAY",
    "KURGU": "LAYOUT",
    "AKIŞ": "FLOW",
    "A BÖLGESİ": "AREA A",
    "ÜRETİM": "PRODUCTION",

    /* ---- Tatlı Kabus sunumu ---- */
    "Tatlı Kabus proje sunumu": "Tatlı Kabus project presentation",
    "Tatlı Kabus: gece, Cadılar Bayramı süslü ev": "Tatlı Kabus: a Halloween-decorated house at night",
    "BİTİRME PROJESİ · 2026": "GRADUATION PROJECT · 2026",
    "3D Kısa Animasyon Filmi · İstanbul Topkapı Üniversitesi Animasyon Bölümü": "3D Short Animated Film · Istanbul Topkapı University, Animation Department",
    "4:47 DK": "4:47 MIN",
    "EKİP PROJESİ": "TEAM PROJECT",
    "Filmi İzle ▶": "Watch the Film ▶",
    "Evin giriş holü, kapının arkasından bakan karakter": "The entrance hall, with a character peeking from behind the door",
    "03 · ATMOSFER & SAHNE": "03 · ATMOSPHERE & SET",
    "Stilize bir kabus dünyası": "A stylized nightmare world",
    "Cadılar Bayramı temalı, el çizimi çizgi detaylarıyla dokulanmış stilize bir dünya. Mor-lacivert gece ışığı ile sıcak kırmızı iç mekan ışığı arasındaki zıtlık filmin duygusunu taşıyor.":
      "A stylized, Halloween-themed world textured with hand-drawn line details. The contrast between the purple-navy night light and the warm red interior light carries the film's mood.",
    "Sahne Tasarımı": "Set Design",
    "Işık": "Lighting",
    "Stilize Doku": "Stylized Texturing",
    "Ana karakter ve aksesuarları: el arabası, tavşan maskesi, balkabağı sepeti": "The main character and props: wheelbarrow, bunny mask, pumpkin basket",
    "04 · KARAKTER": "04 · CHARACTER",
    "Ana karakter & aksesuarlar": "Main character & props",
    "Chibi oranlarında modellenen ana karakter; el arabası, tavşan maskesi ve balkabağı sepetiyle birlikte. Karakter animasyon için rig'lendi, objeler ayrı ayrı modellendi.":
      "The main character, modeled with chibi proportions, together with a wheelbarrow, bunny mask and pumpkin basket. The character was rigged for animation, and each prop was modeled separately.",
    "Kabus yaratığı karakter modeli": "Nightmare creature character model",
    "05 · KABUS": "05 · NIGHTMARE",
    "Kabusun yüzü": "The face of the nightmare",
    "Uzun gövdesi, maske yüzü ve boynuzlarıyla filmin “kabus” tarafını temsil eden yaratık. Tatlı ile ürkütücüyü aynı karede buluşturmak filmin ana fikri.":
      "With its long body, masked face and horns, this creature represents the film's “nightmare” side. Bringing the sweet and the creepy together in the same frame is the core idea of the film.",
    "06 · SÜREÇ": "06 · PROCESS",
    "Viewport'tan final render'a": "From viewport to final render",
    "Çizgiyi sürükle: solda rig'li sahnenin Blender viewport hâli, sağda final render.": "Drag the line: the rigged scene in Blender's viewport on the left, the final render on the right.",
    "Koridor sahnesi, final render": "Hallway scene, final render",
    "Koridor sahnesi, Blender viewport ve rig": "Hallway scene, Blender viewport and rig",
    "Viewport ve render karşılaştırma": "Viewport and render comparison",
    "07 · BU PROJEDE BEN": "07 · MY PART",
    "Dahil olduğum başlıklar": "What I worked on",

    /* ---- Sci-Fi üs sunumu ---- */
    "Terk Edilmiş Sci-Fi Araştırma Üssü proje sunumu": "Abandoned Sci-Fi Research Base project presentation",
    "SCI-FI ARAŞTIRMA ÜSSÜ //": "SCI-FI RESEARCH BASE //",
    "Gezegen yüzeyinde yükselen dev kule ve fırtınalı altın gökyüzü": "A giant tower rising from a planet's surface under a stormy golden sky",
    "Terk Edilmiş": "Abandoned",
    "Sci‑Fi Araştırma Üssü": "Sci‑Fi Research Base",
    "Dijital Oyun Projesi-I vize projem. Hazır asset paketleriyle kurduğum, çevresel hikâye anlatımı ve oyuncu yönlendirme odaklı bir bölüm tasarımı.":
      "My midterm project for Digital Game Project I: a level built with ready-made asset packs, focused on environmental storytelling and player guidance.",
    "~1 KM² ARAZİ": "~1 KM² TERRAIN",
    "HAZIR ASSET PAKETLERİ": "READY-MADE ASSET PACKS",
    "Oynanışı İzle ▶": "Watch Gameplay ▶",
    "Moodboard: asset, landmark ve gökyüzü referansları": "Moodboard: asset, landmark and sky references",
    "Konsept & referanslar": "Concept & references",
    "Gökyüzü": "Sky",
    "04 · LEVEL KURGUSU": "04 · LEVEL LAYOUT",
    "Gelen Yol → A Bölgesi → Giden Yol": "Approach → Area A → Exit Path",
    "Oyuncu nereden geldiğini, burada ne yapacağını ve nereye gideceğini tek bir yazı okumadan, mekânın kendisinden anlıyor.":
      "The player understands where they came from, what to do here and where to go next from the space itself, without reading a single line of text.",
    "Gelen yol: kayalık arazi, bataklık ve dağınık yük kutuları": "Approach path: rocky terrain, swamp and scattered cargo crates",
    "01 · GELEN YOL": "01 · APPROACH",
    "Dağınık yük kutuları ve kayalık arazi: geride kalan, terk edilmiş bir yolculuk.": "Scattered cargo crates and rocky terrain: an abandoned journey left behind.",
    "A Bölgesi: araştırma üssünün genel görünümü": "Area A: overview of the research base",
    "A · BÖLGE": "A · AREA",
    "Üssün kalbi: platformlar, modüller ve hikâyeyi anlatan yerleşim.": "The heart of the base: platforms, modules and a layout that tells the story.",
    "Giden yol: uzaktaki kuleye uzanan arazi": "Exit path: terrain stretching toward the distant tower",
    "02 · GİDEN YOL": "02 · EXIT PATH",
    "Ufuktaki dev kule bir sonraki hedefi gösteriyor.": "The giant tower on the horizon points to the next goal.",
    "Sahnenin yukarıdan akış haritası: sarı ana yol, turkuaz yan yollar": "Top-down flow map of the scene: yellow main path, turquoise side paths",
    "05 · OYUNCU AKIŞI": "05 · PLAYER FLOW",
    "Ana yol & yan yollar": "Main path & side paths",
    "Her noktadan görünen dev kule landmark olarak yön veriyor; sarı bataklık alanları yürünebilir zemini sınırlıyor.":
      "The giant tower, visible from everywhere, works as a landmark for orientation; yellow swamp areas limit the walkable ground.",
    "06 · A BÖLGESİ": "06 · AREA A",
    "Üssün kalbi": "The heart of the base",
    "Platformlar, merdivenler, modüller ve depolama tankları oyuncunun bu bölgede ne yapacağını mekânın düzeninden okutuyor.":
      "Platforms, stairs, modules and storage tanks let the player read what to do in this area from the layout itself.",
    "A Bölgesi: platform, merdivenler ve bataklık": "Area A: platform, stairs and swamp",
    "A Bölgesi yukarıdan: platformlar, modüller ve depolama tankları": "Area A from above: platforms, modules and storage tanks",
    "07 · BLOCKOUT → FİNAL": "07 · BLOCKOUT → FINAL",
    "Gri kutulardan yaşayan üsse": "From grey boxes to a living base",
    "Çizgiyi sürükle: aynı kadrajda yaşam modülünün gri kutulardan oluşan blockout hâli ve son hâli.": "Drag the line: the living module in the same frame, as a grey-box blockout and in its final form.",
    "Yaşam modülü ve merdivenler, final hâli": "Living module and stairs, final version",
    "Yaşam modülü ve merdivenler, blockout hâli": "Living module and stairs, blockout",
    "FİNAL": "FINAL",
    "Blockout ve final karşılaştırma": "Blockout and final comparison",
    "08 · ÜRETİM AKIŞI": "08 · PRODUCTION FLOW",
    "Kütleden sahneye": "From massing to scene",
    "Önce yapıların kütleleri ve ölçeği blockout ile kuruldu, ardından Unreal Engine 5.8'de hazır asset'ler yerleştirilip landscape, foliage, ışık ve atmosfer işlendi.":
      "First, the massing and scale of the structures were set up as a blockout; then ready-made assets were placed in Unreal Engine 5.8, and the landscape, foliage, lighting and atmosphere were built.",
    "Blockout: yapı kütleleri ve ölçek": "Blockout: structure massing and scale",
    "Kütle & Ölçek Çalışması": "Massing & Scale Study",
    "Yapılar gri kutularla yerleştirildi, karaktere göre ölçek ve yol genişlikleri test edildi.": "Structures were placed as grey boxes, and scale and path widths were tested against the character.",
    "Unreal Engine 5.8 editöründe sahne": "The scene in the Unreal Engine 5.8 editor",
    "Unreal Engine 5.8'de Sahne Kurulumu": "Scene Setup in Unreal Engine 5.8",
    "Hazır asset'lerin yerleşimi, landscape boyama, foliage, ışık ve atmosfer.": "Asset placement, landscape painting, foliage, lighting and atmosphere.",
    "09 · BİREYSEL PROJE": "09 · SOLO PROJECT",
    "Projede odaklandığım alanlar": "My focus areas in this project",
    "Asset Yerleşimi": "Asset Placement",
    "Kompozisyon": "Composition",
    "KULLANILAN HAZIR ASSET PAKETLERİ:": "ASSET PACKS USED:",

    /* ---- Grease Pencil ---- */
    "Grease Pencil galerisi": "Grease Pencil gallery",
    "Klasöre geri dön": "Back to folder",
    "← KLASÖR": "← FOLDER",
    "GREASE PENCIL KÖŞESİ //": "GREASE PENCIL CORNER //",
    "Galeriyi kapat": "Close gallery",
    "Önceki iş": "Previous work",
    "Sonraki iş": "Next work",
    "İşler": "Works",
    "İNCELE →": "VIEW →",
    "Yeni çalışma": "New work",
    "Bu köşeye yeni Grease Pencil işleri ekleniyor.": "New Grease Pencil works are on their way to this corner.",
    "Örümcek Robot": "Spider Robot",
    "3D robotu Grease Pencil Line Art ile çizgi film görünümüne taşıdığım çalışma: 360° tur, önce/sonra, renk denemesi ve tel kafes.":
      "A 3D robot given a cartoon look with Grease Pencil Line Art: 360° turntable, before/after, color test and wireframe.",
    "Alevli Kılıç": "Flaming Sword",
    "ALEV EFEKTİ · TOON SAHNE": "FLAME EFFECT · TOON SCENE",
    "Robot kafasına saplanmış büyülü kılıç: Grease Pencil ile çizilmiş alevler, sahne animasyonu, VFX parçaları ve tel kafes.":
      "A magic sword stuck in a robot's head: Grease Pencil flames, scene animation, VFX parts and wireframe.",
    "Örümcek Robot · 360° Tur": "Spider Robot · 360° Turntable",
    "Grease Pencil Line Art ile çizgi film görünümü verilen robotun etrafında dönen tanıtım animasyonu.": "A showcase animation circling the robot, given a cartoon look with Grease Pencil Line Art.",
    "TURNTABLE · 10 SN": "TURNTABLE · 10 SEC",
    "Çizgisiz ↔ Çizgili": "No Lines ↔ Lines",
    "Çizgiyi sürükle: solda düz render, sağda Grease Pencil Line Art eklenmiş hâli.": "Drag the line: the plain render on the left, with Grease Pencil Line Art added on the right.",
    "LINE ART · ÖNCE / SONRA": "LINE ART · BEFORE / AFTER",
    "ÇİZGİSİZ": "NO LINES",
    "Sıcak arka plan, el çizimi çatlak ve çim detaylarıyla final render.": "Final render with a warm background and hand-drawn cracks and grass.",
    "FİNAL RENDER": "FINAL RENDER",
    "Yakın Plan": "Close-Up",
    "Gövde ve bacak mekanizmasındaki çizgi detayları yakından.": "A closer look at the line details on the body and leg mechanism.",
    "DETAY": "DETAIL",
    "Renk Varyasyonu": "Color Variation",
    "Aynı model ve çizgilerle farklı bir renk paleti denemesi.": "A different color palette tried on the same model and lines.",
    "RENK DENEMESİ": "COLOR TEST",
    "Tel Kafes": "Wireframe",
    "Modelin topolojisi: çizgi ve renklerin altındaki poligon yapısı.": "The model's topology: the polygon structure beneath the lines and colors.",
    "Alevli Kılıç · Sahne": "Flaming Sword · Scene",
    "Devrilmiş dev robot kafasına saplanmış büyülü kılıç: alev efekti Grease Pencil ile çizildi, sahne toon görünümde render edildi.":
      "A magic sword stuck in the head of a fallen giant robot: the flame effect was drawn with Grease Pencil and the scene was rendered with a toon look.",
    "SAHNE ANİMASYONU · 13 SN": "SCENE ANIMATION · 13 SEC",
    "Alev Animasyonu": "Flame Animation",
    "Kırmızı fonda dönen kılıç ve kare kare canlanan Grease Pencil alevleri.": "A sword spinning on a red background, with Grease Pencil flames animated frame by frame.",
    "EFEKT · 12 SN": "EFFECT · 12 SEC",
    "Parçalar · Düz ↔ Alev Dokusu": "Parts · Flat ↔ Flame Texture",
    "Çizgiyi sürükle: solda kılıcın ayrılmış parçaları düz renkte, sağda alev dokusu ve Grease Pencil alev katmanı eklenmiş hâli.":
      "Drag the line: the sword's separated parts in flat color on the left, with the flame texture and Grease Pencil flame layer added on the right.",
    "VFX · ÖNCE / SONRA": "VFX · BEFORE / AFTER",
    "DÜZ RENK": "FLAT COLOR",
    "ALEV DOKUSU": "FLAME TEXTURE",
    "Model ↔ Tel Kafes": "Model ↔ Wireframe",
    "Çizgiyi sürükle: solda sahnenin düz modeli, sağda altındaki poligon yapısı.": "Drag the line: the scene's plain model on the left, the polygon structure beneath it on the right.",
    "TEL KAFES": "WIREFRAME",

    /* ---- üst menü düğmeleri (main.js) ---- */
    "FX: AÇIK": "FX: ON",
    "FX: KAPALI": "FX: OFF",
    "İmleç izi açıldı": "Cursor trail on",
    "İmleç izi kapatıldı": "Cursor trail off",
    "SES: AÇIK": "SOUND: ON",
    "SES: KAPALI": "SOUND: OFF",
    "Sesleri kapat": "Mute sounds",
    "Sesleri aç": "Turn sounds on",
    "Açık temaya geç": "Switch to light theme",
    "Karanlık temaya geç": "Switch to dark theme",
    "ÇAĞIR": "CALL",
    "KOV": "SHOO",
    "Scrappy'yi kov": "Shoo Scrappy away",
    "Scrappy'yi çağır": "Call Scrappy",

    /* ---- Scrappy (robot) ---- */
    "Işığı aç": "Turn the lights on",
    "Işığı kapat": "Turn the lights off",
    "Işıklar kapandı!": "Lights out!",
    "Işıklar açıldı!": "Lights on!",
    "Animasyonu durdur": "Stop the animation",
    "Animasyonu başlat": "Start the animation",
    "Motor!": "Action!",
    "Kestik!": "Cut!",
    "Scrappy'ye görev ver": "Give Scrappy a task",
    "GÖREV VER": "GIVE A TASK",
    "Tamam!": "Okay!",
    "Selam, ben Scrappy!": "Hi, I'm Scrappy!",
    "Sağ tıkla, yanına geleyim!": "Right-click and I'll come to you!",
    "Çift dokun, yanına geleyim!": "Double-tap and I'll come to you!",
    "Bana sağ tıkla, görev ver!": "Right-click me to give me a task!",
    "Bana çift dokun, görev ver!": "Double-tap me to give me a task!",
    "bip": "beep",
    "bip!": "beep!",
    "bip bip": "beep beep",
  };

  /* İçinde etiket (<b>, <br>…) olan metinler: HTML'de data-i18n="anahtar" */
  const EN_HTML = {
    "ue.card": "Abandoned Sci-Fi Research Base",
    "ue.cover": "<span class=\"tk-cover__pre\">Abandoned</span>Sci&#8209;Fi Research Base",
    "play.lede": "Play <b>HELLHOUND</b> and my card chess game <b>Şahkart</b> right in your browser, watch the trailers for <b>Martı Kaptan</b> and <b>Sanal Hatıra</b>, and check out the games on itch.io.",
    "store.lede": "Ready-made 3D assets I create, for your game and animation projects. I'll be sharing <b>free models</b> here; the paid ones are on my ArtStation page.",
    "ue.mood": "Visual direction gathered under three headings: abandoned modular bases for the <b>asset</b> language, a <b>landmark</b> readable from afar, and the warm, dusty golden tones of the film <b>Riddick 3</b> for the sky.",
    "ue.flow": "A top-down flow map of the scene. The <b class=\"tk-key-main\">yellow line</b> shows the <b>main path</b> from the approach to Area A and on to the exit path; the <b class=\"tk-key-side\">turquoise lines</b> show the <b>side paths</b> open for exploration.",
  };

  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const ATTRS = ["aria-label", "title", "alt", "placeholder"];
  // (bölüm başlıklarını main.js §12b "yankı" kopyalarıyla birlikte kendisi çevirir)
  const SKIP = "script, style, svg, [data-spring], [data-i18n-skip], .sec-head h2";

  // Başlangıç dili: kayıtlı tercih → yoksa tarayıcı dili (Türkçe değilse İngilizce)
  let lang = "tr";
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "tr" || saved === "en") lang = saved;
    else lang = /^tr\b/i.test((navigator.languages && navigator.languages[0]) || navigator.language || "tr") ? "tr" : "en";
  } catch (e) {}

  const T = (s) => (lang === "en" && s != null && EN[norm(String(s))]) || s;
  const L = (tr, en) => (lang === "en" ? en : tr);

  /* Sayfadaki çevrilebilir parçaları bir kez topla (HTML henüz main.js'e dokunulmadan, saf Türkçe) */
  const texts = [], attrs = [], blocks = [];
  const head = { title: document.title, desc: "" };
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) head.desc = metaDesc.content;

  function collect() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      if (EN_HTML[el.dataset.i18n]) blocks.push({ el, tr: el.innerHTML, en: EN_HTML[el.dataset.i18n] });
    });
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const p = n.parentElement;
      if (!p || p.closest(SKIP) || p.closest("[data-i18n]")) continue;
      const v = n.nodeValue, k = norm(v);
      if (!k || !EN[k]) continue;
      const lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0];
      texts.push({ n, tr: v, en: lead + EN[k] + trail });
    }
    document.body.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(",")).forEach((el) => {
      if (el.closest("svg")) return;
      ATTRS.forEach((a) => {
        const v = el.getAttribute(a);
        if (v && EN[norm(v)]) attrs.push({ el, a, tr: v, en: EN[norm(v)] });
      });
    });
  }

  function apply() {
    const en = lang === "en";
    document.documentElement.lang = lang;
    document.title = en ? (EN[norm(head.title)] || head.title) : head.title;
    if (metaDesc) metaDesc.content = en ? (EN[norm(head.desc)] || head.desc) : head.desc;
    blocks.forEach((b) => { b.el.innerHTML = en ? b.en : b.tr; });
    texts.forEach((t) => { t.n.nodeValue = en ? t.en : t.tr; });
    attrs.forEach((t) => t.el.setAttribute(t.a, en ? t.en : t.tr));
    syncBtn();
  }

  /* Üst menüdeki TR / EN düğmesi */
  const btn = document.getElementById("langToggle");
  function syncBtn() {
    if (!btn) return;
    btn.querySelectorAll("[data-l]").forEach((s) => s.classList.toggle("is-cur", s.dataset.l === lang));
    btn.setAttribute("aria-label", lang === "en" ? "Türkçeye geç" : "Switch to English");
    btn.title = lang === "en" ? "Türkçe" : "English";
  }

  function set(l) {
    if (l !== "tr" && l !== "en") return;
    lang = l;
    try { localStorage.setItem("lang", l); } catch (e) {}
    apply();
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
  }
  if (btn) btn.addEventListener("click", () => set(lang === "en" ? "tr" : "en"));

  collect();
  apply();

  window.I18N = {
    get lang() { return lang; },
    set, T, L,
    // test için: Türkçe harf içerip sözlükte karşılığı olmayan görünür metinler
    missing() {
      const out = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        const v = norm(n.nodeValue), p = n.parentElement;
        if (v && p && !p.closest("script, style") && /[çğıöşüÇĞİÖŞÜ]/.test(v)) out.push(v);
      }
      return out;
    },
  };
})();
