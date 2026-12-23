import * as T from "./vendor/three.module.min.js";
export function ocean(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true }),
    s = new T.Scene(),
    c = new T.OrthographicCamera(-12, 12, 9, -9, 0.1, 100);
  r.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  c.position.set(0, 21, 29);
  c.lookAt(0, 0, 0);
  s.add(new T.HemisphereLight(0xfffaff, 0xd4c0db, 1.75));
  const sun = new T.DirectionalLight(0xffedcc, 2.25);
  sun.position.set(-8, 14, 6);
  s.add(sun);
  r.shadowMap.enabled = true;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -12,
    right: 12,
    top: 12,
    bottom: -12,
  });
  sun.shadow.normalBias = 0.035;
  function group(p, x, y, z) {
    let a = new T.Group();
    p.add(a);
    a.position.set(x, y, z);
    return a;
  }
  const mats = new Map(),
    geo = new Map();
  function mesh(p, g, color, x, y, z, w, h, d) {
    if (!mats.has(color))
      mats.set(color, new T.MeshStandardMaterial({ color, flatShading: true }));
    let a = new T.Mesh(g, mats.get(color));
    a.position.set(x, y, z);
    a.scale.set(w, h, d);
    a.castShadow = a.receiveShadow = true;
    p.add(a);
    return a;
  }
  const cube = new T.BoxGeometry(),
    stone = new T.DodecahedronGeometry();
  const box = (p, k, ...a) => mesh(p, cube, k, ...a),
    rock = (p, k, ...a) => mesh(p, stone, k, ...a);
  function cyl(p, k, x, y, z, b, h, t = b, n = 12) {
    let id = t / b + "-" + n;
    if (!geo.has(id)) geo.set(id, new T.CylinderGeometry(t / b, 1, 1, n));
    return mesh(p, geo.get(id), k, x, y, z, b, h, b);
  }
  const red = 0xed4933,
    white = 0xfff4d6,
    ink = 0x203652,
    wood = 0x985032,
    gold = 0xffb521;
  const water = box(s, 0x138db3, 0, -0.17, 0, 100, 0.3, 100);
  water.material = new T.ShaderMaterial({
    vertexShader:
      "varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}",
    fragmentShader: `varying vec3 v; void main(){float a=sin(v.x*1.7+v.z)*.2+sin(v.z*3.)*.12;float l=length((v.xz-vec2(1.,-2.))*vec2(.8,1.))+a;vec3 col=mix(vec3(.035,.41,.69),vec3(.055,.76,.81),smoothstep(-14.,3.,v.z));col=mix(col,vec3(.28,.89,.83),1.-smoothstep(4.,8.,l));if(l<5.2)col=vec3(.51,.94,.85);if(abs(l-4.72)<.09)col=vec3(.94,1.,.92);gl_FragColor=vec4(col,1.);}`,
  });
  let seed = 17;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const waves = [];
  for (let i = 0; i < 230; i++) {
    let a = box(
      s,
      i % 4 ? 0x59d6de : white,
      rand() * 38 - 19,
      0.01,
      rand() * 34 - 17,
      0.12 + rand() * 0.65,
      0.014,
      0.04 + rand() * 0.07,
    );
    a.castShadow = false;
    waves.push(a);
  }
  const land = group(s, 1, 0, -2);
  function tree(p, x, y, z, h) {
    cyl(p, wood, x, y + h * 0.22, z, 0.105, h * 0.5);
    for (let i = 0; i < 3; i++)
      cyl(
        p,
        [0x126052, 0x098264, 0x49af59][i],
        x,
        y + h * (0.47 + i * 0.19),
        z,
        h * (0.27 - 0.04 * i),
        h * 0.53,
        0,
        7,
      );
  }
  function isle(p, size) {
    p.scale.setScalar(size);
    for (let [k, y, w, h, t] of [
      [0xfad180, 0.25, 4.35, 0.61, 4],
      [0x91ce47, 0.66, 4, 0.28, 3.8],
    ]) {
      let a = cyl(p, k, 0, y, 0, w, h, t, 14);
      a.scale.x *= 1.23;
    }
    for (let i = 0; i < 31; i++) {
      let a = rand() * 6.28,
        b = 0.2 + rand() * 0.64;
      if (Math.sin(a) > 0.6 && Math.cos(a) < 0.3) continue;
      let m = rock(
        p,
        i % 2 ? 0x617286 : 0x849097,
        Math.cos(a) * 5,
        0.18,
        Math.sin(a) * 4,
        b,
        b * 1.14,
        b,
      );
      m.rotation.y = a;
    }
    for (let i = 0; i < 26; i++) {
      let a = rand() * 6.28;
      if (Math.sin(a) > 0.25 && Math.cos(a) < 0.67) continue;
      tree(p, Math.cos(a) * 4, 0.78, Math.sin(a) * 3.1, 1 + rand() * 2.2);
    }
  }
  isle(land, 1);
  for (let [x, z, b] of [
    [-11, -9, 0.61],
    [12, -12, 0.74],
    [12, 8, 0.52],
    [-14, 6, 0.49],
  ])
    isle(group(s, x, 0, z), b);
  const tower = group(land, 0.42, 0.8, -0.52);
  for (let i = 0; i < 4; i++)
    cyl(
      tower,
      i % 2 ? red : white,
      0,
      0.62 + i * 1.24,
      0,
      1.17 - i * 0.128,
      1.24,
      1.042 - i * 0.128,
    );
  for (let i = 0; i < 4; i++)
    box(
      tower,
      ink,
      0,
      0.59 + i * 1.24,
      1.09 - i * 0.128,
      i ? 0.26 : 0.57,
      i ? 0.46 : 1.16,
      0.11,
    );
  for (let [y, b, h, k, t] of [
    [5, 1.12, 0.25, ink, 1.12],
    [5.65, 0.65, 1.12, gold, 0.65],
    [6.26, 0.94, 0.18, ink, 0.94],
    [6.69, 0.99, 0.8, red, 0.09],
    [7.28, 0.05, 0.6, ink, 0.05],
  ])
    cyl(tower, k, 0, y, 0, b, h, t);
  for (let i = 0; i < 12; i++) {
    let a = (i * Math.PI) / 6;
    box(tower, ink, Math.cos(a), 5.41, Math.sin(a), 0.05, 0.64, 0.05);
    if (i % 2 === 0)
      box(
        tower,
        ink,
        0.66 * Math.cos(a),
        5.7,
        0.66 * Math.sin(a),
        0.08,
        1.1,
        0.08,
      );
  }
  let rail = new T.Mesh(new T.TorusGeometry(1, 0.044, 5, 12), mats.get(ink));
  rail.rotation.x = 1.57;
  rail.position.y = 5.72;
  tower.add(rail);
  box(tower, red, 0.42, 7.45, 0, 0.85, 0.39, 0.07);
  function hut(x, z, rot, k) {
    let p = group(land, x, 0.79, z);
    p.rotation.y = rot;
    box(p, k, 0, 0.68, 0, 1.94, 1.36, 1.6);
    for (let i of [-1, 1]) {
      box(p, red, 0, 1.7, i * 0.49, 2.32, 0.18, 1.32).rotation.x = i * 0.67;
      box(p, ink, i * 0.63, 0.8, 0.82, 0.39, 0.48, 0.06);
    }
    box(p, wood, 0, 0.51, 0.82, 0.48, 1.02, 0.08);
    box(p, white, 0.6, 2, -0.25, 0.33, 1, 0.34);
  }
  hut(-2.2, 0.53, 0.42, white);
  hut(2.49, 1.17, -0.55, 0xffbb33);
  for (let i = 0; i < 19; i++) {
    box(land, 0xe29b54, -0.74, 0.84, 2 + i * 0.29, 1.52, 0.14, 0.275);
    if (i % 4 === 0)
      for (let j of [-1, 1])
        cyl(land, wood, -0.74 + j * 0.78, 0.59, 2 + i * 0.29, 0.108, 1.26);
  }
  for (let i = 0; i < 50; i++) {
    let x = rand() * 6 - 3,
      z = 1.6 + rand() * 1.45;
    if (Math.abs(x + 0.74) > 0.95 && x * x + z * z < 13)
      rock(land, i % 3 ? gold : white, x, 0.9, z, 0.1, 0.13, 0.1);
  }
  const boat = group(s, 4, 0, 6);
  for (let [k, y, b, h, t] of [
    [ink, 0.27, 0.87, 0.58, 1.2],
    [white, 0.6, 1.21, 0.17, 1.24],
    [wood, 0.71, 1.11, 0.07, 1.11],
  ])
    cyl(boat, k, 0, y, 0, b, h, t, 8).scale.x *= 0.51;
  cyl(boat, wood, 0, 1.94, 0, 0.05, 2.48);
  box(boat, red, 0, 3.12, 0.31, 0.06, 0.27, 0.62);
  for (let j of [-1, 1]) {
    let g = new T.BufferGeometry();
    g.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [
          0,
          2.92,
          0,
          0,
          0.98,
          j,
          0.3,
          1.54,
          j * 0.39,
          0,
          0.98,
          j,
          0,
          0.98,
          0,
          0.3,
          1.54,
          j * 0.39,
          0,
          0.98,
          0,
          0,
          2.92,
          0,
          0.3,
          1.54,
          j * 0.39,
        ],
        3,
      ),
    );
    g.computeVertexNormals();
    let a = mesh(boat, g, j === 1 ? white : 0xff792e, 0, 0, 0, 1, 1, 1);
    a.material = mats.get(j === 1 ? white : 0xff792e).clone();
    a.material.side = T.DoubleSide;
  }
  boat.rotation.y = -0.94;
  let birds = Array.from({ length: 6 }, (_, i) => {
    let b = group(s, 0, 0, 0);
    for (let j of [-1, 1])
      box(b, white, j * 0.22, 0, 0, 0.48, 0.074, 0.14).rotation.z = j * 0.32;
    return b;
  });
  let race = false;
  function size() {
    let ratio = innerWidth / innerHeight,
      h = ratio < 1 ? Math.max(11, 7 / ratio) : 9.4,
      w = h * ratio;
    Object.assign(c, { left: -w, right: w, top: h, bottom: -h });
    c.setViewOffset(
      innerWidth,
      innerHeight,
      0,
      innerHeight * (ratio < 1 && !race ? -0.045 : 0),
      innerWidth,
      innerHeight,
    );
    c.updateProjectionMatrix();
    r.setSize(innerWidth, innerHeight, false);
  }
  size();
  addEventListener("resize", size);
  let last = 0,
    goal = 4;
  r.setAnimationLoop((ms) => {
    if (ms - last < 32 || document.querySelector("dialog[open]")) return;
    last = ms;
    let t = ms * 0.001;
    boat.position.y = 0.12 * Math.sin(t * 2);
    boat.rotation.z = 0.08 * Math.sin(t * 2);
    boat.position.x += (goal - boat.position.x) * 0.046;
    waves.forEach((a, i) => (a.scale.x = 0.35 + 0.26 * Math.sin(i + t)));
    birds.forEach((a, i) =>
      a.position.set(
        6 * Math.cos(t * 0.31 + i * 0.41),
        4.4 + Math.sin(i + t),
        -3 + 4 * Math.sin(t * 0.31 + i * 0.41),
      ),
    );
    r.render(s, c);
  });
  // Batch static scenery by geometry and material on tablet GPUs.
  for (const root of [
    land,
    ...s.children.filter(
      (x) => x.isGroup && x.children.length > 40 && x !== land,
    ),
  ]) {
    let batches = new Map();
    for (const a of [...root.children]) {
      if (!a.isMesh) continue;
      let key = a.geometry.id + "-" + a.material.id;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(a);
    }
    for (const items of batches.values()) {
      if (items.length < 2) continue;
      let batch = new T.InstancedMesh(
        items[0].geometry,
        items[0].material,
        items.length,
      );
      items.forEach((a, i) => {
        a.updateMatrix();
        batch.setMatrixAt(i, a.matrix);
        root.remove(a);
      });
      batch.castShadow = batch.receiveShadow = true;
      root.add(batch);
    }
  }
  const stripe = tower.children[1].material.clone();
  tower.children[1].material = tower.children[3].material = stripe;
  function sail(n) {
    goal = 4 - (n % 3);
    boat.position.x = 9;
    land.rotation.y = Math.sin(n * 2) * 0.42;
    stripe.color.setHex([red, 0x1870bf, 0x109277, 0x8946b4][n % 4]);
    mats
      .get(0x91ce47)
      .color.setHex(
        [0x91ce47, 0xeeb74a, 0xd4f2ff, 0x86c79e][Math.floor(n / 6)],
      );
  }
  sail.race = (active) => {
    race = active;
    size();
    c.position.z = active ? 41 : 29;
    boat.position.z = active ? 19 : 6;
    boat.position.x = goal = active ? -4 : 4;
    boat.rotation.y = active ? 1.57 : -0.94;
  };
  sail.move = (fraction) => {
    let x = c.right * (2 * fraction - 1);
    boat.rotation.y = x > goal ? 1.57 : -1.57;
    goal = x;
  };
  return sail;
}
