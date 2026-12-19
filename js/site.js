/* Page content: services, timeline, projects, video preview and the demo form. */
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* services */
  const icon = d => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
  const services = [
    ['Custom homes', 'Single-family homes from 1,500 to 4,000 sq ft, designed around your lot and budget.', '<path d="M6 22 24 8l18 14M11 18v22h26V18M20 40V28h8v12"/>'],
    ['Additions', 'Extra bedrooms, sunrooms and second stories that match the house you already have.', '<path d="M6 40V22l12-10 12 10v18zM30 40V28h12v12M36 28v-6"/>'],
    ['Renovations', 'Kitchens, baths and whole-house remodels, with the new layout in 3D before demolition.', '<path d="M10 38 30 18M28 10l10 10-6 6-10-10zM8 40l4-4"/>'],
    ['Light commercial', 'Shops, offices and workshops up to 10,000 sq ft, including site work.', '<path d="M6 40h36M10 40V16h28v24M16 22h4M28 22h4M16 30h4M28 30h4M22 40v-6h4v6"/>'],
    ['3D design and walkthroughs', 'A model you can walk through on your phone, updated every time the plan changes.', '<path d="M24 6 40 15v18L24 42 8 33V15zM24 24l16-9M24 24 8 15M24 24v18"/>'],
    ['Site work', 'Clearing, grading, footings and drainage handled by our own crew.', '<path d="M6 36h24l6-10h6M10 36a4 4 0 1 0 8 0M26 36a4 4 0 1 0 8 0M14 26h14l-4-8h-6z"/>']
  ];
  $('svc-list').innerHTML = services.map(s => `<article class="svc">${icon(s[2])}<h3>${s[0]}</h3><p>${s[1]}</p></article>`).join('');

  /* ticker under the hero */
  const tick = ['Custom homes', '3D walkthroughs', 'Additions', 'Renovations', 'Site work', 'Light commercial', 'One crew, sketch to keys'];
  const tickRow = tick.map(t => `<span>${t}</span><b aria-hidden="true">✦</b>`).join('');
  $('ticker').innerHTML = `<div>${tickRow}</div><div>${tickRow}</div>`;

  /* at-a-glance numbers, taken from the timeline and contact details on this page */
  const stats = [
    [10, '', 'months', 'for a typical custom home'],
    [2, '', 'days', 'to hear back on an estimate'],
    [3, 'D', '', 'model of every build, before we order a stud'],
    [1, '', 'crew', 'from first sketch to final walkthrough']
  ];
  $('stats').innerHTML = stats.map(s => `<div class="stat rv"><b><span data-n="${s[0]}">${s[0]}</span>${s[1]}<small>${s[2]}</small></b><p>${s[3]}</p></div>`).join('');

  /* timeline: start week and length in weeks, out of 44 */
  const steps = [
    ['Site visit and estimate', 0, 1, '1 week'],
    ['3D design and walkthrough', 1, 3, '2 to 3 weeks', true],
    ['Permits', 4, 5, '3 to 6 weeks'],
    ['Foundation', 9, 4, '3 to 4 weeks'],
    ['Framing and roof', 13, 7, '6 to 8 weeks'],
    ['Systems and finishes', 20, 22, '4 to 6 months'],
    ['Final walkthrough', 42, 2, '1 to 2 weeks', true]
  ];
  $('gantt').innerHTML = steps.map(s => `<div class="row${s[4] ? ' key' : ''}"><b>${s[0]}</b><div class="track"><i style="left:${s[1] / 44 * 100}%;width:${Math.max(s[2] / 44 * 100, 1.8)}%"></i></div><span>${s[3]}</span></div>`).join('');

  /* projects with drawn elevations */
  const projects = [
    { name: 'Hollow Creek farmhouse', type: 'Custom home', size: '2,450 sq ft', time: '9 months', pal: { siding: '#e6e1d6', roof: '#2f353a', trim: '#2a2e33' }, w: 120, pitch: 46, porch: true },
    { name: 'Sawmill Lane modern', type: 'Custom home', size: '2,100 sq ft', time: '8 months', pal: { siding: '#3b4248', roof: '#1f2326', trim: '#c9a66b' }, w: 130, pitch: 22 },
    { name: 'Larkspur addition', type: 'Two-room addition', size: '640 sq ft', time: '4 months', pal: { siding: '#b9c7c2', roof: '#3d4a52', trim: '#f4f2ee' }, w: 100, pitch: 36 },
    { name: 'Quarry Road workshop', type: 'Light commercial', size: '3,200 sq ft', time: '5 months', pal: { siding: '#8f3b2b', roof: '#2b2f33', trim: '#e9e4da' }, w: 140, pitch: 14 },
    { name: 'Fernbrook cottage', type: 'Whole-house renovation', size: '1,650 sq ft', time: '6 months', pal: { siding: '#e9d8b4', roof: '#4a3b31', trim: '#2f4a3a' }, w: 105, pitch: 40, porch: true }
  ];
  const elev = p => {
    const cx = 160, base = 150, h = 54, w = p.w, x0 = cx - w / 2, x1 = cx + w / 2, top = base - h, peak = top - p.pitch;
    const win = [];
    const n = Math.max(2, Math.round(w / 38));
    for (let i = 0; i < n; i++) {
      const wx = x0 + 12 + i * ((w - 24 - 16) / (n - 1));
      if (Math.abs(wx + 8 - cx) < 12) continue;
      win.push(`<rect x="${wx.toFixed(1)}" y="${top + 14}" width="16" height="22" fill="#a9cde6" stroke="${p.pal.trim}" stroke-width="2.5"/>`);
    }
    return `<svg viewBox="0 0 320 180" aria-hidden="true">
      <rect class="sky" width="320" height="180" fill="#cfe0ec"/><rect y="150" width="320" height="30" fill="#6f8f4e"/>
      <circle cx="${p.w > 120 ? 40 : 280}" cy="128" r="20" fill="#4f7a3a"/><rect x="${p.w > 120 ? 37 : 277}" y="138" width="6" height="14" fill="#5b4130"/>
      <rect x="${x0}" y="${top}" width="${w}" height="${h}" fill="${p.pal.siding}"/>
      <path d="M${x0 - 8} ${top + 2}L${cx} ${peak}L${x1 + 8} ${top + 2}" fill="${p.pal.roof}" stroke="${p.pal.roof}" stroke-width="6" stroke-linejoin="round"/>
      ${win.join('')}
      <rect x="${cx - 9}" y="${base - 32}" width="18" height="32" fill="${p.pal.trim}"/>
      ${p.porch ? `<path d="M${cx - 30} ${base - 36}h60" stroke="${p.pal.roof}" stroke-width="5"/><path d="M${cx - 27} ${base - 34}v34M${cx + 27} ${base - 34}v34" stroke="${p.pal.trim}" stroke-width="3"/>` : ''}
      <rect x="${x0 - 4}" y="${base - 2}" width="${w + 8}" height="5" fill="#9a968e"/>
    </svg>`;
  };
  window.IHB_PROJECTS = projects;
  /* a shared style link can carry a project's house colors: ?house=N */
  const st = window.IHB_STATE;
  if (st && st.house >= 0) {
    if (projects[st.house]) { if (window.ihbLook) window.ihbLook(st.look, projects[st.house].pal); }
    else st.house = -1;
  }
  const car = $('carousel');
  car.innerHTML = projects.map((p, i) => `<article class="proj">${elev(p)}<div><h3>${esc(p.name)}</h3>
    <dl><dt>Type</dt><dd>${esc(p.type)}</dd><dt>Size</dt><dd>${esc(p.size)}</dd><dt>Build time</dt><dd>${esc(p.time)}</dd></dl>
    <button type="button" class="btn" data-p="${i}">See these colors in 3D</button></div></article>`).join('');
  car.addEventListener('click', e => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    const p = projects[+b.dataset.p];
    if (window.ihbPalette) window.ihbPalette(p.pal);
    if (window.IHB) window.IHB.noteHouse(+b.dataset.p);
    document.getElementById('walkthrough').scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  /* video: a real clip can be set in data-src for the live site; visitors can preview their own */
  const vid = $('vid'), vframe = $('vframe');
  const showVideo = src => {
    vid.src = src;
    vframe.classList.add('has-video');
    const p = vid.play();
    if (p && p.catch) p.catch(() => { /* autoplay refused: the controls are there */ });
  };
  if (vid.dataset.src) showVideo(vid.dataset.src);
  let lastUrl = '';
  $('vfile').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (lastUrl) URL.revokeObjectURL(lastUrl);
    lastUrl = URL.createObjectURL(f);
    showVideo(lastUrl);
  });

  /* hero background clip: same file as the video section; skipped for reduced motion and data saver */
  const hv = $('hero-vid');
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saver = navigator.connection && navigator.connection.saveData;
  if (hv && hv.dataset.src && !calm && !saver) {
    hv.src = hv.dataset.src;
    hv.addEventListener('playing', () => document.querySelector('.hero').classList.add('has-bg'), { once: true });
    const pp = hv.play();
    if (pp && pp.catch) pp.catch(() => { /* autoplay refused: the plain hero color stays */ });
  }

  /* reveal on scroll and count-up numbers */
  const rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !calm) {
    document.documentElement.classList.add('rv-on');
    const count = el => {
      const n = +el.dataset.n, t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      el.textContent = '0'; requestAnimationFrame(step);
    };
    const seen = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      setTimeout(() => { e.target.style.transitionDelay = ''; }, 900);
      e.target.querySelectorAll('[data-n]').forEach(count);
      seen.unobserve(e.target);
    }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(el => seen.observe(el));
    document.querySelectorAll('.svc,.proj').forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = (i % 3) * 70 + 'ms'; seen.observe(el); });
  }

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
