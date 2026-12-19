/* 3D scenes for each business type, drawn in code. Units are metres, ground at y = 0.
   Each builder returns the same shape as the house (groups, colliders, mats, roomAt, onSlab, dims)
   plus `view` (camera start, walk start, tour stops) and an optional `tick(dt, t)` for motion. */
(function (g) {
  function kit(T) {
    const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, metalness: 0 }, o || {}));
    const E = (c, i) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i == null ? 1 : i, roughness: 0.5 });
    const groups = {};
    ['site', 'props', 'foundation', 'framing', 'finished', 'roof'].forEach(k => { groups[k] = new T.Group(); groups[k].name = k; });
    const colliders = [];
    const main = groups.finished;
    const box = (w, h, d, m, x, y, z, p, cast) => {
      const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      o.position.set(x, y, z); o.castShadow = cast !== false; o.receiveShadow = true;
      (p || main).add(o); return o;
    };
    const cyl = (rt, rb, h, m, x, y, z, p, seg) => {
      const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 16), m);
      o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
      (p || main).add(o); return o;
    };
    const ball = (r, m, x, y, z, p, detail) => {
      const o = new T.Mesh(new T.IcosahedronGeometry(r, detail == null ? 1 : detail), m);
      o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
      (p || main).add(o); return o;
    };
    const solid = (minX, maxX, minZ, maxZ) => colliders.push({ kind: 'wall', minX, maxX, minZ, maxZ });
    const solidBox = (w, d, x, z) => solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
    const up = new T.Vector3(0, 1, 0);
    /* a pipe or wire through a list of points, with round joints */
    const pipe = (pts, r, m, p) => {
      const parent = p || main;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = new T.Vector3(...pts[i]), b = new T.Vector3(...pts[i + 1]);
        const len = a.distanceTo(b);
        if (len < 0.001) continue;
        const o = new T.Mesh(new T.CylinderGeometry(r, r, len, 10), m);
        o.position.copy(a).add(b).multiplyScalar(0.5);
        o.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
        o.castShadow = true; parent.add(o);
        if (i > 0) ball(r * 1.25, m, a.x, a.y, a.z, parent, 0);
      }
    };
    /* dots that travel along a path: water in pipes, current in wires */
    const flows = [];
    const flow = (pts, n, m, size, speed, p) => {
      const V = pts.map(q => new T.Vector3(...q));
      const seg = []; let total = 0;
      for (let i = 0; i < V.length - 1; i++) { const l = V[i].distanceTo(V[i + 1]); seg.push(l); total += l; }
      const dots = [];
      const geo = new T.SphereGeometry(size, 8, 6);
      for (let i = 0; i < n; i++) { const d = new T.Mesh(geo, m); (p || main).add(d); dots.push(d); }
      flows.push({ V, seg, total, dots, speed, off: 0 });
    };
    const tickFlows = dt => flows.forEach(f => {
      f.off = (f.off + dt * f.speed) % f.total;
      f.dots.forEach((d, i) => {
        let s = (f.off + i * f.total / f.dots.length) % f.total, k = 0;
        while (k < f.seg.length - 1 && s > f.seg[k]) { s -= f.seg[k]; k++; }
        d.position.lerpVectors(f.V[k], f.V[k + 1], Math.min(1, s / f.seg[k]));
      });
    });
    /* a painted sign board, when a canvas is available */
    const sign = (w, h, lines, bg, fg, x, y, z, ry, p) => {
      const plain = M(bg);
      const o = box(w, h, 0.06, plain, x, y, z, p);
      if (ry) o.rotation.y = ry;
      if (typeof document !== 'undefined' && document.createElement) {
        try {
          const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
          const x2 = c.getContext('2d');
          x2.fillStyle = bg; x2.fillRect(0, 0, c.width, c.height);
          x2.fillStyle = fg; x2.textAlign = 'center'; x2.textBaseline = 'middle';
          lines.forEach((ln, i) => {
            x2.font = (i ? '700 ' : '800 ') + Math.round(c.height / (lines.length + 0.8) * (i ? 0.55 : 0.75)) + 'px Arial, sans-serif';
            x2.fillText(ln, c.width / 2, c.height * (i + 0.9) / (lines.length + 0.8));
          });
          const tex = new T.CanvasTexture(c);
          if ('colorSpace' in tex) tex.colorSpace = T.SRGBColorSpace;
          const face = new T.MeshStandardMaterial({ map: tex, roughness: 0.7 });
          o.material = [plain, plain, plain, plain, face, face];
        } catch (e) { /* plain board */ }
      }
      return o;
    };
    const ground = (w, d, m) => box(w, 0.1, d, m, 0, -0.05, 0, groups.site, false);
    /* a floating name tag that always faces the camera (skipped where there is no canvas) */
    const label = (text, x, y, z, p, w) => {
      if (typeof document === 'undefined' || !document.createElement) return null;
      try {
        const c = document.createElement('canvas'); c.width = 512; c.height = 128;
        const x2 = c.getContext('2d');
        x2.font = '700 52px Arial, sans-serif';
        const tw = Math.min(496, x2.measureText(text).width + 56);
        x2.fillStyle = 'rgba(18,20,23,0.86)';
        if (x2.roundRect) { x2.beginPath(); x2.roundRect((512 - tw) / 2, 14, tw, 100, 50); x2.fill(); } else x2.fillRect((512 - tw) / 2, 14, tw, 100);
        x2.fillStyle = '#ffffff'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText(text, 256, 66);
        const tex = new T.CanvasTexture(c);
        if ('colorSpace' in tex) tex.colorSpace = T.SRGBColorSpace;
        const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
        const ww = w || 1.5; sp.scale.set(ww, ww / 4, 1); sp.position.set(x, y, z); sp.renderOrder = 10;
        // fade out as the camera comes close, so a tag never covers the thing it names in a close-up or on a walk
        const wp = new T.Vector3();
        sp.onBeforeRender = (r, s, cam) => { sp.getWorldPosition(wp); sp.material.opacity = Math.min(1, Math.max(0, (cam.position.distanceTo(wp) - 2.4) / 2.2)); };
        (p || main).add(sp); return sp;
      } catch (e) { return null; }
    };
    /* a flat triangle, for gable ends */
    const tri = (a, b, c2, m, p) => {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c2], 3));
      geo.computeVertexNormals();
      const o = new T.Mesh(geo, m); o.castShadow = true; o.receiveShadow = true; (p || main).add(o); return o;
    };
    return { T, M, E, groups, colliders, main, box, cyl, ball, solid, solidBox, pipe, flow, tickFlows, sign, ground, label, tri };
  }
  const stop = (px, pz, lx, lz, name) => ({ p: [px, pz], l: [lx, lz], name });
  const wheel = (K, r, w, m, x, y, z, p) => { const o = K.cyl(r, r, w, m, x, y, z, p, 18); o.rotation.z = Math.PI / 2; return o; };

  /* ---------- machines shared by several scenes ---------- */
  function tractor(K, body, x, z, ry, loader) {
    const { T, M } = K, gr = new T.Group(), tire = M(0x1e1f21, { roughness: 0.95 }), steel = M(0x8b9096, { roughness: 0.4, metalness: 0.6 }), seat = M(0x222326);
    K.box(1.0, 0.7, 1.6, body, 0, 0.85, 0.35, gr);            // body
    K.box(0.8, 0.5, 1.1, body, 0, 0.95, 1.4, gr);             // hood
    K.box(0.5, 0.12, 0.5, seat, 0, 1.3, -0.25, gr);           // seat
    [-0.55, 0.55].forEach(dx => { K.box(0.06, 1.2, 0.06, steel, dx, 1.75, -0.6, gr); });
    K.box(1.16, 0.06, 0.06, steel, 0, 2.35, -0.6, gr);        // roll bar
    [-0.68, 0.68].forEach(dx => { wheel(K, 0.6, 0.38, tire, dx, 0.6, -0.4, gr); wheel(K, 0.34, 0.24, tire, dx * 0.9, 0.34, 1.6, gr); });
    if (loader) {
      [-0.6, 0.6].forEach(dx => { const a = K.box(0.1, 0.1, 1.6, body, dx, 1.2, 2.2, gr); a.rotation.x = 0.45; });
      K.box(1.5, 0.45, 0.4, steel, 0, 0.45, 3.0, gr);
    }
    gr.position.set(x, 0, z); gr.rotation.y = ry || 0;
    K.main.add(gr); return gr;
  }
  function mower(K, body, x, z, ry, p) {
    const { T, M } = K, gr = new T.Group(), tire = M(0x1e1f21), dark = M(0x2a2c2f);
    K.box(1.3, 0.18, 0.9, dark, 0, 0.25, 0.2, gr);            // deck
    K.box(0.8, 0.35, 1.1, body, 0, 0.55, -0.1, gr);           // body
    K.box(0.5, 0.35, 0.12, dark, 0, 0.9, -0.5, gr);           // seat back
    [-0.4, 0.4].forEach(dx => { K.box(0.05, 0.9, 0.05, dark, dx, 1.2, -0.65, gr); wheel(K, 0.3, 0.22, tire, dx * 1.3, 0.3, -0.45, gr); wheel(K, 0.15, 0.12, tire, dx * 1.1, 0.15, 0.6, gr); });
    K.box(0.85, 0.05, 0.05, dark, 0, 1.65, -0.65, gr);
    gr.position.set(x, 0, z); gr.rotation.y = ry || 0;
    (p || K.main).add(gr); return gr;
  }
  function trailer(K, x, z, ry) {
    const { T, M } = K, gr = new T.Group(), steel = M(0x5b6066, { metalness: 0.5, roughness: 0.5 }), wood = M(0x8a6a48), tire = M(0x1e1f21);
    K.box(2.0, 0.12, 4.4, wood, 0, 0.6, 0, gr);
    [-1, 1].forEach(s => K.box(0.06, 0.45, 4.4, steel, s * 0.98, 0.85, 0, gr));
    K.box(2.0, 0.6, 0.06, steel, 0, 0.95, -2.2, gr);
    K.box(0.12, 0.12, 1.6, steel, 0, 0.55, 3.0, gr);
    [-1.1, 1.1].forEach(dx => wheel(K, 0.34, 0.22, tire, dx, 0.34, -0.3, gr));
    gr.position.set(x, 0, z); gr.rotation.y = ry || 0;
    K.main.add(gr); return gr;
  }
  function utv(K, body, x, z, ry) {
    const { T, M } = K, gr = new T.Group(), tire = M(0x1e1f21), dark = M(0x2a2c2f);
    K.box(1.4, 0.5, 2.8, body, 0, 0.75, 0, gr);
    K.box(1.3, 0.3, 0.9, dark, 0, 1.15, -0.1, gr);
    [[-0.65, 0.6], [0.65, 0.6], [-0.65, -0.6], [0.65, -0.6]].forEach(q => K.box(0.05, 1.0, 0.05, dark, q[0], 1.6, q[1], gr));
    K.box(1.35, 0.05, 1.3, dark, 0, 2.1, 0, gr);
    [[-0.75, 0.95], [0.75, 0.95], [-0.75, -0.95], [0.75, -0.95]].forEach(q => wheel(K, 0.34, 0.26, tire, q[0], 0.34, q[1], gr));
    gr.position.set(x, 0, z); gr.rotation.y = ry || 0;
    K.main.add(gr); return gr;
  }
  function tree(K, x, z, h, leaf, bark, p) {
    const gr = new K.T.Group();
    K.cyl(0.18 * h / 4, 0.3 * h / 4, h * 0.6, bark, 0, h * 0.3, 0, gr, 10);
    [[0, h * 0.78, 0, h * 0.32], [h * 0.14, h * 0.66, 0.1, h * 0.24], [-h * 0.13, h * 0.68, -0.1, h * 0.22], [0, h * 0.9, h * 0.08, h * 0.2]].forEach(q => K.ball(q[3], leaf, q[0], q[1], q[2], gr, 1));
    gr.position.set(x, 0, z);
    (p || K.main).add(gr); return gr;
  }

  /* ---------- landscaping: the house with a finished yard ---------- */
  function yard(T, house) {
    const K = kit(T), { M, E, box, cyl, ball } = K, d = house.dims;
    const mats = {
      orange: M(0xff5a1f), soil: M(0x4a3a2c), shrub: M(0x3f6e33, { flatShading: true }), leaf: M(0x4f7a3a, { flatShading: true }),
      bark: M(0x5b4130), paver: M(0xb8ad9c), joint: M(0x8f8576), stone: M(0x8a8478, { flatShading: true }), stripe: M(0x7da35a),
      wood: M(0x9a6b45), cushion: M(0xe9e4da), lamp: E(0xffe9b0, 1.2), cap: M(0x2a2e33), water: E(0x9fd3ff, 0.8)
    };
    const fz = d.z1, bz = d.z0;
    // lawn stripes in front
    for (let i = 0; i < 6; i++) box(1.6, 0.02, 7, mats.stripe, 3 + i * 1.8 + (i % 2) * 0, 0.01, 9.5, K.main, false).visible = i % 2 === 0;
    // front beds with shrubs and flowers
    [[-4.5, 1.8], [2.5, 3.6]].forEach(b => {
      box(b[1], 0.2, 1.0, mats.soil, b[0], 0.1, fz + 0.9);
      K.solidBox(b[1], 1.0, b[0], fz + 0.9);
      for (let i = 0; i < Math.round(b[1] / 0.6); i++) ball(0.32, mats.shrub, b[0] - b[1] / 2 + 0.35 + i * 0.6, 0.45, fz + 0.9, K.main, 1);
      for (let i = 0; i < Math.round(b[1] / 0.45); i++) ball(0.07, i % 2 ? mats.orange : mats.cushion, b[0] - b[1] / 2 + 0.25 + i * 0.45, 0.32, fz + 1.32, K.main, 0);
    });
    // path lights along the front walk
    for (let i = 0; i < 4; i++) [-2.3, -0.5].forEach(x => {
      cyl(0.03, 0.03, 0.5, mats.cap, x, 0.25, fz + 1.8 + i * 1.6, K.main, 6);
      cyl(0.09, 0.06, 0.08, mats.lamp, x, 0.52, fz + 1.8 + i * 1.6, K.main, 8);
    });
    // trees
    [[-9, 6, 5.2], [10.5, -9, 6], [-9.5, -8, 4.6], [12, 9, 4.2]].forEach(t => { tree(K, t[0], t[1], t[2], mats.leaf, mats.bark); K.solidBox(0.8, 0.8, t[0], t[1]); });
    // back patio with table and umbrella
    const px = -1, pz = bz - 3.2;
    box(7, 0.08, 4.2, mats.paver, px, 0.04, pz, K.main, false);
    for (let i = 1; i < 7; i++) box(0.03, 0.09, 4.2, mats.joint, px - 3.5 + i, 0.045, pz, K.main, false);
    for (let i = 1; i < 4; i++) box(7, 0.09, 0.03, mats.joint, px, 0.045, pz - 2.1 + i * 1.05, K.main, false);
    cyl(0.7, 0.7, 0.05, mats.wood, px, 0.74, pz); cyl(0.05, 0.05, 0.72, mats.cap, px, 0.37, pz, K.main, 8);
    [[0.95, 0], [-0.95, 0], [0, 0.95], [0, -0.95]].forEach(c => box(0.45, 0.45, 0.45, mats.cushion, px + c[0], 0.3, pz + c[1]));
    cyl(0.02, 0.02, 2.2, mats.cap, px, 1.5, pz, K.main, 6);
    const um = new T.Mesh(new T.ConeGeometry(1.5, 0.5, 8), mats.orange); um.position.set(px, 2.45, pz); um.castShadow = true; K.main.add(um);
    K.solidBox(2.4, 2.4, px, pz);
    // retaining wall on the side yard
    for (let i = 0; i < 9; i++) {
      const a = -0.2 - i * 0.16, r = 5.2;
      for (let row = 0; row < 3; row++) {
        const b = box(0.95, 0.32, 0.5, mats.stone, d.x1 + 4 + Math.cos(a) * r, 0.16 + row * 0.33, -1 + Math.sin(a) * r);
        b.rotation.y = -a;
      }
    }
    K.solid(d.x1 + 4.4, d.x1 + 9.8, -6.2, -0.6);
    // raised garden beds
    [[d.x1 + 3, fz + 1.6], [d.x1 + 3, fz + 4]].forEach(b => {
      box(1.2, 0.4, 2.0, mats.wood, b[0], 0.2, b[1]); box(1.05, 0.05, 1.85, mats.soil, b[0], 0.41, b[1], K.main, false);
      for (let i = 0; i < 6; i++) ball(0.14, mats.shrub, b[0] + (i % 2 ? 0.25 : -0.25), 0.55, b[1] - 0.7 + Math.floor(i / 2) * 0.7, K.main, 0);
      K.solidBox(1.2, 2.0, b[0], b[1]);
    });
    // a mower out on the lawn, going back and forth
    const mw = mower(K, M(0x2f6b3a), 7, 9, 0);
    // sprinkler spray
    const spr = new T.Group(); spr.position.set(-6, 0, fz + 5.5); K.main.add(spr);
    cyl(0.05, 0.05, 0.2, mats.cap, 0, 0.1, 0, spr, 8);
    const drops = [];
    for (let i = 0; i < 14; i++) { const dr = ball(0.04, mats.water, 0, 0.2, 0, spr, 0); dr.castShadow = false; drops.push(dr); }

    const roomAt = (x, z) => {
      if (z > d.z1 + 0.3) return 'Front garden';
      if (z < d.z0 - 0.3) return 'Back patio';
      if (x > d.x1 + 0.3) return 'Side yard and wall';
      if (x < d.x0 - 0.3) return 'Shade trees';
      return house.roomAt(x, z);
    };
    let t0 = 0;
    return {
      groups: house.groups, extra: [K.groups.finished], colliders: house.colliders.concat(K.colliders), mats, roomAt, onSlab: house.onSlab, jib: house.jib, dims: d,
      view: { noun: 'yard', orbit: { theta: 0.9, phi: 1.0, r: 30, tx: 1, ty: 1, tz: 0 }, walk: { x: -1.4, z: 11, yaw: 0 }, phases: false, roof: false,
        stops: [stop(-1.4, 11, -1.4, 4, 'Front walk'), stop(4, 10.5, 9, 8), stop(10.8, 10.8, 9, 7), stop(10.5, 3, 13, -3), stop(8.5, -7.5, 12, -3),
          stop(3, -10, px, pz), stop(-6, -10, -9.5, -8), stop(-10, -1, -9, 6), stop(-5, 10, -6, fz + 5.5)] },
      tick(dt, t) {
        t0 += dt;
        mw.position.x = 7 + Math.sin(t0 * 0.25) * 3.5; mw.rotation.y = Math.cos(t0 * 0.25) > 0 ? Math.PI / 2 : -Math.PI / 2;
        drops.forEach((dr, i) => {
          const a = t0 * 1.6 + i * 0.12, k = (t0 * 1.4 + i / drops.length) % 1, r = k * 2.6;
          dr.position.set(Math.cos(a) * r, 0.2 + Math.sin(k * Math.PI) * 0.9, Math.sin(a) * r);
        });
      }
    };
  }

  /* ---------- tree services: a big oak, bucket truck, chipper and stump grinder ---------- */
  function trees(T) {
    const K = kit(T), { M, E, box, cyl, ball } = K;
    const mats = {
      orange: M(0xff5a1f), grass: M(0x6f8f4e), drive: M(0x9a968e), leaf: M(0x456f35, { flatShading: true }), leaf2: M(0x5b8a3e, { flatShading: true }),
      bark: M(0x5b4130), wood: M(0xc49a6c), white: M(0xf1efe9), steel: M(0x8b9096, { metalness: 0.5, roughness: 0.45 }), dark: M(0x2a2c2f),
      tire: M(0x1e1f21), vest: E(0xc8ff3a, 0.25), skin: M(0xc99b7a), chip: M(0xd7b48a)
    };
    K.ground(60, 60, mats.grass);
    box(5, 0.04, 30, mats.drive, 6, 0.02, 0, K.groups.site, false);
    // the big oak being trimmed
    const oak = new T.Group(); oak.position.set(-3, 0, -2); K.main.add(oak);
    cyl(0.38, 0.6, 5.2, mats.bark, 0, 2.6, 0, oak, 12);
    [[1, 4.4, 0.2, 0.9, -0.9], [-1.1, 4.8, -0.3, 0.8, 0.8], [0.3, 5.4, 1.0, 0.6, 0.2]].forEach(b => {
      const lb = cyl(0.12, 0.22, 2.6, mats.bark, b[0] * 0.6, b[1], b[2] * 0.6, oak, 8); lb.rotation.z = b[3]; lb.rotation.x = b[4] * 0.4;
    });
    [[0, 6.6, 0, 2.2], [1.8, 5.8, 0.4, 1.6], [-1.9, 6.0, -0.3, 1.7], [0.6, 7.6, 0.8, 1.4], [-0.6, 5.6, 1.6, 1.3], [0.4, 5.8, -1.7, 1.4]].forEach((q, i) => ball(q[3], i % 2 ? mats.leaf2 : mats.leaf, q[0], q[1], q[2], oak, 1));
    K.solidBox(1.4, 1.4, -3, -2);
    // a cut limb on the ground and a stack of rounds
    const limb = cyl(0.2, 0.25, 3.4, mats.bark, 0.5, 0.25, 2.6); limb.rotation.z = Math.PI / 2; limb.rotation.y = 0.4;
    for (let i = 0; i < 6; i++) { const r = cyl(0.26, 0.26, 0.5, mats.wood, -8 + (i % 3) * 0.56, 0.26 + Math.floor(i / 3) * 0.5, 4, K.main, 14); r.rotation.x = Math.PI / 2; }
    K.solidBox(1.8, 0.7, -7.4, 4);
    // bucket truck with a working boom
    const truck = new T.Group(); truck.position.set(6, 0, -1); K.main.add(truck);
    box(2.3, 1.7, 1.9, mats.white, 0, 1.45, 3.4, truck);                   // cab
    box(2.0, 0.7, 1.86, M(0x1b2836), 0, 1.75, 4.36, truck);                // windshield band
    box(2.4, 0.5, 6.2, mats.dark, 0, 0.75, 0.8, truck);                    // chassis
    box(2.4, 0.9, 4.0, mats.white, 0, 1.45, -0.3, truck);                  // utility body
    [[-1.1, 3.4], [1.1, 3.4], [-1.1, -1.0], [1.1, -1.0], [-1.1, -2.0], [1.1, -2.0]].forEach(w => wheel(K, 0.48, 0.36, mats.tire, w[0], 0.48, w[1], truck));
    const turret = new T.Group(); turret.position.set(0, 1.95, -1.3); truck.add(turret);
    cyl(0.4, 0.45, 0.4, mats.orange, 0, 0.2, 0, turret, 14);
    const arm1 = new T.Group(); arm1.position.set(0, 0.4, 0); turret.add(arm1);
    box(0.28, 0.28, 4.2, mats.white, 0, 0, -2.1, arm1);
    const arm2 = new T.Group(); arm2.position.set(0, 0, -4.2); arm1.add(arm2);
    box(0.22, 0.22, 3.6, mats.white, 0, 0, -1.8, arm2);
    const bucket = new T.Group(); bucket.position.set(0, 0, -3.6); arm2.add(bucket);
    box(0.8, 0.9, 0.8, M(0xf2b705), 0, -0.25, 0, bucket);
    cyl(0.17, 0.17, 0.6, mats.vest, 0, 0.45, 0, bucket, 10);                // climber in a hi-vis vest
    ball(0.15, mats.skin, 0, 0.9, 0, bucket, 1);
    ball(0.17, M(0xff5a1f), 0, 0.98, 0, bucket, 1).scale.y = 0.6;             // hard hat
    K.solidBox(2.6, 7, 6, -0.6);
    // chipper on a trailer
    const ch = new T.Group(); ch.position.set(6, 0, 7.5); K.main.add(ch);
    box(1.4, 1.0, 1.8, mats.orange, 0, 1.0, 0, ch);
    const feed = box(1.2, 0.8, 1.2, mats.dark, 0, 0.95, 1.4, ch); feed.rotation.x = 0.35;
    const chute = cyl(0.16, 0.2, 1.6, mats.orange, 0, 2.1, -0.5, ch, 10); chute.rotation.x = -0.6;
    [-0.8, 0.8].forEach(dx => wheel(K, 0.35, 0.22, mats.tire, dx, 0.35, -0.2, ch));
    box(0.1, 0.1, 1.4, mats.steel, 0, 0.55, -1.6, ch);
    K.solidBox(1.8, 3.6, 6, 7.5);
    // stump grinder at work on an old stump
    cyl(0.55, 0.65, 0.35, mats.bark, -6.5, 0.17, -6.5, K.main, 16);
    const sg = new T.Group(); sg.position.set(-6.5, 0, -5.2); K.main.add(sg);
    box(0.8, 0.6, 1.3, mats.orange, 0, 0.6, 0.3, sg);
    [-0.45, 0.45].forEach(dx => wheel(K, 0.28, 0.18, mats.tire, dx, 0.28, 0.5, sg));
    const cutter = wheel(K, 0.3, 0.08, mats.steel, 0, 0.38, -0.55, sg);
    box(0.06, 0.06, 1.0, mats.steel, 0, 1.1, 1.0, sg).rotation.x = -0.6;
    const chips = [];
    for (let i = 0; i < 16; i++) { const c = box(0.05, 0.03, 0.05, mats.chip, 0, 0, 0, sg, false); chips.push(c); }
    K.solidBox(1.4, 2.6, -6.5, -5.8);
    // safety cones around the truck
    [[3.8, -4], [3.8, 2], [8.3, -4], [8.3, 2], [3.4, 6]].forEach(c => {
      const cone = new T.Mesh(new T.ConeGeometry(0.2, 0.55, 12), mats.orange); cone.position.set(c[0], 0.28, c[1]); cone.castShadow = true; K.main.add(cone);
    });
    // a house in the background so the yard reads as a client's home
    const siding = M(0xe6e1d6, { side: T.DoubleSide }), shingle = M(0x2f353a, { roughness: 0.5 });
    box(10, 3.2, 7, siding, -4, 1.6, -13, K.main);
    // gable roof: each slope rises toward the ridge over the middle of the house (z = -13)
    const rf = box(10.8, 0.2, 4.3, shingle, -4, 4.3, -14.75); rf.rotation.x = -0.55;
    const rf2 = box(10.8, 0.2, 4.3, shingle, -4, 4.3, -11.25); rf2.rotation.x = 0.55;
    box(10.9, 0.18, 0.3, shingle, -4, 5.45, -13);
    [-9, 1].forEach(gx => K.tri([gx, 3.2, -16.5], [gx, 3.2, -9.5], [gx, 5.35, -13], siding));
    [-7, -1].forEach(wx => box(1.2, 1.1, 0.06, M(0x1b2836), wx, 1.8, -9.47, K.main, false));
    box(1.0, 2.1, 0.06, M(0x2a2e33), -4, 1.05, -9.47, K.main, false);
    K.solid(-9.2, 1.2, -16.6, -9.4);
    tree(K, 11, -10, 5, mats.leaf2, mats.bark); tree(K, -12, 7, 4.6, mats.leaf, mats.bark);

    let t0 = 0;
    const roomAt = (x, z) => {
      if (Math.hypot(x + 3, z + 2) < 4.2) return 'The big oak';
      if (x > 4 && z < 3.5) return 'Bucket truck';
      if (x > 4) return 'Wood chipper';
      if (x < -4.5 && z < -3) return 'Stump grinding';
      if (x < -6 && z > 2) return 'Firewood';
      return 'Client\u2019s yard';
    };
    return {
      groups: K.groups, colliders: K.colliders, mats, roomAt, onSlab: () => false, jib: null, dims: { F: 0 },
      view: { noun: 'job site', orbit: { theta: 0.55, phi: 1.02, r: 27, tx: 1, ty: 3, tz: 0 }, walk: { x: 0, z: 12, yaw: 0 }, phases: false, roof: false,
        stops: [stop(0, 12, -3, -2, 'Driveway'), stop(1, 4, -3, 4.5), stop(2.2, 0.5, 6, -3), stop(2.5, 5, 6, 7.5), stop(-2.5, 6, -7.5, 4), stop(-5.5, -3, -6.5, -6.5), stop(0, -6, -3, -2)] },
      tick(dt) {
        t0 += dt;
        const k = (Math.sin(t0 * 0.3) + 1) / 2;
        turret.rotation.y = 0.9 + Math.sin(t0 * 0.18) * 0.35;
        arm1.rotation.x = 0.55 + k * 0.35;
        arm2.rotation.x = -0.9 + k * 0.5;
        bucket.rotation.x = -(arm1.rotation.x + arm2.rotation.x);
        cutter.rotation.x += dt * 14;
        sg.position.x = -6.5 + Math.sin(t0 * 0.9) * 0.25;
        chips.forEach((c, i) => {
          const q = (t0 * 1.3 + i / chips.length) % 1;
          c.position.set(Math.sin(i * 2.4) * q * 0.9, 0.4 + Math.sin(q * Math.PI) * 0.8, -0.6 - q * 1.2);
          c.rotation.set(q * 9, i, q * 5);
        });
      }
    };
  }

  /* ---------- plumbing: a crawlspace house cut open, from the water main to the sewer ----------
     Water comes in from the street through the meter and shut-off, splits to cold lines and the
     water heater, rises to each fixture, and leaves through drains under the floor to the sewer.
     The fixtures take turns running, so the matching pipes and drains light up. */
  function plumbing(T) {
    const K = kit(T), { M, E, box, cyl, ball, pipe, flow, label } = K;
    const mats = {
      orange: M(0xff5a1f), grass: M(0x6f8f4e), soil: M(0x6b5640), gravel: M(0x8f8a80), block: M(0xa9a59d, { roughness: 0.95 }),
      floor: M(0xdfe3e6, { roughness: 0.35 }), joist: M(0xc49a6c), wall: M(0xf1efe9), white: M(0xfbfbf9, { roughness: 0.3 }),
      steel: M(0xc8ccd0, { metalness: 0.6, roughness: 0.3 }), brass: M(0xb58b3a, { metalness: 0.7, roughness: 0.35 }),
      hot: M(0xc0392b, { roughness: 0.5 }), cold: M(0x2b6cb0, { roughness: 0.5 }), pvc: M(0xd9dcdf), cast: M(0x3a3d40),
      cabinet: M(0x34404a), counter: M(0xeceae6, { roughness: 0.25 }), glass: M(0xbfe0f2, { transparent: true, opacity: 0.28, roughness: 0.05 }),
      hotDot: E(0xff6b4a, 1.5), coldDot: E(0x6cc3ff, 1.5), drainDot: E(0x9aa6b2, 0.9), stream: E(0x9fd8ff, 0.7), red: M(0xd33a2c),
      lid: M(0x2f5d46), blue: M(0x2b6cb0, { roughness: 0.4 }), dial: E(0xffffff, 0.4), tank: M(0xe9ecef, { roughness: 0.3 })
    };
    const F = 0.6;                              // finished floor height above the crawlspace
    K.ground(60, 60, mats.grass);
    // foundation walls around the crawlspace; the front is left open so you can see underneath
    box(10, F - 0.1, 0.25, mats.block, 0, (F - 0.1) / 2, -3.5); box(0.25, F - 0.1, 7, mats.block, -5, (F - 0.1) / 2, 0); box(0.25, F - 0.1, 7, mats.block, 5, (F - 0.1) / 2, 0);
    for (let x = -4.6; x <= 4.7; x += 0.6) box(0.06, 0.18, 7, mats.joist, x, F - 0.19, 0, K.main, false);   // floor joists
    // the floor is solid at the back and glass at the front, so the pipes and drains underneath stay in view
    box(10, 0.1, 4, mats.floor, 0, F - 0.05, -1.5);
    box(10, 0.04, 3, M(0xcfe6f2, { transparent: true, opacity: 0.22, roughness: 0.05 }), 0, F - 0.03, 2, K.main, false);
    box(10, 0.03, 0.06, mats.steel, 0, F - 0.01, 0.5, K.main, false);
    K.solid(-5.2, 5.2, -3.7, -3.4); K.solid(-5.2, -4.9, -3.5, 3.5); K.solid(4.9, 5.2, -3.5, 3.5);
    // walls of the room above
    box(10, 2.7, 0.15, mats.wall, 0, F + 1.35, -3.5);
    box(0.15, 2.7, 7, mats.wall, -5, F + 1.35, 0);
    box(0.15, 1.1, 7, mats.wall, 5, F + 0.55, 0);
    box(0.12, 1.0, 2.6, mats.wall, 0.6, F + 0.5, -2.2); K.solid(0.52, 0.68, -3.5, -0.9);

    // ---- street side: trench, meter box with a turning dial, main line into the crawlspace
    box(4.2, 0.06, 0.7, mats.soil, -7.1, 0.03, 1.5, K.main, false);
    box(0.7, 0.32, 0.7, mats.lid, -8.6, 0.16, 1.5);
    const dial = cyl(0.12, 0.12, 0.02, mats.dial, -8.6, 0.33, 1.5, K.main, 16);
    const needle = box(0.02, 0.025, 0.1, mats.red, -8.6, 0.35, 1.5, K.main, false);
    K.solidBox(0.8, 0.8, -8.6, 1.5);
    const main = [[-8.6, 0.12, 1.5], [-5, 0.12, 1.5], [-4.5, 0.12, 1.5], [-4.5, 0.32, 1.5]];
    pipe(main, 0.05, mats.cold);
    box(0.08, 0.16, 0.05, mats.red, -4.75, 0.25, 1.5); cyl(0.07, 0.07, 0.12, mats.brass, -4.75, 0.12, 1.5, K.main, 12).rotation.z = Math.PI / 2;  // shut-off
    cyl(0.09, 0.06, 0.18, mats.brass, -4.5, 0.25, 1.5, K.main, 12);                                       // pressure regulator
    // cold trunk under the floor, up to the softener and the heater
    pipe([[-4.5, 0.32, 1.5], [-4.5, 0.38, 1.5], [-4.5, 0.38, -2.9], [4.2, 0.38, -2.9]], 0.04, mats.cold);
    // ---- utility corner: softener, water heater with expansion tank and relief pipe
    cyl(0.17, 0.17, 1.3, mats.blue, -4.55, F + 0.65, -0.4, K.main, 16); cyl(0.2, 0.2, 0.9, mats.tank, -4.55, F + 0.45, 0.25, K.main, 16);
    K.solidBox(0.6, 1.2, -4.55, -0.1);
    pipe([[-4.5, 0.38, -0.4], [-4.5, F + 1.35, -0.4]], 0.03, mats.cold);
    cyl(0.4, 0.4, 1.55, mats.white, -4.3, F + 0.78, -2.85, K.main, 22); cyl(0.33, 0.4, 0.12, mats.steel, -4.3, F + 1.6, -2.85, K.main, 22);
    cyl(0.07, 0.07, 1.4, mats.steel, -4.3, F + 2.35, -2.85, K.main, 10);                                    // flue
    cyl(0.14, 0.14, 0.36, mats.blue, -3.75, F + 1.95, -3.2, K.main, 14);                                    // expansion tank
    pipe([[-4.0, F + 1.4, -2.55], [-3.8, F + 1.4, -2.55], [-3.8, F + 0.15, -2.55]], 0.02, mats.steel);     // relief line
    const flame = cyl(0.16, 0.2, 0.06, E(0xff8a3a, 1.6), -4.3, F + 0.1, -2.85, K.main, 14);
    K.solidBox(0.95, 0.95, -4.3, -2.9);
    pipe([[-4.5, 0.38, -2.9], [-4.5, F + 1.75, -2.9], [-4.3, F + 1.75, -2.9]], 0.03, mats.cold);
    const hotTrunk = [[-4.1, F + 1.7, -2.85], [-4.1, F + 2.25, -3.3], [4.25, F + 2.25, -3.3]];
    pipe(hotTrunk, 0.035, mats.hot);
    pipe([[-4.5, 0.38, -2.9], [-4.5, 0.38, -3.3], [-4.5, F + 2.45, -3.3], [4.45, F + 2.45, -3.3]], 0.035, mats.cold);

    // ---- fixtures, each with its supply drops and a drain
    const fixtures = [];
    const drop = (x, hy) => { pipe([[x - 0.08, F + 2.25, -3.3], [x - 0.08, hy, -3.3]], 0.022, mats.hot); pipe([[x + 0.08, F + 2.45, -3.3], [x + 0.08, hy, -3.3]], 0.022, mats.cold); };
    const drainTo = (x, z, y0) => { const d = [[x, y0, z], [x, 0.22, z], [x, 0.22, 2.6]]; pipe(d, 0.055, mats.pvc); return d; };
    // laundry: washer with a turning drum and a utility sink
    box(0.75, 0.9, 0.7, mats.white, -2.9, F + 0.45, -3.0);
    const drum = cyl(0.24, 0.24, 0.02, M(0x7b8088, { metalness: 0.5, roughness: 0.3 }), -2.9, F + 0.5, -2.64, K.main, 18); drum.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) box(0.04, 0.3, 0.012, mats.steel, -2.9, F + 0.5, -2.63, drum, false).rotation.z = i * Math.PI / 3;
    box(0.5, 0.06, 0.04, mats.steel, -2.9, F + 0.85, -2.64, K.main, false);
    K.solid(-3.3, -2.5, -3.4, -2.6);
    drop(-2.9, F + 0.95);
    fixtures.push({ name: 'washer', drain: drainTo(-2.6, -3.3, F + 0.4), on: [8, 14] });
    // kitchen: counter, sink with a running tap, dishwasher
    box(2.2, 0.88, 0.62, mats.cabinet, -0.9, F + 0.44, -3.12); box(2.3, 0.05, 0.68, mats.counter, -0.9, F + 0.9, -3.1);
    box(0.6, 0.04, 0.42, M(0x7b8088, { metalness: 0.6, roughness: 0.3 }), -1.2, F + 0.91, -3.1, K.main, false);
    box(0.6, 0.7, 0.03, mats.steel, -0.3, F + 0.42, -2.79, K.main, false);                                  // dishwasher door
    cyl(0.025, 0.025, 0.35, mats.steel, -1.2, F + 1.1, -3.36, K.main, 8); box(0.04, 0.04, 0.3, mats.steel, -1.2, F + 1.27, -3.24, K.main, false);
    const tapRun = cyl(0.015, 0.015, 0.34, mats.stream, -1.2, F + 1.08, -3.1, K.main, 6); tapRun.castShadow = false;
    K.solid(-2.05, 0.25, -3.45, -2.75);
    drop(-1.2, F + 0.95);
    fixtures.push({ name: 'kitchen', drain: drainTo(-1.2, -3.1, F + 0.88), on: [2, 6], stream: tapRun });
    // bathroom: vanity, toilet with a tank that drains and refills, glass shower with spray
    box(0.9, 0.82, 0.5, M(0x8a5a3c), 1.5, F + 0.41, -3.2); box(0.96, 0.05, 0.56, mats.counter, 1.5, F + 0.84, -3.18);
    cyl(0.18, 0.14, 0.1, mats.white, 1.5, F + 0.85, -3.18); cyl(0.02, 0.02, 0.24, mats.steel, 1.5, F + 0.98, -3.4, K.main, 8);
    const vanityRun = cyl(0.01, 0.01, 0.16, mats.stream, 1.5, F + 0.98, -3.26, K.main, 6); vanityRun.castShadow = false;
    K.solid(1.05, 1.95, -3.5, -2.9);
    drop(1.5, F + 0.95);
    fixtures.push({ name: 'vanity', drain: drainTo(1.5, -3.2, F + 0.82), on: [15, 17], stream: vanityRun });
    box(0.45, 0.45, 0.22, mats.white, 2.8, F + 0.7, -3.35); box(0.38, 0.4, 0.55, mats.white, 2.8, F + 0.2, -3.0); cyl(0.21, 0.21, 0.06, mats.white, 2.8, F + 0.42, -2.95);
    const tankWater = box(0.38, 0.3, 0.16, E(0x7fc8ff, 0.5), 2.8, F + 0.68, -3.35, K.main, false); tankWater.visible = false;
    K.solid(2.55, 3.05, -3.5, -2.7);
    pipe([[2.88, F + 2.45, -3.3], [2.88, F + 0.55, -3.3]], 0.022, mats.cold);
    fixtures.push({ name: 'toilet', drain: drainTo(2.8, -3.0, F), on: [12, 14], tank: tankWater });
    box(1.1, 0.08, 1.1, mats.white, 4.3, F + 0.04, -2.9);
    box(0.04, 2.0, 1.1, mats.glass, 3.75, F + 1.0, -2.9, K.main, false); box(1.1, 2.0, 0.04, mats.glass, 4.3, F + 1.0, -2.35, K.main, false);
    cyl(0.1, 0.06, 0.05, mats.steel, 4.3, F + 2.0, -3.3, K.main, 12);
    const spray = [];
    for (let i = 0; i < 18; i++) { const dpl = ball(0.025, mats.stream, 4.3, F + 1.9, -3.2, K.main, 0); dpl.castShadow = false; spray.push(dpl); }
    K.solid(3.72, 4.9, -3.5, -2.3);
    drop(4.3, F + 2.0);
    fixtures.push({ name: 'shower', drain: drainTo(4.3, -2.9, F), on: [5, 11], spray });
    // main drain under the floor, cleanout, then out to the sewer at the street
    const sewer = [[-2.6, 0.22, 2.6], [5.6, 0.18, 2.6], [5.6, 0.12, 6.5], [8.5, 0.1, 6.5]];
    pipe(sewer, 0.07, mats.pvc);
    cyl(0.09, 0.09, 0.5, mats.pvc, 5.6, 0.35, 3.8, K.main, 12); cyl(0.11, 0.11, 0.05, mats.cast, 5.6, 0.61, 3.8, K.main, 12);   // cleanout
    box(3.4, 0.06, 0.6, mats.soil, 6.9, 0.03, 6.5, K.main, false);
    box(1.0, 0.05, 1.0, mats.cast, 9, 0.03, 6.5, K.main, false);                                            // street manhole
    // vent stack from the bathroom drain up through the roof line
    pipe([[3.1, 0.22, -3.3], [3.1, F + 3.4, -3.3]], 0.05, mats.pvc);
    box(0.5, 0.04, 0.5, mats.cast, 3.1, F + 2.75, -3.3, K.main, false);

    // ---- moving water
    flow(main.concat([[-4.5, 0.38, 1.5], [-4.5, 0.38, -2.9], [4.2, 0.38, -2.9]]), 26, mats.coldDot, 0.045, 1.1);
    flow([[-4.5, 0.38, -2.9], [-4.5, 0.38, -3.3], [-4.5, F + 2.45, -3.3], [4.45, F + 2.45, -3.3]], 20, mats.coldDot, 0.04, 1.3);
    flow(hotTrunk, 16, mats.hotDot, 0.045, 1.1);
    const drains = fixtures.map(f => { const n0 = K.main.children.length; flow(f.drain.concat([[5.6, 0.18, 2.6], [5.6, 0.12, 6.5], [8.5, 0.1, 6.5]]), 10, mats.drainDot, 0.05, 1.4); return K.main.children.slice(n0); });

    // ---- labels
    [['Water main', -7.4, 1.0, 1.5], ['Meter', -8.6, 0.9, 1.5], ['Main shut-off', -4.6, 1.15, 2.2], ['Water softener', -4.4, F + 1.75, 0], ['Water heater', -4.2, F + 3.1, -2.6],
      ['Washer', -2.9, F + 1.6, -2.7], ['Kitchen sink', -1.0, F + 1.8, -2.8], ['Toilet', 2.8, F + 1.5, -2.8], ['Shower', 4.3, F + 2.6, -2.6], ['Vent stack', 3.1, F + 3.75, -3.2],
      ['Drain line', 1.5, 0.75, 3.2], ['Cleanout', 5.6, 1.1, 3.8], ['Sewer', 8.4, 0.9, 6.5]].forEach(l => label(l[0], l[1], l[2], l[3], K.main, 1.45));

    let t0 = 0;
    const roomAt = (x, z) => {
      if (x < -5 && x > -9.5 && Math.abs(z - 1.5) < 1.5) return 'Water main and meter';
      if (x > 5 || z > 3.5) return x > 5 ? 'Sewer line' : 'Under the floor';
      if (x < -5 || z < -3.5) return 'Outside';
      if (x < -3.4 && z < -1.8) return 'Water heater';
      if (x < -3.6) return 'Softener and shut-off';
      if (x < -2.2) return 'Laundry';
      if (x < 0.6) return 'Kitchen';
      return x > 3.6 ? 'Shower' : 'Bathroom';
    };
    const on = (f, k) => k >= f.on[0] && k < f.on[1];
    return {
      groups: K.groups, colliders: K.colliders, mats, roomAt, dims: { F },
      onSlab: (x, z) => x > -5 && x < 5 && z > -3.5 && z < 3.5,
      jib: null,
      view: { noun: 'house', orbit: { theta: 0.42, phi: 1.02, r: 15, tx: 0, ty: 0.9, tz: -0.6 }, walk: { x: 0, z: 6, yaw: 0 }, phases: false, roof: false,
        // starts looking down through the glass floor at the main shut-off, then rises to show the whole system
        intro: { from: { theta: 0.4, phi: 0.75, r: 2.4, tx: -4.6, ty: 0.25, tz: 1.5 }, delay: 1.2, dur: 5.5 },
        stops: [stop(0, 6, 0, 0, 'Street side'), stop(-6.8, 5.2, -8.6, 1.5), stop(-3.6, 4.4, -4.6, 1.5), stop(-3.2, 1.2, -4.3, -2.85), stop(-2.0, -1.5, -2.9, -2.8),
          stop(-1.0, -1.6, -1.2, -3.2), stop(0.6, -0.2, 1.5, -3.2), stop(2.2, -1.2, 2.8, -3.1), stop(2.6, -1.6, 4.3, -2.9), stop(2.5, 4.6, 5.6, 3.8), stop(7, 8, 8.5, 6.5)] },
      tick(dt) {
        t0 += dt;
        K.tickFlows(dt);
        const k = t0 % 18;
        let busy = 0;
        fixtures.forEach((f, i) => {
          const a = on(f, k); if (a) busy++;
          drains[i].forEach(dd => { dd.visible = k >= f.on[0] && k < f.on[1] + 1.5; });
          if (f.stream) f.stream.visible = a;
          if (f.spray) f.spray.forEach((p, j) => {
            p.visible = a;
            const q = (t0 * 1.6 + j / f.spray.length) % 1;
            p.position.set(4.3 + Math.sin(j * 2.1) * 0.18 * q, F + 1.92 - q * 1.85, -3.2 + q * 0.35 + Math.cos(j * 1.7) * 0.12 * q);
          });
          if (f.tank) {
            f.tank.visible = true;
            const lv = a ? Math.max(0.05, 1 - (k - f.on[0]) * 1.2) : (k >= f.on[1] && k < f.on[1] + 2 ? Math.min(1, (k - f.on[1]) / 2) : 1);
            f.tank.scale.y = lv; f.tank.position.y = F + 0.55 + 0.15 * lv;
          }
          if (f.name === 'washer') drum.rotation.y += a ? dt * 8 : 0;
        });
        dial.rotation.y += dt * (0.5 + busy * 2.5);
        needle.rotation.y = dial.rotation.y; needle.position.set(-8.6 + Math.sin(needle.rotation.y) * 0.04, 0.35, 1.5 + Math.cos(needle.rotation.y) * 0.04);
        flame.visible = Math.sin(t0 * 0.6) > -0.3;
      },
      reset() { t0 = 0; }
    };
  }

  /* ---------- electrical: the breaker panel up close, then the power running to every device ----------
     The view opens on the panel. Breakers switch on one at a time, current travels along each cable,
     and the outlet, light, fan, dryer, EV charger or porch light at the end comes on. Later one
     circuit trips and resets, the way a real overload looks. */
  function electrical(T) {
    const K = kit(T), { M, E, box, cyl, ball, pipe, flow, label } = K;
    const mats = {
      orange: M(0xff5a1f), grass: M(0x6f8f4e), floor: M(0xa9a59d, { roughness: 0.9 }), stud: M(0xd9b27c), plate: M(0xc49a6c), drywall: M(0xf1efe9),
      steel: M(0x9aa0a6, { metalness: 0.6, roughness: 0.35 }), dark: M(0x1d1f22), white: M(0xf7f7f5), handle: M(0x2a2c2f), cream: M(0xe9e4da),
      romexY: M(0xe8c547, { roughness: 0.6 }), romexW: M(0xf2f2ee, { roughness: 0.6 }), romexB: M(0x2a2a2a, { roughness: 0.6 }), copper: M(0xb87333, { metalness: 0.7, roughness: 0.35 }),
      car: M(0x2b6cb0, { metalness: 0.5, roughness: 0.35 }), glass: M(0x1b2836, { roughness: 0.1 }), tire: M(0x1e1f21), meter: M(0xd8dcdf, { metalness: 0.4 })
    };
    const spark = E(0xffd84a, 2), led = E(0x45e07a, 1.4), ledOff = M(0x334036), tripLed = E(0xff3b2f, 1.8);
    const bulbOn = E(0xfff1c9, 2), bulbOff = M(0xd8d4c8);
    K.ground(50, 50, mats.grass);
    box(12, 0.12, 6.5, mats.floor, 0, 0.06, 0.25, K.groups.site, false);
    // back wall framing with the drywall left off, so every cable is visible
    const H = 2.7, WZ = -3;
    box(12, 0.08, 0.14, mats.plate, 0, 0.16, WZ); box(12, 0.16, 0.14, mats.plate, 0, H + 0.12, WZ);
    for (let x = -5.85; x <= 5.9; x += 0.6) box(0.05, H - 0.08, 0.14, mats.stud, x, H / 2 + 0.16, WZ);
    box(12, H + 0.2, 0.02, mats.drywall, 0, H / 2 + 0.12, WZ - 0.09);                                       // the far face of the wall
    K.solid(-6, 6, WZ - 0.12, WZ + 0.1);
    // side wall with the service entrance outside
    box(0.14, H + 0.2, 6.5, mats.drywall, -6, H / 2 + 0.12, 0.25); K.solid(-6.1, -5.9, -3, 3.5);
    box(0.32, 0.5, 0.2, mats.meter, -6.25, 1.6, 1.2); const meterDisc = cyl(0.11, 0.11, 0.02, E(0xffffff, 0.3), -6.37, 1.65, 1.2, K.main, 18); meterDisc.rotation.z = Math.PI / 2;
    pipe([[-6.25, 1.85, 1.2], [-6.25, 3.6, 1.2]], 0.04, mats.steel);                                       // service mast
    pipe([[-6.25, 3.5, 1.2], [-9, 3.9, 1.2]], 0.015, mats.dark);                                            // drop from the street
    cyl(0.12, 0.14, 4.5, mats.plate, -9.2, 2.25, 1.2, K.main, 10);                                          // utility pole stub

    // ---- the breaker panel, drawn large so the opening close-up reads well
    const PX = -3.3, PY = 1.45, PZ = WZ + 0.13;
    box(0.95, 1.45, 0.16, mats.steel, PX, PY, PZ);
    box(0.8, 1.3, 0.02, mats.dark, PX, PY, PZ + 0.085, K.main, false);
    const door = box(0.95, 1.45, 0.03, mats.steel, PX - 0.92, PY, PZ + 0.35); door.rotation.y = -1.1;
    K.sign(0.6, 0.85, ['CIRCUITS', '1 Kitchen  2 Lights', '3 Fan  4 Dryer', '5 EV  6 Porch'], '#f2f2ee', '#1b1d20', PX - 0.92, PY, PZ + 0.37).rotation.y = -1.1;
    box(0.44, 0.16, 0.06, mats.handle, PX, PY + 0.5, PZ + 0.11);                                             // main breaker
    box(0.2, 0.06, 0.04, mats.white, PX, PY + 0.5, PZ + 0.15, K.main, false);
    pipe([[PX, PY + 0.73, PZ], [PX, H + 0.3, PZ]], 0.035, mats.steel);
    pipe([[PX, H + 0.3, PZ], [-6.0, H + 0.3, PZ], [-6.0, 1.85, 1.2]], 0.03, mats.dark);                    // feed from the meter
    const circuits = [];
    const addBreaker = (i) => {
      const col = i % 2, row = Math.floor(i / 2), bx = PX - 0.17 + col * 0.34, by = PY + 0.22 - row * 0.2;
      box(0.26, 0.15, 0.05, mats.handle, bx, by, PZ + 0.1, K.main, false);
      const hnd = box(0.08, 0.06, 0.06, mats.white, bx, by - 0.03, PZ + 0.14, K.main, false);
      const lamp = box(0.035, 0.035, 0.02, ledOff, bx + 0.09, by + 0.045, PZ + 0.13, K.main, false);
      return { hnd, lamp, by, bx };
    };
    // circuit runs: out of the top of the panel, through holes in the studs, to the device
    const run = (pts, m) => { pipe(pts, 0.022, m); return pts; };
    // 1 kitchen outlets along the wall
    const outlet = (x, y) => {
      box(0.09, 0.13, 0.02, mats.white, x, y, WZ + 0.09, K.main, false);
      [-0.025, 0.025].forEach(dy => box(0.04, 0.025, 0.01, mats.dark, x, y + dy, WZ + 0.1, K.main, false));
      return box(0.025, 0.025, 0.01, ledOff, x + 0.035, y - 0.055, WZ + 0.1, K.main, false);
    };
    const c1 = run([[PX + 0.3, PY + 0.73, PZ], [PX + 0.3, 0.45, WZ + 0.02], [3.8, 0.45, WZ + 0.02]], mats.romexY);
    circuits.push({ name: 'Kitchen outlets', path: c1, leds: [outlet(-1.5, 0.45), outlet(0.3, 0.45), outlet(2.1, 0.45), outlet(3.8, 0.45)] });
    // 2 ceiling lights through a wall switch
    const lightAt = z => { cyl(0.01, 0.01, 0.35, mats.dark, 0, H + 0.02, z, K.main, 4); return ball(0.13, bulbOff, 0, H - 0.25, z, K.main, 1); };
    box(0.09, 0.13, 0.02, mats.white, -2.2, 1.2, WZ + 0.09, K.main, false);
    const sw = box(0.025, 0.05, 0.03, mats.white, -2.2, 1.2, WZ + 0.11, K.main, false);
    const c2 = run([[PX + 0.2, PY + 0.73, PZ], [PX + 0.2, H + 0.05, PZ], [-2.2, H + 0.05, WZ + 0.02], [-2.2, 1.2, WZ + 0.02], [-2.2, H - 0.05, WZ + 0.02], [0, H + 0.05, WZ + 0.02], [0, H + 0.05, 2.0]], mats.romexW);
    box(0.12, 0.12, 6, mats.plate, 0, H + 0.12, 0, K.main);                                                // ceiling joist carrying the run
    circuits.push({ name: 'Ceiling lights', path: c2, bulbs: [lightAt(-1.6), lightAt(0.4), lightAt(2.0)], sw });
    // 3 ceiling fan
    const fan = new T.Group(); fan.position.set(-3, H - 0.25, 0.8); K.main.add(fan);
    cyl(0.1, 0.1, 0.12, mats.white, 0, 0, 0, fan, 12);
    for (let i = 0; i < 4; i++) { const bl = box(0.6, 0.015, 0.14, mats.plate, 0, -0.05, 0, fan, false); bl.position.x = Math.cos(i * Math.PI / 2) * 0.35; bl.position.z = Math.sin(i * Math.PI / 2) * 0.35; bl.rotation.y = -i * Math.PI / 2; }
    cyl(0.012, 0.012, 0.3, mats.dark, -3, H - 0.05, 0.8, K.main, 4);
    const c3 = run([[PX - 0.2, PY + 0.73, PZ], [PX - 0.2, H + 0.02, PZ], [-3, H + 0.02, 0.8]], mats.romexW);
    circuits.push({ name: 'Ceiling fan', path: c3, fan });
    // 4 dryer on a 240 V circuit
    box(0.75, 0.95, 0.7, mats.white, 2.6, 0.6, WZ + 0.55); const dWin = cyl(0.22, 0.22, 0.02, M(0x7b8088, { metalness: 0.5 }), 2.6, 0.62, WZ + 0.91, K.main, 18); dWin.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) box(0.035, 0.28, 0.012, mats.steel, 0, 0, 0.012, dWin, false).rotation.z = i * Math.PI / 3;
    box(0.16, 0.16, 0.02, mats.white, 2.0, 0.95, WZ + 0.09, K.main, false);
    const dLed = box(0.03, 0.03, 0.01, ledOff, 2.0, 0.85, WZ + 0.1, K.main, false);
    const c4 = run([[PX - 0.3, PY + 0.73, PZ], [PX - 0.3, H - 0.25, WZ + 0.02], [2.0, H - 0.25, WZ + 0.02], [2.0, 0.95, WZ + 0.02]], mats.romexB);
    K.solid(2.2, 3.0, WZ, WZ + 0.95);
    circuits.push({ name: 'Dryer, 240 V', path: c4, leds: [dLed], drum: dWin });
    // 5 EV charger and the front of a car
    box(0.38, 0.6, 0.14, mats.white, 5.2, 1.25, WZ + 0.15); const evRing = cyl(0.1, 0.1, 0.02, ledOff, 5.2, 1.35, WZ + 0.23, K.main, 18); evRing.rotation.x = Math.PI / 2;
    pipe([[5.2, 0.95, WZ + 0.2], [5.0, 0.4, WZ + 0.8], [4.6, 0.75, WZ + 1.6]], 0.03, mats.dark);
    const car = new T.Group(); car.position.set(4.6, 0, 0.9); K.main.add(car);
    box(1.85, 0.62, 3.0, mats.car, 0, 0.62, 0, car); box(1.6, 0.5, 1.1, mats.glass, 0, 1.16, 0.6, car);
    [[-0.92, -0.9], [0.92, -0.9], [-0.92, 1.0], [0.92, 1.0]].forEach(w => wheel(K, 0.34, 0.24, mats.tire, w[0], 0.34, w[1], car));
    const port = ball(0.06, ledOff, 0, 0.75, -1.51, car, 1);
    K.solidBox(2.0, 3.2, 4.6, 0.9);
    const c5 = run([[PX + 0.1, PY + 0.73, PZ], [PX + 0.1, H - 0.1, WZ + 0.02], [5.2, H - 0.1, WZ + 0.02], [5.2, 1.55, WZ + 0.02]], mats.romexB);
    circuits.push({ name: 'EV charger', path: c5, leds: [evRing, port] });
    // 6 porch light outside the side wall
    const lantern = box(0.16, 0.26, 0.16, bulbOff, -6.2, 2.0, -1.4); box(0.2, 0.04, 0.2, mats.dark, -6.2, 2.15, -1.4, K.main, false);
    const c6 = run([[PX - 0.1, PY + 0.73, PZ], [PX - 0.1, H - 0.15, WZ + 0.02], [-5.95, H - 0.15, WZ + 0.02], [-5.95, 2.0, -1.4], [-6.12, 2.0, -1.4]], mats.romexW);
    circuits.push({ name: 'Porch light', path: c6, bulbs: [lantern] });
    // breakers and moving current for each circuit
    circuits.forEach((c, i) => {
      Object.assign(c, addBreaker(i));
      const n0 = K.main.children.length;
      flow(c.path, Math.max(6, Math.round(c.path.reduce((s2, p, j) => j ? s2 + Math.hypot(p[0] - c.path[j - 1][0], p[1] - c.path[j - 1][1], p[2] - c.path[j - 1][2]) : 0, 0) * 2.2)), spark, 0.035, 2.2);
      c.dots = K.main.children.slice(n0);
    });
    const room = new T.PointLight(0xfff1d0, 0, 10, 2); room.position.set(0, H - 0.4, 0.4); K.main.add(room);
    // labels
    [['Breaker panel', PX, PY + 1.05, PZ + 0.3], ['Power from the street', -6.6, 2.4, 1.2], ['Kitchen outlets', 1.2, 0.9, WZ + 0.3], ['Ceiling lights', 1.2, H + 0.45, 0.4],
      ['Ceiling fan', -3, H + 0.35, 0.8], ['Dryer, 240 V', 2.6, 1.45, WZ + 0.6], ['EV charger', 5.2, 1.9, WZ + 0.3], ['Porch light', -6.4, 2.5, -1.4]].forEach(l => label(l[0], l[1], l[2], l[3], K.main, 1.45));

    let t0 = 0;
    const setOn = (c, v, trip) => {
      c.hnd.position.y = c.by + (trip ? 0 : v ? 0.03 : -0.03);
      c.lamp.material = trip ? tripLed : v ? led : ledOff;
      c.dots.forEach(d => { d.visible = v; });
      (c.leds || []).forEach(l => { l.material = v ? led : ledOff; });
      (c.bulbs || []).forEach(b => { b.material = v ? bulbOn : bulbOff; });
      if (c.sw) c.sw.rotation.x = v ? -0.5 : 0.5;
    };
    const roomAt = (x, z) => {
      if (x < -6) return 'Service entrance';
      if (x < -2.6 && z < -1.6) return 'Breaker panel';
      if (x < -1.8) return 'Ceiling fan';
      if (x > 3.4) return 'EV charger';
      if (x > 1.6 && z < -1.2) return 'Laundry, 240 V';
      return z < -1.6 ? 'Kitchen outlets' : 'Lights';
    };
    return {
      groups: K.groups, colliders: K.colliders, mats, roomAt, onSlab: () => false, jib: null, dims: { F: 0.12 },
      view: { noun: 'wiring', orbit: { theta: 0.38, phi: 1.12, r: 12.5, tx: 0, ty: 1.4, tz: -0.6 }, walk: { x: -1.5, z: 3.2, yaw: 0 }, phases: false, roof: false,
        intro: { from: { theta: 0.08, phi: 1.5, r: 2.4, tx: PX, ty: PY + 0.1, tz: PZ }, delay: 6.5, dur: 5 },
        stops: [stop(-1.5, 3.2, PX, PY), stop(-3.1, -1.8, PX, -3), stop(-1.4, -1.4, -2.2, -3), stop(0.3, -1.6, 0.3, -3), stop(-2.2, 0.6, -3, 0.8), stop(1.4, -1.0, 2.6, -2.4), stop(2.9, 1.8, 5.2, -2.8), stop(-5.0, 1.5, -6.2, -1.4)] },
      tick(dt) {
        t0 += dt;
        K.tickFlows(dt);
        // power-up: breaker i switches on at 1 + i seconds while the camera is still close on the panel
        let lit = 0;
        circuits.forEach((c, i) => {
          const tOn = 1 + i * 0.9;
          let v = t0 >= tOn;
          const cyc = (t0 - 14) % 14;
          const trip = i === 0 && t0 > 14 && cyc >= 0 && cyc < 2.5;
          if (trip) v = false;
          setOn(c, v, trip);
          if (v && c.bulbs) lit += c.bulbs.length;
          if (c.fan) c.fan.rotation.y += v ? dt * 6 : 0;
          if (c.drum) c.drum.rotation.z += v ? dt * 4 : 0;
        });
        room.intensity = lit * 0.35;
        meterDisc.rotation.x += dt * 3;
      },
      reset() { t0 = 0; }
    };
  }

  /* ---------- retail: an outfitter's shop floor ---------- */
  function retail(T) {
    const K = kit(T), { M, E, box, cyl, ball } = K;
    const mats = {
      orange: M(0xff5a1f), grass: M(0x6f8f4e), floor: M(0xb88a5c, { roughness: 0.55 }), wall: M(0xf1ece3), shelf: M(0x5a4636), metal: M(0x2a2c2f, { metalness: 0.4, roughness: 0.5 }),
      counter: M(0x34404a), top: M(0xeceae6, { roughness: 0.3 }), glass: M(0xa9cde6, { transparent: true, opacity: 0.25, roughness: 0.05 }), screen: E(0x7fc8ff, 0.9),
      lamp: E(0xfff1c9, 1.4), skin: M(0xd8d2c8), jacket: M(0x2b6cb0), jacket2: M(0xb5482f), boot: M(0x6b4a2f), tent: M(0x4f7a3a, { flatShading: true })
    };
    K.ground(50, 50, mats.grass);
    box(14, 0.12, 10, mats.floor, 0, 0.06, 0, K.groups.site, false);
    box(14, 3.2, 0.15, mats.wall, 0, 1.6, -5); K.solid(-7, 7, -5.1, -4.92);
    box(0.15, 3.2, 10, mats.wall, -7, 1.6, 0); K.solid(-7.1, -6.92, -5, 5);
    box(0.08, 3.2, 10, mats.glass, 7, 1.6, 0, K.main, false); K.solid(6.92, 7.1, -5, 5);
    // back-wall shelving filled with products (one instanced mesh, each item its own color)
    const cols = [0xb5482f, 0x2b6cb0, 0x4f7a3a, 0xc9a24b, 0x8a5a3c, 0x6b7b8c, 0xe9d8b4, 0x1f3a5f];
    const items = [];
    for (let u = 0; u < 4; u++) {
      const ux = -5.1 + u * 3.2;
      [-1.4, 1.4].forEach(dx => box(0.06, 2.4, 0.45, mats.shelf, ux + dx, 1.2, -4.7));
      for (let s = 0; s < 4; s++) {
        box(2.8, 0.04, 0.45, mats.shelf, ux, 0.3 + s * 0.6, -4.7, K.main, false);
        for (let i = 0; i < 7; i++) items.push([ux - 1.2 + i * 0.4, 0.3 + s * 0.6 + 0.14, -4.72, cols[(u * 3 + s * 2 + i) % cols.length]]);
      }
    }
    K.solid(-7, 7, -5, -4.4);
    const im = new T.InstancedMesh(new T.BoxGeometry(0.3, 0.24, 0.32), new T.MeshStandardMaterial({ roughness: 0.7 }), items.length);
    const mtx = new T.Matrix4(), col = new T.Color();
    items.forEach((it, i) => { mtx.makeTranslation(it[0], it[1], it[2]); im.setMatrixAt(i, mtx); im.setColorAt(i, col.setHex(it[3])); });
    im.castShadow = true; im.receiveShadow = true; K.main.add(im);
    // boot wall on the left
    for (let s = 0; s < 4; s++) for (let i = 0; i < 6; i++) {
      box(0.32, 0.03, 0.5, mats.shelf, -6.7, 0.5 + s * 0.55, -2.6 + i * 0.8, K.main, false);
      box(0.28, 0.22, 0.12, mats.boot, -6.7, 0.63 + s * 0.55, -2.6 + i * 0.8 - 0.08);
      box(0.12, 0.3, 0.12, mats.boot, -6.7, 0.75 + s * 0.55, -2.6 + i * 0.8 + 0.06);
    }
    K.solid(-7, -6.4, -3, 2);
    // display tables
    [[-2.2, 0], [1.4, 0.4]].forEach((t, k) => {
      box(2.2, 0.08, 1.1, mats.shelf, t[0], 0.8, t[1]); [-0.95, 0.95].forEach(dx => box(0.08, 0.76, 0.9, mats.metal, t[0] + dx, 0.4, t[1]));
      for (let i = 0; i < 6; i++) box(0.5, 0.06 + (i % 3) * 0.06, 0.4, new T.MeshStandardMaterial({ color: cols[(i + k * 3) % cols.length], roughness: 0.8 }), t[0] - 0.75 + (i % 3) * 0.75, 0.88 + (i % 3) * 0.03, t[1] + (i < 3 ? -0.25 : 0.25));
      K.solidBox(2.3, 1.2, t[0], t[1]);
    });
    // a turning display stand
    const spin = new T.Group(); spin.position.set(-2.4, 0, 3); K.main.add(spin);
    cyl(0.5, 0.5, 0.1, mats.metal, 0, 0.05, 0, spin); cyl(0.04, 0.04, 1.6, mats.metal, 0, 0.85, 0, spin, 8);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; box(0.34, 0.5, 0.06, i % 2 ? mats.jacket : mats.jacket2, Math.cos(a) * 0.32, 1.3, Math.sin(a) * 0.32, spin).rotation.y = -a; }
    K.solidBox(1.1, 1.1, -2.4, 3);
    // mannequins
    [[3.6, -2.2, mats.jacket], [4.6, -2.0, mats.jacket2]].forEach(m => {
      cyl(0.05, 0.05, 0.9, mats.skin, m[0] - 0.08, 0.45, m[1], K.main, 8); cyl(0.05, 0.05, 0.9, mats.skin, m[0] + 0.08, 0.45, m[1], K.main, 8);
      cyl(0.2, 0.17, 0.65, m[2], m[0], 1.25, m[1], K.main, 12); ball(0.12, mats.skin, m[0], 1.72, m[1], K.main, 1);
      K.solidBox(0.5, 0.5, m[0], m[1]);
    });
    // a tent on display
    const tent = new T.Mesh(new T.ConeGeometry(1.1, 1.3, 4), mats.tent); tent.position.set(-4.6, 0.65, 3); tent.rotation.y = Math.PI / 4; tent.castShadow = true; K.main.add(tent);
    K.solidBox(1.6, 1.6, -4.6, 3);
    // checkout counter
    box(2.6, 1.0, 0.7, mats.counter, 4.6, 0.5, 2.8); box(0.7, 1.0, 1.6, mats.counter, 5.6, 0.5, 1.7); box(2.7, 0.05, 0.8, mats.top, 4.6, 1.02, 2.8);
    box(0.35, 0.25, 0.05, mats.screen, 4.2, 1.25, 2.7); box(0.3, 0.06, 0.25, mats.metal, 4.2, 1.07, 2.85);
    K.solid(3.3, 6.0, 0.9, 3.2);
    // signs and pendant lights
    K.sign(3.2, 0.7, ['NEW ARRIVALS'], '#ff5a1f', '#1b1d20', 0, 2.75, -4.85);
    const fw = K.sign(2.4, 0.6, ['FOOTWEAR'], '#1b1d20', '#ffffff', -6.85, 2.75, 0); fw.rotation.y = Math.PI / 2;
    [[-3, -1.5], [1, -1.5], [-3, 2], [1, 2], [4.6, 2.2]].forEach(p => { cyl(0.01, 0.01, 0.6, mats.metal, p[0], 2.9, p[1], K.main, 4); cyl(0.12, 0.25, 0.2, mats.lamp, p[0], 2.55, p[1], K.main, 12); });

    let t0 = 0;
    const roomAt = (x, z) => {
      if (x < -7 || x > 7 || z < -5 || z > 5) return 'Outside';
      if (z < -3.4) return 'New arrivals wall';
      if (x < -5.6) return 'Footwear';
      if (x > 3 && z > 0.6) return 'Checkout';
      if (x > 3) return 'Jackets';
      if (x < -1 && z > 1.6) return 'Camp gear';
      return 'Shop floor';
    };
    return {
      groups: K.groups, colliders: K.colliders, mats, roomAt, onSlab: () => false, jib: null, dims: { F: 0.12 },
      view: { noun: 'shop', orbit: { theta: 0.5, phi: 1.02, r: 18, tx: 0, ty: 1.2, tz: -0.5 }, walk: { x: 0, z: 4.6, yaw: 0 }, phases: false, roof: false,
        stops: [stop(0, 4.6, 0, -4.8, 'Front door'), stop(-0.4, 1.6, -2.2, 0), stop(-0.4, -3.2, 1, -4.8), stop(-5.4, -1.2, -6.8, -0.5), stop(-3.6, 1.6, -4.6, 3),
          stop(-1, 1.9, -2.4, 3), stop(-0.4, -1.2, 1.4, 0.4), stop(2.6, -1.5, 4.1, -2.1), stop(3, -0.6, 4.4, 2.8)] },
      tick(dt) { t0 += dt; spin.rotation.y = t0 * 0.6; }
    };
  }

  /* ---------- sales: an equipment lot ---------- */
  function sales(T) {
    const K = kit(T), { M, E, box, cyl } = K;
    const mats = {
      orange: M(0xff5a1f), grass: M(0x6f8f4e), gravel: M(0xa8a399, { roughness: 1 }), office: M(0xe9e4da), roof: M(0x2f353a), glass: M(0x1b2836, { roughness: 0.1 }),
      white: M(0xffffff), pole: M(0x8b9096, { metalness: 0.5 }), lamp: E(0xfff1c9, 1.2)
    };
    K.ground(70, 70, mats.grass);
    box(30, 0.04, 22, mats.gravel, 0, 0.02, 0, K.groups.site, false);
    // sales office
    box(7, 3, 4.5, mats.office, -10, 1.5, -7.5); box(7.6, 0.25, 5.1, mats.roof, -10, 3.1, -7.5);
    box(2.4, 1.4, 0.06, mats.glass, -11.4, 1.6, -5.24, K.main, false); box(1.1, 2.2, 0.06, mats.glass, -8.6, 1.1, -5.24, K.main, false);
    K.sign(5, 1.1, ['EQUIPMENT SALES', 'Financing \u00b7 Trade-ins'], '#1b1d20', '#ffffff', -10, 3.9, -5.4);
    K.solid(-13.5, -6.5, -9.8, -5.2);
    // a row of tractors, trailers, mowers and a side-by-side
    const bodies = [mats.orange, M(0x2f6b3a), M(0xc8553d), M(0x2b6cb0)];
    [-6, -1.5, 3, 7.5].forEach((x, i) => { tractor(K, bodies[i], x, -2.5, 0, i % 2 === 0); K.solidBox(2.0, i % 2 === 0 ? 4.8 : 3.6, x, -2.5 + (i % 2 === 0 ? 0.6 : 0.2)); });
    [[-4, 4.5], [1.5, 4.5]].forEach(t => { trailer(K, t[0], t[1], Math.PI / 2); K.solidBox(5.6, 2.4, t[0], t[1]); });
    utv(K, M(0x2b6cb0), 7, 4.5, -0.4); K.solidBox(2.4, 3.4, 7, 4.5);
    [-5, -2.5, 0, 2.5].forEach((x, i) => { mower(K, bodies[(i + 1) % 4], x, 8.5, 0); K.solidBox(1.5, 1.6, x, 8.6); });
    // price tags on stakes
    [[-6, 1], [-1.5, 0.6], [3, 1], [7.5, 0.6], [-4, 6.6], [1.5, 6.6], [7, 6.8]].forEach(p => {
      cyl(0.02, 0.02, 1, mats.pole, p[0] + 1.3, 0.5, p[1], K.main, 6); box(0.5, 0.32, 0.03, mats.white, p[0] + 1.3, 1.1, p[1]);
    });
    // pennant string between poles
    const poles = [[-14, -10], [14, -10], [14, 10], [-14, 10]];
    poles.forEach(p => { cyl(0.06, 0.08, 4.5, mats.pole, p[0], 2.25, p[1], K.main, 8); cyl(0.25, 0.1, 0.2, mats.lamp, p[0], 4.5, p[1], K.main, 10); });
    const flags = [];
    const fmat = [mats.orange, mats.white, M(0x2b6cb0)];
    for (let s = 0; s < 4; s++) {
      const a = poles[s], b = poles[(s + 1) % 4], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.2);
      for (let i = 1; i < n; i++) {
        const k = i / n, f = new T.Mesh(new T.ConeGeometry(0.18, 0.4, 3), fmat[(s + i) % 3]);
        f.position.set(a[0] + (b[0] - a[0]) * k, 4.2 - Math.sin(k * Math.PI) * 0.5, a[1] + (b[1] - a[1]) * k); f.rotation.x = Math.PI;
        K.main.add(f); flags.push(f);
      }
    }
    // one tractor out on a test drive
    const td = tractor(K, M(0xf2b705), 10, -8, 0, false);

    let t0 = 0;
    const roomAt = (x, z) => {
      if (x < -6.5 && z < -4.6) return 'Sales office';
      if (z < 0.8 && z > -5.5) return 'Tractor row';
      if (z < 6.6 && z > 2.4) return x > 5 ? 'Side-by-sides' : 'Trailers';
      if (z >= 6.6) return 'Mowers';
      if (x > 6 && z < -5) return 'Test-drive loop';
      return 'The lot';
    };
    return {
      groups: K.groups, colliders: K.colliders, mats, roomAt, onSlab: () => false, jib: null, dims: { F: 0 },
      view: { noun: 'lot', orbit: { theta: 0.5, phi: 1.0, r: 30, tx: 0, ty: 0.8, tz: 0 }, walk: { x: 0, z: 11.5, yaw: 0 }, phases: false, roof: false,
        stops: [stop(0, 11.5, 0, 8.5, 'Front gate'), stop(-7.5, 11, -2.5, 8.5), stop(-7.5, 6.8, -4, 4.5), stop(-8, -4.6, -10, -6.5), stop(-8, 1.5, -6, -2.5),
          stop(-4, 1, -1.5, -2.5), stop(1.2, 1, 3, -2.5), stop(9.5, 2, 7, 4.5), stop(10, -3.5, 10, -8)] },
      tick(dt) {
        t0 += dt;
        const a = t0 * 0.22;
        td.position.set(10 + Math.cos(a) * 2.6, 0, -7.6 + Math.sin(a) * 1.6); td.rotation.y = -a;
        flags.forEach((f, i) => { f.rotation.z = Math.sin(t0 * 3 + i) * 0.25; });
      }
    };
  }

  const api = { yard, trees, plumbing, electrical, retail, sales };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else g.IHB_SCENES = api;
})(typeof window !== 'undefined' ? window : globalThis);
