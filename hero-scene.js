(() => {
  /* Progressive Reveal */
  document.documentElement.classList.add('js-ready');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');

  const revealEls = [...document.querySelectorAll('.reveal')];
  if (reduced.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-visible'));
  } else {
    const revObs = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.top > innerHeight) continue;
        entry.target.classList.add('is-visible');
        revObs.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    revealEls.forEach(el => revObs.observe(el));

    const sweep = () => {
      for (const el of revealEls) {
        if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top <= innerHeight * 1.04) {
          el.classList.add('is-visible');
          revObs.unobserve(el);
        }
      }
    };
    window.addEventListener('scroll', sweep, { passive: true });
    sweep();
  }

  /* Magnetic Pill Buttons */
  if (fine.matches && !reduced.matches) {
    for (const el of document.querySelectorAll('.magnetic')) {
      el.addEventListener('pointermove', event => {
        const r = el.getBoundingClientRect();
        const dx = ((event.clientX - r.left) / r.width - 0.5) * 12;
        const dy = ((event.clientY - r.top) / r.height - 0.5) * 9;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }, { passive: true });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    }

    /* 3D Perspective Tilt + Specular Glint on Project Visual Frames */
    for (const card of document.querySelectorAll('.tilt-surface')) {
      card.addEventListener('pointermove', event => {
        const r = card.getBoundingClientRect();
        const nx = (event.clientX - r.left) / r.width;
        const ny = (event.clientY - r.top) / r.height;
        const rx = (0.5 - ny) * 6.5;
        const ry = (nx - 0.5) * 7.5;
        card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
        card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
        card.style.setProperty('--gx', (nx * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (ny * 100).toFixed(1) + '%');
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    }
  }

  /* Subtle Hero Scroll Depth */
  const hero = document.querySelector('.hero');
  const heroInner = document.querySelector('.hero-inner');
  if (hero && heroInner && !reduced.matches) {
    let scrollRaf = 0;
    const syncHeroDepth = () => {
      scrollRaf = 0;
      const h = hero.offsetHeight || 1;
      const p = Math.min(1, Math.max(0, scrollY / h));
      heroInner.style.transform = p > 0 ? `translate3d(0, ${(p * 42).toFixed(1)}px, 0)` : '';
      heroInner.style.opacity = p > 0 ? String(Math.max(0.12, 1 - p * 1.08)) : '';
    };
    window.addEventListener('scroll', () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(syncHeroDepth);
    }, { passive: true });
  }

  /* Real-Time WebGL Liquid-Titanium & Sapphire Silk Shader */
  const canvas = document.getElementById('aurora-canvas');
  if (!canvas || !hero) return;

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  let visible = true, raf = 0, startTs = performance.now();
  let mouseX = 0.5, mouseY = 0.45, targetX = 0.5, targetY = 0.45;
  let darkMix = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
  let targetDark = darkMix;

  if (fine.matches) {
    hero.addEventListener('pointermove', event => {
      const r = hero.getBoundingClientRect();
      targetX = (event.clientX - r.left) / Math.max(1, r.width);
      targetY = 1 - (event.clientY - r.top) / Math.max(1, r.height);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      targetX = 0.5;
      targetY = 0.45;
    });
  }

  new MutationObserver(() => {
    targetDark = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    if (reduced.matches) drawOnce();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let drawOnce = () => {};

  if (gl) {
    const vertSrc = `
      attribute vec2 aPos;
      void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
    `;
    const fragSrc = `
      precision highp float;
      uniform vec2 uRes;
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uDark;

      void main() {
        vec2 uv = gl_FragCoord.xy / uRes;
        float aspect = uRes.x / max(1.0, uRes.y);
        vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
        vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);

        float t = uTime * 0.22;
        vec2 q = p * 1.45;
        q += m * 0.22 * exp(-length(p - m) * 1.3);

        /* Domain-warped volumetric silk folds */
        for (float i = 1.0; i < 5.0; i += 1.0) {
          q.x += 0.34 / i * sin(i * 2.1 * q.y + t * (1.0 + i * 0.14) + m.x * 1.1);
          q.y += 0.34 / i * cos(i * 2.0 * q.x - t * (0.9 + i * 0.12) + m.y * 1.1);
        }

        float wave = sin(q.x * 1.8 + q.y * 1.4);
        float ribbon = smoothstep(-0.25, 0.95, wave * 0.5 + 0.5);
        float ridge = pow(max(0.0, 1.0 - abs(wave)), 3.2);
        float sheen = pow(max(0.0, 1.0 - abs(sin(q.y * 2.2 - q.x * 0.8))), 4.5);

        /* Calm radial vignette focusing light behind the hero center-top */
        float aura = exp(-dot(p - vec2(0.0, 0.08), p - vec2(0.0, 0.08)) * 1.15);

        /* Dark: Velvet Obsidian + Sapphire Titanium Silk */
        vec3 dBase   = vec3(0.031, 0.035, 0.047);
        vec3 dDeep   = vec3(0.055, 0.105, 0.220);
        vec3 dSapph  = vec3(0.180, 0.420, 0.820);
        vec3 dPearl  = vec3(0.760, 0.875, 1.000);
        vec3 darkCol = mix(dBase, dDeep, ribbon * aura * 0.85);
        darkCol = mix(darkCol, dSapph, ridge * aura * 0.58);
        darkCol += dPearl * sheen * aura * 0.18;

        /* Light: Studio Porcelain + Sculptural Arctic Sapphire Silk */
        vec3 lBase   = vec3(0.973, 0.980, 0.992);
        vec3 lMist   = vec3(0.840, 0.905, 0.988);
        vec3 lIce    = vec3(0.560, 0.745, 0.985);
        vec3 lWhite  = vec3(1.000, 1.000, 1.000);
        vec3 lightCol = mix(lBase, lMist, ribbon * aura * 0.95);
        lightCol = mix(lightCol, lIce, ridge * aura * 0.62);
        lightCol = mix(lightCol, lWhite, sheen * aura * 0.55);

        vec3 col = mix(lightCol, darkCol, uDark);
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, vertSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);

    if (vs && fs) {
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const uRes = gl.getUniformLocation(prog, 'uRes');
      const uTime = gl.getUniformLocation(prog, 'uTime');
      const uMouse = gl.getUniformLocation(prog, 'uMouse');
      const uDark = gl.getUniformLocation(prog, 'uDark');

      const resize = () => {
        const r = hero.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.round(r.width * dpr));
        canvas.height = Math.max(1, Math.round(r.height * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);
        if (reduced.matches) drawOnce();
      };

      drawOnce = (ts = performance.now()) => {
        const t = reduced.matches ? 4.2 : (ts - startTs) * 0.001;
        mouseX += (targetX - mouseX) * 0.045;
        mouseY += (targetY - mouseY) * 0.045;
        darkMix += (targetDark - darkMix) * 0.08;
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, t);
        gl.uniform2f(uMouse, mouseX, mouseY);
        gl.uniform1f(uDark, darkMix);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };

      const loop = ts => {
        raf = 0;
        if (!visible || document.hidden || reduced.matches) return;
        drawOnce(ts);
        raf = requestAnimationFrame(loop);
      };

      const start = () => { if (!raf && visible && !document.hidden && !reduced.matches) raf = requestAnimationFrame(loop); };
      const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };

      new ResizeObserver(resize).observe(hero);
      new IntersectionObserver(entries => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) start(); else stop();
      }).observe(hero);
      document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
      reduced.addEventListener('change', () => reduced.matches ? (stop(), drawOnce()) : start());

      resize();
      drawOnce();
      if (!reduced.matches) start();
    }
  } else {
    /* Graceful Canvas 2D Fallback if WebGL unavailable */
    const ctx2d = canvas.getContext('2d');
    if (ctx2d) {
      const paintFallback = () => {
        const r = hero.getBoundingClientRect();
        canvas.width = r.width;
        canvas.height = r.height;
        const g = ctx2d.createRadialGradient(r.width * 0.5, r.height * 0.4, 20, r.width * 0.5, r.height * 0.45, Math.max(r.width, r.height) * 0.7);
        if (targetDark > 0.5) {
          g.addColorStop(0, '#172e5c');
          g.addColorStop(0.55, '#0b101d');
          g.addColorStop(1, '#08090c');
        } else {
          g.addColorStop(0, '#dceafc');
          g.addColorStop(0.6, '#f2f6fc');
          g.addColorStop(1, '#fbfcfd');
        }
        ctx2d.fillStyle = g;
        ctx2d.fillRect(0, 0, r.width, r.height);
      };
      drawOnce = paintFallback;
      new ResizeObserver(paintFallback).observe(hero);
      paintFallback();
    }
  }
})();
