(() => {
  const dialogs = [...document.querySelectorAll('dialog')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let active;
  let closing;
  let returnTo;

  function syncProject() {
    const next = dialogs.find(d => '#' + d.id === location.hash);
    if (next === active) return;
    if (closing) {
      closing.cancel();
      closing = null;
    }
    if (active) {
      active.close();
      if (returnTo) {
        const {link, y, width} = returnTo;
        returnTo = null;
        link.focus({preventScroll: true});
        // A click on the cover can focus a title below the viewport.
        // Restore the original scroll position after native dialog focus restoration.
        requestAnimationFrame(() => {
          if (!active && width === innerWidth) window.scrollTo({top: y, behavior: 'instant'});
        });
      }
    }
    active = next;
    if (!next) return;
    next.showModal();
    next.scrollTop = 0;
    if (reduce.matches) return;
    // Expand from the card that was opened; use the center for a direct link.
    const link = document.querySelector('article a[href="#' + next.id + '"]');
    const card = link.closest('article').getBoundingClientRect();
    const inView = card.bottom > 0 && card.top < innerHeight;
    const dx = inView ? (card.left + card.width / 2 - innerWidth / 2) * .45 : 0;
    const dy = inView ? (card.top + card.height / 2 - innerHeight / 2) * .4 : 28;
    next.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.78)', opacity: 0 },
      { transform: 'translate(0,0) scale(1)', opacity: 1 }
    ], { duration: 390, easing: 'cubic-bezier(.16,1,.3,1)' });
  }

  async function dismiss() {
    if (closing || !active) return;
    if (!reduce.matches) {
      closing = active.animate([{opacity:1, scale:1}, {opacity:0, scale:.94}],
        { duration: 155, easing:'ease-in', fill:'forwards' });
      try { await closing.finished; } catch { return; }
    }
    if (history.state?.project) history.back();
    else {
      history.replaceState(null, '', '#projeler');
      syncProject();
      document.querySelector('#projeler').scrollIntoView();
    }
  }

  for (const link of document.querySelectorAll('article a[aria-haspopup]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      returnTo = {link, y:scrollY, width:innerWidth};
      history.pushState({ project: link.hash }, '', link.hash);
      syncProject();
    });
  }
  for (const dialog of dialogs) {
    const gallery = dialog.querySelector('.slides');
    const images = [...gallery.children];
    const [prev, next] = dialog.querySelectorAll('.pager button');
    const counter = dialog.querySelector('.pager span');
    let index = 0;
    function slide(dir) {
      images[index].hidden = true;
      index = (index + dir + images.length) % images.length;
      const image = images[index];
      image.hidden = false;
      counter.textContent = (index + 1) + ' / ' + images.length;
      if (!reduce.matches) image.animate(
        [{ opacity: .3, transform: 'translateX(' + 26 * dir + 'px)' }, { opacity: 1, transform: 'none' }],
        { duration: 280, easing: 'ease-out' });
    }
    prev.onclick = () => slide(-1);
    next.onclick = () => slide(1);
    let start;
    gallery.addEventListener('pointerdown', event => {
      start = event.clientX;
      gallery.setPointerCapture(event.pointerId);
    });
    gallery.addEventListener('pointercancel', () => { start = null; });
    gallery.addEventListener('pointerup', event => {
      if (start != null && Math.abs(event.clientX - start) > 40) slide(Math.sign(start - event.clientX));
      start = null;
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') slide(1);
      if (event.key === 'ArrowLeft') slide(-1);
    });
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      dismiss();
    });
    dialog.addEventListener('click', event => {
      if (event.target.closest('.dismiss')) {
        event.preventDefault();
        dismiss();
      } else if (event.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right ||
            event.clientY < r.top || event.clientY > r.bottom) dismiss();
      }
    });
  }
  window.addEventListener('popstate', syncProject);
  window.addEventListener('hashchange', syncProject);
  syncProject();
})();
