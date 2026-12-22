// Decorative motion only. Navigation and the CV remain usable without it.
(() => {
  const intro = document.querySelector('.intro');
  const studio = intro.querySelector('.studio');
  const orbit = studio.querySelector('.orbit');
  const field = intro.querySelector('canvas');
  const ctx = field.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const projects = document.querySelector('.projects');
  const watched = [intro, projects];
  const visible = new Set();

  let width = 0, height = 0, frame = 0, lastTime = 0;
  let enabled = false;
  let cursor = null, strength = 0;
  const waves = [];
  const columns = [];
  let sweep = 0;
  // Channel the scroll wave through the dots that already respond to the pointer.
  intro.addEventListener('sweep', event => {
    const progress = event.detail;
    const next = progress > .84 ? 0 : progress;
    if (next === sweep) return;
    sweep = next;
    schedule();
  });
  let accent, glow, bio, dirty = null;
  function resize() {
    if (!ctx || !enabled) return;
    const w = field.clientWidth, h = field.clientHeight;
    const color = getComputedStyle(intro).getPropertyValue('--accent').trim();
    if (width === w && height === h && accent === color) return;
    const copy = intro.querySelector('.bio');
    bio = { left: copy.offsetLeft, top: copy.offsetTop,
      right: copy.offsetLeft + copy.offsetWidth, bottom: copy.offsetTop + copy.offsetHeight };
    accent = color;
    // Only the moving overlay needs a buffer. One pixel per CSS pixel keeps
    // the grid crisp without a fourfold redraw on high-density phones.
    field.width = width = w;
    field.height = height = h;
    dirty = null;
    glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 200);
    glow.addColorStop(0, accent);
    glow.addColorStop(1, accent + '00');
    columns.length = 0;
    for (let x = (width / 2) % 21; x < width; x += 21) {
      columns.push({x, shift:Math.cos(x*.035)*15});
    }
    if (cursor || sweep || waves.length) schedule();
    else field.dataset.active = 'false';
  }

  function schedule() {
    if (!enabled || frame) return;
    if (field.dataset.active !== 'true') field.dataset.active = 'true';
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
    if (cursor || studio.style.transform) {
      studio.style.transform = cursor ? 'translate3d(' + offsetX + 'px,' + offsetY + 'px,0)' : '';
      orbit.style.transform = cursor ? 'translate3d(' + (-offsetX * 2.2) + 'px,' + (-offsetY * 2.2) + 'px,0)' : '';
    }
    while (waves.length && now - waves[0].time >= 850) waves.shift();
    if (dirty) ctx.clearRect(dirty.x, dirty.y, dirty.w, dirty.h);
    dirty = null;
    const crest = height * (.05 + sweep*1.6);
    if (waves.length || (sweep && strength)) dirty = {x:0,y:0,w:width,h:height};
    else if (sweep) dirty = {x:0,y:crest-180,w:width,h:340};
    else if (strength) dirty = {x:x-210,y:y-210,w:420,h:420};
    if (strength) {
      ctx.translate(x,y);
      ctx.fillStyle = glow;
      ctx.globalAlpha = .11 * strength;
      ctx.fillRect(-200, -200, 400, 400);
      ctx.resetTransform();
    }
    ctx.fillStyle = accent;
    const start = (height/2) % 21;
    for (const wave of waves) wave.t = Math.max(0, (now-wave.time)/850);
    if (dirty) for (const col of columns) {
      const dx = col.x - x;
      if (col.x < dirty.x || col.x > dirty.x + dirty.w) continue;
      const center = crest - Math.sin(col.x*.013 + sweep*6)*32;
      const bottom = Math.min(height,dirty.y+dirty.h);
      const first = start + Math.max(0,Math.ceil((dirty.y-start)/21))*21;
      for (let row=first; row<bottom; row+=21) {
        const dy = row-y;
        const weight = strength && strength * Math.max(0,1-(dx*dx+dy*dy)/32000) ** 3;
        const ripple = sweep && Math.max(0,1-Math.abs(row-center)/114) ** 2 * Math.min(1,sweep*7);
        let energy = Math.max(weight,ripple);
        let px = col.x + dx * weight * .44 + ripple * col.shift;
        let py = row + dy * weight * .44 - ripple * 27;
        for (const wave of waves) {
          const ax = col.x - wave.x, ay = row - wave.y;
          const distance = Math.sqrt(ax * ax + ay * ay) || 1;
          const intensity = (1-wave.t) * Math.max(0,1-Math.abs(distance-490*wave.t)/70);
          px += ax / distance * intensity * 15;
          py += ay / distance * intensity * 15;
          energy = Math.max(energy,intensity);
        }
        if (energy <= .01) continue;
        const margin = Math.max(col.x-bio.right,bio.left-col.x,row-bio.bottom,bio.top-row);
        const size = 2 + 3.5 * energy;
        ctx.globalAlpha = energy * .68 * (.23 + .77 * Math.max(0,Math.min(1,margin/60)));
        ctx.fillRect(px - size / 2,py - size / 2,size,size);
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
      if (sweep) schedule();
      else field.dataset.active = 'false';
    } else {
      cancelAnimationFrame(frame);
      frame = lastTime = strength = 0;
      waves.length = 0;
      cursor = null;
      studio.style.transform = '';
      orbit.style.transform = '';
      delete field.dataset.active;
      if (dirty) ctx.clearRect(0, 0, width, height);
      dirty = null;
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
