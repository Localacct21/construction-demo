/* 3D viewer: orbit, walk and guided tour modes, construction stages, mobile and desktop input. */
{
  const root = document.getElementById('viewer');
  const canvas = document.getElementById('scene');
  const hud = document.getElementById('hud-room');
  const help = document.getElementById('hud-help');
  const loading = document.getElementById('viewer-loading');

  const webglOK = () => {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  };

  if (!window.THREE || !window.buildHouse || !webglOK()) {
    root.classList.add('nogl');
    if (loading) loading.remove();
  } else {
    try { start(); } catch (err) {
      console.error(err);
      root.classList.add('nogl');
      if (loading) loading.remove();
    }
  }

  function start() {
    const T = window.THREE;
    const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;

    const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    let pr = Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2);
    renderer.setPixelRatio(pr);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    const scene = new T.Scene();
    scene.background = new T.Color(0xcfe0ec);
    scene.fog = new T.Fog(0xcfe0ec, 40, 110);

    const camera = new T.PerspectiveCamera(55, 1, 0.05, 300);

    scene.add(new T.HemisphereLight(0xe6f1ff, 0x5d7444, 1.6));
    const sun = new T.DirectionalLight(0xfff0d8, 2.6);
    sun.position.set(14, 22, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 70 });
    sun.shadow.bias = -0.0006;
    scene.add(sun);

    const house = window.buildHouse(T);
    house.view = { noun: 'house', orbit: { theta: 0.7, phi: 1.05, r: 26, tx: 0, ty: house.dims.F + 1.2, tz: 0 }, walk: { x: -1.4, z: 10.5, yaw: 0 }, phases: true, roof: true, stops: null };
    let cur = house, G = house.groups, F = house.dims.F;
    const live = [];
    const showScene = sc => {
      live.splice(0).forEach(o => scene.remove(o));
      Object.values(sc.groups).concat(sc.extra || []).forEach(o => { scene.add(o); live.push(o); });
    };
    showScene(house);
    [[-3.4, -2.3, 6], [-3.6, 1.8, 5], [4.2, 2.2, 4], [3.4, -2.3, 3]].forEach(p => {
      const l = new T.PointLight(0xffe3b8, p[2], 7, 2);
      l.position.set(p[0], F + 2.4, p[1]);
      G.finished.add(l);
    });

    /* ---------- state ---------- */
    const S = {
      mode: 'orbit', phase: 'finished', roof: true,
      orbit: { theta: 0.7, phi: 1.05, r: 26, target: new T.Vector3(0, F + 1.2, 0), idle: 0 },
      walk: { x: -1.4, z: 10.5, yaw: 0, pitch: -0.05, eye: 1.65 },
      keys: {}, joy: null, look: null, pinch: null,
      tour: null, lapse: null, grow: []
    };

    /* ---------- resize ---------- */
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = camera.aspect < 0.8 ? 68 : 55;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    resize();

    /* ---------- stages ---------- */
    function setPhase(p, animate) {
      S.phase = p;
      G.foundation.visible = true;
      G.props.visible = p !== 'finished';
      G.framing.visible = p === 'framing';
      G.finished.visible = p === 'finished';
      G.roof.visible = p === 'finished' && (S.roof || S.mode !== 'orbit');
      if (animate && !reduceMotion) {
        const g = p === 'framing' ? [G.framing] : p === 'finished' ? [G.finished, G.roof] : [];
        g.forEach(gr => { gr.scale.y = 0.001; S.grow.push({ g: gr, t: 0 }); });
      }
      root.querySelectorAll('[data-phase]').forEach(b => b.setAttribute('aria-pressed', b.dataset.phase === p));
      syncUI();
    }

    function setMode(m) {
      if (S.lapse && m !== 'orbit') S.lapse = null;
      S.mode = m;
      S.tour = null;
      if (m === 'walk' || m === 'tour') {
        if (S.phase === 'foundation') setPhase('finished');
        if (m === 'tour') startTour();
      }
      if (m === 'orbit') S.orbit.idle = 0;
      canvas.style.touchAction = m === 'orbit' ? 'pan-y' : 'none';
      root.dataset.mode = m;
      root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
      G.roof.visible = S.phase === 'finished' && (S.roof || m !== 'orbit');
      syncUI();
    }

    function syncUI() {
      const noun = cur.view.noun;
      const t = {
        orbit: coarse ? 'Swipe sideways to turn the ' + noun + '. Use + and − to zoom.' : 'Drag to turn the ' + noun + '. Scroll or use + and − to zoom.',
        walk: coarse ? 'Left thumb moves you. Drag on the right side to look around.' : 'W A S D or arrow keys to walk, Shift to hurry, drag to look.',
        tour: 'Sit back. Tap Walk at any time to take over.'
      }[S.mode];
      help.textContent = t;
      root.querySelector('#roof-toggle').hidden = !cur.view.roof;
      root.querySelector('#roof-toggle').setAttribute('aria-pressed', S.roof);
      root.querySelector('#roof-toggle').disabled = S.mode !== 'orbit' || S.phase !== 'finished';
    }

    root.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
    root.querySelectorAll('[data-phase]').forEach(b => b.addEventListener('click', () => { S.lapse = null; setPhase(b.dataset.phase, true); }));
    root.querySelector('#roof-toggle').addEventListener('click', () => { S.roof = !S.roof; setPhase(S.phase); });
    root.querySelector('#zoom-in').addEventListener('click', () => { S.orbit.r = Math.max(2.5, S.orbit.r * 0.82); S.intro = null; S.orbit.idle = 0; });
    root.querySelector('#zoom-out').addEventListener('click', () => { S.orbit.r = Math.min(60, S.orbit.r * 1.22); S.intro = null; S.orbit.idle = 0; });
    root.querySelector('#timelapse').addEventListener('click', () => {
      setMode('orbit');
      S.lapse = { t: 0, step: 0 };
      setPhase('foundation', true);
    });

    /* expand: real fullscreen where the browser allows it, a fixed overlay everywhere else (iPhone) */
    const expandBtn = root.querySelector('#expand');
    const setExpanded = on => {
      root.classList.toggle('max', on);
      document.documentElement.classList.toggle('viewer-max', on);
      expandBtn.setAttribute('aria-pressed', on);
      expandBtn.textContent = on ? 'Close' : 'Expand';
      setTimeout(resize, 60);
    };
    expandBtn.addEventListener('click', () => {
      const on = !root.classList.contains('max');
      setExpanded(on);
      try {
        if (on && root.requestFullscreen) root.requestFullscreen().catch(() => {});
        else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
      } catch (e) { /* overlay already shown */ }
    });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && root.classList.contains('max')) setExpanded(false); });
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('max')) setExpanded(false); });

    /* ---------- pointer input ---------- */
    const joyEl = root.querySelector('.joy'), knob = root.querySelector('.joy i');
    const pts = new Map();
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
      const r = canvas.getBoundingClientRect();
      const lx = e.clientX - r.left;
      const p = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, type: e.pointerType, role: 'look' };
      if (S.mode === 'tour' && e.pointerType !== 'mouse') { /* touching during a tour does nothing */ }
      if (S.mode === 'walk' && e.pointerType !== 'mouse' && lx < r.width * 0.45 && !S.joy) {
        p.role = 'joy';
        S.joy = { id: e.pointerId, cx: e.clientX, cy: e.clientY, dx: 0, dy: 0 };
        joyEl.style.left = lx + 'px'; joyEl.style.top = (e.clientY - r.top) + 'px';
        joyEl.hidden = false; knob.style.transform = 'translate(-50%,-50%)';
      }
      pts.set(e.pointerId, p);
      S.orbit.idle = 0;
      S.intro = null;
      if (pts.size === 2 && S.mode === 'orbit') {
        const [a, b] = [...pts.values()];
        S.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), r: S.orbit.r };
      }
    });
    canvas.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (S.mode === 'orbit') {
        if (S.pinch && pts.size === 2) {
          const [a, b] = [...pts.values()];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          S.orbit.r = Math.min(60, Math.max(2.5, S.pinch.r * S.pinch.d / Math.max(d, 1)));
          return;
        }
        S.orbit.theta -= dx * 0.008;
        if (p.type === 'mouse' || pts.size === 1 && p.type === 'pen') S.orbit.phi = Math.min(1.45, Math.max(0.25, S.orbit.phi - dy * 0.006));
      } else if (S.mode === 'walk') {
        if (p.role === 'joy' && S.joy) {
          let jx = e.clientX - S.joy.cx, jy = e.clientY - S.joy.cy;
          const len = Math.hypot(jx, jy), max = 46;
          if (len > max) { jx *= max / len; jy *= max / len; }
          S.joy.dx = jx / max; S.joy.dy = jy / max;
          knob.style.transform = `translate(calc(-50% + ${jx}px), calc(-50% + ${jy}px))`;
        } else {
          const k = p.type === 'mouse' ? 0.0045 : 0.006;
          S.walk.yaw -= dx * k;
          S.walk.pitch = Math.min(1.1, Math.max(-1.1, S.walk.pitch - dy * k));
        }
      }
    });
    const end = e => {
      const p = pts.get(e.pointerId);
      pts.delete(e.pointerId);
      if (pts.size < 2) S.pinch = null;
      if (p && p.role === 'joy') { S.joy = null; joyEl.hidden = true; }
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => canvas.addEventListener(t, end));
    canvas.addEventListener('wheel', e => {
      if (S.mode !== 'orbit') return;
      e.preventDefault();
      S.intro = null;
      S.orbit.r = Math.min(60, Math.max(2.5, S.orbit.r * (1 + Math.sign(e.deltaY) * 0.1)));
      S.orbit.idle = 0;
    }, { passive: false });
    canvas.addEventListener('contextmenu', e => e.preventDefault());

    /* keyboard: only while walking and the viewer is on screen */
    let onScreen = true;
    const keyMap = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 'run', ShiftRight: 'run', KeyQ: 'tl', KeyE: 'tr' };
    const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };
    window.addEventListener('keydown', e => {
      if (typing() || !onScreen) return;
      const k = keyMap[e.code];
      if (!k) return;
      if (S.mode !== 'walk') { if (S.mode === 'tour' && k !== 'run') setMode('walk'); else return; }
      S.keys[k] = true;
      if (/^Arrow/.test(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', e => { const k = keyMap[e.code]; if (k) S.keys[k] = false; });
    window.addEventListener('blur', () => { S.keys = {}; });

    /* ---------- walking and collisions ---------- */
    const R = 0.26;
    const hits = (x, z) => {
      if (S.phase === 'foundation') return false;
      return cur.colliders.some(c => (c.kind === 'wall' || S.phase === 'finished') &&
        x + R > c.minX && x - R < c.maxX && z + R > c.minZ && z - R < c.maxZ);
    };
    function move(dt) {
      const k = S.keys, w = S.walk;
      let f = (k.f ? 1 : 0) - (k.b ? 1 : 0), s = (k.r ? 1 : 0) - (k.l ? 1 : 0);
      if (k.tl) w.yaw += dt * 1.8;
      if (k.tr) w.yaw -= dt * 1.8;
      if (S.joy) { f = -S.joy.dy; s = S.joy.dx; }
      const len = Math.hypot(f, s);
      if (len > 1) { f /= len; s /= len; }
      const sp = (k.run ? 3.6 : 2.1) * dt;
      const sx = Math.sin(w.yaw), cz = Math.cos(w.yaw);
      const mx = (-sx * f + cz * s) * sp, mz = (-cz * f - sx * s) * sp;
      if (mx && !hits(w.x + mx, w.z)) w.x += mx;
      if (mz && !hits(w.x, w.z + mz)) w.z += mz;
      w.x = Math.max(-24, Math.min(24, w.x)); w.z = Math.max(-24, Math.min(24, w.z));
    }

    /* ---------- guided tour ---------- */
    const HOUSE_STOPS = [
      { p: [-1.4, 10.5], l: [-1.4, 0], name: 'Front walk' },
      { p: [-1.4, 3.7], l: [-3.6, 1.6] },
      { p: [-2.45, 1.0], l: [-3.6, -3.4] },
      { p: [-2.45, -1.4], l: [-5.6, -4.2] },
      { p: [0.0, -1.75], l: [0.6, -1.0] },
      { p: [0.35, -1.05], l: [3.0, -1.05] },
      { p: [1.0, -1.05], l: [4.0, -2.4] },
      { p: [2.6, -1.7], l: [5.2, -3.9] },
      { p: [1.0, -1.05], l: [0.35, 1.5] },
      { p: [0.35, -1.05], l: [0.35, 2.0] },
      { p: [0.35, 1.05], l: [3.0, 1.05] },
      { p: [1.0, 1.05], l: [4.0, 2.0] },
      { p: [2.4, 1.6], l: [5.6, 2.4] },
      { p: [1.0, 1.05], l: [0.2, -2.0] },
      { p: [0.35, 1.05], l: [0.3, -2.0] },
      { p: [0.35, 0.2], l: [0.2, -3.0] },
      { p: [0.2, -2.2], l: [-0.1, -6] },
      { p: [-0.1, -7.2], l: [-0.1, 0] }
    ];
    let stops = HOUSE_STOPS;
    function startTour() {
      const w = S.walk; w.x = stops[0].p[0]; w.z = stops[0].p[1];
      w.yaw = Math.atan2(-(stops[0].l[0] - w.x), -(stops[0].l[1] - w.z)); w.pitch = -0.05;
      S.tour = { i: 0, t: 0, dwell: 1.2 };
    }
    function stepTour(dt) {
      const tr = S.tour, w = S.walk;
      if (!tr) return;
      if (tr.dwell > 0) { tr.dwell -= dt; } else {
        const b = stops[tr.i + 1];
        if (!b) { setMode('walk'); return; }
        const dx = b.p[0] - w.x, dz = b.p[1] - w.z, d = Math.hypot(dx, dz), st = 1.15 * dt;
        if (d <= st) { w.x = b.p[0]; w.z = b.p[1]; tr.i++; tr.dwell = 1.4; }
        else { w.x += dx / d * st; w.z += dz / d * st; }
      }
      const tgt = stops[Math.min(tr.i + (tr.dwell > 0 ? 0 : 1), stops.length - 1)];
      const want = Math.atan2(-(tgt.l[0] - w.x), -(tgt.l[1] - w.z));
      let dy = want - w.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      w.yaw += dy * Math.min(1, dt * 2.2);
      w.pitch += (-0.06 - w.pitch) * Math.min(1, dt * 2);
      const bar = root.querySelector('.tour-bar i');
      if (bar) bar.style.width = ((tr.i + (tr.dwell > 0 ? 0 : 0.5)) / (stops.length - 1) * 100) + '%';
    }

    /* ---------- loop ---------- */
    const clock = new T.Clock();
    const look = new T.Vector3();
    let frames = 0, slowT = 0, acc = 0, lastRoom = '';
    function frame() {
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!onScreen || document.hidden) return;

      S.grow = S.grow.filter(gr => {
        gr.t += dt / 1.1;
        const e = Math.min(1, gr.t), k = 1 - Math.pow(1 - e, 3);
        gr.g.scale.y = Math.max(0.001, k);
        return e < 1;
      });
      if (S.lapse) {
        S.lapse.t += dt;
        if (S.lapse.step === 0 && S.lapse.t > 2.4) { S.lapse.step = 1; setPhase('framing', true); }
        else if (S.lapse.step === 1 && S.lapse.t > 4.8) { S.lapse.step = 2; setPhase('finished', true); }
        else if (S.lapse.step === 2 && S.lapse.t > 6.5) S.lapse = null;
      }
      if (cur.tick && !reduceMotion) cur.tick(dt, clock.elapsedTime);
      if (G.props.visible && !reduceMotion && cur.jib) cur.jib.rotation.y = Math.sin(clock.elapsedTime * 0.15) * 0.9 + 0.6;

      if (S.mode === 'orbit') {
        const o = S.orbit;
        if (S.intro) {
          /* opening camera move: start close on one detail, then pull back to the whole scene */
          const it = S.intro; it.t += dt;
          const k = Math.min(1, Math.max(0, (it.t - it.delay) / it.dur)), e = k * k * (3 - 2 * k);
          const L = (a, b) => a + (b - a) * e;
          o.theta = L(it.from.theta, it.to.theta); o.phi = L(it.from.phi, it.to.phi); o.r = L(it.from.r, it.to.r);
          o.target.set(L(it.from.tx, it.to.tx), L(it.from.ty, it.to.ty), L(it.from.tz, it.to.tz));
          o.idle = 0;
          if (k >= 1) S.intro = null;
        }
        o.idle += dt;
        if ((o.idle > 3 || S.lapse) && !reduceMotion && !pts.size) o.theta += dt * (S.lapse ? 0.35 : 0.12);
        camera.position.set(
          o.target.x + o.r * Math.sin(o.phi) * Math.sin(o.theta),
          o.target.y + o.r * Math.cos(o.phi),
          o.target.z + o.r * Math.sin(o.phi) * Math.cos(o.theta));
        camera.lookAt(o.target);
        if (lastRoom) { hud.hidden = true; lastRoom = ''; }
      } else {
        if (S.mode === 'walk') move(dt); else stepTour(dt);
        const w = S.walk;
        const targetY = (cur.onSlab(w.x, w.z) ? F : 0) + w.eye;
        camera.position.x = w.x; camera.position.z = w.z;
        camera.position.y += (targetY - camera.position.y) * Math.min(1, dt * 10);
        if (Math.abs(targetY - camera.position.y) > 2) camera.position.y = targetY;
        look.set(w.x - Math.sin(w.yaw) * Math.cos(w.pitch), camera.position.y + Math.sin(w.pitch), w.z - Math.cos(w.yaw) * Math.cos(w.pitch));
        camera.lookAt(look);
        const room = cur.roomAt(w.x, w.z);
        if (room !== lastRoom) { hud.textContent = room; hud.hidden = false; lastRoom = room; }
      }

      renderer.render(scene, camera);

      // adapt to slow devices: lower resolution first, then drop shadows
      frames++; acc += dt;
      if (acc > 2) {
        const fps = frames / acc;
        if (fps < 28) slowT++; else slowT = 0;
        if (slowT >= 1 && pr > 1) { pr = 1; renderer.setPixelRatio(1); resize(); slowT = 0; }
        else if (slowT >= 2 && renderer.shadowMap.enabled) {
          renderer.shadowMap.enabled = false;
          scene.traverse(m => { if (m.material) m.material.needsUpdate = true; });
          slowT = 0;
        }
        frames = 0; acc = 0;
      }
    }
    renderer.setAnimationLoop(frame);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { onScreen = es[0].isIntersecting || root.classList.contains('max'); if (onScreen) clock.getDelta(); }, { threshold: 0.05 });
      io.observe(root);
    }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('nogl'); });

    /* looks from the style menu: sky, fog, accent and the look's own house colors (or a project's) */
    const setHouse = pal => {
      house.mats.siding.color.set(pal.siding);
      house.mats.roof.color.set(pal.roof);
      house.mats.trim.color.set(pal.trim);
    };
    const applyLook = (id, pal) => {
      const L = (window.IHB_LOOKS || []).find(l => l.id === id);
      if (!L) return;
      const t = L.three;
      scene.background.set(t.sky);
      scene.fog.color.set(t.sky);
      house.mats.orange.color.set(t.accent);
      if (cur.mats && cur.mats.orange) cur.mats.orange.color.set(t.accent);
      setHouse(pal || t);
    };
    window.ihbLook = applyLook;
    window.ihbAccent = c => { house.mats.orange.color.set(c); if (cur.mats && cur.mats.orange) cur.mats.orange.color.set(c); };

    /* business types: each gets its own scene, built the first time it is shown */
    const built = { house };
    window.ihbScene = id => {
      const make = window.IHB_SCENES && window.IHB_SCENES[id];
      const next = built[id] || (id === 'house' ? house : make ? (built[id] = make(T, house)) : null);
      if (!next || next === cur) return;
      cur = next; G = cur.groups; F = cur.dims.F || 0;
      stops = cur.view.stops || HOUSE_STOPS;
      showScene(cur);
      const v = cur.view;
      Object.assign(S.orbit, { theta: v.orbit.theta, phi: v.orbit.phi, r: v.orbit.r, idle: 0 });
      S.orbit.target.set(v.orbit.tx, v.orbit.ty, v.orbit.tz);
      S.roof = true;
      S.intro = null;
      if (v.intro && !reduceMotion) {
        const f = v.intro.from;
        S.intro = { t: 0, delay: v.intro.delay || 1, dur: v.intro.dur || 4.5, from: f, to: v.orbit };
        Object.assign(S.orbit, { theta: f.theta, phi: f.phi, r: f.r });
        S.orbit.target.set(f.tx, f.ty, f.tz);
      }
      if (cur.reset) cur.reset();
      Object.assign(S.walk, { x: v.walk.x, z: v.walk.z, yaw: v.walk.yaw, pitch: -0.05 });
      S.lapse = null; S.grow = [];
      Object.values(G).forEach(gr => { gr.scale.y = 1; });
      const hi = getComputedStyle(document.documentElement).getPropertyValue('--hi').trim();
      if (hi && cur.mats && cur.mats.orange) { try { cur.mats.orange.color.set(hi); } catch (e) { } }
      setPhase('finished');
      setMode('orbit');
    };
    applyLook(document.documentElement.getAttribute('data-look'));

    /* palettes from the projects section */
    window.ihbPalette = pal => {
      setHouse(pal);
      setMode('orbit'); setPhase('finished', true);
      S.orbit.theta = 0.7; S.orbit.r = 24; S.orbit.idle = 0;
    };

    setPhase('finished');
    setMode('orbit');
    if (loading) loading.remove();
    root.classList.add('ready');
  }
}
