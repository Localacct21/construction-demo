/* Style menu for the demo site.
   Loaded in <head> so the chosen look is set before the page paints.
   A look is picked from ?look=<id> in the address, so every look has its own shareable link. */

/* Where "Send me this style" goes (see docs/DECISIONS.md, "Send step").
   Keep mailParts in this split form; don't write the address out. Change this one block to switch routes:
   mode 'code'  : the visitor copies their choice and sends it to you however they reach you.
   mode 'email' : opens the visitor's email app. The address is kept as reversed pieces in `mailParts` and
                  only put together when the visitor taps Send, so bots that read the page code don't see it.
   mode 'form'  : posts the choice to a form service endpoint in `formAction` (for example a Formspree form URL). */
window.IHB_SEND = { mode: 'email', mailParts: ['moc', 'liamg', '9667', 'tabmow'], formAction: '', recipient: 'the site designer' };

window.IHB_LOOKS = [
  { id: 'hivis', name: 'Hi-Vis', mood: 'Charcoal and safety orange. Bold, modern contractor.',
    fonts: 'Archivo', fontQ: 'family=Archivo:wght@500;600;700;800',
    sw: ['#1b1d20', '#ff5a1f', '#ecebe6', '#1d4f91'], bar: '#1b1d20',
    three: { sky: '#cfe0ec', siding: '#e6e1d6', roof: '#2f353a', trim: '#2a2e33', accent: '#ff5a1f' } },
  { id: 'heritage', name: 'Heritage', mood: 'Cream, forest green and brass with serif type. Classic craftsman.',
    fonts: 'Fraunces and Source Sans 3', fontQ: 'family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Source+Sans+3:wght@400;600;700',
    sw: ['#2f5d46', '#b08d57', '#f6f1e7', '#1f3a2d'], bar: '#f6f1e7',
    three: { sky: '#dfe7dc', siding: '#f1e9d8', roof: '#3e4a3d', trim: '#2f4a3a', accent: '#b08d57' } },
  { id: 'coastal', name: 'Coastal', mood: 'White, sand and ocean blue. Light, airy and rounded.',
    fonts: 'Plus Jakarta Sans', fontQ: 'family=Plus+Jakarta+Sans:wght@400;600;700;800',
    sw: ['#2b7bbb', '#14263f', '#fbfaf7', '#d6ecf7'], bar: '#ffffff',
    three: { sky: '#d6ecf7', siding: '#f4f6f6', roof: '#5b6b7a', trim: '#1f3a5f', accent: '#2b7bbb' } },
  { id: 'blueprint', name: 'Blueprint', mood: 'Navy drafting paper and white linework. Technical design-build.',
    fonts: 'Space Grotesk, IBM Plex Sans and Plex Mono', fontQ: 'family=Space+Grotesk:wght@500;700&family=IBM+Plex+Sans:wght@400;600&family=IBM+Plex+Mono:wght@500',
    sw: ['#13294b', '#8fd3ff', '#eaf1fb', '#0e2140'], bar: '#0e2140',
    three: { sky: '#b9cbe3', siding: '#d5dde8', roof: '#1f3354', trim: '#102542', accent: '#8fd3ff' } },
  { id: 'luxe', name: 'Luxe', mood: 'Black and gold with refined serif capitals. High-end homes.',
    fonts: 'Cormorant Garamond and Jost', fontQ: 'family=Cormorant+Garamond:wght@500;600&family=Jost:wght@300;400;500',
    sw: ['#0d0d0d', '#c9a24b', '#f2ede4', '#332e26'], bar: '#0d0d0d',
    three: { sky: '#e7dfd2', siding: '#2e2c2a', roof: '#151515', trim: '#c9a24b', accent: '#c9a24b' } },
  { id: 'caution', name: 'Job Site', mood: 'Caution yellow, black and heavy condensed type. Commercial crews.',
    fonts: 'Oswald and Barlow', fontQ: 'family=Oswald:wght@500;600;700&family=Barlow:wght@400;600;700',
    sw: ['#ffd400', '#111111', '#f2f2ee', '#444444'], bar: '#111111',
    three: { sky: '#d9dde0', siding: '#e6e1d6', roof: '#2a2a2a', trim: '#111111', accent: '#ffd400' } },
  { id: 'timber', name: 'Timber', mood: 'Terracotta, sage and warm cream. Friendly family builder.',
    fonts: 'Rubik and Nunito Sans', fontQ: 'family=Rubik:wght@600;700;800&family=Nunito+Sans:wght@400;600;700',
    sw: ['#b5482f', '#4f6b53', '#f6efe4', '#3f2e27'], bar: '#f6efe4',
    three: { sky: '#efe2cf', siding: '#e9d8b4', roof: '#5a3a2e', trim: '#3f2e27', accent: '#b5482f' } }
];

(function () {
  var LOOKS = window.IHB_LOOKS, html = document.documentElement;
  var byId = function (id) { for (var i = 0; i < LOOKS.length; i++) if (LOOKS[i].id === id) return LOOKS[i]; return null; };
  var params; try { params = new URLSearchParams(location.search); } catch (e) { params = { get: function () { return null; } }; }
  var fontsLoaded = {};
  var loadFonts = function (q, key) {
    if (fontsLoaded[key || q]) return;
    fontsLoaded[key || q] = 1;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + q + '&display=swap';
    document.head.appendChild(l);
  };
  var loadAllFonts = function () { loadFonts(LOOKS.map(function (l) { return l.fontQ; }).join('&'), 'all'); };
  window.IHB_loadAllFonts = loadAllFonts;
  if (html.getAttribute('data-page') === 'gallery') { loadAllFonts(); return; }

  var start = byId(params.get('look')) || LOOKS[0];
  var h = parseInt(params.get('house'), 10);
  var S = window.IHB_STATE = { look: start.id, house: isNaN(h) ? -1 : h, biz: /^[a-z]{1,20}$/.test(params.get('biz') || '') ? params.get('biz') : '' };   // letters only: it ends up in links and the email
  html.setAttribute('data-look', start.id);
  loadFonts(start.fontQ);

  var setMeta = function (look) {
    var m = document.querySelector('meta[name=theme-color]');
    if (m) m.setAttribute('content', look.bar);
  };

  var syncUrl = function () {
    try {
      var p = new URLSearchParams(location.search);
      if (S.look === LOOKS[0].id) p.delete('look'); else p.set('look', S.look);
      if (S.house >= 0) p.set('house', S.house); else p.delete('house');
      if (S.biz && S.biz !== 'construction') p.set('biz', S.biz); else p.delete('biz');
      p.delete('pick');
      var qs = p.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    } catch (e) { /* file:// or old browser: the look still changes */ }
  };
  var linkFor = function () {
    var base = location.href.split('#')[0].split('?')[0];
    var q = [];
    if (S.biz && S.biz !== 'construction') q.push('biz=' + S.biz);
    q.push('look=' + S.look);
    if (S.house >= 0) q.push('house=' + S.house);
    return base + '?' + q.join('&');
  };
  var projectName = function () {
    var P = window.IHB_PROJECTS;
    return P && S.house >= 0 && P[S.house] ? P[S.house].name : '';
  };
  var codeFor = function () { return 'IHB-' + (S.biz || 'construction').toUpperCase() + '-' + S.look.toUpperCase(); };
  var bizLabel = function () { var b = window.IHB_BIZ; return b && b.label ? b.label : 'Construction'; };

  window.IHB = {
    setLook: function (id) {
      var look = byId(id);
      if (!look) return;
      S.look = id;
      html.setAttribute('data-look', id);
      loadFonts(look.fontQ);
      setMeta(look);
      var P = window.IHB_PROJECTS;
      if (window.ihbLook) window.ihbLook(id, P && S.house >= 0 && P[S.house] ? P[S.house].pal : null);
      syncUrl();
      document.dispatchEvent(new CustomEvent('ihb:change'));
    },
    noteHouse: function (i) { S.house = i; syncUrl(); document.dispatchEvent(new CustomEvent('ihb:change')); },
    clearHouse: function () {
      S.house = -1;
      if (window.ihbLook) window.ihbLook(S.look, null);
      syncUrl();
      document.dispatchEvent(new CustomEvent('ihb:change'));
    },
    byId: byId, link: linkFor, code: codeFor, projectName: projectName, sync: syncUrl, bizLabel: bizLabel
  };

  document.addEventListener('DOMContentLoaded', function () {
    setMeta(byId(S.look));
    buildMenu();
  });

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function buildMenu() {
    if (document.getElementById('lk-panel')) return;
    var SEND = window.IHB_SEND || { mode: 'code' };
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'lk-fab';
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'lk-panel');
    fab.innerHTML = '<span class="dots" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>Customize</span>';

    var panel = document.createElement('div');
    panel.className = 'lk-panel';
    panel.id = 'lk-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Pick a style');
    panel.hidden = true;
    var sendLabel = SEND.mode === 'email' && SEND.mailParts ? 'Email my choice' : SEND.mode === 'form' && SEND.formAction ? 'Send my choice' : 'Copy my choice';
    panel.innerHTML =
      '<div class="lk-top"><div><h2>Pick your business</h2><p>Each one swaps the words, services and pictures.</p></div>' +
      '<button type="button" class="lk-x" aria-label="Close">×</button></div>' +
      '<div class="lk-biz" role="group" aria-label="Business type">' + (window.IHB_INDUSTRIES || []).map(function (b) {
        return '<button type="button" class="lk-chip" data-biz-id="' + b.id + '" aria-pressed="false">' + esc(b.name) + '</button>';
      }).join('') + '</div>' +
      '<hr><h2>Pick a style</h2><p>' + LOOKS.length + ' different looks. Tap one to try it on this page.</p>' +
      '<ul class="lk-list">' + LOOKS.map(function (l) {
        return '<li><button type="button" class="lk-opt" data-look-id="' + l.id + '" aria-pressed="false">' +
          '<span class="sw" aria-hidden="true">' + l.sw.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>' +
          '<span><b data-look="' + l.id + '" style="font-family:var(--font-head);font-weight:var(--hw);text-transform:var(--htt);letter-spacing:var(--hls);color:#16181b">' + esc(l.name) + '</b><span>' + esc(l.mood) + '</span></span>' +
          '<span class="ck" aria-hidden="true">✓</span></button></li>';
      }).join('') + '</ul>' +
      '<div class="lk-row"><a class="lk-btn" id="lk-gallery" href="styles.html">See all styles side by side</a></div>' +
      '<hr>' +
      '<h2 id="lk-me-h">Make it yours</h2><p>Try your own business name, logo and color on this page. Your logo stays on your device; nothing is uploaded.</p>' +
      '<label>Business name<input id="lk-co" maxlength="40" autocomplete="organization" placeholder="Ironbark Hollow Builders"></label>' +
      '<label>Logo<span class="lk-file lk-btn">Choose a logo image<input type="file" id="lk-logo" accept="image/*" aria-label="Choose a logo image"></span></label>' +
      '<label>Brand color<span class="lk-colrow"><input type="color" id="lk-color" value="#ff5a1f" aria-label="Brand color"><button type="button" class="lk-btn" id="lk-color-off">Use the style\u2019s color</button></span></label>' +
      '<div class="lk-row"><button type="button" class="lk-btn" id="lk-me-reset">Back to the demo name and logo</button></div>' +
      '<hr>' +
      '<h2>Want a website like this?</h2><p>Send me the style you picked and I\u2019ll build your business site in it.</p>' +
      '<div class="lk-row"><button type="button" class="lk-btn main" id="lk-go">Send me this style</button></div>' +
      '<div class="lk-live" aria-live="polite" id="lk-live"></div>';

    var pitch = document.createElement('section');
    pitch.className = 'pitch';
    pitch.id = 'get-this-site';
    pitch.setAttribute('aria-labelledby', 'pitch-h');
    pitch.innerHTML =
      '<div class="wrap pitch-in"><div class="pitch-copy">' +
      '<p class="pitch-tag">This part is for you, not the builder</p>' +
      '<h2 id="pitch-h">Want a website like this for your business?</h2>' +
      '<p>Everything above is a demo for a made-up home builder. Pick the style you like, then send it to me and I\u2019ll build your own site in that style, with your name, photos and services.</p>' +
      '<div class="pitch-style"><span class="sw" id="lk-sw" aria-hidden="true"><i></i><i></i><i></i><i></i></span><div><small>Your pick</small><b id="lk-s-look"></b></div>' +
      '<button type="button" class="lk-btn" id="lk-change">Change style</button></div>' +
      '<div class="lk-row" style="margin:-6px 0 18px"><button type="button" class="lk-btn" id="lk-try-me">Try your name and logo</button></div>' +
      '<p class="pitch-small">Link to this style, if you\u2019d rather send it yourself:</p>' +
      '<input class="lk-code" id="lk-link" readonly aria-label="Link to this style">' +
      '</div>' +
      '<form id="lk-form" class="pitch-form" novalidate>' +
      '<label>Your name<input id="lk-name" name="name" autocomplete="name"></label>' +
      '<label>Business name<input id="lk-biz" name="business" autocomplete="organization"></label>' +
      '<label>Email or phone<input id="lk-contact" name="contact" autocomplete="email"></label>' +
      '<label>What does your business do?<textarea id="lk-note" name="note" placeholder="A landscaping company. I\u2019d like my own logo and colors, and a page for reviews\u2026"></textarea></label>' +
      '<button type="submit" class="lk-btn main" id="lk-send">' + sendLabel + '</button>' +
      '<div id="lk-msg" class="lk-msg" hidden role="status"></div>' +
      '</form></div>';
    var foot = document.querySelector('footer');
    if (foot) foot.parentNode.insertBefore(pitch, foot); else document.body.appendChild(pitch);
    document.body.appendChild(fab);
    document.body.appendChild(panel);
    var $ = function (id) { return document.getElementById(id); };
    var opts = panel.querySelectorAll('.lk-opt');

    var refresh = function () {
      var look = byId(S.look);
      for (var i = 0; i < opts.length; i++) opts[i].setAttribute('aria-pressed', String(opts[i].getAttribute('data-look-id') === S.look));
      var d = fab.querySelectorAll('.dots i');
      for (var j = 0; j < d.length; j++) d[j].style.background = look.sw[j];
      $('lk-s-look').textContent = look.name + ' \u00b7 ' + bizLabel();
      var chips = panel.querySelectorAll('.lk-chip');
      for (var q = 0; q < chips.length; q++) chips[q].setAttribute('aria-pressed', String(chips[q].getAttribute('data-biz-id') === (S.biz || 'construction')));
      var sw = $('lk-sw').querySelectorAll('i');
      for (var k = 0; k < sw.length; k++) sw[k].style.background = look.sw[k];
      $('lk-link').value = linkFor();
      $('lk-gallery').setAttribute('href', 'styles.html' + (S.biz && S.biz !== 'construction' ? '?biz=' + S.biz : ''));
    };
    refresh();
    document.addEventListener('ihb:change', refresh);
    window.IHB.open = function () { open(); };

    var open = function () {
      loadAllFonts();
      if (!ME.color) {
        var cur = getComputedStyle(html).getPropertyValue('--hi').trim();
        if (/^#[0-9a-f]{6}$/i.test(cur)) $('lk-color').value = cur;
      }
      panel.hidden = false;
      fab.setAttribute('aria-expanded', 'true');
      var cur = panel.querySelector('.lk-opt[aria-pressed=true]');
      (cur || panel.querySelector('.lk-x')).focus({ preventScroll: true });
    };
    var close = function (refocus) {
      panel.hidden = true;
      fab.setAttribute('aria-expanded', 'false');
      if (refocus) fab.focus({ preventScroll: true });
    };
    fab.addEventListener('click', function () { panel.hidden ? open() : close(true); });
    panel.querySelector('.lk-x').addEventListener('click', function () { close(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(true); });
    document.addEventListener('pointerdown', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !fab.contains(e.target)) close(false);
    });

    panel.querySelector('.lk-biz').addEventListener('click', function (e) {
      var b = e.target.closest('.lk-chip');
      if (!b || !window.IHB.setIndustry) return;
      window.IHB.setIndustry(b.getAttribute('data-biz-id'));
      $('lk-live').textContent = 'Business changed to ' + bizLabel();
    });
    panel.querySelector('.lk-list').addEventListener('click', function (e) {
      var b = e.target.closest('.lk-opt');
      if (!b) return;
      window.IHB.setLook(b.getAttribute('data-look-id'));
      $('lk-live').textContent = 'Style changed to ' + byId(S.look).name;
    });
    $('lk-link').addEventListener('focus', function () { this.select(); });
    var goSend = function () {
      close(false);
      var f = $('get-this-site');
      if (f.scrollIntoView) f.scrollIntoView({ block: 'start' });
      $('lk-name').focus({ preventScroll: true });
    };
    $('lk-go').addEventListener('click', goSend);
    $('lk-change').addEventListener('click', function () { open(); });
    $('lk-try-me').addEventListener('click', function () {
      open();
      var h = $('lk-me-h'); if (h.scrollIntoView) h.scrollIntoView({ block: 'start' });
      $('lk-co').focus({ preventScroll: true });
    });
    if (params.get('pick')) { goSend(); syncUrl(); }

    /* make it yours: name, logo and brand color, all kept in this browser tab */
    var ME = window.IHB_ME = { name: '', logo: '', color: '' };
    var applyName = function () {
      var n = ME.name, B = window.IHB_BIZ || { name: 'Ironbark Hollow', sub: 'Builders', full: 'Ironbark Hollow Builders', kind: 'builder' };
      if ($('biz-name')) $('biz-name').textContent = n || B.name;
      if ($('biz-sub')) { $('biz-sub').textContent = B.sub; $('biz-sub').hidden = !!n; }
      if ($('biz-foot')) {
        if (n) $('biz-foot').textContent = 'A website preview for ' + n + '.';
        else { $('biz-foot').innerHTML = '<b class="fstrong"></b> is a fictional company.'; $('biz-foot').firstChild.textContent = B.full; }
      }
      if ($('biz-note')) $('biz-note').textContent = n ? 'A preview of what a website for ' + n + ' could look like.' : B.full + ' is a fictional company. This site is a demo of what a ' + B.kind + '\u2019s website can do.';
      $('lk-co').placeholder = B.full;
      document.title = n || B.full;
      if (n && !$('lk-biz').value) $('lk-biz').value = n;
    };
    window.IHB.applyMe = applyName;
    applyName();
    $('lk-co').addEventListener('input', function () { ME.name = this.value.trim().slice(0, 40); applyName(); });
    var lastLogo = '';
    $('lk-logo').addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f || !/^image\//.test(f.type)) return;
      if (lastLogo) URL.revokeObjectURL(lastLogo);
      var u = URL.createObjectURL(f);
      if (!/^blob:[^\s"'<>]+$/.test(u)) return;   // security: only the browser's own blob: link, never page text (CodeQL js/xss-through-dom)
      lastLogo = ME.logo = u;
      var img = $('biz-logo'), svg = document.querySelector('.logo svg');
      if (img) { img.setAttribute('src', u); img.hidden = false; }
      if (svg) svg.style.display = 'none';
    });
    var inkFor = function (hex) {
      var h = hex.replace('#', ''), c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.36 ? '#111111' : '#ffffff';
    };
    var COLOR_VARS = ['--hi', '--hero-btn', '--tick', '--logo-bg', '--band-key'], INK_VARS = ['--hi-ink', '--hero-btn-ink', '--tick-ink', '--logo-fg'];
    var applyColor = function () {
      COLOR_VARS.concat(INK_VARS).forEach(function (v) { html.style.removeProperty(v); });
      if (ME.color) {
        var ink = inkFor(ME.color);
        COLOR_VARS.forEach(function (v) { html.style.setProperty(v, ME.color); });
        INK_VARS.forEach(function (v) { html.style.setProperty(v, ink); });
      }
      if (window.ihbAccent) window.ihbAccent(ME.color || byId(S.look).three.accent);
    };
    $('lk-color').addEventListener('input', function () { ME.color = this.value; applyColor(); });
    $('lk-color-off').addEventListener('click', function () { ME.color = ''; applyColor(); });
    document.addEventListener('ihb:change', function () { if (ME.color) applyColor(); });
    $('lk-me-reset').addEventListener('click', function () {
      ME.name = ''; ME.color = ''; $('lk-co').value = '';
      if (lastLogo) URL.revokeObjectURL(lastLogo);
      lastLogo = ME.logo = '';
      $('lk-logo').value = '';
      var img = $('biz-logo'), svg = document.querySelector('.logo svg');
      if (img) { img.hidden = true; img.removeAttribute('src'); }
      if (svg) svg.style.display = '';
      applyName(); applyColor();
    });

    var summary = function () {
      var look = byId(S.look);
      var lines = [
        'Hi, I\u2019d like a website in this style.',
        '',
        'Business type: ' + bizLabel(),
        'Style: ' + look.name + ' (' + look.mood + ')',
        'See it: ' + linkFor(),
        'Style code: ' + codeFor(),
        ''
      ];
      var n = $('lk-name').value.trim(), bz = $('lk-biz').value.trim() || ((window.IHB_ME || {}).name || ''), c = $('lk-contact').value.trim(), t = $('lk-note').value.trim();
      if (n) lines.push('Name: ' + n);
      if (bz) lines.push('Business: ' + bz);
      if (c) lines.push('Contact: ' + c);
      if (t) lines.push('About my business: ' + t);
      var me = window.IHB_ME || {};
      if (me.color) lines.push('Brand color I tried: ' + me.color);
      if (me.logo) lines.push('I tried my logo in the preview and can send you the file.');
      return lines.join('\n');
    };
    var say = function (text, warn) {
      var m = $('lk-msg');
      m.textContent = text;
      m.className = 'lk-msg' + (warn ? ' warn' : '');
      m.hidden = false;
    };
    var copy = function (text) {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      return new Promise(function (res, rej) {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) { }
        ta.remove(); ok ? res() : rej();
      });
    };

    $('lk-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var text = summary();
      if (SEND.mode === 'email' && SEND.mailParts) {
        var P = SEND.mailParts.map(function (x) { return x.split('').reverse().join(''); });
        var to = P[3] + P[2] + String.fromCharCode(64) + P[1] + '.' + P[0];
        var fallback = ' If it didn\u2019t open, email it to ' + to + '.';
        copy(text).then(function () {
          say('Your email app should open with your choice filled in. Press Send there. It\u2019s also copied, in case you\u2019d rather paste it.' + fallback);
        }, function () {
          say('Your email app should open with your choice filled in. Press Send there.' + fallback);
        });
        location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('I want a website like this: ' + bizLabel() + ', ' + byId(S.look).name + ' style') + '&body=' + encodeURIComponent(text);
      } else if (SEND.mode === 'form' && SEND.formAction) {
        var btn = $('lk-send'); btn.disabled = true;
        fetch(SEND.formAction, {
          method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: codeFor(), style: byId(S.look).name, link: linkFor(),
            name: $('lk-name').value.trim(), business: $('lk-biz').value.trim(), type: bizLabel(), contact: $('lk-contact').value.trim(), note: $('lk-note').value.trim(), _subject: 'Website style: ' + codeFor() })
        }).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          say('Sent. Thanks, your choice is on its way.');
          $('lk-form').reset();
        }).catch(function () {
          say('That didn\u2019t go through. Copy the link above and send it instead.', true);
        }).then(function () { btn.disabled = false; });
      } else {
        copy(text).then(function () {
          say('Copied. Paste it into a text or email to ' + (SEND.recipient || 'us') + '.');
        }, function () {
          say('Your browser blocked copying. Copy the link below and send it instead.', true);
          $('lk-link').focus();
        });
      }
    });
  }
})();
