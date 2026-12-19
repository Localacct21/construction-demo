/* Page content for the chosen business type (js/industries.js): words, services, timeline,
   projects or products, video section and the demo form. Why it works this way: docs/DECISIONS.md. */
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const text = (id, v) => { const el = $(id); if (el && v != null) el.textContent = v; };
  const icon = d => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
  const INDS = window.IHB_INDUSTRIES || [];
  const st = window.IHB_STATE || { look: 'hivis', house: -1 };
  const html = document.documentElement;
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saver = navigator.connection && navigator.connection.saveData;

  /* house elevation for project cards */
  const elev = p => {
    const cx = 160, base = 150, h = 54, w = p.w, x0 = cx - w / 2, x1 = cx + w / 2, top = base - h, peak = top - p.pitch;
    const win = [];
    const n = Math.max(2, Math.round(w / 38));
    for (let i = 0; i < n; i++) {
      const wx = x0 + 12 + i * ((w - 24 - 16) / (n - 1));
      if (Math.abs(wx + 8 - cx) < 12) continue;
      win.push(`<rect x="${wx.toFixed(1)}" y="${top + 14}" width="16" height="22" fill="#a9cde6" stroke="${p.pal.trim}" stroke-width="2.5"/>`);
    }
    const garden = p.garden ? `<path d="M0 158h320v22H0z" fill="#5d8a45"/><path d="M${cx - 6} 150h12l14 30h-40z" fill="#c9b9a0"/>
      <g fill="#3f6e33"><circle cx="${x0 - 2}" cy="146" r="9"/><circle cx="${x0 + 14}" cy="148" r="7"/><circle cx="${x1 + 2}" cy="146" r="9"/><circle cx="${x1 - 14}" cy="148" r="7"/></g>
      <g fill="#e07a5f"><circle cx="${x0 + 26}" cy="150" r="3"/><circle cx="${x1 - 26}" cy="150" r="3"/><circle cx="${x0 + 40}" cy="151" r="3"/></g>` : '';
    return `<svg viewBox="0 0 320 180" aria-hidden="true">
      <rect class="sky" width="320" height="180" fill="#cfe0ec"/><rect y="150" width="320" height="30" fill="#6f8f4e"/>
      <circle cx="${p.w > 120 ? 40 : 280}" cy="128" r="20" fill="#4f7a3a"/><rect x="${p.w > 120 ? 37 : 277}" y="138" width="6" height="14" fill="#5b4130"/>
      <rect x="${x0}" y="${top}" width="${w}" height="${h}" fill="${p.pal.siding}"/>
      <path d="M${x0 - 8} ${top + 2}L${cx} ${peak}L${x1 + 8} ${top + 2}" fill="${p.pal.roof}" stroke="${p.pal.roof}" stroke-width="6" stroke-linejoin="round"/>
      ${win.join('')}
      <rect x="${cx - 9}" y="${base - 32}" width="18" height="32" fill="${p.pal.trim}"/>
      ${p.porch ? `<path d="M${cx - 30} ${base - 36}h60" stroke="${p.pal.roof}" stroke-width="5"/><path d="M${cx - 27} ${base - 34}v34M${cx + 27} ${base - 34}v34" stroke="${p.pal.trim}" stroke-width="3"/>` : ''}
      <rect x="${x0 - 4}" y="${base - 2}" width="${w + 8}" height="5" fill="#9a968e"/>
      ${garden}
    </svg>`;
  };
  /* product picture: the item's icon drawn large on a colored disc */
  const product = (ic, color) => `<svg viewBox="0 0 320 180" aria-hidden="true">
      <rect class="sky" width="320" height="180" fill="#cfe0ec"/>
      <circle cx="160" cy="90" r="64" fill="${color}"/>
      <g transform="translate(112 42) scale(2)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${ic}</g>
    </svg>`;

  /* reveal on scroll and count-up numbers */
  let seen = null;
  if ('IntersectionObserver' in window && !calm) {
    html.classList.add('rv-on');
    const count = el => {
      const n = +el.dataset.n, t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      el.textContent = '0'; requestAnimationFrame(step);
    };
    seen = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      setTimeout(() => { e.target.style.transitionDelay = ''; }, 900);
      e.target.querySelectorAll('[data-n]').forEach(count);
      seen.unobserve(e.target);
    }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.rv').forEach(el => seen.observe(el));
  }
  const reveal = (els, stagger) => {
    if (!seen) return;
    els.forEach((el, i) => { el.classList.add('rv'); if (stagger) el.style.transitionDelay = (i % 3) * 70 + 'ms'; seen.observe(el); });
  };

  /* video section and hero background: the sample clip belongs to the construction demo only */
  const vid = $('vid'), vframe = $('vframe'), hv = $('hero-vid'), hero = document.querySelector('.hero');
  const SAMPLE = vid.dataset.src || '';
  let lastUrl = '';
  // security: the player only takes the bundled clip or the browser's own blob: link for a picked file (CodeQL js/xss-through-dom)
  const safeMedia = u => /^(blob:[^\s"'<>]+|media\/[a-z0-9_-]+\.mp4)$/i.test(u) ? u : '';
  const showVideo = src => {
    src = safeMedia(src); if (!src) return;
    vid.setAttribute('src', src);
    vframe.classList.add('has-video');
    const p = vid.play();
    if (p && p.catch) p.catch(() => { /* autoplay refused: the controls are there */ });
  };
  const clearVideo = () => {
    try { vid.pause(); } catch (e) { }
    vid.removeAttribute('src');
    try { vid.load(); } catch (e) { }
    vframe.classList.remove('has-video');
  };
  $('vfile').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    if (!f || !/^video\//.test(f.type)) return;
    if (lastUrl) URL.revokeObjectURL(lastUrl);
    lastUrl = URL.createObjectURL(f);
    showVideo(lastUrl);
  });
  let heroWired = false;
  const heroClip = on => {
    if (!hv || !hv.dataset.src) return;
    if (on && !calm && !saver) {
      if (!heroWired) {
        heroWired = true;
        hv.src = hv.dataset.src;
        hv.addEventListener('playing', () => { if (cur && cur.clip) hero.classList.add('has-bg'); });
      }
      const pp = hv.play();
      if (pp && pp.catch) pp.catch(() => { /* autoplay refused: the plain hero color stays */ });
    } else {
      hero.classList.remove('has-bg');
      try { hv.pause(); } catch (e) { }
    }
  };

  /* project and product cards */
  const car = $('carousel');
  let cur = null;
  car.addEventListener('click', e => {
    const b = e.target.closest('[data-p]');
    if (!b || !cur) return;
    const p = cur.projects.items[+b.dataset.p];
    if (!p || !p.pal) return;
    if (window.ihbPalette) window.ihbPalette(p.pal);
    if (window.IHB) window.IHB.noteHouse(+b.dataset.p);
    const top = $('walkthrough');
    if (top.scrollIntoView) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  const stepBy = dir => {
    const card = car.querySelector('.proj');
    if (card) car.scrollBy({ left: dir * (card.getBoundingClientRect().width + 16), behavior: 'smooth' });
  };
  $('prev').addEventListener('click', () => stepBy(-1));
  $('next').addEventListener('click', () => stepBy(1));
  car.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); stepBy(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); stepBy(-1); }
  });

  /* featured items in the hero for shops and dealers; the buttons only mark items, nothing is sold */
  const show = $('showcase');
  const addLabel = () => (cur && cur.id === 'sales' ? 'Ask about it' : 'Add to cart');
  show.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'Saved ✓' : addLabel();
    const n = show.querySelectorAll('[data-add][aria-pressed=true]').length;
    text('sc-count', n ? n + (n === 1 ? ' item' : ' items') + ' saved' : 'Demo only, nothing is sold');
  });

  const render = ind => {
    cur = ind;
    html.setAttribute('data-biz', ind.id);
    html.setAttribute('data-center', ind.center);
    window.IHB_BIZ = Object.assign({ kind: ind.kind, label: ind.name }, ind.biz);

    /* 3D scene for this business, and the picture shown where 3D can't run */
    if (window.ihbScene) window.ihbScene(ind.scene || 'house');
    const fb = document.querySelector('#viewer .fallback');
    if (fb) {
      if (!fb.dataset.plan) fb.dataset.plan = fb.innerHTML;
      if (ind.scene === 'house' || ind.scene === 'yard' || !ind.scene) fb.innerHTML = fb.dataset.plan;
      else fb.innerHTML = product(ind.services.items[0][2], '#5b6b7a') + `<p><b>The 3D view needs WebGL, which this browser has turned off.</b> Most phones and computers from the last several years can show it; try updating your browser or turning on hardware acceleration.</p>`;
    }
    $('viewer').setAttribute('aria-label', 'Interactive 3D view: ' + ind.nav[0]);

    /* logo, nav, hero */
    document.querySelectorAll('.logo .lg-fg').forEach((p, i) => { p.setAttribute('d', ind.logo[i] || 'M0 0'); p.setAttribute('fill', 'none'); });
    document.querySelectorAll('[data-nav]').forEach((a, i) => { a.textContent = ind.nav[i]; });
    text('t-badge', ind.hero.badge); text('t-h1', ind.hero.h1); text('t-hp', ind.hero.p);
    text('t-c1', ind.hero.c1); text('t-c2', ind.hero.c2);
    $('t-c2').setAttribute('href', ind.id === 'sales' ? '#contact' : '#projects');

    /* showcase */
    if (ind.showcase && ind.center === 'shop') {
      show.innerHTML = `<div class="sc-head"><b>${esc(ind.showcase.h)}</b><span id="sc-count">Demo only, nothing is sold</span></div>` +
        ind.showcase.items.map(it => `<article class="sc-item">${product(it[2], it[3])}<div><h3>${esc(it[0])}</h3><p class="price">${esc(it[1])}</p>
          <button type="button" class="chip-btn" data-add aria-pressed="false">${addLabel()}</button></div></article>`).join('');
    } else show.innerHTML = '';

    /* ticker and numbers */
    const tickRow = ind.ticker.map(t => `<span>${esc(t)}</span><b aria-hidden="true">✦</b>`).join('');
    $('ticker').innerHTML = `<div>${tickRow}</div><div>${tickRow}</div>`;
    $('stats').innerHTML = ind.stats.map(s => `<div class="stat"><b><span data-n="${s[0]}">${s[0]}</span>${esc(s[1])}<small>${esc(s[2])}</small></b><p>${esc(s[3])}</p></div>`).join('');
    reveal([...$('stats').children]);

    /* services */
    text('t-sh', ind.services.h); text('t-sl', ind.services.lead);
    $('svc-list').innerHTML = ind.services.items.map(s => `<article class="svc">${icon(s[2])}<h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></article>`).join('');
    reveal([...$('svc-list').children], true);

    /* timeline */
    const P = ind.process;
    text('t-ph', P.h); text('t-pl', P.lead);
    $('gantt').innerHTML = P.steps.map(s => `<div class="row${s[4] ? ' key' : ''}"><b>${esc(s[0])}</b><div class="track"><i style="left:${s[1] / P.total * 100}%;width:${Math.max(s[2] / P.total * 100, 1.8)}%"></i></div><span>${esc(s[3])}</span></div>`).join('');
    $('t-axis').innerHTML = P.axis.map(a => `<span>${esc(a)}</span>`).join('');

    /* projects */
    const J = ind.projects;
    text('t-jh', J.h); text('t-jl', J.lead); text('t-jn', J.note);
    car.innerHTML = J.items.map((p, i) => `<article class="proj">${J.art === 'house' ? elev(p) : product(p.icon, p.color)}<div><h3>${esc(p.name)}</h3>
      <dl><dt>${esc(J.labels[0])}</dt><dd>${esc(p.a)}</dd><dt>${esc(J.labels[1])}</dt><dd>${esc(p.b)}</dd><dt>${esc(J.labels[2])}</dt><dd>${esc(p.c)}</dd></dl>
      ${J.btn ? `<button type="button" class="btn" data-p="${i}">${esc(J.btn)}</button>` : ''}</div></article>`).join('');
    car.scrollLeft = 0;
    reveal([...car.children], true);

    /* video */
    const V = ind.video;
    text('t-vh', V.h); text('t-vl', V.lead); text('t-vph', V.ph); text('t-vn', V.note);
    $('t-vs').innerHTML = V.side.map(x => `<li>${esc(x)}</li>`).join('');
    if (!lastUrl) { if (ind.clip && SAMPLE) showVideo(SAMPLE); else clearVideo(); }
    heroClip(ind.clip);

    /* the business's own contact form */
    const C = ind.contact;
    text('t-ch', C.h); text('t-cl', C.lead); text('t-hours', C.hours);
    text('t-typeL', C.typeL); text('t-budL', C.budL); text('t-msgL', C.msgL); text('t-send', C.send);
    $('f-type').innerHTML = C.types.map(o => `<option>${esc(o)}</option>`).join('');
    $('f-budget').innerHTML = C.buds.map(o => `<option>${esc(o)}</option>`).join('');
    $('f-msg').setAttribute('placeholder', C.ph);
    $('sent').hidden = true;

    text('t-cta', ind.cta.h); text('t-cta1', ind.cta.c1); text('t-cta2', ind.cta.c2);
    $('t-cta2').setAttribute('href', ind.id === 'sales' ? '#contact' : '#walkthrough');

    if (window.IHB && window.IHB.applyMe) window.IHB.applyMe();
  };

  const byId = id => INDS.find(x => x.id === id);
  const start = byId(st.biz) || INDS[0];
  st.biz = start.id;
  render(start);

  window.IHB_PROJECTS = start.projects.art === 'house' ? start.projects.items : [];
  /* a shared link can carry a project's house colors: ?house=N */
  if (st.house >= 0) {
    if (window.IHB_PROJECTS[st.house]) { if (window.ihbLook) window.ihbLook(st.look, window.IHB_PROJECTS[st.house].pal); }
    else st.house = -1;
  }

  if (window.IHB) window.IHB.setIndustry = id => {
    const ind = byId(id);
    if (!ind) return;
    st.biz = id;
    window.IHB_PROJECTS = ind.projects.art === 'house' ? ind.projects.items : [];
    render(ind);
    if (st.house >= 0) window.IHB.clearHouse(); else document.dispatchEvent(new CustomEvent('ihb:change'));
    if (window.IHB.sync) window.IHB.sync();
  };

  /* demo form */
  $('estimate').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('f-name'), email = $('f-email');
    if (!name.value.trim()) { name.focus(); return; }
    if (!/^\S+@\S+\.\S+$/.test(email.value)) { email.focus(); return; }
    $('sent').hidden = false;
    e.target.reset();
  });
}
