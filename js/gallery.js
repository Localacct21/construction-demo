/* Styles gallery (styles.html): builds one card per style and the business buttons.
   Kept in its own file so the page can run under a strict content security policy. */
(function () {
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var logo = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect class="lg-bg" width="40" height="40" rx="8"/><path class="lg-fg" d="M7 21 20 10l13 11" fill="none" stroke-width="4" stroke-linejoin="round"/><path class="lg-fg" d="M12 31h16M15 24h10M20 24v7" stroke-width="4"/></svg>';
  var house = function (t) {
    return '<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect class="sky" width="160" height="100"/><rect y="74" width="160" height="26" fill="#6f8f4e"/>' +
      '<rect x="40" y="46" width="80" height="30" fill="' + t.siding + '"/>' +
      '<path d="M34 48 80 22l46 26" fill="' + t.roof + '" stroke="' + t.roof + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="50" y="54" width="10" height="12" fill="#a9cde6" stroke="' + t.trim + '" stroke-width="2"/>' +
      '<rect x="100" y="54" width="10" height="12" fill="#a9cde6" stroke="' + t.trim + '" stroke-width="2"/>' +
      '<rect x="75" y="58" width="10" height="18" fill="' + t.trim + '"/>' +
      '<circle cx="138" cy="62" r="10" fill="#4f7a3a"/><rect x="18" y="30" width="3" height="46" fill="' + t.accent + '"/><rect x="8" y="30" width="26" height="3" fill="' + t.accent + '"/></svg>';
  };
  var biz = (function () { try { var v = new URLSearchParams(location.search).get('biz'); return v && /^[a-z]+$/.test(v) ? v : ''; } catch (e) { return ''; } })();
  var INDS = window.IHB_INDUSTRIES || [];
  var ind = INDS.filter(function (x) { return x.id === biz; })[0] || INDS[0];
  if (ind && ind.id === 'construction') biz = '';
  document.getElementById('g-biz').innerHTML = INDS.map(function (x) {
    var on = x === ind;
    return '<a class="gb' + (on ? ' main' : '') + '" href="styles.html' + (x.id === 'construction' ? '' : '?biz=' + x.id) + '"' + (on ? ' aria-current="page"' : '') + '>' + esc(x.name) + '</a>';
  }).join('');
  document.getElementById('grid').innerHTML = window.IHB_LOOKS.map(function (l, i) {
    var href = 'index.html?' + (biz ? 'biz=' + biz + '&amp;' : '') + 'look=' + l.id;
    return '<article class="card">' +
      '<a class="mock" data-look="' + l.id + '" href="' + href + '" aria-label="Open the ' + esc(l.name) + ' style">' +
        '<div class="m-hdr">' + logo + '<span class="m-name">' + esc(ind ? ind.biz.name : 'Ironbark Hollow') + '</span><span class="m-nav"><i></i><i></i><i></i></span><span class="m-btn">Estimate</span></div>' +
        '<div class="m-hero"><div class="m-copy"><div class="m-h">' + esc(ind ? ind.hero.h1 : '') + '</div><div class="m-p">' + esc(ind ? ind.hero.badge : '') + '</div><span class="m-cta">' + esc(ind ? ind.hero.c1 : 'Start') + '</span></div>' +
        '<div class="m-view">' + house(l.three) + '</div></div>' +
        '<div class="m-tick" aria-hidden="true">' + esc(ind ? ind.ticker.slice(0, 5).join(' \u2726 ') : '') + '</div><div class="m-band"><i style="width:30%"></i><i style="width:55%;margin-left:18%"></i><i style="width:70%;margin-left:28%"></i></div>' +
      '</a>' +
      '<div class="info"><h2>' + esc(l.name) + (i ? '' : ' <small>Original</small>') + '</h2><p>' + esc(l.mood) + '</p>' +
        '<div class="sws" aria-hidden="true">' + l.sw.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</div>' +
        '<div class="fonts">Type: ' + esc(l.fonts) + '</div>' +
        '<div class="acts"><a class="gb" href="' + href + '">Try it</a><a class="gb main" href="' + href + '&amp;pick=1">Choose this style</a></div></div>' +
      '</article>';
  }).join('');
})();
