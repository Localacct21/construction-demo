/* Procedural demo house for the walkthrough.
   Builds the site, foundation, framing and finished stages as separate groups.
   Units are metres. Works in the browser (global THREE) and in Node for tests. */
(function (g) {
  function build(THREE) {
    const W = 12, D = 9, H = 2.8, F = 0.3;            // footprint, wall height, slab height
    const x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
    const RH = 1.7, OV = 0.45;                          // roof rise and overhang

    const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0 }, o || {}));
    const mats = {
      grass: M(0x6f8f4e), dirt: M(0x8a7458), slab: M(0xbdb9b1), siding: M(0xe6e1d6), interior: M(0xf3f1ec),
      floor: M(0xb88a5c, { roughness: 0.6 }), roof: M(0x2f353a, { roughness: 0.45, metalness: 0.35 }),
      ceiling: M(0xf6f4ef), stud: M(0xd9b27c), glass: M(0xa9cde6, { transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.2 }),
      trim: M(0x2a2e33, { roughness: 0.5 }), counter: M(0xeceae6, { roughness: 0.25 }), cabinet: M(0x34404a, { roughness: 0.6 }),
      wood: M(0x8a5a3c, { roughness: 0.6 }), fabric: M(0x7b8794), linen: M(0xf4f2ee), rug: M(0xc9b9a0), tile: M(0xdfe3e6, { roughness: 0.4 }),
      steel: M(0x8b9096, { roughness: 0.4, metalness: 0.6 }), orange: M(0xff5a1f, { roughness: 0.6 }), crane: M(0xf2b705, { roughness: 0.6 }),
      drive: M(0x9a968e), asphalt: M(0x3a3d40), leaf: M(0x4f7a3a), bark: M(0x5b4130), blue: M(0x2b6cb0),
      lamp: new THREE.MeshBasicMaterial({ color: 0xfff1c9 })
    };

    const groups = {};
    ['site', 'props', 'foundation', 'framing', 'finished', 'roof'].forEach(k => { groups[k] = new THREE.Group(); groups[k].name = k; });
    const colliders = [];

    function box(w, h, d, mat, x, y, z, parent, cast) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast !== false; m.receiveShadow = true;
      parent.add(m);
      return m;
    }
    function cyl(r, h, mat, x, y, z, parent, seg) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 12), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
      parent.add(m); return m;
    }

    /* ---------- walls ----------
       axis 'x': wall runs along x at z = fixed. axis 'z': runs along z at x = fixed.
       openings: { s, e, b, t, glass } in wall-local coordinates (b = 0 means a doorway). */
    const walls = [
      { axis: 'x', fixed: z1, from: x0, to: x1, out: 1, ext: true, open: [
        { s: -5.2, e: -2.8, b: 0.6, t: 2.3, glass: true }, { s: -1.9, e: -0.9, b: 0, t: 2.2 }, { s: 2.2, e: 4.8, b: 0.9, t: 2.2, glass: true }] },
      { axis: 'x', fixed: z0, from: x0, to: x1, out: -1, ext: true, open: [
        { s: -4.2, e: -2.4, b: 1.1, t: 2.1, glass: true }, { s: -1.0, e: 0.8, b: 0, t: 2.3 }, { s: 3.8, e: 5.0, b: 1.5, t: 2.1, glass: true }] },
      { axis: 'z', fixed: x0, from: z0, to: z1, out: -1, ext: true, open: [{ s: -1.2, e: 2.2, b: 0.5, t: 2.4, glass: true }] },
      { axis: 'z', fixed: x1, from: z0, to: z1, out: 1, ext: true, open: [{ s: 1.4, e: 3.4, b: 0.9, t: 2.2, glass: true }, { s: -3.4, e: -2.4, b: 1.4, t: 2.1, glass: true }] },
      { axis: 'z', fixed: 1, from: z0, to: z1, out: 0, ext: false, open: [{ s: 0.6, e: 1.5, b: 0, t: 2.1 }, { s: -1.5, e: -0.6, b: 0, t: 2.1 }] },
      { axis: 'x', fixed: 0, from: 1, to: x1, out: 0, ext: false, open: [] }
    ];

    function placeBox(wl, a, b, y0, y1, th, off, mat, parent) {
      const len = b - a, c = (a + b) / 2, h = y1 - y0, y = F + (y0 + y1) / 2;
      if (len <= 0.001 || h <= 0.001) return;
      if (wl.axis === 'x') box(len, h, th, mat, c, y, wl.fixed + off, parent);
      else box(th, h, len, mat, wl.fixed + off, y, c, parent);
    }

    walls.forEach(wl => {
      const layers = wl.ext
        ? [{ mat: mats.siding, off: 0.05 * wl.out, th: 0.1 }, { mat: mats.interior, off: -0.05 * wl.out, th: 0.1 }]
        : [{ mat: mats.interior, off: 0, th: 0.14 }];
      const ops = wl.open.slice().sort((p, q) => p.s - q.s);
      layers.forEach(L => {
        let cur = wl.from;
        ops.forEach(o => {
          placeBox(wl, cur, o.s, 0, H, L.th, L.off, L.mat, groups.finished);
          if (o.b > 0) placeBox(wl, o.s, o.e, 0, o.b, L.th, L.off, L.mat, groups.finished);
          placeBox(wl, o.s, o.e, o.t, H, L.th, L.off, L.mat, groups.finished);
          cur = o.e;
        });
        placeBox(wl, cur, wl.to, 0, H, L.th, L.off, L.mat, groups.finished);
      });
      ops.forEach(o => {
        if (o.glass) {
          placeBox(wl, o.s, o.e, o.b, o.t, 0.03, 0, mats.glass, groups.finished);
          // window frame
          placeBox(wl, o.s, o.e, o.b - 0.05, o.b, 0.22, 0, mats.trim, groups.finished);
          placeBox(wl, o.s, o.e, o.t, o.t + 0.05, 0.22, 0, mats.trim, groups.finished);
        } else {
          placeBox(wl, o.s - 0.05, o.s, 0, o.t, 0.22, 0, mats.trim, groups.finished);
          placeBox(wl, o.e, o.e + 0.05, 0, o.t, 0.22, 0, mats.trim, groups.finished);
        }
      });
      // colliders: whole wall minus doorways
      let cur = wl.from;
      const half = 0.12;
      const addCol = (a, b) => {
        if (b - a < 0.01) return;
        if (wl.axis === 'x') colliders.push({ minX: a, maxX: b, minZ: wl.fixed - half, maxZ: wl.fixed + half, kind: 'wall' });
        else colliders.push({ minX: wl.fixed - half, maxX: wl.fixed + half, minZ: a, maxZ: b, kind: 'wall' });
      };
      ops.filter(o => o.b === 0).forEach(o => { addCol(cur, o.s); cur = o.e; });
      addCol(cur, wl.to);

      // ---------- framing: studs, plates, headers ----------
      const studs = [];
      const sp = 0.406;
      for (let p = wl.from + 0.02; p <= wl.to - 0.01; p += sp) {
        const o = ops.find(q => p > q.s && p < q.e);
        if (!o) studs.push([p, 0, H]);
        else { if (o.b > 0) studs.push([p, 0, o.b]); studs.push([p, o.t, H]); }
      }
      ops.forEach(o => { studs.push([o.s, 0, H], [o.e, 0, H]); });
      studs.push([wl.to - 0.02, 0, H]);
      const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mats.stud, studs.length);
      const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3();
      studs.forEach((st, i) => {
        const h = st[2] - st[1], y = F + (st[1] + st[2]) / 2;
        if (wl.axis === 'x') { p3.set(st[0], y, wl.fixed); s3.set(0.045, h, 0.09); }
        else { p3.set(wl.fixed, y, st[0]); s3.set(0.09, h, 0.045); }
        m4.compose(p3, q4, s3); inst.setMatrixAt(i, m4);
      });
      inst.castShadow = true; inst.receiveShadow = true; inst.frustumCulled = false;
      groups.framing.add(inst);
      // plates
      let cur2 = wl.from;
      ops.filter(o => o.b === 0).forEach(o => { placeBox(wl, cur2, o.s, 0, 0.045, 0.09, 0, mats.stud, groups.framing); cur2 = o.e; });
      placeBox(wl, cur2, wl.to, 0, 0.045, 0.09, 0, mats.stud, groups.framing);
      placeBox(wl, wl.from, wl.to, H - 0.09, H, 0.09, 0, mats.stud, groups.framing);
      ops.forEach(o => {
        placeBox(wl, o.s, o.e, o.t, o.t + 0.2, 0.09, 0, mats.stud, groups.framing);
        if (o.b > 0) placeBox(wl, o.s, o.e, o.b - 0.045, o.b, 0.09, 0, mats.stud, groups.framing);
      });
    });

    /* ---------- foundation ---------- */
    box(W + 0.4, F, D + 0.4, mats.slab, 0, F / 2, 0, groups.foundation);
    box(1.6, F, 0.9, mats.slab, -1.4, F / 2, z1 + 0.65, groups.foundation);        // front stoop
    [[-3.6, -4.1], [-3.2, -2.3], [3.3, -4.1], [5.0, -3.9], [5.4, -1.1]].forEach(p => {
      cyl(0.05, 0.35, mats.orange, p[0], F + 0.17, p[1], groups.foundation, 8);      // plumbing stubs
    });
    box(W + 3, 0.04, D + 3, mats.dirt, 0, 0.02, 0, groups.props, false);             // disturbed soil while building

    /* ---------- roof ---------- */
    const a = Math.atan(RH / (D / 2));
    const run = D / 2 + OV;
    const L = run / Math.cos(a);
    const eaveY = F + H - OV * Math.tan(a);
    [1, -1].forEach(sgn => {
      const cz = sgn * run / 2, cy = (eaveY + F + H + RH) / 2;
      const top = box(W + 2 * OV, 0.12, L + 0.08, mats.roof, 0, cy + 0.07, cz, groups.roof);
      top.rotation.x = sgn * a;
      const under = box(W, 0.02, L - OV / Math.cos(a), mats.ceiling, 0, cy - 0.02 + sgn * 0, cz - sgn * OV / 2, groups.roof, false);
      under.rotation.x = sgn * a;
      under.position.y = (F + H + F + H + RH) / 2 - 0.02;
      under.position.z = sgn * (D / 4);
      // framing rafters
      for (let x = x0; x <= x1 + 0.001; x += 0.61) {
        const r = box(0.045, 0.14, L, mats.stud, x, cy, cz, groups.framing);
        r.rotation.x = sgn * a;
      }
    });
    box(W + 2 * OV, 0.14, 0.18, mats.trim, 0, F + H + RH + 0.04, 0, groups.roof);    // ridge cap
    for (let x = x0; x <= x1 + 0.001; x += 0.61) box(0.045, 0.14, D, mats.stud, x, F + H + 0.07, 0, groups.framing); // ceiling joists
    box(W, 0.2, 0.045, mats.stud, 0, F + H + RH - 0.1, 0, groups.framing);           // ridge board
    const tri = new THREE.Shape();
    tri.moveTo(-D / 2 - 0.1, 0); tri.lineTo(D / 2 + 0.1, 0); tri.lineTo(0, RH); tri.lineTo(-D / 2 - 0.1, 0);
    const triGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.2, bevelEnabled: false });
    [[x1 + 0.1], [x0 + 0.1]].forEach(p => {
      const gm = new THREE.Mesh(triGeo, mats.siding);
      gm.rotation.y = -Math.PI / 2; gm.position.set(p[0], F + H, 0);
      gm.castShadow = true; gm.receiveShadow = true; groups.roof.add(gm);
    });

    /* ---------- finished interior ---------- */
    const fin = groups.finished;
    box(W - 0.2, 0.04, D - 0.2, mats.floor, 0, F + 0.02, 0, fin, false);
    box(4.86, 0.01, 4.4, mats.tile, 3.5, F + 0.045, -2.27, fin, false);
    // kitchen
    box(4.4, 0.9, 0.6, mats.cabinet, -3.6, F + 0.45, -4.1, fin);
    box(4.5, 0.04, 0.66, mats.counter, -3.6, F + 0.92, -4.08, fin);
    box(2.2, 0.9, 1.0, mats.cabinet, -3.4, F + 0.45, -2.3, fin);
    box(2.4, 0.05, 1.15, mats.counter, -3.4, F + 0.93, -2.3, fin);
    [-4.1, -3.4, -2.7].forEach(x => { cyl(0.17, 0.05, mats.wood, x, F + 0.7, -1.55, fin); cyl(0.02, 0.68, mats.steel, x, F + 0.34, -1.55, fin, 6); });
    [-4.0, -2.8].forEach(x => { cyl(0.008, 0.9, mats.trim, x, F + 2.35, -2.3, fin, 4); const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), mats.lamp); s.position.set(x, F + 1.85, -2.3); fin.add(s); });
    colliders.push({ minX: -5.85, maxX: -1.35, minZ: -4.45, maxZ: -3.75, kind: 'furn' }, { minX: -4.55, maxX: -2.25, minZ: -2.85, maxZ: -1.75, kind: 'furn' });
    // dining
    box(1.8, 0.05, 0.9, mats.wood, -1.1, F + 0.75, -0.5, fin);
    [[-1.9, -0.85], [-0.3, -0.85], [-1.9, -0.15], [-0.3, -0.15]].forEach(p => box(0.05, 0.73, 0.05, mats.wood, p[0], F + 0.37, p[1], fin));
    [[-1.6, -1.15], [-0.6, -1.15], [-1.6, 0.15], [-0.6, 0.15]].forEach(p => { box(0.45, 0.05, 0.45, mats.fabric, p[0], F + 0.46, p[1], fin); box(0.45, 0.45, 0.05, mats.fabric, p[0], F + 0.7, p[1] + (p[1] < -0.5 ? -0.2 : 0.2), fin); });
    colliders.push({ minX: -2.05, maxX: -0.15, minZ: -1.0, maxZ: 0.0, kind: 'furn' });
    // living
    box(3.0, 0.01, 2.2, mats.rug, -3.6, F + 0.05, 2.0, fin, false);
    box(2.4, 0.42, 0.9, mats.fabric, -3.6, F + 0.25, 2.95, fin);
    box(2.4, 0.5, 0.2, mats.fabric, -3.6, F + 0.65, 3.32, fin);
    [-4.75, -2.45].forEach(x => box(0.18, 0.62, 0.9, mats.fabric, x, F + 0.35, 2.95, fin));
    box(1.1, 0.05, 0.6, mats.wood, -3.6, F + 0.42, 1.7, fin);
    box(1.0, 0.36, 0.5, mats.wood, -3.6, F + 0.2, 1.7, fin);
    box(2.0, 0.5, 0.4, mats.cabinet, -3.9, F + 0.25, 0.35, fin);
    box(1.4, 0.8, 0.05, mats.trim, -3.9, F + 0.95, 0.35, fin);
    colliders.push({ minX: -4.85, maxX: -2.35, minZ: 2.5, maxZ: 3.45, kind: 'furn' }, { minX: -4.9, maxX: -2.9, minZ: 0.15, maxZ: 0.55, kind: 'furn' });
    // bedroom
    box(2.4, 0.01, 2.0, mats.rug, 4.2, F + 0.05, 2.2, fin, false);
    box(2.1, 0.5, 1.6, mats.linen, 4.8, F + 0.27, 2.2, fin);
    box(0.7, 0.14, 1.5, mats.fabric, 5.4, F + 0.58, 2.2, fin);
    box(0.08, 1.1, 1.8, mats.wood, 5.86, F + 0.55, 2.2, fin);
    [1.05, 3.35].forEach(z => box(0.45, 0.5, 0.4, mats.wood, 5.6, F + 0.25, z, fin));
    colliders.push({ minX: 3.7, maxX: 5.9, minZ: 1.35, maxZ: 3.05, kind: 'furn' });
    // bath
    box(1.7, 0.55, 0.8, mats.linen, 5.0, F + 0.28, -3.95, fin);
    box(1.2, 0.85, 0.5, mats.wood, 2.6, F + 0.43, -4.15, fin);
    box(1.25, 0.04, 0.55, mats.counter, 2.6, F + 0.87, -4.15, fin);
    box(0.9, 0.8, 0.03, mats.glass, 2.6, F + 1.55, -4.33, fin);
    box(0.4, 0.4, 0.6, mats.linen, 5.55, F + 0.2, -1.0, fin);
    colliders.push({ minX: 4.1, maxX: 5.9, minZ: -4.4, maxZ: -3.5, kind: 'furn' }, { minX: 1.95, maxX: 3.25, minZ: -4.45, maxZ: -3.85, kind: 'furn' });
    // back patio
    box(4.0, 0.22, 2.6, mats.slab, -0.1, 0.11, z0 - 1.4, fin);

    /* ---------- site (always shown) ---------- */
    const site = groups.site;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), mats.grass);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; site.add(ground);
    box(1.4, 0.03, 9.5, mats.drive, -1.4, 0.015, z1 + 5.6, site, false);
    box(120, 0.03, 7, mats.asphalt, 0, 0.016, z1 + 13.8, site, false);
    [[-12, -9, 1.2], [-15, 2, 1.0], [11, -12, 1.4], [15, 4, 1.1], [-9, -15, 1.3], [4, -16, 1.0], [18, -6, 1.2], [-18, -8, 1.1]].forEach(t => {
      cyl(0.18 * t[2], 1.6 * t[2], mats.bark, t[0], 0.8 * t[2], t[1], site, 8);
      const c = new THREE.Mesh(new THREE.ConeGeometry(1.4 * t[2], 3.6 * t[2], 10), mats.leaf);
      c.position.set(t[0], 3.2 * t[2], t[1]); c.castShadow = true; site.add(c);
    });
    box(0.08, 1.1, 0.08, mats.trim, 2.5, 0.55, z1 + 10, site);
    box(0.25, 0.25, 0.45, mats.trim, 2.5, 1.2, z1 + 10, site);

    /* ---------- construction props (foundation and framing) ---------- */
    const props = groups.props;
    // safety fence
    const fx = 9.5, fz0 = -8, fz1 = 9;
    const fence = (ax, az, bx, bz) => {
      const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 2.5));
      for (let i = 0; i <= n; i++) { const t = i / n; box(0.06, 1.2, 0.06, mats.trim, ax + (bx - ax) * t, 0.6, az + (bz - az) * t, props); }
      const m = box(len, 1.0, 0.02, mats.orange, (ax + bx) / 2, 0.6, (az + bz) / 2, props);
      m.rotation.y = -Math.atan2(bz - az, bx - ax); m.material = mats.orange;
    };
    fence(-fx, fz0, fx, fz0); fence(-fx, fz0, -fx, fz1); fence(fx, fz0, fx, fz1);
    fence(-fx, fz1, -2.6, fz1); fence(-0.2, fz1, fx, fz1);
    // tower crane
    const crane = new THREE.Group(); crane.position.set(8, 0, -6.5); props.add(crane);
    box(1.6, 0.6, 1.6, mats.slab, 0, 0.3, 0, crane);
    for (let i = 0; i < 4; i++) box(0.9, 4, 0.9, mats.crane, 0, 0.6 + 2 + i * 4, 0, crane);
    const jib = new THREE.Group(); jib.position.y = 16.8; crane.add(jib);
    box(1.2, 1.0, 1.2, mats.crane, 0, 0.3, 0, jib);
    box(17, 0.55, 0.55, mats.crane, -7.5, 0.6, 0, jib);
    box(5, 0.55, 0.55, mats.crane, 3, 0.6, 0, jib);
    box(1.8, 1.4, 1.2, mats.slab, 5.0, 0.0, 0, jib);
    box(0.9, 0.9, 0.9, mats.blue, 0.9, -0.3, 0.8, jib);
    cyl(0.02, 6, mats.trim, -12, -2.4, 0, jib, 4);
    box(0.6, 0.3, 0.6, mats.orange, -12, -5.5, 0, jib);
    // lumber, toilet, sign
    for (let i = 0; i < 6; i++) box(2.4, 0.1, 1.1, mats.stud, -7.5, 0.1 + i * 0.11, -6.6, props);
    box(1.1, 2.2, 1.1, mats.blue, 7.6, 1.1, 7.2, props);
    const sign = new THREE.Group(); sign.position.set(4.5, 0, z1 + 4.3); props.add(sign);
    box(0.1, 1.4, 0.1, mats.trim, -0.9, 0.7, 0, sign); box(0.1, 1.4, 0.1, mats.trim, 0.9, 0.7, 0, sign);
    const board = box(2.2, 1.1, 0.06, mats.linen, 0, 1.8, 0, sign);
    if (typeof document !== 'undefined' && document.createElement) {
      try {
        const c = document.createElement('canvas'); c.width = 512; c.height = 256;
        const x = c.getContext('2d');
        x.fillStyle = '#1b1d20'; x.fillRect(0, 0, 512, 256);
        x.fillStyle = '#ff5a1f'; x.fillRect(0, 196, 512, 60);
        x.fillStyle = '#ffffff'; x.font = '800 54px Archivo, Arial, sans-serif'; x.fillText('IRONBARK', 28, 86);
        x.font = '700 38px Archivo, Arial, sans-serif'; x.fillText('HOLLOW BUILDERS', 28, 140);
        x.fillStyle = '#1b1d20'; x.font = '700 30px Archivo, Arial, sans-serif'; x.fillText('Future home of the Ash residence', 28, 238);
        const tex = new THREE.CanvasTexture(c);
        if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
        board.material = [mats.linen, mats.linen, mats.linen, mats.linen, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), mats.linen];
      } catch (e) { /* sign stays blank */ }
    }

    function roomAt(x, z) {
      if (x < x0 || x > x1 || z < z0 || z > z1) return 'Outside';
      if (x < 1) return z < -1.7 ? 'Kitchen' : (z < 0.6 ? 'Dining' : 'Living room');
      return z > 0 ? 'Primary bedroom' : 'Bathroom';
    }
    function onSlab(x, z) { return x > x0 - 0.2 && x < x1 + 0.2 && z > z0 - 0.2 && z < z1 + 0.2; }

    return { groups, colliders, mats, roomAt, onSlab, jib, dims: { W, D, H, F, RH, x0, x1, z0, z1 } };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = build;
  else g.buildHouse = build;
})(this);
