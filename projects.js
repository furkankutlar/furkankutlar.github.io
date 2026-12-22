(() => {
  const dialogs = [...document.querySelectorAll('dialog')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null, closing = null, returnTo = null;

  const getLang = () => (document.documentElement.dataset.lang === 'en' ? 'en' : 'tr');

  function restoreFocus() {
    if (!returnTo) return;
    const { link, y, width } = returnTo;
    returnTo = null;
    link.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      if (!active && width === innerWidth) window.scrollTo({ top: y, behavior: 'instant' });
    });
  }

  function syncProject() {
    const next = dialogs.find(d => '#' + d.id === location.hash);
    if (next === active) return;
    if (closing) { closing.cancel(); closing = null; }
    if (active) { active.close(); active = null; restoreFocus(); }
    active = next || null;
    if (!next) return;
    next.showModal();
    next.scrollTop = 0;
    if (reduce.matches) return;
    next.animate([
      { transform: 'translateY(18px) scale(.96)', opacity: 0 },
      { transform: 'translateY(0) scale(1)', opacity: 1 }
    ], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
  }

  async function dismiss() {
    if (closing || !active) return;
    const dialog = active;
    if (!reduce.matches) {
      closing = dialog.animate(
        [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.96 }],
        { duration: 150, easing: 'ease-in', fill: 'forwards' }
      );
      try { await closing.finished; } catch { closing = null; return; }
      closing.cancel();
      closing = null;
    }
    active = null;
    if (dialog.open) dialog.close();
    restoreFocus();
    if (location.hash === '#' + dialog.id) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  for (const link of document.querySelectorAll('a[aria-haspopup="dialog"]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      returnTo = { link, y: scrollY, width: innerWidth };
      history.pushState({ project: link.hash }, '', link.hash);
      syncProject();
    });
  }

  const captionUpdaters = [];
  for (const dialog of dialogs) {
    const gallery = dialog.querySelector('.slides');
    const images = [...gallery.children];
    const [prev, next] = dialog.querySelectorAll('.pager > button');
    const counter = dialog.querySelector('.pager span');
    const dotsWrap = dialog.querySelector('.pager-dots');
    const captionEl = dialog.querySelector('.slide-caption');
    let index = 0;

    const dots = images.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'pager-dot' + (i === 0 ? ' is-active' : '');
      dot.tabIndex = -1;
      dot.addEventListener('click', () => goTo(i, i > index ? 1 : -1));
      dotsWrap?.appendChild(dot);
      return dot;
    });

    const syncCaption = () => {
      const img = images[index];
      if (captionEl) captionEl.textContent = getLang() === 'en' ? (img.dataset.captionEn || img.alt) : (img.dataset.captionTr || img.alt);
    };
    captionUpdaters.push(syncCaption);

    function goTo(targetIndex, dir) {
      if (targetIndex === index) return;
      images[index].hidden = true;
      dots[index]?.classList.remove('is-active');
      index = (targetIndex + images.length) % images.length;
      const image = images[index];
      image.hidden = false;
      dots[index]?.classList.add('is-active');
      counter.textContent = `${index + 1} / ${images.length}`;
      syncCaption();
      if (!reduce.matches) {
        image.animate(
          [{ opacity: 0.3, transform: `translateX(${24 * dir}px)` }, { opacity: 1, transform: 'none' }],
          { duration: 250, easing: 'ease-out' }
        );
      }
    }

    const slide = dir => goTo((index + dir + images.length) % images.length, dir);
    prev.onclick = () => slide(-1);
    next.onclick = () => slide(1);
    syncCaption();

    let start = null;
    gallery.addEventListener('pointerdown', e => { start = e.clientX; gallery.setPointerCapture(e.pointerId); });
    gallery.addEventListener('pointercancel', () => { start = null; });
    gallery.addEventListener('pointerup', e => {
      if (start != null && Math.abs(e.clientX - start) > 40) slide(Math.sign(start - e.clientX));
      start = null;
    });
    dialog.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') slide(1);
      if (e.key === 'ArrowLeft') slide(-1);
    });
    dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
    dialog.addEventListener('click', e => {
      if (e.target.closest('.dismiss')) { e.preventDefault(); dismiss(); }
      else if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
      }
    });
  }

  window.addEventListener('fk:langchange', () => captionUpdaters.forEach(fn => fn()));
  window.addEventListener('popstate', syncProject);
  window.addEventListener('hashchange', syncProject);
  syncProject();
})();
