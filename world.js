import * as T from "./vendor/three.module.min.js";
const cream = 0xfff1d4,
  white = 0xfffcf4,
  wood = 0xbe7448,
  oak = 0xf5bd77,
  dark = 0x493348,
  black = 0x2d233b,
  pink = 0xf48295,
  red = 0xf14039,
  blue = 0x398bef,
  navy = 0x34446e,
  mint = 0x5bc7ae,
  green = 0x59ae5a,
  leaf = 0x268065,
  yellow = 0xffbc27,
  lilac = 0x996cdd,
  sky = 0x91dcff;
const colors = {
  red,
  blue,
  green,
  yellow,
  pink,
  white,
  purple: lilac,
  orange: 0xff7c28,
  black: navy,
};
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 20, 14),
  cylinder = new T.CylinderGeometry(1, 1, 1, 28),
  mats = new Map();
function group(p, x = 0, y = 0, z = 0) {
  let a = new T.Group();
  a.position.set(x, y, z);
  p.add(a);
  return a;
}
function mesh(g, p, c, x, y, z, w, h, d) {
  if (!mats.has(c))
    mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.79 }));
  let a = new T.Mesh(g, mats.get(c));
  a.castShadow = a.receiveShadow = true;
  a.position.set(x, y, z);
  a.scale.set(w, h, d);
  p.add(a);
  return a;
}
const box = (...v) => mesh(cube, ...v),
  ball = (...v) => mesh(sphere, ...v),
  tube = (p, c, x, y, z, r, h) => mesh(cylinder, p, c, x, y, z, r, h, r);
function text(p, t, x, y, z, w, h, bg = "#fff7da", fg = "#323353") {
  let c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  let ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 192);
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 110px Arial";
  ctx.fillText(t, 256, 102, 475);
  let texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  let a = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: texture }),
  );
  a.position.set(x, y, z);
  p.add(a);
  return a;
}
function plant(p, x, y, z, s = 1) {
  let g = group(p, x, y, z);
  g.scale.setScalar(s);
  tube(g, 0xe77451, 0, 0.26, 0, 0.34, 0.52);
  tube(g, 0xff9365, 0, 0.49, 0, 0.39, 0.11);
  for (let i = 0; i < 8; i++) {
    let branch = group(g, 0, 0.52, 0);
    branch.rotation.y = i * 2.4;
    ball(
      branch,
      i % 2 ? leaf : green,
      0.21,
      0.38,
      0,
      0.165,
      0.53,
      0.105,
    ).rotation.z = -0.42 - i * 0.06;
  }
}
function character(p, x, z, age, style) {
  const npc = style !== 0,
    kid = age < 10,
    skin = [0xffbd86, 0xf5ae7e, 0xae644b, 0xf5c299][style],
    hair = [0x4c2630, 0x79382d, 0x302233, 0x442833][style],
    shirt = [yellow, red, mint, lilac][style];
  let g = group(p, x, 0, z),
    body = group(g),
    limbs = [],
    head = group(body, 0, 1.79, 0);
  g.scale.setScalar(age < 5 ? 0.71 : kid ? 0.86 : 1.04);
  ball(body, shirt, 0, 1, 0, 0.43, 0.52, 0.33);
  tube(body, shirt, 0, 0.91, 0, 0.39, 0.49);
  ball(body, navy, 0, 0.62, 0, 0.39, 0.24, 0.31);
  for (let j of [-1, 1]) {
    let arm = group(body, 0.41 * j, 1.24, 0);
    limbs.push(arm);
    arm.rotation.z = j * 0.18;
    ball(arm, shirt, 0, -0.17, 0, 0.145, 0.27, 0.15);
    ball(arm, skin, 0, -0.43, 0, 0.137, 0.16, 0.135);
    let leg = group(body, j * 0.205, 0.58, 0);
    limbs.push(leg);
    tube(leg, navy, 0, -0.21, 0, 0.154, 0.4);
    ball(leg, cream, 0, -0.43, 0.055, 0.185, 0.145, 0.24);
    ball(leg, red, 0, -0.39, 0.06, 0.187, 0.113, 0.24);
  }
  if (!npc && kid) {
    box(body, blue, 0, 0.89, 0.307, 0.35, 0.27, 0.06);
    for (let j of [-1, 1]) {
      box(body, blue, j * 0.16, 1.13, 0.275, 0.08, 0.42, 0.05);
      ball(body, cream, j * 0.16, 1.04, 0.326, 0.044, 0.044, 0.03);
    }
  }
  if (age >= 10) {
    head.scale.setScalar(0.91);
    if (!npc) {
      tube(body, age < 19 ? mint : navy, 0, 1.31, 0, 0.39, 0.14);
      box(body, cream, 0, 0.99, 0.34, 0.25, 0.13, 0.04);
    }
    if (age >= 19 && (!npc || style === 2))
      for (let j of [-1, 1]) {
        mesh(
          new T.TorusGeometry(0.144, 0.019, 6, 24),
          head,
          navy,
          j * 0.208,
          0.011,
          0.53,
          1,
          1,
          1,
        );
        box(head, navy, 0, 0.035, 0.525, 0.16, 0.022, 0.022);
      }
  }
  ball(head, skin, 0, 0, 0, 0.58, 0.56, 0.52);
  ball(head, hair, 0, 0.22, -0.084, 0.62, 0.48, 0.56);
  if (style === 1) {
    ball(head, hair, 0, 0.68, -0.22, 0.33, 0.32, 0.32);
    ball(head, hair, 0, 0.54, -0.22, 0.37, 0.11, 0.34);
  }
  for (let j of [-1, 1]) {
    ball(head, skin, j * 0.555, -0.04, 0, 0.112, 0.14, 0.12);
    ball(head, black, j * 0.205, 0.014, 0.493, 0.055, 0.078, 0.042);
    ball(head, white, j * 0.205 + 0.014, 0.049, 0.529, 0.016, 0.018, 0.011);
    ball(head, 0xf48774, j * 0.335, -0.098, 0.407, 0.084, 0.049, 0.035);
    ball(head, hair, j * 0.51, 0.17, 0.19, 0.103, 0.25, 0.17);
  }
  for (let i = -1; i <= 1; i++)
    ball(
      head,
      hair,
      i * 0.278,
      0.379 + i * 0.032,
      0.325,
      0.257,
      0.185,
      0.22,
    ).rotation.z = 0.34;
  let smile = new T.Mesh(
    new T.TorusGeometry(0.098, 0.016, 8, 18, 1.9),
    mats.get(black),
  );
  smile.position.set(0, -0.091, 0.506);
  smile.rotation.z = -2.52;
  head.add(smile);
  g.rotation.y = npc ? -0.36 : 0.6;
  return { g, limbs, head, body };
}
function toy(p, id) {
  const [type, tint] = id.split("_"),
    c = colors[tint] || yellow;
  let g = group(p);
  if (type === "ball") {
    ball(g, c, 0, 0.4, 0, 0.42, 0.42, 0.42);
    ball(g, white, -0.13, 0.68, 0.26, 0.075, 0.05, 0.058);
  } else if (type === "bear") {
    for (let j of [-1, 1]) {
      ball(g, wood, j * 0.24, 0.89, 0, 0.14, 0.14, 0.11);
      ball(g, wood, j * 0.25, 0.15, 0.13, 0.16, 0.15, 0.19);
      ball(g, wood, j * 0.29, 0.37, 0, 0.126, 0.17, 0.13);
    }
    ball(g, wood, 0, 0.35, 0, 0.28, 0.31, 0.23);
    ball(g, wood, 0, 0.68, 0, 0.36, 0.32, 0.29);
    ball(g, cream, 0, 0.62, 0.253, 0.15, 0.11, 0.06);
    ball(g, dark, 0, 0.66, 0.306, 0.05, 0.04, 0.034);
    for (let j of [-1, 1])
      ball(g, black, j * 0.13, 0.753, 0.267, 0.034, 0.038, 0.033);
  } else if (type === "apple" || type === "orange") {
    ball(g, c, 0, 0.29, 0, 0.34, 0.31, 0.33);
    tube(g, wood, 0, 0.63, 0, 0.03, 0.19);
    ball(g, green, 0.105, 0.67, 0, 0.15, 0.063, 0.078).rotation.z = 0.45;
  } else if (type === "bag" || type === "case") {
    box(g, c, 0, 0.43, 0, 0.78, 0.76, 0.39);
    box(g, cream, 0, 0.33, 0.21, 0.57, 0.31, 0.11);
    for (let j of [-1, 1]) {
      tube(g, dark, j * 0.16, 0.87, 0, 0.036, 0.2);
      ball(g, navy, j * 0.28, 0.075, 0, 0.08, 0.08, 0.08);
    }
    box(g, dark, 0, 0.98, 0, 0.39, 0.067, 0.067);
    box(g, navy, 0, 0.4, 0.27, 0.37, 0.035, 0.02);
  } else if (type === "cup" || type === "water" || type === "milk") {
    tube(g, type === "cup" ? c : white, 0, 0.32, 0, 0.24, 0.58);
    tube(g, c, 0, 0.34, 0, 0.247, 0.26);
    tube(g, type === "cup" ? wood : blue, 0, 0.63, 0, 0.198, 0.032);
    if (type === "cup") ball(g, c, 0.256, 0.33, 0, 0.129, 0.15, 0.08);
    else {
      tube(g, white, 0, 0.64, 0, 0.137, 0.16);
      tube(g, blue, 0, 0.77, 0, 0.15, 0.09);
    }
  } else if (
    type === "cake" ||
    type === "bread" ||
    type === "pizza" ||
    type === "sandwich"
  ) {
    tube(g, white, 0, 0.05, 0, 0.52, 0.085);
    if (type === "cake") {
      tube(g, wood, 0, 0.21, 0, 0.36, 0.27);
      tube(g, pink, 0, 0.38, 0, 0.37, 0.12);
      ball(g, red, 0, 0.49, 0, 0.1, 0.11, 0.1);
    }
    if (type === "bread") {
      ball(g, 0xdc8639, 0, 0.23, 0, 0.48, 0.195, 0.25);
      for (let i = -1; i < 2; i++)
        ball(g, oak, i * 0.19, 0.39, 0, 0.046, 0.026, 0.13);
    }
    if (type === "pizza") {
      tube(g, oak, 0, 0.132, 0, 0.45, 0.105);
      for (let i = 0; i < 6; i++)
        tube(g, red, Math.cos(i) * 0.27, 0.193, Math.sin(i) * 0.27, 0.08, 0.02);
    }
    if (type === "sandwich")
      for (let [i, k] of [oak, green, red, oak].entries())
        box(g, k, 0, 0.15 + i * 0.073, 0, 0.66, 0.086, 0.51);
  } else if (type === "key") {
    tube(g, yellow, -0.22, 0.09, 0, 0.2, 0.11);
    box(g, yellow, 0.13, 0.09, 0, 0.6, 0.1, 0.126);
    box(g, yellow, 0.36, 0.09, 0.075, 0.12, 0.1, 0.23);
    tube(g, wood, -0.22, 0.16, 0, 0.09, 0.025);
  } else if (type === "flower") {
    plant(g, 0, 0, 0, 0.56);
    for (let i = -1; i <= 1; i++) {
      tube(g, leaf, i * 0.16, 0.52, 0, 0.022, 0.7);
      ball(g, pink, i * 0.16, 0.87 - Math.abs(i) * 0.1, 0, 0.134, 0.14, 0.12);
    }
  } else if (type === "umbrella") {
    tube(g, navy, 0, 0.58, 0, 0.036, 1.13);
    ball(g, c, 0, 0.88, 0, 0.51, 0.28, 0.51);
    tube(g, c, 0, 0.83, 0, 0.5, 0.1);
  } else if (type === "pencil") {
    for (let i = -1; i <= 1; i++) {
      let a = group(g, i * 0.14, 0.06, 0);
      a.rotation.x = 1.57;
      tube(a, c, 0, 0, 0, 0.055, 0.83);
      tube(a, red, 0, -0.4, 0, 0.057, 0.12);
    }
  } else if (type === "camera") {
    box(g, navy, 0, 0.34, 0, 0.85, 0.58, 0.36);
    box(g, white, 0, 0.45, 0, 0.87, 0.16, 0.38);
    box(g, navy, -0.18, 0.66, 0, 0.26, 0.13, 0.2);
    tube(g, black, 0, 0.34, 0.25, 0.233, 0.22).rotation.x = 1.571;
    tube(g, blue, 0, 0.34, 0.37, 0.143, 0.03).rotation.x = 1.571;
  } else if (type === "block") {
    box(g, c, 0, 0.32, 0, 0.64, 0.64, 0.64);
    text(g, "A", 0, 0.32, 0.325, 0.52, 0.46);
  } else {
    let tag =
      {
        ticket: "TICKET",
        pass: "PASS",
        card: "CARD",
        phone: "09:15",
        book: "ABC",
        photo: "PHOTO",
        letter: "MAIL",
        menu: "MENU",
        file: "FILE",
        map: "MAP",
        passport: "UK",
        bill: "£ 8",
        poster: "ART",
        train: "12:30",
      }[type] || tint;
    box(g, c, 0, 0.12, 0, 0.82, 0.18, 0.65);
    box(g, white, 0, 0.12, 0.02, 0.78, 0.085, 0.65);
    text(
      g,
      tag,
      0,
      0.218,
      0,
      0.71,
      0.37,
      type === "phone" ? "#27233b" : "#fff4d1",
      type === "phone" ? "white" : "#312744",
    ).rotation.x = -1.57;
  }
  return g;
}
function windowFrame(p, x, z, w) {
  let g = group(p, x, 2.38, z);
  box(g, white, 0, 0, 0, w + 0.26, 2.39, 0.18);
  box(g, sky, 0, 0, 0.108, w, 2.15, 0.05);
  for (let i = 0; i < 6; i++) {
    let h = 0.42 + ((i * 7) % 5) * 0.136;
    box(
      g,
      i % 2 ? 0x80b6d2 : 0xb1cdd8,
      ((i - 2.5) * w) / 6,
      h / 2 - 1.07,
      0.15,
      w / 6,
      h,
      0.04,
    );
  }
  ball(g, white, -0.39, 0.49, 0.15, 0.46, 0.12, 0.05);
  ball(g, white, -0.55, 0.59, 0.15, 0.2, 0.15, 0.05);
  box(g, white, 0, 0, 0.21, 0.1, 2.22, 0.1);
  box(g, white, 0, 0, 0.21, w, 0.09, 0.08);
  box(g, cream, 0, -1.18, 0.1, w + 0.52, 0.16, 0.51);
}
function shelf(p, x, z) {
  let g = group(p, x, 0, z);
  box(g, wood, 0, 0.78, 0, 2.51, 1.56, 0.7);
  box(g, 0x884739, 0, 0.8, 0.36, 2.32, 1.32, 0.08);
  for (let i = 0; i < 2; i++) {
    box(g, oak, 0, i * 0.7 + 0.116, 0.38, 2.43, 0.1, 0.15);
    for (let j = 0; j < 7; j++) {
      let h = 0.31 + 0.23 * Math.abs(Math.sin(j * 24 + i));
      box(
        g,
        [mint, pink, yellow, cream, lilac, blue][(j + i) % 6],
        -0.98 + j * 0.186,
        i * 0.7 + 0.17 + h / 2,
        0.447,
        0.156,
        h,
        0.24,
      );
    }
    box(g, i ? mint : pink, 0.69, i * 0.7 + 0.38, 0.449, 0.76, 0.4, 0.24);
    box(g, cream, 0.69, i * 0.7 + 0.41, 0.584, 0.27, 0.06, 0.05);
  }
  box(g, oak, 0, 1.57, 0.05, 2.7, 0.15, 0.94);
  plant(g, 0.8, 1.63, 0.18, 0.68);
}
function desk(p, x, z, w = 2.6) {
  box(p, oak, x, 1.02, z, w, 0.16, 1.08);
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      box(
        p,
        wood,
        x + i * (w * 0.5 - 0.17),
        0.52,
        z + j * 0.39,
        0.13,
        1.04,
        0.13,
      );
}
function bench(p, x, z, c) {
  box(p, c, x, 0.62, z, 2.8, 0.26, 0.93);
  box(p, c, x, 1, z - 0.44, 2.82, 0.97, 0.22);
  for (let j of [-1, 1]) box(p, wood, x + j, 0.26, z, 0.22, 0.52, 0.61);
}
function tree(p, x, z) {
  tube(p, wood, x, 1, z, 0.19, 2);
  for (let [a, y, b, r] of [
    [0, 2.65, 0, 1.04],
    [-0.52, 2, 0.07, 0.68],
    [0.48, 2.12, 0.09, 0.71],
  ])
    ball(p, a ? leaf : green, x + a, y, z + b, r, r * 1.14, r);
}
function set(p, kind, n) {
  let outside = ["park", "street", "station"].includes(kind),
    floor = outside ? 0x86c779 : 0xe9a767;
  box(p, 0xb67461, 0, -0.37, 0, 10.36, 0.62, 7.36);
  box(p, cream, 0, -0.13, 0, 10.42, 0.22, 7.42);
  for (let i = 0; i < 14; i++)
    box(
      p,
      outside ? floor : i % 2 ? 0xfacb89 : 0xf5bc7f,
      0,
      -0.04,
      -3.25 + i * 0.5,
      10,
      0.08,
      0.495,
    );
  if (outside) {
    box(p, 0xffdaae, 0, 0.005, 0.45, 9.98, 0.02, 3.8);
    tree(p, -4.21, -2.36);
    tree(p, 4.14, -2.54);
    for (let i = 0; i < 8; i++)
      ball(p, leaf, i - 3.5, 0.41, -3.1, 0.69, 0.65, 0.38);
    if (kind === "park") {
      bench(p, -1, -2, wood);
      for (let i = 0; i < 8; i++) {
        tube(p, white, -3.47 + i * 0.88, 0.63, -3, 0.072, 1.25);
        box(p, white, 0, 0.76, -3, 7.9, 0.12, 0.13);
      }
    } else if (kind === "station") {
      box(p, blue, 0, 1.53, -2.74, 7.28, 3.02, 1.29);
      box(p, white, 0, 1.94, -2.06, 7.28, 1.48, 0.08);
      for (let i = -3; i <= 3; i++)
        box(p, navy, i, 1.99, -1.99, 0.79, 0.91, 0.12);
      box(p, cream, 1, 1.32, -1.88, 1.58, 2.64, 0.18);
      for (let i of [0.65, 1.35]) box(p, navy, i, 1.87, -1.76, 0.49, 1, 0.08);
      text(p, "LONDON", -1, 2.94, -1.85, 2.27, 0.57, "#222449", "white");
    } else {
      box(p, 0xd78e69, 0, 1.82, -2.88, 6.99, 3.64, 1.32);
      for (let x of [-2.32, 0, 2.32]) {
        box(p, navy, x, 1.32, -2.16, 1.75, 2.51, 0.19);
        box(p, sky, x, 1.65, -2.05, 1.55, 1.52, 0.08);
      }
      for (let i = 0; i < 14; i++)
        box(
          p,
          i % 2 ? cream : red,
          i * 0.5 - 3.25,
          2.77,
          -1.88,
          0.5,
          0.22,
          1,
        ).rotation.x = 0.26;
      text(p, "BAKERY", 0, 3.31, -2.11, 2.38, 0.55);
    }
  } else {
    let wall = [0x99d6cb, 0xffc19b, 0x95c6ee, 0xe9acc6, 0xc0adf0][n % 5];
    box(p, wall, 0, 1.97, -3.55, 10.25, 4, 0.21);
    box(p, wall, -5.06, 1.97, 0, 0.22, 4, 7.23);
    box(p, cream, 0, 3.98, -3.55, 10.36, 0.14, 0.31);
    box(p, cream, -5.06, 3.98, 0, 0.31, 0.14, 7.32);
    for (let i = 0; i < 10; i++)
      box(p, cream, -4.91, 0.54, -3.11 + i * 0.693, 0.1, 1.06, 0.676);
    box(p, cream, 0, 0.14, -3.4, 10, 0.27, 0.12);
    if (kind !== "school") windowFrame(p, -1.45, -3.38, 2.94);
    let picture = group(p, -4.88, 2.49, 0.62);
    picture.rotation.y = 1.57;
    box(picture, wood, 0, 0, 0, 1.72, 1.94, 0.09);
    box(picture, cream, 0, 0, 0.06, 1.55, 1.78, 0.06);
    ball(picture, yellow, 0.29, 0.4, 0.11, 0.264, 0.264, 0.035);
    for (let i = 0; i < 4; i++) {
      let a = mesh(
        new T.TorusGeometry(0.53 - i * 0.098, 0.055, 9, 24, Math.PI),
        picture,
        [pink, yellow, mint, lilac][i],
        0,
        -0.42,
        0.113,
        1,
        1,
        1,
      );
      a.castShadow = false;
    }
    if (kind === "room" || kind === "flat") {
      box(p, wood, -3.82, 0.42, -0.8, 1.91, 0.63, 4.29);
      box(p, oak, -3.82, 0.91, -2.97, 2.03, 1.78, 0.24);
      box(p, cream, -3.82, 0.83, -0.8, 1.92, 0.36, 4.26);
      ball(p, white, -3.82, 1.08, -2.22, 0.81, 0.21, 0.47);
      box(p, n ? lilac : blue, -3.82, 1.04, -0.04, 1.95, 0.27, 2.78);
      for (let i = 0; i < 4; i++)
        box(p, sky, -3.82, 1.19, i * 0.55 - 0.93, 1.96, 0.041, 0.096);
      shelf(p, 2.59, -2.91);
      plant(p, 4.38, 0, -1.68, 1.36);
      let rug = tube(p, 0xff9269, 0.08, 0.028, 0.38, 2.99, 0.046);
      rug.scale.z = 2.36;
      for (let i = 0; i < 3; i++) {
        let rim = tube(
          p,
          [cream, 0xffae6f, 0xffce82][i],
          0.08,
          0.058 + i * 0.009,
          0.38,
          2.83 - i * 0.14,
          0.012,
        );
        rim.scale.z = 2.2 - i * 0.14;
      }
      for (let i = 0; i < 8; i++) {
        let a = i * 2.4;
        ball(
          p,
          cream,
          Math.sin(a) * 2.29,
          0.097,
          0.38 + Math.cos(a) * 1.58,
          0.08,
          0.015,
          0.08,
        );
      }
      for (let i = 0; i < 7; i++) {
        let f = mesh(
          new T.ConeGeometry(0.192, 0.407, 4),
          p,
          [pink, yellow, mint, blue][i % 4],
          0.4 + i * 0.61,
          3.42 - 0.21 * Math.sin(i * 0.52),
          -3.25,
          1,
          1,
          0.15,
        );
        f.rotation.z = Math.PI;
      }
    } else if (kind === "school" || kind === "office") {
      if (kind === "school") {
        box(p, oak, -1.42, 2.34, -3.34, 5.32, 2.56, 0.17);
        box(p, 0x27635b, -1.42, 2.34, -3.22, 5.06, 2.34, 0.12);
        text(
          p,
          n === 3 ? "A B C" : "1 + 2 = 3",
          -1.42,
          2.41,
          -3.146,
          3.5,
          1.12,
          "#28645a",
          "#fff6c8",
        );
      }
      desk(p, -2.12, -1.94);
      shelf(p, 3.2, -2.97);
      plant(p, -4.22, 0, 1.62);
      if (kind === "office") {
        box(p, navy, -2.4, 1.85, -1.93, 1.59, 1.05, 0.14);
        box(p, blue, -2.4, 1.85, -1.84, 1.49, 0.94, 0.06);
        tube(p, navy, -2.4, 1.32, -1.94, 0.09, 0.46);
      }
    } else {
      let title =
        {
          cafe: "COFFEE",
          shop: "MARKET",
          hotel: "HOTEL",
          studio: "STUDIO",
          kitchen: "HOME",
        }[kind] || "DINER";
      if (kind === "studio") {
        for (let i = 0; i < 3; i++) {
          let x = 0.64 + i * 1.65;
          box(p, wood, x, 1.68, -3.3, 1.51, 1.68, 0.17);
          box(p, cream, x, 1.68, -3.18, 1.4, 1.56, 0.11);
          box(p, [sky, pink, mint][i], x, 1.72, -3.08, 1.21, 1.24, 0.05);
          ball(p, yellow, x + 0.24, 1.99, -3.03, 0.22, 0.22, 0.05);
          ball(p, [leaf, navy, green][i], x, 1.36, -3.015, 0.58, 0.25, 0.08);
        }
        tube(p, navy, -3.41, 1.1, -1.7, 0.06, 2.2);
        tube(p, navy, -3.41, 0.05, -1.7, 0.42, 0.1);
        tube(p, navy, -3.41, 2.42, -1.7, 0.56, 0.47).rotation.x = 1.57;
        tube(p, cream, -3.41, 2.42, -1.44, 0.49, 0.08).rotation.x = 1.57;
      } else if (kind === "kitchen") {
        box(p, white, 3.54, 1.55, -2.91, 1.71, 3.08, 0.94);
        box(p, navy, 3.54, 2.07, -2.41, 1.7, 0.045, 0.04);
        box(p, wood, 2.93, 1.52, -2.37, 0.11, 0.73, 0.11);
        box(p, mint, 1.09, 0.69, -2.8, 2.91, 1.37, 1.06);
        box(p, cream, 1.09, 1.4, -2.8, 3.03, 0.12, 1.15);
        plant(p, 1.93, 1.47, -2.69, 0.67);
        bench(p, -2.65, -2.43, mint);
      } else {
        box(p, wood, 2.29, 1.04, -3.06, 4.51, 2.08, 0.69);
        for (let i = 0; i < 7; i++)
          for (let j = 0; j < 2; j++) {
            tube(
              p,
              [cream, pink, blue, mint][(i + j) % 4],
              0.54 + i * 0.59,
              1.05 + j * 0.64,
              -2.57,
              0.162,
              0.42,
            );
            box(p, oak, 2.26, 0.78 + j * 0.64, -2.63, 4.29, 0.099, 0.46);
          }
        bench(p, -2.65, -2.43, n % 2 ? red : mint);
        plant(p, -4.31, 0, 1.39);
      }
      if (kind !== "kitchen")
        text(p, title, 2.27, 2.95, -3.33, 3.26, 0.91, "#343051", "#ffecb6");
    }
  }
}

export function createWorld(onTap) {
  const canvas = document.querySelector("#world"),
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(1.7, devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  let scene = new T.Scene(),
    camera = new T.OrthographicCamera(-9, 9, 7, -7, 0.1, 100);
  camera.position.set(6, 11, 18);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  scene.add(new T.HemisphereLight(0xfffbeb, 0xeab7dc, 1.67));
  let sun = new T.DirectionalLight(0xffedcd, 2.1);
  sun.position.set(5, 11, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.0002;
  scene.add(sun);
  let root,
    hero,
    npc,
    targets = {},
    moving,
    held,
    goal,
    callback,
    highlight,
    placed = {},
    active = true,
    tables = false,
    transfer = null,
    offset = 0,
    aim = 0,
    lastGift,
    photoMode = false;
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0),
    marker = document.querySelector("#markers");
  function screen(v) {
    let pos = v.clone().project(camera);
    return [((pos.x + 1) * innerWidth) / 2, ((1 - pos.y) * innerHeight) / 2];
  }
  function resize() {
    let top =
        document.querySelector("header").getBoundingClientRect().bottom + 4,
      rect = document.querySelector("main").getBoundingClientRect(),
      side = rect.left > innerWidth * 0.5;
    let w = side ? rect.left : innerWidth,
      h = side ? innerHeight - top : rect.top - top;
    let unit = Math.min(w / 12.7, Math.max(h, 180) / 9.6);
    let dx = ((innerWidth - w) * 0.5) / unit,
      dy = (top + h / 2 - innerHeight / 2) / unit + 1.41;
    if (photoMode) {
      unit = Math.min(w / 6, h / 4.5);
      let pos = npc.g.position.clone();
      pos.y = npc.g.scale.x * 1.52;
      pos.applyMatrix4(camera.matrixWorldInverse);
      dx = pos.x + ((innerWidth - w) * 0.5) / unit + offset;
      dy = pos.y + (top + h / 2 - innerHeight / 2) / unit + aim;
    }
    Object.assign(camera, {
      left: dx - innerWidth / 2 / unit,
      right: dx + innerWidth / 2 / unit,
      top: dy + innerHeight / 2 / unit,
      bottom: dy - innerHeight / 2 / unit,
    });
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
  }
  new ResizeObserver(resize).observe(document.querySelector("main"));
  addEventListener("resize", resize);
  resize();
  function load(level, n) {
    if (root) {
      root.traverse((a) => {
        if (a.isMesh) {
          if (![sphere, cube, cylinder].includes(a.geometry))
            a.geometry.dispose();
          if (a.material.map) {
            a.material.map.dispose();
            a.material.dispose();
          }
        }
      });
      scene.remove(root);
    }
    root = group(scene);
    targets = {};
    placed = {};
    moving = held = callback = lastGift = null;
    photoMode = false;
    sun.color.setHex(n === 14 ? 0xffbc8e : 0xffedcd);
    set(root, level.kind, n);
    hero = character(
      root,
      level.kind === "room" || level.kind === "park" ? -0.38 : 1.04,
      2.29,
      level.age,
      0,
    );
    npc = character(
      root,
      2.31,
      -0.99,
      level.peer ? level.age : 32,
      level.style,
    );
    targets.npc = npc.g;
    transfer = null;
    tables = !["park", "room"].includes(level.kind);
    const height = level.age < 10 ? 0.78 : 1.04;
    if (tables) {
      for (let x of [-1.6, 2.77]) {
        let t = group(root, x, 0, 0.51);
        t.scale.y = height / 1.1;
        desk(t, 0, 0, 3.21);
        box(
          t,
          level.kind === "cafe" ? red : mint,
          0,
          0.86,
          0,
          3.13,
          0.19,
          1.01,
        );
      }
    }
    level.items.forEach((id, i) => {
      let [x, z] = tables
        ? [
            [-2.4, 0.51],
            [-0.81, 0.51],
            [1.96, 0.51],
            [3.55, 0.51],
          ][i]
        : [
            [-2.06, 0.51],
            [-0.34, -0.88],
            [1.56, 1.19],
            [3.82, 1.92],
          ][i];
      let y = tables ? height + 0.024 : 0.104;
      let g = toy(root, id);
      g.position.set(x, y, z);
      g.rotation.y = 0.23;
      targets[id] = g;
      let mat = tube(root, cream, x, y - 0.009, z, tables ? 0.49 : 0.68, 0.018);
      placed[id] = mat;
    });
    resize();
  }
  function hold(id) {
    if (held) held.visible = false;
    held = targets[id];
    placed[id].visible = false;
    hero.body.add(held);
    held.scale.setScalar(0.66);
    held.position.set(0, 0.82, 0.59);
  }
  function give(id, animate = false) {
    if (lastGift) lastGift.visible = false;
    lastGift = targets[id];
    let a = targets[id];
    const from = npc.body.worldToLocal(a.getWorldPosition(new T.Vector3()));
    npc.body.add(a);
    a.position.set(0.03, 0.99, 0.61);
    if (animate) transfer = { a, from, to: a.position.clone(), t: 0 };
    a.scale.setScalar(0.55);
    held = null;
  }
  function hint(id) {
    highlight = id;
    marker.innerHTML = id ? '<span class="pin">↓</span>' : "";
  }
  function walk(v, fn) {
    goal = v.clone();
    goal.y = 0;
    goal.x = T.MathUtils.clamp(goal.x, -2.36, 4.46);
    goal.z = T.MathUtils.clamp(goal.z, -0.94, 3.05);
    if (tables) goal.z = Math.max(1.58, goal.z);
    moving = true;
    callback = fn;
  }
  let pointer;
  canvas.onpointerdown = (e) => (pointer = [e.clientX, e.clientY]);
  canvas.onpointerup = (e) => {
    if (
      !pointer ||
      Math.hypot(e.clientX - pointer[0], e.clientY - pointer[1]) > 25 ||
      callback ||
      !active ||
      photoMode
    )
      return;
    pointer = null;
    ray.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      camera,
    );
    let hit = null,
      best = Infinity;
    for (let [id, a] of Object.entries(targets)) {
      if (!a.visible || (id !== "npc" && a.parent !== root)) continue;
      let bounds = new T.Box3().setFromObject(a),
        center = bounds.getCenter(new T.Vector3()),
        [x, y] = screen(center),
        dist = Math.hypot(x - e.clientX, y - e.clientY);
      let inside = ray.ray.intersectsBox(bounds);
      if (
        (inside ||
          dist <
            Math.max(25, (innerWidth / (camera.right - camera.left)) * 0.65)) &&
        dist < best
      ) {
        hit = id;
        best = dist;
      }
    }
    if (hit) {
      let v = targets[hit].position.clone();
      v.z += hit === "npc" ? 0.86 : targets[hit].position.y > 0.6 ? 1.06 : 0.68;
      v.x -= hit === "npc" ? (tables ? 0.72 : 1.04) : 0.36;
      walk(v, () => {
        hero.g.rotation.y = hit === "npc" ? (tables ? 2.85 : 2.35) : 0.47;
        onTap(hit);
      });
    } else {
      let v = ray.ray.intersectPlane(plane, new T.Vector3());
      if (v && Math.abs(v.x) < 5 && Math.abs(v.z) < 3.6) {
        walk(v, null);
      }
    }
  };
  let last = 0;
  renderer.setAnimationLoop((ms) => {
    if (!root || document.querySelector("dialog[open]") || ms - last < 30)
      return;
    const dt = Math.min(0.06, (ms - last) / 1000),
      time = ms / 1000;
    last = ms;
    if (transfer) {
      transfer.t = Math.min(1, transfer.t + dt * 2.7);
      const { a, from, to, t } = transfer;
      a.position.lerpVectors(from, to, t);
      a.position.y += Math.sin(t * Math.PI) * 0.82;
      if (t === 1) transfer = null;
    }
    if (moving) {
      let delta = goal.clone().sub(hero.g.position),
        dist = delta.length();
      hero.g.rotation.y = Math.atan2(delta.x, delta.z);
      if (dist < 0.08) {
        moving = false;
        let fn = callback;
        callback = null;
        fn?.();
      } else
        hero.g.position.addScaledVector(delta, Math.min(1, (dt * 6.8) / dist));
    }
    hero.limbs.forEach(
      (a, i) =>
        (a.rotation.x =
          held && i % 2 === 0
            ? -1.03
            : moving
              ? Math.sin(time * 15) * [0.6, -0.6, -0.6, 0.6][i]
              : 0),
    );
    hero.body.position.y = moving
      ? Math.abs(Math.sin(time * 15)) * 0.099
      : Math.sin(time * 3) * 0.016;
    npc.head.rotation.y = Math.sin(time * 1.5) * 0.11;
    npc.body.position.y = 0.024 * Math.sin(time * 2.7);
    npc.limbs[0].rotation.x = -0.26 + 0.2 * Math.sin(time * 2);
    if (highlight && targets[highlight]) {
      let a = targets[highlight],
        v = a.getWorldPosition(new T.Vector3());
      v.y += highlight === "npc" ? 2.65 * npc.g.scale.x : 1.04;
      let [x, y] = screen(v);
      marker.firstChild.style.left = x + "px";
      marker.firstChild.style.top = y + "px";
    }
    renderer.render(scene, camera);
  });
  function photo(enabled) {
    photoMode = enabled;
    hero.g.visible = !enabled;
    offset = enabled ? -1.55 : 0;
    aim = 0;
    npc.g.rotation.y = enabled ? 0.32 : -0.36;
    resize();
  }
  function pan(dx, dy) {
    offset = T.MathUtils.clamp(offset + dx, -2, 2);
    aim = T.MathUtils.clamp(aim + dy, -1.3, 1.3);
    resize();
  }
  function capture() {
    if (Math.abs(offset) > 0.55 || Math.abs(aim) > 0.55) return null;
    renderer.render(scene, camera);
    let rect = document.querySelector("#frame").getBoundingClientRect();
    let snapshot = document.createElement("canvas");
    snapshot.width = 400;
    snapshot.height = 400;
    let ctx = snapshot.getContext("2d"),
      scale = canvas.width / innerWidth;
    ctx.fillStyle = "#ffdec7";
    ctx.fillRect(0, 0, 400, 400);
    ctx.drawImage(
      canvas,
      rect.x * scale,
      rect.y * scale,
      rect.width * scale,
      rect.height * scale,
      0,
      0,
      400,
      400,
    );
    return snapshot.toDataURL("image/jpeg", 0.84);
  }
  return {
    load,
    collect(id) {
      targets[id].visible = false;
      placed[id].visible = false;
    },
    hint,
    hold,
    give,
    photo,
    pan,
    capture,
    pause: (value) => {
      active = !value;
      if (value) {
        callback = null;
        moving = false;
      }
    },
  };
}
