(() => {
  const root = document.documentElement;
  const themeBtn = document.querySelector('.theme');
  const toggleBtn = document.querySelector('.toggle');
  const nav = document.querySelector('nav');
  const langButtons = [...document.querySelectorAll('[data-set-lang]')];
  const copyButtons = [...document.querySelectorAll('.copy-email-btn')];
  const cvLinks = [...document.querySelectorAll('.cv-download')];
  const toast = document.querySelector('.toast');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const COPY = {
    tr: {
      docTitle: 'Furkan Kutlar — Yazılım Geliştirici',
      docDesc: 'Furkan Kutlar, Elektrik-Elektronik Mühendisliği öğrencisi ve yazılım geliştirici. ECHO, Mini Hesap, Sınav Kapısı ve Zobble projelerim ve özgeçmişim.',
      skip: 'İçeriğe geç',
      brandAria: 'Furkan Kutlar, başa dön',
      navAria: 'Ana menü',
      langAria: 'Dil seçimi',
      themeAria: 'Tema değiştir',
      menuAria: 'Menü',
      navProjects: 'Projeler',
      navAbout: 'Hakkımda',
      navContact: 'İletişim',
      heroEyebrow: 'Elektrik-Elektronik Mühendisliği · Yazılım Geliştirici',
      heroLead: 'Mobil uygulamalar, oyunlar ve web ürünleri geliştiriyorum. Üniversitede sayısal devre tasarımı ve FPGA üzerine çalışıyorum.',
      ctaCv: 'CV’mi indir',
      ctaProjects: 'Projeleri incele',
      scrollCueAria: 'Projelere in',
      titleProjects: 'Seçili Projeler',
      subProjects: 'Tasarlayıp geliştirdiğim mobil oyun, uygulama ve web projeleri.',
      echoKind: 'Mobil Oyun · App Store',
      echoCoverSub: 'ZAMAN DÖNGÜSÜ',
      echoDesc: 'Zamanı geri sardığında geçmiş hareketlerini bir kopyanın yeniden oynattığı 2B bilim-kurgu platform oyunu. Hareket kayıt ve zaman döngüsü sistemini geliştirdim.',
      echoCta: 'App Store',
      echoCtaFull: 'App Store’da aç',
      echoOpenAria: 'ECHO detaylarını aç',
      miniKind: 'Mobil & Web Uygulaması',
      miniDesc: 'Esnafın alış ve satışlarını çevrimdışı kaydedebildiği mobil defter. Brüt ağırlıktan darayı düşerek net ağırlık ve tutarı hesaplıyor, PDF fiş ve CSV raporu oluşturuyor.',
      miniCta: 'Uygulamayı aç',
      miniOpenAria: 'Mini Hesap detaylarını aç',
      examKind: 'Eğitim Web Platformu',
      examDesc: 'Öğrenciler için açıklamalı testler, süreli deneme sınavları ve PDF test aracı. Yanlış cevaplanan soruları kaydedip tekrar çözme akışını tasarladım.',
      examCta: 'Siteye git',
      examOpenAria: 'Sınav Kapısı detaylarını aç',
      zobbleKind: 'Mobil Bulmaca Oyunu',
      zobbleDesc: 'Birbirine dolanmış upuzun köpekleri doğru sırayla çözüp kazaklarının rengindeki otobüse bindirdiğin 3B bulmaca oyunu. Tek dokunuşla oynanıyor, süre sınırı yok.',
      zobbleOpenAria: 'Zobble detaylarını aç',
      zobbleGalleryAria: 'Zobble ekran görüntüleri',
      zobbleModalSub: '3B Mobil Bulmaca Oyunu',
      zobbleModalDesc: 'Önü açık bir köpeğe dokun, kazağının rengindeki otobüse yürüsün. Renk tutmazsa minderde bekler; bütün minderler dolarsa bulmaca kilitlenir. Bu yüzden köpekleri hangi sırayla çıkaracağını önceden düşünmen gerekiyor.',
      zobbleFeat1: 'Tek tek denenmiş 400 bulmaca ve her gün yeni bir tane',
      zobbleFeat2: 'Kazanılan kemiklerle yeniden kurulan altı park',
      zobbleFeat3: 'Süre sınırı olmadan, internetsiz oynanış',
      zobbleStatus: 'Şu an beta aşamasında',
      btnInspect: 'İncele',
      titleSkills: 'Yetenekler',
      skillCat1: 'Diller',
      skillCat2: 'Mobil',
      skillCat3: 'Web',
      skillCat4: 'Oyun & Masaüstü',
      skillCat5: 'Sayısal Tasarım',
      skillCat6: 'Araçlar',
      titleEdu: 'Eğitim',
      eduYear: 'Lisans · 2. Sınıf',
      eduDept: 'Elektrik-Elektronik Mühendisliği (İngilizce)',
      eduSummary: 'Sayısal devre tasarımı ve FPGA geliştirme çalışmalarını mobil, oyun ve web yazılım pratiğimle bir arada yürütüyorum.',
      titleContact: 'İletişim',
      ctaCopyEmail: 'E-postayı kopyala',
      ctaCopied: 'Kopyalandı',
      toastCopied: 'E-posta kopyalandı: furkan_kutlar@outlook.com',
      linkSupport: 'Destek',
      linkPrivacy: 'Gizlilik',
      backTop: 'Başa dön ↑',
      closeAria: 'Kapat',
      prevImgAria: 'Önceki görsel',
      nextImgAria: 'Sonraki görsel',
      echoGalleryAria: 'ECHO ekran görüntüleri',
      echoModalSub: 'Mobil Bulmaca Oyunu',
      echoModalDesc: 'Bir düğmenin üzerinde dururken aynı anda kapıdan nasıl geçersin? ECHO’da zamanı geri sardığında eski hareketlerini bir kopyan tekrarlıyor. O düğmeyi basılı tutarken sen çıkışa ulaşabiliyorsun.',
      echoFeat1: 'Hareket kaydı ve eş zamanlı zaman döngüleri',
      echoFeat2: 'Lazerler, basma plakaları ve 4 dünyada 20 bölüm',
      echoFeat3: 'Kronos kristalleri ve karakter kostümleri',
      miniGalleryAria: 'Mini Hesap ekran görüntüleri',
      miniModalSub: 'Mobil ve Web Uygulaması',
      miniModalDesc: 'Esnafın tartı başında kullanabileceği hızlı bir alış ve satış defteri. Brüt ağırlık, dara ve kilogram fiyatı girildiğinde net miktarı ve ödenecek tutarı anında hesaplıyor.',
      miniFeat1: 'Ürüne göre ayrı alış ve satış birim fiyatları',
      miniFeat2: 'Çevrimdışı işlem geçmişi ve anlık fire/dara hesabı',
      miniFeat3: 'Paylaşılabilir PDF fiş ve CSV raporu',
      examGalleryAria: 'Sınav Kapısı ekran görüntüleri',
      examModalSub: 'Eğitim Web Platformu',
      examModalDesc: 'Ortaokul öğrencileri ve mesleki sınavlara hazırlananlar için ücretsiz bir çalışma platformu. Öğrenciler bir konu seçip açıklamalı test çözüyor ve yanlış yaptıkları sorulara dönebiliyor.',
      examFeat1: 'Ders ve konu bazında açıklamalı soru bankası',
      examFeat2: 'Süreli denemeler, net hesaplama ve sonuç analizi',
      examFeat3: 'Yanlış soruları tekrar çözme ve PDF test oluşturma'
    },
    en: {
      docTitle: 'Furkan Kutlar — Software Developer',
      docDesc: 'Furkan Kutlar — Electrical & Electronics Engineering student and software developer. ECHO, Mini Hesap, Sinav Kapisi, Zobble, and resume.',
      skip: 'Skip to content',
      brandAria: 'Furkan Kutlar, back to top',
      navAria: 'Main navigation',
      langAria: 'Language selector',
      themeAria: 'Toggle color theme',
      menuAria: 'Menu',
      navProjects: 'Projects',
      navAbout: 'About',
      navContact: 'Contact',
      heroEyebrow: 'Electrical & Electronics Engineering · Software Developer',
      heroLead: 'I build mobile apps, games, and web products, while studying digital circuit design and FPGA systems.',
      ctaCv: 'Download CV',
      ctaProjects: 'View projects',
      scrollCueAria: 'Scroll to projects',
      titleProjects: 'Selected Projects',
      subProjects: 'Mobile games, apps, and web products I designed and built.',
      echoKind: 'Mobile Game · App Store',
      echoCoverSub: 'TIME-LOOP',
      echoDesc: 'A 2D sci-fi platformer where rewinding time spawns a clone that replays your previous moves. I built the timeline recording and replay system.',
      echoCta: 'App Store',
      echoCtaFull: 'Open on App Store',
      echoOpenAria: 'Open ECHO details',
      miniKind: 'Mobile & Web App',
      miniDesc: 'An offline trade ledger for merchants. Deducts tare from gross weight to calculate net amounts instantly, and generates PDF receipts and CSV reports.',
      miniCta: 'Launch app',
      miniOpenAria: 'Open Mini Hesap details',
      examKind: 'Web Learning Platform',
      examDesc: 'Free study platform with explained quizzes, timed mock exams, PDF test generation, and a review flow for missed questions.',
      examCta: 'Visit site',
      examOpenAria: 'Open Sinav Kapisi details',
      zobbleKind: 'Mobile Puzzle Game',
      zobbleDesc: 'A 3D puzzle game about very long, very tangled dogs. Free them in the right order and send each one to the bus that matches its sweater. One tap to play, no timer.',
      zobbleOpenAria: 'Open Zobble details',
      zobbleGalleryAria: 'Zobble screenshots',
      zobbleModalSub: '3D Mobile Puzzle Game',
      zobbleModalDesc: 'Tap a dog with a free way out and it walks to the bus that matches its sweater. If the color is wrong, it waits on a cushion, and once every cushion is taken the puzzle is stuck. The order you free them in is the whole challenge.',
      zobbleFeat1: '400 individually tested puzzles, plus a new one every day',
      zobbleFeat2: 'Six parks to rebuild with the bones you earn',
      zobbleFeat3: 'No timer, and it works offline',
      zobbleStatus: 'Currently in beta',
      btnInspect: 'Inspect',
      titleSkills: 'Skills',
      skillCat1: 'Languages',
      skillCat2: 'Mobile',
      skillCat3: 'Web',
      skillCat4: 'Game & Desktop',
      skillCat5: 'Digital Design',
      skillCat6: 'Tools',
      titleEdu: 'Education',
      eduYear: 'B.Sc. · 2nd Year',
      eduDept: 'Electrical & Electronics Engineering (English)',
      eduSummary: 'Combining digital circuit design and FPGA coursework with shipping real-world mobile, game, and web software.',
      titleContact: 'Contact',
      ctaCopyEmail: 'Copy email',
      ctaCopied: 'Copied',
      toastCopied: 'Email copied: furkan_kutlar@outlook.com',
      linkSupport: 'Support',
      linkPrivacy: 'Privacy',
      backTop: 'Back to top ↑',
      closeAria: 'Close',
      prevImgAria: 'Previous image',
      nextImgAria: 'Next image',
      echoGalleryAria: 'ECHO screenshots',
      echoModalSub: 'Mobile Puzzle Game',
      echoModalDesc: 'How do you stand on a pressure plate and walk through the exit at the same time? In ECHO, rewinding time spawns a clone that replays your recorded path so you can cooperate with yourself.',
      echoFeat1: 'Movement recording and concurrent time loops',
      echoFeat2: 'Lasers, pressure plates, and 20 levels across 4 worlds',
      echoFeat3: 'Collectible Chrono Shards and unlockable skins',
      miniGalleryAria: 'Mini Hesap screenshots',
      miniModalSub: 'Mobile & Web Application',
      miniModalDesc: 'A fast scale-side buy/sell ledger. Enter gross weight, tare deduction, and unit price per kg to compute net weight and payable totals right away.',
      miniFeat1: 'Separate buy and sell unit prices per product',
      miniFeat2: 'Offline transaction history and instant tare calculation',
      miniFeat3: 'Shareable PDF receipts and CSV exports',
      examGalleryAria: 'Sinav Kapisi screenshots',
      examModalSub: 'Web Learning Platform',
      examModalDesc: 'A free study platform for students preparing for school and vocational exams. Filter by topic, solve explained tests, and revisit missed questions.',
      examFeat1: 'Searchable question bank with detailed explanations',
      examFeat2: 'Timed mock exams, score calculation, and breakdown',
      examFeat3: 'Saved mistake review and custom PDF quiz builder'
    }
  };

  /* Auto OS Theme Detection + Manual Ripple Toggle */
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  themeBtn.hidden = toggleBtn.hidden = false;

  function syncThemeUI() {
    const dark = root.dataset.theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(dark));
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#08090c' : '#f8fafd');
  }
  function applyTheme(next, persist) {
    root.dataset.theme = next;
    syncThemeUI();
    if (persist) { try { localStorage.setItem('fk-theme', next); } catch {} }
  }
  syncThemeUI();

  sysDark.addEventListener('change', event => {
    try {
      const saved = localStorage.getItem('fk-theme');
      if (saved === 'dark' || saved === 'light') return;
    } catch {}
    applyTheme(event.matches ? 'dark' : 'light', false);
  });

  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyTheme(next, true);
      return;
    }
    const r = themeBtn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const tr = document.startViewTransition(() => applyTheme(next, true));
    tr.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
        { duration: 520, easing: 'cubic-bezier(.35,0,.15,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }, () => {});
  });

  /* TR / EN Language Switcher */
  let currentLang = root.dataset.lang === 'en' ? 'en' : 'tr';

  function applyLanguage(lang) {
    if (!COPY[lang]) return;
    currentLang = lang;
    const dict = COPY[lang];
    root.lang = lang;
    root.dataset.lang = lang;
    document.title = dict.docTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', dict.docDesc);

    for (const el of document.querySelectorAll('[data-i18n]')) {
      const k = el.dataset.i18n;
      if (dict[k] != null) el.textContent = dict[k];
    }
    for (const el of document.querySelectorAll('[data-i18n-aria]')) {
      const k = el.dataset.i18nAria;
      if (dict[k] != null) el.setAttribute('aria-label', dict[k]);
    }
    for (const btn of langButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === lang));
    }
    const cvHref = lang === 'en' ? '../Furkan-Kutlar-CV-EN.pdf?v=1' : 'Furkan-Kutlar-CV.pdf?v=3';
    const cvFile = lang === 'en' ? 'Furkan-Kutlar-CV-EN.pdf' : 'Furkan-Kutlar-CV.pdf';
    for (const link of cvLinks) {
      link.setAttribute('href', cvHref);
      link.setAttribute('download', cvFile);
    }
    window.dispatchEvent(new CustomEvent('fk:langchange', { detail: lang }));
  }

  /* Each language has its own URL (/ and /en/), so switching navigates and keeps the scroll position. */
  try {
    const y = sessionStorage.getItem('fk-scroll');
    sessionStorage.removeItem('fk-scroll');
    if (y) window.addEventListener('load', () => window.scrollTo({ top: +y, behavior: 'instant' }), { once: true });
  } catch {}
  langButtons.forEach(btn => btn.addEventListener('click', () => {
    const lang = btn.dataset.setLang;
    if (lang === currentLang) return;
    try {
      localStorage.setItem('fk-lang', lang);
      sessionStorage.setItem('fk-scroll', String(Math.round(scrollY)));
    } catch {}
    location.assign(lang === 'en' ? 'en/' : '../');
  }));
  applyLanguage(currentLang);

  /* Copy Email + Toast */
  let toastTimer = 0;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    requestAnimationFrame(() => toast.classList.add('is-shown'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-shown');
      setTimeout(() => { if (!toast.classList.contains('is-shown')) toast.hidden = true; }, 280);
    }, 2400);
  }
  for (const btn of copyButtons) {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.email || 'furkan_kutlar@outlook.com';
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(email);
        else {
          const ta = document.createElement('textarea');
          ta.value = email; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
        }
      } catch { return; }
      const label = btn.querySelector('.copy-label');
      btn.classList.add('is-copied');
      if (label) label.textContent = COPY[currentLang].ctaCopied;
      showToast(COPY[currentLang].toastCopied);
      clearTimeout(btn._t);
      btn._t = setTimeout(() => {
        btn.classList.remove('is-copied');
        if (label) label.textContent = COPY[currentLang].ctaCopyEmail;
      }, 2200);
    });
  }

  /* Mobile Menu */
  const closeMenu = () => toggleBtn.setAttribute('aria-expanded', 'false');
  toggleBtn.addEventListener('click', () => {
    const open = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!open));
    if (!open) nav.querySelector('a')?.focus({ preventScroll: true });
  });
  document.addEventListener('click', e => { if (!toggleBtn.contains(e.target) && !nav.contains(e.target)) closeMenu(); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') { closeMenu(); toggleBtn.focus(); }
  });

  /* Subtle Scroll Spy */
  const navLinks = [...nav.querySelectorAll('a')];
  const sections = navLinks.map(l => document.querySelector(l.hash));
  let offsets = [], selected = -1, raf = 0;

  function measure() {
    offsets = sections.map(s => s ? s.offsetTop : 0);
    updateSpy();
  }
  function updateSpy() {
    raf = 0;
    const y = Math.max(0, scrollY);
    const boundary = y + innerHeight * 0.4;
    let current = -1;
    for (let i = 0; i < offsets.length; i++) if (offsets[i] <= boundary) current = i;
    if (y + innerHeight >= root.scrollHeight - 4) current = offsets.length - 1;
    if (current !== selected) {
      if (selected >= 0) navLinks[selected]?.removeAttribute('aria-current');
      if (current >= 0) navLinks[current]?.setAttribute('aria-current', 'location');
      selected = current;
    }
  }
  new ResizeObserver(measure).observe(document.body);
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(updateSpy); }, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  measure();
})();
