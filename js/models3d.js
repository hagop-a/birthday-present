/* Shared 3D bits: renderer, chunky toon people, the poodle, dinosaurs. */
window.World3D = {
  renderer: null,
  init() {
    if (this.renderer) return;
    this.renderer = new THREE.WebGLRenderer({ canvas: G.c3, antialias: true });
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.cam = new THREE.PerspectiveCamera(50, 16 / 9, .1, 400); this.resize();
    const d = new Uint8Array([120, 120, 120, 255, 195, 195, 195, 255, 255, 255, 255, 255]);
    this.ramp = new THREE.DataTexture(d, 3, 1); this.ramp.needsUpdate = true;
  },
  resize() { this.renderer.setPixelRatio(G.dpr); this.renderer.setSize(G.px[0], G.px[1], false); this.cam.aspect = G.px[0] / G.px[1]; this.cam.updateProjectionMatrix(); },
  mat(col, o = {}) { return new THREE.MeshToonMaterial({ color: col, gradientMap: this.ramp, ...o }); },
  mesh(geo, col, x = 0, y = 0, z = 0, parent, sx = 1, sy = sx, sz = sx) {
    const m = new THREE.Mesh(geo, typeof col === 'string' ? this.mat(col) : col); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; if (parent) parent.add(m); return m;
  },
  // bake several coloured parts into one geometry: [geometry, colour, x, y, z, sx, sy, sz, rx, ry, rz]
  merge(parts) {
    const pos = [], nor = [], col = [], M = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (const [geo, c, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0] of parts) {
      const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(M.compose(new THREE.Vector3(x, y, z), q.setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
      const k = new THREE.Color(c), p = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); } for (let i = 0; i < p.length / 3; i++) col.push(k.r, k.g, k.b);
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return o;
  },
  // free GPU memory when a chapter ends
  dispose(scene) { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) for (const m of [].concat(o.material)) { if (m.map) m.map.dispose(); m.dispose(); } if (o.isInstancedMesh || o.isLight) o.dispose(); }); }
};

/* A little person about 1.7 units tall, facing +z. Animate with poseWalk / posePump. */
function person3D(L) {
  const W = World3D, g = new THREE.Group(), S = new THREE.SphereGeometry(1, 20, 14), body = new THREE.Group(); g.add(body);
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10), skin = W.mat(L.skin), hair = W.mat(L.hair), shirt = W.mat(L.shirt), pants = W.mat(L.pants), ink = W.mat('#2d1a2c');
  W.mesh(new THREE.CylinderGeometry(.2, .29, .52, 14), shirt, 0, .7, 0, body); W.mesh(S, shirt, 0, .95, 0, body, .22, .12, .2);
  const head = new THREE.Group(); head.position.y = 1.32; body.add(head);
  W.mesh(S, skin, 0, 0, .03, head, .36, .35, .34);
  W.mesh(new THREE.SphereGeometry(1, 20, 14, 0, TAU, 0, Math.PI * .5), hair, 0, .05, -.02, head, .4, .38, .39).rotation.x = -.22;
  W.mesh(S, hair, 0, .02, -.12, head, .37, .33, .29);
  if (L.hairStyle === 'long') { W.mesh(S, hair, 0, -.2, -.17, head, .37, .44, .23); for (const k of [-1, 1]) W.mesh(S, hair, k * .31, -.12, .02, head, .11, .32, .17); W.mesh(S, hair, .12, .24, .24, head, .25, .1, .13).rotation.z = -.35; }
  else if (L.hairStyle === 'curly') { // a mop of round curls, clear of the face
    const r = seeded(11), C = new THREE.IcosahedronGeometry(1, 2), P = []; for (let i = 0; i < 150; i++) { const h = 1 - 2 * (i + .5) / 150, a = i * 2.39996, q = Math.sqrt(1 - h * h), x = Math.cos(a) * q, z = Math.sin(a) * q; if (h < -.42 || z > .1 && h < .42 - Math.abs(x) * .3 || h < -.05 && z > -.1) continue; P.push([C, '#ffffff', x * .405, .05 + h * .385 + (r() - .5) * .03, -.02 + z * .4, .078 + r() * .03]); } for (let i = -3; i <= 3; i++) P.push([C, '#ffffff', i * .085, .215 - Math.abs(i) * .012 + (i % 2) * .03, .335 - Math.abs(i) * .022, .07]); W.mesh(W.merge(P), hair, 0, 0, 0, head); for (const k of [-1, 1]) W.mesh(S, skin, k * .37, -.03, 0, head, .06, .08, .05);
  }
  else { for (let i = -2; i <= 2; i++) W.mesh(new THREE.ConeGeometry(.1, .24, 6), hair, i * .11, .25 - Math.abs(i) * .02, .27, head).rotation.set(2.2, 0, -i * .15); for (const k of [-1, 1]) W.mesh(S, skin, k * .37, -.03, 0, head, .06, .08, .05); }
  for (const k of [-1, 1]) { W.mesh(S, ink, k * .13, -.02, .355, head, .042, .062, .03); W.mesh(S, W.mat('#ffffff'), k * .13 + .012, .01, .384, head, .014); }
  if (L.glasses) { // two round-cornered frames, a bridge over the nose and arms back to the ears
    for (const k of [-1, 1]) { const f = W.mesh(new THREE.TorusGeometry(.105, .014, 8, 28), ink, k * .135, -.01, .392, head, 1.04, .9, 1); f.rotation.y = k * .2; const a = W.mesh(new THREE.BoxGeometry(.018, .022, .36), ink, k * .312, .02, .2, head); a.rotation.y = -k * .37; } W.mesh(new THREE.TorusGeometry(.034, .012, 6, 10, Math.PI), ink, 0, .005, .415, head);
  }
  const smile = W.mesh(new THREE.TorusGeometry(.065, .014, 6, 12, Math.PI), ink, 0, -.1, .365, head); smile.rotation.z = Math.PI;
  const limb = (x, y, m, tip, len, r) => { const p = new THREE.Group(); p.position.set(x, y, 0); body.add(p); W.mesh(cap(r, len), m, 0, -len / 2, 0, p); tip(p); return p; };
  g.armL = limb(-.25, .92, shirt, p => W.mesh(S, skin, 0, -.38, 0, p, .085), .26, .075); g.armR = limb(.25, .92, shirt, p => W.mesh(S, skin, 0, -.38, 0, p, .085), .26, .075);
  g.legL = limb(-.12, .46, pants, p => W.mesh(S, '#ffffff', 0, -.38, .05, p, .1, .075, .15), .24, .095); g.legR = limb(.12, .46, pants, p => W.mesh(S, '#ffffff', 0, -.38, .05, p, .1, .075, .15), .24, .095);
  g.head = head; g.body = body; g.scale.setScalar(L.size); return g;
}
function poseWalk(g, ph, amt) { // amt 0 = standing, 1 = running
  const s = Math.sin(ph) * amt; g.legL.rotation.x = s * .95; g.legR.rotation.x = -s * .95; g.armL.rotation.set(-s * .9, 0, -.18); g.armR.rotation.set(s * .9, 0, .18);
  g.body.position.y = Math.abs(Math.cos(ph)) * .09 * amt; g.body.rotation.x = .1 * amt; g.head.rotation.x = -.06 * amt;
}
function posePump(g, y, arms, sway = 0) { g.body.position.y = y; g.armL.rotation.set(0, 0, -2.7 + sway * .35 - (1 - arms) * -2.4); g.armR.rotation.set(0, 0, 2.7 + sway * .35 - (1 - arms) * 2.4); g.legL.rotation.x = y * .8; g.legR.rotation.x = -y * .5; g.body.rotation.x = 0; g.head.rotation.x = 0; }

function dog3D() { // even curls from nose to toes, tiny bare tail
  const W = World3D, g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const curl = new THREE.IcosahedronGeometry(1, 1), S = new THREE.SphereGeometry(1, 12, 10), col = FAMILY.dogColor, lt = shade(col, .22), dk = shade(col, -.2), tones = [col, shade(col, .1), shade(col, -.09)], r = seeded(9);
  const coat = (x, y, z, sx, sy, sz, n, size, p = body, c) => { // small curls spread evenly over an ellipsoid
    const parts = [[S, c || col, 0, 0, 0, sx * .95, sy * .95, sz * .95]];
    for (let i = 0; i < n; i++) { const a = i * 2.39996, h = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - h * h); parts.push([curl, c || tones[i % 3], Math.cos(a) * q * sx, h * sy, Math.sin(a) * q * sz, size * (.85 + r() * .3)]); }
    return W.mesh(W.merge(parts), W.mat('#ffffff', { vertexColors: true }), x, y, z, p);
  };
  coat(0, .45, 0, .2, .2, .35, 90, .062);
  const head = g.head = new THREE.Group(); head.position.set(0, .76, .33); body.add(head);
  coat(0, 0, 0, .19, .18, .18, 54, .055, head);
  for (const k of [-1, 1]) { coat(k * .2, -.05, -.02, .055, .13, .08, 20, .042, head, dk); W.mesh(S, '#2d1a2c', k * .08, .03, .215, head, .03); }
  W.mesh(S, lt, 0, -.05, .22, head, .085, .068, .11); W.mesh(S, '#2d1a2c', 0, -.02, .33, head, .036, .03, .025);
  g.legs = [[-.12, .2], [.12, .2], [-.12, -.22], [.12, -.22]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, .32, z); body.add(p); coat(0, -.14, 0, .06, .16, .065, 22, .036, p); return p; });
  g.tail = new THREE.Group(); g.tail.position.set(0, .56, -.36); body.add(g.tail); W.mesh(new THREE.CapsuleGeometry(.02, .07, 3, 6), lt, 0, .05, -.02, g.tail).rotation.x = -.5;
  g.body = body; return g;
}
function poseDog(g, ph, amt, t) { g.legs.forEach((l, i) => { l.rotation.x = Math.sin(ph * 1.35 + (i === 0 || i === 3 ? 0 : Math.PI)) * .9 * amt; }); g.body.position.y = Math.abs(Math.sin(ph * 1.35)) * .12 * amt; g.tail.rotation.z = Math.sin(t * 15) * .5; }

function longneck3D(col) {
  const S = new THREE.SphereGeometry(1, 14, 10), C = new THREE.CylinderGeometry(1, 1, 1, 10), parts = [[S, col, 0, 4, 0, 2.1, 1.9, 3.4]];
  for (const [x, z] of [[-1.1, 1.7], [1.1, 1.7], [-1.1, -1.7], [1.1, -1.7]]) parts.push([C, shade(col, -.15), x, 1.5, z, .6, 3.2, .6]);
  for (let i = 0; i < 22; i++) { const k = i / 21; parts.push([S, col, 0, 4.8 + k * 6.6, 2.6 + Math.sin(k * 1.5) * 2.4, 1.05 - k * .5, 1, 1.05 - k * .5]); }
  for (let i = 0; i < 9; i++) { const k = i / 8; parts.push([S, col, Math.sin(k * 2) * .6, 3.9 - k * 2.6, -3 - k * 4.6, .95 - k * .8, .95 - k * .8, 1]); }
  parts.push([S, col, 0, 11.8, 5.7, .75, .6, 1.2]); for (const k of [-1, 1]) parts.push([S, '#2d1a2c', k * .6, 12, 6, .13]);
  for (let i = 0; i < 8; i++) parts.push([S, shade(col, -.25), (i % 2 ? 1 : -1) * (1.2 + (i % 3) * .2), 5 + (i % 3) * .3, -2 + i * .55, .35, .3, .4]);
  const m = new THREE.Mesh(World3D.merge(parts), World3D.mat('#ffffff', { vertexColors: true })); m.castShadow = true; return m;
}
