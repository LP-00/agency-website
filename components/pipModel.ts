import * as T from "three";

const { sin, cos, PI } = Math;
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
function add<P extends T.Object3D>(
  parent: T.Object3D,
  child: P,
  x = 0,
  y = 0,
  z = 0,
) {
  parent.add(child);
  child.position.set(x, y, z);
  return child;
}
function paint(color: number, shine = 15, specular = 0x26202f) {
  return new T.MeshPhongMaterial({ color, shininess: shine, specular });
}

// Studio strip lights reflected by the chrome and black glass.
function reflection() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  for (const [p, col] of [
    [0, "#81799e"],
    [0.3, "#f9f8ff"],
    [0.46, "#9b95ab"],
    [0.47, "#181627"],
    [0.54, "#393044"],
    [0.64, "#ddd6f4"],
    [0.8, "#2e253d"],
    [1, "#262337"],
  ] as const)
    grad.addColorStop(p, col);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "#fffbf6";
  for (const x of [18, 130, 214, 320, 403]) {
    ctx.fillRect(x, 26, 34, 102);
    ctx.fillRect(x + 37, 26, 5, 102);
  }
  ctx.fillStyle = "#161421";
  ctx.fillRect(268, 30, 44, 174);
  const env = new T.CanvasTexture(c);
  env.mapping = T.EquirectangularReflectionMapping;
  env.colorSpace = T.SRGBColorSpace;
  return env;
}

// Tapered, swept fibres grow from the same surface as the shoulders.
function coat(parent: T.Group, n: number, r: number) {
  let seed = 41413;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const pos = [],
    col = [];
  const top = new T.Color(0xeaff32),
    low = new T.Color(0x84a309);
  for (let i = 0; i < n; i++) {
    const h = rand() * 2 - 1,
      t = rand() * PI * 2,
      d = Math.sqrt(1 - h * h),
      normal = v(d * cos(t), h, d * sin(t));
    const base = normal.clone().multiplyScalar(r - 0.025);
    const length = 0.055 + rand() * 0.095;
    const tip = base
      .clone()
      .addScaledVector(normal, length)
      .add(
        v(
          0.116 * sin(t * 5 + h * 8) + 0.052,
          -0.08 + Math.max(0, h) * 0.146,
          0.065 * cos(t * 5),
        ),
      );
    const tangent = v(-sin(t), 0, cos(t)).multiplyScalar(
      0.008 + rand() * 0.021,
    );
    const ao =
      (normal.z > 0 && Math.abs(h) < 0.46 ? 0.66 : 1) *
      (0.86 + 0.14 * sin(t * 8 + h * 8));
    const color = low
      .clone()
      .lerp(top, 0.42 + 0.32 * h + 0.23 * rand())
      .multiplyScalar((0.74 + 0.32 * rand()) * ao);
    for (const p of [
      base.clone().sub(tangent),
      base.clone().add(tangent),
      tip,
    ]) {
      pos.push(p.x, p.y, p.z);
      const f = p === tip ? 1.32 : 0.78;
      col.push(color.r * f, color.g * f, color.b * f);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  return add(
    parent,
    new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    ),
  );
}

// A bent limb is one continuous surface from inside the coat to inside the cuff.
function limb(parent: T.Group, material: T.Material, radius: number) {
  const rings = 12,
    sides = 10;
  const geo = new T.PlaneGeometry(1, 1, sides, rings);
  const pos = geo.getAttribute("position"),
    norm = geo.getAttribute("normal");
  const mesh = add(parent, new T.Mesh(geo, material));
  mesh.frustumCulled = false;
  const axis = v(),
    side = v(),
    up = v(),
    point = v(),
    radial = v(),
    front = v(0, 0, 1);
  return (a: T.Vector3, b: T.Vector3, c: T.Vector3) => {
    for (let j = 0; j <= rings; j++) {
      const t = j / rings,
        u = 1 - t;
      point
        .copy(a)
        .multiplyScalar(u * u)
        .addScaledVector(b, 2 * t * u)
        .addScaledVector(c, t * t);
      axis
        .subVectors(b, a)
        .multiplyScalar(u)
        .addScaledVector(c, t)
        .addScaledVector(b, -t)
        .normalize();
      side.crossVectors(axis, front).normalize();
      up.crossVectors(side, axis).normalize();
      for (let k = 0; k <= sides; k++) {
        const angle = (2 * PI * k) / sides,
          idx = j * (sides + 1) + k;
        radial
          .copy(side)
          .multiplyScalar(cos(angle))
          .addScaledVector(up, sin(angle));
        norm.setXYZ(idx, radial.x, radial.y, radial.z);
        const rr = radius * (1.46 - 0.56 * t);
        pos.setXYZ(
          idx,
          point.x + rr * radial.x,
          point.y + rr * radial.y,
          point.z + rr * radial.z,
        );
      }
    }
    pos.needsUpdate = norm.needsUpdate = true;
  };
}

export function buildPip(scene: T.Scene) {
  const env = reflection();
  const silver = new T.MeshPhongMaterial({
    color: 0xffffff,
    envMap: env,
    combine: T.MixOperation,
    reflectivity: 0.89,
    shininess: 70,
  });
  const ink = paint(0x191426, 32),
    black = paint(0x0b0810, 50, 0x08070b);
  const glass = new T.MeshPhongMaterial({
    color: 0x100b1b,
    envMap: env,
    combine: T.MixOperation,
    reflectivity: 0.13,
    shininess: 76,
    specular: 0x191625,
  });
  const wool = paint(0xc9ec05, 10, 0x222208);
  wool.side = T.DoubleSide;
  const sole = paint(0xb7b2c2),
    pearl = paint(0xfffaf4, 28),
    tongue = paint(0xff5178),
    lime = new T.MeshBasicMaterial({ color: 0xd9ff00 });
  const sphere = new T.SphereGeometry(1, 32, 22);
  function ball(
    parent: T.Object3D,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) {
    const m = add(parent, new T.Mesh(sphere, mat), x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  const root = add(scene, new T.Group()),
    body = add(root, new T.Group());
  ball(body, wool, 0, 0, 0, 0.92, 0.92, 0.92);
  coat(body, 9600, 0.918);
  const band = new T.TorusGeometry(1.075, 0.068, 12, 56, PI);
  add(body, new T.Mesh(band, silver), 0, 0.085, 0);
  add(
    body,
    new T.Mesh(new T.TorusGeometry(1.046, 0.06, 12, 56, PI), ink),
    0,
    0.07,
    0,
  );
  for (const s of [-1, 1]) {
    ball(body, ink, s * 0.94, 0.08, 0.04, 0.175, 0.42, 0.4);
    ball(body, silver, s * 1.04, 0.08, 0.065, 0.185, 0.39, 0.395);
    ball(body, ink, s * 1.15, 0.08, 0.065, 0.116, 0.308, 0.32);
    ball(body, silver, s * 1.175, 0.08, 0.065, 0.126, 0.284, 0.297);
  }
  // Visor wraps around the sphere with a small cutout for the bridge.
  function visor(m: T.Material, w: number, h: number, z: number) {
    const geo = new T.SphereGeometry(1, 56, 32);
    const p = geo.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        f = p.getZ(i);
      const sx = Math.sign(x) * Math.abs(x) ** 0.72,
        sy = Math.sign(y) * Math.abs(y) ** 0.78;
      p.setXYZ(
        i,
        sx * w,
        sy * h + 0.125 * Math.exp(-sx * sx * 18) * Math.max(0, -sy),
        z - 0.31 * sx * sx + 0.15 * f,
      );
    }
    geo.computeVertexNormals();
    return add(body, new T.Mesh(geo, m), 0, 0.095, 0);
  }
  visor(silver, 0.956, 0.448, 0.993);
  visor(ink, 0.917, 0.413, 1.023);
  visor(glass, 0.891, 0.386, 1.046);
  const eyes = [-1, 1].map((s) =>
    ball(body, lime, s * 0.302, 0.104, 1.154, 0.083, 0.194, 0.035),
  );
  const mouth = add(body, new T.Group(), 0, -0.423, 1.005);
  const grin = new T.SphereGeometry(1, 36, 22);
  const surface = grin.getAttribute("position");
  for (let i = 0; i < surface.count; i++) {
    const x = surface.getX(i),
      y = surface.getY(i);
    surface.setXYZ(
      i,
      x * 0.226,
      0.109 * x * x + 0.119 * y * (1 - 0.82 * x * x),
      surface.getZ(i) * 0.047,
    );
  }
  grin.computeVertexNormals();
  add(mouth, new T.Mesh(grin, black));
  ball(mouth, tongue, 0, -0.052, 0.039, 0.104, 0.047, 0.016);
  const sides = [-1, 1].map((s) => {
    const arm = limb(root, wool, 0.123),
      leg = limb(root, wool, 0.155);
    const palm = add(root, new T.Group());
    ball(palm, sole, 0, -0.131, 0, 0.186, 0.079, 0.155);
    ball(palm, pearl, 0, -0.103, 0, 0.19, 0.076, 0.161);
    ball(palm, pearl, 0, 0.032, 0, 0.205, 0.185, 0.15);
    const fingers = [-1, 0, 1].map((i) => {
      const f = ball(
        palm,
        pearl,
        0.118 * i,
        0.184 - 0.014 * Math.abs(i),
        0,
        0.081,
        0.153,
        0.102,
      );
      f.rotation.z = -i * 0.22;
      return f;
    });
    const thumb = ball(palm, pearl, -s * 0.174, 0.06, 0.062, 0.1, 0.15, 0.1);
    thumb.rotation.z = s * 0.74;
    const foot = add(root, new T.Group());
    ball(foot, sole, 0, -0.089, 0.084, 0.307, 0.118, 0.433);
    ball(foot, pearl, 0, -0.045, 0.084, 0.316, 0.102, 0.434);
    ball(foot, silver, 0, 0.032, 0.082, 0.296, 0.164, 0.414);
    ball(foot, pearl, 0, 0.035, 0.206, 0.28, 0.138, 0.3);
    ball(foot, ink, 0, 0.128, -0.037, 0.241, 0.115, 0.228);
    ball(foot, pearl, 0, 0.155, -0.028, 0.226, 0.083, 0.206);
    ball(foot, lime, 0, 0.036, 0.485, 0.128, 0.045, 0.02);
    for (let j = 0; j < 3; j++)
      ball(
        foot,
        sole,
        0,
        0.192 - j * 0.019,
        0.104 + j * 0.076,
        0.17 - j * 0.01,
        0.03,
        0.033,
      );
    const shoulder = v(),
      elbow = v(),
      wrist = v(),
      hip = v(),
      knee = v(),
      ankle = v();
    return (p: Pose) => {
      const { wave, dance, beat, jump, voice, walk, time } = p;
      const left = s < 0;
      const pulse = sin(beat),
        sway = sin(beat * 0.5);
      const raised = left ? wave : 0;
      const salute = sin(time * 10) * raised;
      const lift = dance * (0.5 + 0.5 * sin(beat * 0.5 + (s * PI) / 2));
      const a =
        -0.67 +
        0.14 * sin(time * 2.7 + s) +
        raised * 1.43 +
        lift * 1.56 +
        jump * 1.24 +
        voice * (0.45 + 0.28 * sin(time * 5 + s)) +
        walk * 0.22 * sin(time * 9 + (s * PI) / 2);
      shoulder
        .set(s * 0.715, -0.32, 0.19)
        .applyQuaternion(body.quaternion)
        .add(body.position);
      wrist
        .copy(shoulder)
        .add(
          v(
            s * (0.565 * cos(a) + 0.09 + 0.19 * raised),
            0.6 * sin(a) + 0.09 + raised * 0.11,
            0.28 + 0.15 * voice + 0.115 * sin(beat) * dance * s,
          ),
        );
      elbow.copy(shoulder).lerp(wrist, 0.54);
      elbow.x += s * (0.22 + 0.06 * raised);
      elbow.y -= 0.2 + 0.075 * lift;
      arm(shoulder, elbow, wrist);
      palm.rotation.set(
        -0.19 - 0.24 * jump,
        s * 0.24,
        -s * (2.15 - 1.96 * raised - 1.32 * jump - 1.66 * lift - 0.69 * voice) +
          0.42 * salute +
          0.19 * dance * pulse,
      );
      palm.position
        .copy(wrist)
        .add(v(0, 0.086, 0).applyQuaternion(palm.quaternion));
      fingers.forEach((f, i) => {
        f.rotation.x =
          (1 - raised) * (0.73 + 0.14 * i) - 0.36 * jump - 0.34 * lift;
        f.position.y = 0.185 - 0.013 * Math.abs(i) - 0.061 * (1 - raised);
        f.position.z = 0.072 * (1 - raised);
      });
      hip
        .set(0.4 * s, -0.62, 0)
        .applyQuaternion(body.quaternion)
        .add(body.position);
      const kick = Math.max(0, s * sway) * dance;
      const step = Math.max(0, s * sin(time * 8)) * walk;
      ankle.set(
        s * (0.46 + 0.15 * jump + 0.2 * kick + 0.08 * step) +
          0.09 * dance * sway,
        -1.19 + 0.28 * kick + 0.132 * step + jump * (left ? 0.22 : 0.05),
        0.1 + kick * 0.35 + jump * (left ? 0.35 : -0.2) + step * 0.12,
      );
      knee.copy(hip).lerp(ankle, 0.5);
      knee.z += 0.14 + 0.24 * kick;
      knee.x += s * 0.06;
      leg(hip, knee, ankle);
      foot.position.copy(ankle);
      foot.rotation.set(
        -0.13 - 0.45 * kick - jump * (left ? 0.54 : -0.22),
        s * 0.36 + 0.19 * dance * pulse,
        s * (0.08 + 0.28 * kick + 0.28 * jump),
      );
    };
  });
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  const ctx = shadowCanvas.getContext("2d")!,
    gradient = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  gradient.addColorStop(0, "#26134399");
  gradient.addColorStop(1, "#26134300");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const shade = new T.CanvasTexture(shadowCanvas);
  const shadow = add(
    scene,
    new T.Mesh(
      new T.PlaneGeometry(2.42, 0.38),
      new T.MeshBasicMaterial({
        map: shade,
        transparent: true,
        depthWrite: false,
      }),
    ),
    0,
    -1.34,
    -0.6,
  );
  return {
    pose(p: Pose) {
      const {
        time: t,
        beat: b,
        dance: d,
        jump: j,
        voice: talk,
        walk,
        smile,
        turn,
        look,
      } = p;
      const pulse = sin(b),
        sway = sin(b * 0.5),
        bob = (1 - cos(b)) * 0.5;
      root.position.set(
        0.175 * d * sway,
        0.54 * j + 0.125 * d * bob + 0.075 * walk * sin(t * 8) ** 2,
        0,
      );
      root.rotation.y = turn + 0.34 * d * sway;
      body.position.set(
        0.08 * d * sway,
        0.046 * sin(t * 3.4) +
          0.065 * d * bob +
          0.04 * talk * sin(t * 6) +
          p.squat,
        0.015,
      );
      body.rotation.set(
        -0.055 +
          0.045 * sin(t * 2.8) +
          0.115 * d * pulse +
          0.075 * talk * sin(t * 7),
        -0.12 + 0.08 * sin(t * 1.9) + look * 0.22,
        -0.055 +
          0.048 * sin(t * 2.28) +
          0.19 * d * sway +
          0.16 * j +
          0.05 * walk * sin(t * 8),
      );
      body.scale.set(1 - p.squat * 0.4, 1 + p.squat * 0.46, 1);
      shadow.scale.x = 1 - j * 0.36;
      shadow.material.opacity = 0.62 - 0.32 * j;
      const blink = Math.pow(Math.max(0, cos(t * 2.13 + 1.6)), 170);
      eyes.forEach((eye, i) => {
        eye.scale.y = 0.192 * (1 - 0.91 * blink) * (1 - 0.18 * smile);
        eye.position.x = (i ? 1 : -1) * 0.302 + 0.042 * look;
        eye.position.y = 0.13 + 0.028 * sin(t * 1.7);
      });
      mouth.scale.set(
        1 - 0.26 * talk * smile,
        0.86 + 0.18 * d + 0.16 * j - 0.65 * talk + smile * 1.1,
        1,
      );
      sides.forEach((update) => update(p));
    },
    dispose() {
      env.dispose();
      shade.dispose();
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
    },
  };
}
export type Pose = {
  time: number;
  wave: number;
  beat: number;
  dance: number;
  jump: number;
  voice: number;
  walk: number;
  smile: number;
  turn: number;
  look: number;
  squat: number;
};
