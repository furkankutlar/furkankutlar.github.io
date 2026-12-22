// The landscape uses the same 24 x 28 sprite sheet as the ECHO cover.
(() => {
  const scene = document.querySelector('#journey');
  const c = scene.getContext('2d', { alpha: false });
  const sprite = new Image();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = v => clamp(v) ** 2 * (3 - 2 * clamp(v));
  const H = 110, ground = 94;
  let W, night, layers = [], last = -1;

  // Build each plane once. While scrolling only their offsets and the actor change.
  function build() {
    W = Math.round(scene.clientWidth / scene.clientHeight * H);
    // Keep the pixel grid, but let the scrolling layers move in half-pixel steps.
    scene.width = W*2;
    scene.height = H*2;
    c.setTransform(2,0,0,2,0,0);
    c.imageSmoothingEnabled = false;
    night = document.documentElement.dataset.theme === 'dark';
    const palette = night
      ? ['#101334','#31346a','#8765aa','#efabbb','#fffbeb','#7e72b2','#544b96','#34346e','#171d49','#0d1232']
      : ['#9688ee','#ccb4ff','#ffc3cd','#ffe9b2','#fffddc','#c090c1','#9074bb','#6556a1','#39336c','#211c48'];
    const [sky, haze, rose, gold, light, far, mid, deep, pine, ink] = palette;
    let seed = 902;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    function plane(travel, paint) {
      const layer = document.createElement('canvas');
      layer.width = W + travel;
      layer.height = H;
      const g = layer.getContext('2d');
      const block = (col,x,y,w,h) => {
        g.fillStyle = col;
        g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      };
      paint(g,block,layer.width);
      return { layer, travel };
    }
    layers = [];
    layers.push(plane(0,(g,b,w) => {
      const grad = g.createLinearGradient(0,0,0,66);
      [sky,haze,rose,gold].forEach((col,i)=>grad.addColorStop(i / 3,col));
      b(grad,0,0,w,110);
      for (let i=0;i<w/4;i++) {
        const x = rand()*w, y = rand()*40;
        g.globalAlpha = .28 + rand()*.65;
        b(light,x,y,1,1);
        if (i%11 === 0) { b(light,x-1,y,3,1); b(light,x,y-1,1,3); }
      }
      g.globalAlpha = 1;
      const sun = Math.round(w*.63);
      const halo = g.createRadialGradient(sun,40,10,sun,40,59);
      halo.addColorStop(0,night?'#fff0ff75':'#fff9b4e6');
      halo.addColorStop(1,'#fffeda00');
      b(halo,sun-60,0,120,70);
      for (let y=-14;y<=14;y++) {
        const dx = Math.round(Math.sqrt(207-y*y));
        b(light,sun-dx,38+y,2*dx,1);
      }
    }));
    layers.push(plane(26,(g,b,w) => {
      for (let x=-8;x<w;x+=28+rand()*46) {
        const y = 12+rand()*30;
        g.globalAlpha = night ? .2 : .58;
        const width = 13+Math.floor(rand()*29);
        for (let k=0;k<width;k+=2) {
          const h = Math.round(Math.sin(k/width*Math.PI)*(3+2*Math.cos(k*.4)+rand()*2));
          b(light,x+k,y-h,2,h+1);
        }
        b(light,x-5,y,width+9,1); b(light,x+9,y+3,width*.5,1);
      }
    }));
    // Mountain ridges and snow-lit facets.
    for (const [travel,base,amp,color,shade] of [[44,53,18,far,rose],[86,59,16,mid,far],[135,64,11,deep,mid]]) {
      layers.push(plane(travel,(g,b,w) => {
        let x = -25;
        while (x<w) {
          const span = 44+Math.floor(rand()*74);
          const summit = span*(.28+.4*rand());
          const peak = amp*(.7+rand()*.7);
          for (let k=0;k<span;k++) {
            const slope = k<summit ? k/summit : (span-k)/(span-summit);
            const y = Math.round(base-peak*slope+1.8*Math.sin(k*.25)+rand()*1.5);
            b(color,x+k,y,1,70-y);
            if (k>summit || slope>.85) {
              const m = Math.round(slope*(4+Math.sin(k*.44)*3+rand()*3));
              b(shade,x+k,y,1,m);
              if (slope>.8 && travel<60) b(gold,x+k,y,1,rand()*3);
            }
          }
          x+=span;
        }
      }));
    }
    layers.push(plane(0,(g,b,w) => {
      const water = g.createLinearGradient(0,66,0,94);
      water.addColorStop(0,rose); water.addColorStop(.35,mid); water.addColorStop(1,deep);
      b(water,0,66,w,29);
      for (let i=0;i<w*1.4;i++) {
        const x=rand()*w, y=66+rand()*27;
        g.globalAlpha = rand()*.65;
        b(Math.abs(x-w*.63) < (y-62)*rand() ? light : haze,x,y,rand()*9,1);
      }
    }));
    function tree(b,x,y,h,color) {
      b(color,x,y-h,1,h);
      for(let k=2;k<h-2;k++) {
        const r = Math.floor((.08+.105*(k%5)/4)*k+rand()*1.3);
        b(color,x-r,y-h+k,2*r+1,1);
      }
    }
    for (const [travel,color,depth] of [[165,deep,0],[225,pine,1]]) {
      layers.push(plane(travel,(g,b,w) => {
        for (let x=0;x<w;x++) {
          const y = 77+depth*10 + 7*Math.sin(x*.028+depth*3)+4*Math.cos(x*.057);
          b(color,x,y,1,105-y);
          if (rand()<.20) tree(b,x,y+1,(1.2-Math.sin(x*.028+depth*3))*(5+rand()*9)+3,color);
        }
      }));
    }
    layers.push(plane(300,(g,b,w) => {
      for (let x=0;x<w;x++) {
        if (Math.sin(x*.038)>.8 && rand()<.1) tree(b,x,97,18+rand()*36,ink);
        if (rand()<.6) b(ink,x,91+rand()*4,2,6);
        if (rand()<.09) b(rose,x,91+rand()*2,1,1);
      }
      b(ink,0,ground,w,16);
      b('#65f3ef',0,ground,w,1);
      b('#4f5ca8',0,ground+2,w,1);
      for (let x=0;x<w;x+=24) {
        b(pine,x,ground+3,23,4); b(deep,x+1,ground+3,17,1);
        b(pine,x+4,ground+8,4,2); b(pine,x+9,ground+8,2,2);
        b(deep,x+21,ground+4,1,1);
      }
    }));
    last = -1;
  }

  const snap = value => Math.round(value*2)/2;
  function render(t) {
    if (t === last) return;
    last = t;
    for (const {layer,travel} of layers) c.drawImage(layer, -snap(travel*t), 0);
    const box = (col,x,y,w,h) => {
      c.fillStyle = col;
      c.fillRect(snap(x),snap(y),w,h);
    };
    const run = Math.min(W*.76, 510);
    const runner = W/2 + (t-.5)*run;
    let jump = 0;
    for (const mark of [.23,.5,.77]) {
      const d = t - mark;
      const x = runner - (run + 300)*d;
      const y = ground - 39;
      jump += Math.max(0,1-(d/.105)**2)*25;
      if (d<0) {
        for(let k=-5;k<=5;k++) {
          const r = 4-Math.floor(Math.abs(k)*.72);
          box('#331a63',x-r,y+k,2*r+1,1);
          if (r>0) box(k<0?'#a2ffff':'#24cbdc',x-r+1,y+k,2*r-1,1);
        }
        box('#fff',x-1,y-3,1,4);
      } else if (d<.075) {
        for (let i=0;i<10;i++) {
          const r=d*290;
          box(i%2?'#ffea8a':'#62fff5',x+r*Math.cos(i*.628),y+r*Math.sin(i*.628),2,2);
        }
      }
    }
    if (sprite.naturalWidth) {
      const frame = jump>3 ? 6 : 2+Math.floor(t*40)%4;
      for (let k=2;k>=0;k--) {
        c.globalAlpha = [1,.32,.13][k];
        c.drawImage(sprite,frame*24,0,24,28,snap(runner)-16-k*6,ground-30-snap(jump)+k,32,37);
      }
      c.globalAlpha = 1;
    }
  }

  const hero = document.querySelector('.intro');
  const studio = hero.querySelector('.studio');
  const bio = hero.querySelector('.bio');
  const progress = document.querySelector('.reading');
  const cards = [...document.querySelectorAll('.projects article')];
  const chips = [...document.querySelectorAll('.skills > div')];
  const school = document.querySelector('.school');
  const runner = document.querySelector('.player');
  const phone = document.querySelector('.phone');
  const rocket = document.querySelector('.exam img');
  const badgeGroups = chips.map(row => row.querySelector('dd'));
  const touch = matchMedia('(pointer: coarse)');
  let request = 0, position = scrollY, prevTime = 0, prevHero = -1;
  let prevTarget = -1, prevSchool = -1;
  const entryState = [], coverState = [], rowState = [];
  let measurements;
  function measure() {
    if (c && scene.clientHeight && (W !== Math.round(scene.clientWidth / scene.clientHeight * H)
        || night !== (document.documentElement.dataset.theme === 'dark'))) build();
    // Layout offsets do not include the shifts applied by the previous frame.
    function top(element) {
      let y = 0;
      for (; element; element = element.offsetParent) y += element.offsetTop;
      return y;
    }
    measurements = {
      heroH: hero.offsetHeight,
      cardTops: cards.map(top), sceneTop: top(scene), sceneH: scene.offsetHeight,
      chipTops: chips.map(el => top(el)), schoolTop: top(school),
      pageHeight: document.documentElement.scrollHeight,
      mobile: innerWidth <= 740, height: innerHeight
    };
    entryState.length = 0;
    prevTarget = -1;
    queue();
  }

  function update(now) {
    request = 0;
    const m = measurements;
    // Anchor scene timing while a mobile browser's address bar collapses.
    if (!touch.matches || Math.abs(m.height-innerHeight) > m.height*.25) m.height = innerHeight;
    const h = m.height;
    const end = Math.max(m.pageHeight-innerHeight,1);
    const target = Math.min(end,Math.max(0,scrollY));
    const still = reduced.matches;
    // Ease the artwork between wheel ticks without taking control of native scrolling.
    const delta = target - position;
    if (still || Math.abs(delta) > h * .45 || Math.abs(delta) < .55) {
      position = target;
      prevTime = 0;
    } else {
      const elapsed = prevTime ? Math.min(50,now-prevTime) : 16;
      position += delta * (1 - Math.exp(-elapsed / 38));
      prevTime = now;
      queue();
    }
    const y = position;
    const page = target / end;
    if (page !== prevTarget) {
      progress.style.transform = 'scaleX(' + page + ')';
      prevTarget = page;
    }
    const heroT = still ? 0 : clamp(y/m.heroH);
    if (heroT !== prevHero) {
      prevHero = heroT;
      studio.style.rotate = (heroT*12) + 'deg';
      studio.style.scale = 1-heroT*.27;
      bio.style.transform = 'translate3d(0,' + (heroT*48) + 'px,0)';
      hero.dispatchEvent(new CustomEvent('sweep', {detail:heroT}));
    }
    const mobile = m.mobile;
    cards.forEach((card,i) => {
      const distance = m.cardTops[i] - y;
      // Keep the covers legible on the first screen, then unfold the row as it moves up.
      const entry = still ? 0 : smooth((distance-h*.43)/(h*.6));
      if (entry !== entryState[i]) {
        entryState[i] = entry;
        const side = mobile ? (i%2 ? 1:-1) : i-1;
        card.style.translate = (side*entry*(mobile?36:32))+'px '+(entry*(mobile?28:20))+'px';
        card.style.rotate = (side*entry*5)+'deg';
        card.style.scale = 1-entry*.075;
      }
      const p = still ? .5 : smooth((h-distance)/(h*.9));
      if (p === coverState[i]) return;
      coverState[i] = p;
      if (i === 0) runner.style.translate = (p-.5)*610+'% 0';
      if (i === 1) {
        phone.style.translate = '0 '+((.5-p)*18)+'%';
        phone.style.rotate = ((.5-p)*22)+'deg';
      }
      if (i === 2) rocket.style.translate = (p-.5)*19+'% '+(.5-p)*26+'%';
    });
    if (c && layers.length && y+h>=m.sceneTop && y<=m.sceneTop+m.sceneH) {
      const track = Math.max(h*.74, h-m.sceneH*.3-60);
      render(still ? .44 : clamp((y+h-m.sceneTop-m.sceneH*.15)/track));
    }
    chips.forEach((row,i) => {
      const t = still ? 1 : smooth((y+h-m.chipTops[i])/Math.min(235,h*.32));
      if (t === rowState[i]) return;
      rowState[i] = t;
      row.style.transform = 'translate3d('+((1-t)*48)+'px,0,0)';
      row.style.opacity = t === 1 ? '' : .25+t*.75;
      // Move each line as a single surface rather than repainting every chip.
      badgeGroups[i].style.transform = 'translate3d(0,'+((1-t)*13)+'px,0) rotate('+((1-t)*3)+'deg)';
    });
    const t = still ? 1 : smooth((y+h-m.schoolTop)/Math.min(h*.32,245));
    if (t !== prevSchool) {
      prevSchool = t;
      school.style.translate = '0 '+(1-t)*42+'px';
      school.style.opacity = t === 1 ? '' : .3+t*.7;
    }
  }
  function queue() {
    if (!request && !document.hidden) request = requestAnimationFrame(update);
  }
  if (c) {
    scene.hidden = false;
    sprite.onload = () => { last = -1; queue(); };
    sprite.src = 'assets/hero-sheet.png';
  }
  measure();
  new ResizeObserver(measure).observe(document.body);
  new MutationObserver(measure).observe(document.documentElement, {attributes:true,attributeFilter:['data-theme']});
  window.addEventListener('scroll',queue,{passive:true});
  // Mobile browser toolbars resize the viewport even when the layout is unchanged.
  window.addEventListener('resize',queue);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(request);
      request = prevTime = 0;
    } else queue();
  });
  reduced.addEventListener('change',queue);
})();
