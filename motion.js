// Decorative motion only. Navigation and the CV remain usable without it.
(() => {
  const intro = document.querySelector('.intro');
  const studio = intro.querySelector('.studio');
  const orbit = studio.querySelector('.orbit');
  const field = intro.querySelector('canvas');
  const ctx = field.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const projects = document.querySelector('.projects');
  const watched = [intro, projects, ...document.querySelectorAll('.skills > div')];
  const played = new WeakSet();
  const visible = new Set();
  const ease = 'cubic-bezier(.16,1,.3,1)';

  // Reveal once, without hiding content while scripts are loading.
  function reveal(group) {
    if (played.has(group) || group === intro) return;
    played.add(group);
    if (reduced.matches) return;
    const items = group === projects ? [...group.children] : [group];
    items.forEach((el, i) => {
      if (el.getBoundingClientRect().top < 0) return;
      el.animate([{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }],
        { duration: 460, delay: i * 65, easing: ease, fill: 'backwards' });
    });
  }

  let width = 0, height = 0, frame = 0, lastTime = 0;
  let enabled = false;
  let cursor = null, strength = 0;
  const waves = [];
  let points = [];
  let accent, dot;
  function resize() {
    if (!ctx || !enabled) return;
    width = field.clientWidth;
    height = field.clientHeight;
    const dpr = Math.min(2, devicePixelRatio);
    field.width = Math.round(width * dpr);
    field.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(intro);
    const bio = intro.querySelector('.bio').getBoundingClientRect();
    const origin = intro.getBoundingClientRect();
    accent = css.getPropertyValue('--accent').trim();
    dot = css.getPropertyValue('--dots').trim();
    points = [];
    for (let y = (height % 21) / 2; y < height; y += 21) {
      for (let x = (width % 21) / 2; x < width; x += 21) {
        const fade = width <= 740 ? (y / height - .33) * 1.6 : x / width * 1.55 - .31;
        const margin = Math.max(x - bio.right + origin.left, bio.left - origin.left - x,
          y - bio.bottom + origin.top, bio.top - origin.top - y);
        const contrast = .23 + .77 * Math.max(0, Math.min(1, margin / 60));
        points.push({ x, y, alpha: Math.min(.98, Math.max(.05, fade)), contrast });
      }
    }
    schedule();
  }

  function schedule() {
    if (!enabled || frame) return;
    field.dataset.active = 'true';
    frame = requestAnimationFrame(draw);
  }

  // A spring-like pull displaces the pixel grid. Clicks send a ring through it.
  function draw(now) {
    frame = 0;
    const step = 1 - Math.exp(-Math.min(48, now - lastTime || 16) / 70);
    lastTime = now;
    let moving = false;
    if (cursor) {
      cursor.x += (cursor.tx - cursor.x) * step;
      cursor.y += (cursor.ty - cursor.y) * step;
      strength += (Number(cursor.inside) - strength) * step;
      if (!cursor.inside && strength < .003) {
        cursor = null;
        strength = 0;
      } else {
        moving = Math.abs(cursor.tx - cursor.x) + Math.abs(cursor.ty - cursor.y) > .2
          || Math.abs(Number(cursor.inside) - strength) > .003;
      }
    }
    const x = cursor?.x ?? 0, y = cursor?.y ?? 0;
    const offsetX = (x / width - .5) * 28 * strength;
    const offsetY = (y / height - .5) * 19 * strength;
    studio.style.transform = cursor ? 'translate3d(' + offsetX + 'px,' + offsetY + 'px,0)' : '';
    orbit.style.transform = cursor ? 'translate3d(' + (-offsetX * 2.2) + 'px,' + (-offsetY * 2.2) + 'px,0)' : '';
    while (waves.length && now - waves[0].time >= 850) waves.shift();
    ctx.clearRect(0, 0, width, height);
    if (strength) {
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 200);
      glow.addColorStop(0, accent);
      glow.addColorStop(1, accent + '00');
      ctx.fillStyle = glow;
      ctx.globalAlpha = .11 * strength;
      ctx.fillRect(x - 200, y - 200, 400, 400);
    }
    for (const point of points) {
      const dx = point.x - x, dy = point.y - y;
      const weight = strength * Math.max(0, 1 - (dx * dx + dy * dy) / 32000) ** 3;
      let px = point.x + dx * weight * .44;
      let py = point.y + dy * weight * .44;
      let energy = weight;
      for (const wave of waves) {
        const t = Math.max(0, (now - wave.time) / 850);
        const ax = point.x - wave.x, ay = point.y - wave.y;
        const distance = Math.sqrt(ax * ax + ay * ay) || 1;
        const intensity = (1 - t) * Math.max(0, 1 - Math.abs(distance - 490 * t) / 70);
        px += ax / distance * intensity * 15;
        py += ay / distance * intensity * 15;
        energy = Math.max(energy, intensity);
      }
      const size = 2 + 3.5 * energy;
      ctx.globalAlpha = point.alpha;
      ctx.fillStyle = dot;
      ctx.fillRect(px - 1, py - 1, 2, 2);
      if (energy > .01) {
        ctx.globalAlpha = energy * .68 * point.contrast;
        ctx.fillStyle = accent;
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
      }
    }
    if (moving || waves.length) schedule();
    else {
      field.dataset.active = 'false';
      lastTime = 0;
    }
  }

  function release() {
    if (cursor) {
      cursor.inside = false;
      schedule();
    }
  }
  intro.addEventListener('pointermove', event => {
    if (!enabled || event.pointerType === 'touch') return;
    const rect = intro.getBoundingClientRect();
    const tx = event.clientX - rect.left, ty = event.clientY - rect.top;
    cursor ??= { x: tx, y: ty };
    Object.assign(cursor, { tx, ty, inside: true });
    schedule();
  }, { passive: true });
  intro.addEventListener('pointerleave', release);
  window.addEventListener('scroll', release, { passive: true });
  let bounce;
  intro.addEventListener('click', event => {
    if (!enabled || event.button !== 0 || event.target.closest('a,button')) return;
    if (studio.contains(event.target)) {
      bounce?.cancel();
      bounce = studio.querySelector('img').animate([
        { translate: '0 0', scale: 1 },
        { translate: '0 3px', scale: .97, offset: .2 },
        { translate: '0 -9px', scale: 1.015, offset: .52 },
        { translate: '0 0', scale: 1 }
      ], { duration: 420, easing: 'ease-in-out' });
    }
    const rect = intro.getBoundingClientRect();
    if (waves.length === 2) waves.shift();
    waves.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, time: performance.now() });
    schedule();
  }, { passive: true });

  function updateMotion() {
    for (const group of watched) {
      const active = visible.has(group) && !document.hidden;
      group.classList.toggle('offscreen', !active);
      if (active) reveal(group);
      if (!active || reduced.matches) {
        for (const animation of group.getAnimations({ subtree: true })) {
          if (animation.constructor === Animation) animation.cancel();
        }
      }
    }
    const next = !!ctx && visible.has(intro) && !document.hidden && !reduced.matches;
    if (next === enabled) return;
    enabled = next;
    if (enabled) {
      resize();
    } else {
      cancelAnimationFrame(frame);
      frame = lastTime = strength = 0;
      waves.length = 0;
      cursor = null;
      studio.style.transform = '';
      orbit.style.transform = '';
      delete field.dataset.active;
      ctx.clearRect(0, 0, width, height);
    }
  }

  const visibility = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    }
    updateMotion();
  });
  watched.forEach(group => visibility.observe(group));
  new ResizeObserver(resize).observe(intro);
  new MutationObserver(resize).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', updateMotion);
  reduced.addEventListener('change', updateMotion);
})();
