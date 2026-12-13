(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const SKILLS = ['T-Shirt Design','Brand Logo','Vectorizing','Monogram','Banner','Photo Manipulation','Info-Graphics','Web Design','Video Editing'];

  /* Theme (remembered; falls back to system setting) */
  let saved = null; try { saved = localStorage.getItem('theme'); } catch (e) {}
  const dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#theme').onclick = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  };

  /* Build skills, marquee, hero headline */
  $('#skills-list').innerHTML = SKILLS.map(s => `<li data-reveal style="--d:${SKILLS.indexOf(s) * 70}ms">${s}</li>`).join('');
  const run = SKILLS.map(s => `<span>${s}</span>`).join('');
  $('#track').innerHTML = run + run;
  const h1 = $('.split');
  h1.innerHTML = h1.textContent.trim().split(' ').map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
  $$('.split .w').forEach((w, i) => w.style.setProperty('--i', i));

  /* Gallery */
  const LABELS = { 'Brand Logo':'Brand Logos', 'Banner':'Banners', 'Concert Poster':'Concert Posters', 'Invitation':'Invitations', 'T-Shirt Design':'T-Shirt Designs', 'Ads':'Ads', 'Menu':'Menus' };
  const cats = [...new Set(WORKS.map(w => w.cat))];
  $('#chips').innerHTML = [`<button class="chip" data-f="" aria-pressed="true">All ${WORKS.length}</button>`]
    .concat(cats.map(c => `<button class="chip" data-f="${c}" aria-pressed="false">${LABELS[c] || c}</button>`)).join('');
  const BLURBS = {
    '': `${WORKS.length} works across ${cats.length} collections. Click any work to view it full size.`,
    'Brand Logo': 'Ten clothing and apparel brand logos, from monograms to emblem marks, shown in black, white and gold.',
    'Banner': 'Five promotional shopping banners built around clear offers and strong calls to action.',
    'Concert Poster': 'Five concert posters, from gold and neon stage lights to black-and-white grunge.',
    'Invitation': 'Six wedding and birthday invitations in floral, gold, pink and purple styles.',
    'T-Shirt Design': 'Five full-print t-shirt and polo designs for fraternity, sorority and choir groups, front and back.',
    'Ads': 'Eight clothing and fashion ads, including a five-piece ADGS streetwear campaign.',
    'Menu': 'Three food menu designs: two burger menus and a Kare-Kare dish feature.'
  };
  const blurb = $('#blurb'); blurb.textContent = BLURBS[''];
  const gal = $('#gallery');
  gal.innerHTML = WORKS.map((w, i) => `<figure class="card" data-c="${w.cat}" data-i="${i}"><button type="button" aria-label="View ${w.title}"><img loading="lazy" src="${w.src}" width="${w.w}" height="${w.h}" alt="${w.title}, ${w.cat}"></button><figcaption>${w.title}<small>${w.cat}</small></figcaption></figure>`).join('');
  const cards = $$('.card');
  const visible = () => cards.filter(c => !c.hidden);
  const stagger = () => visible().forEach((c, n) => { c.classList.remove('pop'); void c.offsetWidth; c.style.setProperty('--n', n); c.classList.add('pop'); });
  $$('.chip').forEach(chip => chip.onclick = () => {
    $$('.chip').forEach(x => x.setAttribute('aria-pressed', x === chip));
    cards.forEach(c => c.hidden = !!chip.dataset.f && c.dataset.c !== chip.dataset.f);
    blurb.textContent = BLURBS[chip.dataset.f] || BLURBS[''];
    stagger();
  });

  /* Scroll reveal + counters */
  const count = el => {
    const to = +el.dataset.count; if (reduce) return el.textContent = to;
    const t0 = performance.now();
    const tick = t => { const p = Math.min((t - t0) / 1400, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); $$('[data-count]', e.target).forEach(count); io.unobserve(e.target);
  }), { threshold: .15 });
  $$('[data-reveal]').forEach(el => { if (el.dataset.delay) el.style.setProperty('--d', el.dataset.delay + 'ms'); io.observe(el); });

  /* Preloader */
  const num = $('#loadNum'), bar = $('#loadBar');
  let p = 0;
  const loaded = new Promise(r => addEventListener('load', r));
  const fill = setInterval(() => { p = Math.min(p + Math.random() * 9 + 3, 92); num.textContent = Math.floor(p); bar.style.width = p + '%'; }, 80);
  Promise.all([loaded, new Promise(r => setTimeout(r, reduce ? 0 : 1000))]).then(() => {
    clearInterval(fill); num.textContent = 100; bar.style.width = '100%';
    setTimeout(() => { document.body.classList.add('ready'); document.body.classList.remove('loading'); }, 250);
  });

  /* Scroll progress, nav behaviour, parallax */
  const nav = $('#nav'), prog = $('.progress'), img = $('#portrait');
  let lastY = 0, tick = false;
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      nav.classList.toggle('solid', y > 40);
      nav.classList.toggle('hide', y > lastY && y > 400 && !$('#menu').classList.contains('open'));
      if (!reduce && y < innerHeight) img.style.transform = `translateY(${y * .05}px)`;
      lastY = y; tick = false;
    });
  }, { passive: true });

  /* Active nav link */
  const links = $$('#menu a');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* Mobile menu */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = o => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  burger.onclick = () => setMenu(!menu.classList.contains('open'));
  links.forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* Custom cursor, magnetic buttons, card tilt (pointer devices only) */
  if (fine && !reduce) {
    document.body.classList.add('has-cursor');
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let mx = 0, my = 0, rx = 0, ry = 0;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; });
    (function loop() { rx += (mx - rx) * .16; ry += (my - ry) * .16; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', e => ring.classList.toggle('big', !!e.target.closest('a,button,.card,.skills li')));

    $$('.mag').forEach(el => {
      el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
      el.addEventListener('mouseleave', () => el.style.transform = '');
    });
    cards.forEach(c => {
      c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`; });
      c.addEventListener('mouseleave', () => c.style.transform = '');
    });
  }

  /* Lightbox with previous / next + keyboard */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let cur = 0, list = [];
  const show = i => {
    cur = (i + list.length) % list.length; const w = WORKS[list[cur].dataset.i];
    lbImg.src = w.src; lbImg.alt = `${w.title}, ${w.cat}`; lbCap.textContent = `${w.title} · ${w.cat}`;
    const f = lb.querySelector('figure'); f.style.animation = 'none'; void f.offsetWidth; f.style.animation = '';
  };
  cards.forEach(c => c.querySelector('button').onclick = () => { list = visible(); show(list.indexOf(c)); lb.showModal(); });
  $('#lbClose').onclick = () => lb.close();
  $('#lbPrev').onclick = () => show(cur - 1);
  $('#lbNext').onclick = () => show(cur + 1);
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
})();
