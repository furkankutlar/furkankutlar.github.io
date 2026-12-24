/* Live project demos: a clip is fetched only once its card is on screen, and only one plays at a time. */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const autoplay = () => !reduced.matches && !navigator.connection?.saveData;
  const LABELS = {
    tr: { play: 'Önizlemeyi oynat', pause: 'Önizlemeyi duraklat' },
    en: { play: 'Play preview', pause: 'Pause preview' }
  };

  const demos = [...document.querySelectorAll('[data-demo]')].map(wrap => ({
    wrap,
    video: wrap.querySelector('video'),
    button: wrap.querySelector('.demo-toggle'),
    ratio: 0,
    choice: null // null = follow autoplay, true / false = the visitor's own choice
  }));
  let pinned = null, active = null;

  function label(demo) {
    const text = LABELS[document.documentElement.dataset.lang === 'en' ? 'en' : 'tr'];
    const playing = demo === active;
    demo.button.classList.toggle('is-playing', playing);
    demo.button.setAttribute('aria-label', playing ? text.pause : text.play);
  }

  function start(demo) {
    const { video } = demo;
    if (!video.src) video.src = video.dataset.src;
    video.muted = true;
    video.play().catch(error => {
      // AbortError only means we paused it again; anything else keeps the still image.
      if (error.name === 'AbortError') return;
      demo.choice = false;
      sync();
    });
  }

  function sync() {
    let next = null;
    if (!document.hidden && !document.querySelector('dialog[open]')) {
      const ready = demos.filter(d => (d.ratio >= 0.5 || (d === pinned && d.ratio > 0)) && (d.choice ?? autoplay()));
      next = ready.includes(pinned) ? pinned : ready.sort((a, b) => b.ratio - a.ratio)[0] || null;
      if (next !== pinned && ready.includes(active) && active.ratio === next.ratio) next = active;
    }
    if (next === active) return;
    active?.video.pause();
    active = next;
    if (active) start(active);
    demos.forEach(label);
  }

  function init() {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const demo = demos.find(d => d.wrap === entry.target);
        demo.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
        if (demo === pinned && !demo.ratio) pinned = null;
      }
      sync();
    }, { threshold: [0, 0.5, 0.75, 1] });

    for (const demo of demos) {
      demo.button.hidden = false;
      label(demo);
      demo.video.addEventListener('playing', () => demo.wrap.classList.add('is-live'));
      demo.button.addEventListener('click', () => {
        demo.choice = demo !== active;
        pinned = demo.choice ? demo : null;
        sync();
      });
      observer.observe(demo.wrap);
    }

    const dialogs = new MutationObserver(sync);
    document.querySelectorAll('dialog').forEach(d => dialogs.observe(d, { attributeFilter: ['open'] }));
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    window.addEventListener('fk:langchange', () => demos.forEach(label));
  }

  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init, { once: true });
})();
