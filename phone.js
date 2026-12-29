/* The 3D phone and everything drawn on its screen. */
window.Phone = (() => {
  const W = 540, H = 1140;
  const screen = document.createElement("canvas");
  screen.width = W; screen.height = H;
  const g = screen.getContext("2d");
  const font = (w, s) => `${w} ${s}px Archivo, system-ui, sans-serif`;
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  const wrap = (c, text, x, y, max, lh) => {
    let line = "";
    for (const word of text.split(" ")) {
      if (line && c.measureText(line + " " + word).width > max) { c.fillText(line, x, y); y += lh; line = word; }
      else line = line ? line + " " + word : word;
    }
    c.fillText(line, x, y);
  };
  const glow = (c, x, y, r, color) => {
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, color); gr.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  };

  /* a full-screen "video post": moving light, a caption and action buttons */
  function post(c, color, title, brand, t) {
    const w = W, h = H;
    c.fillStyle = "#0b0b10"; c.fillRect(0, 0, w, h);
    glow(c, 270 + Math.sin(t / 1.7) * 130, 420 + Math.cos(t / 2.1) * 120, 460, color + "ee");
    glow(c, 120 + Math.cos(t / 1.3) * 90, 800 + Math.sin(t / 1.9) * 80, 330, "#ff4fa3aa");
    glow(c, 440, 180 + Math.sin(t) * 40, 260, "#4d8dff99");
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = `rgba(255,255,255,${.28 - i * .06})`; c.lineWidth = 3;
      c.beginPath(); c.arc(270, 520, 110 + i * 52 + Math.sin(t * 1.4 + i) * 10, 0, 7); c.stroke();
    }
    c.fillStyle = "#fff"; c.beginPath(); c.moveTo(240, 470); c.lineTo(330, 520); c.lineTo(240, 570); c.fill();
    c.font = font(800, 58); wrap(c, title, 36, 850, 400, 64);
    c.font = font(600, 28); c.fillStyle = "#ffffffcc"; c.fillText(brand, 36, 1030);
    c.fillStyle = "#ffffff44"; rr(c, 36, 1062, 468, 8, 4); c.fill();
    c.fillStyle = "#fff"; rr(c, 36, 1062, 468 * ((t / 8) % 1), 8, 4); c.fill();
    [0, 1, 2].forEach(i => { c.fillStyle = "#ffffff2e"; c.beginPath(); c.arc(480, 640 + i * 96, 34, 0, 7); c.fill(); });
    c.fillStyle = "#fff"; c.font = font(700, 36); ["♥", "✎", "➤"].forEach((s, i) => { c.textAlign = "center"; c.fillText(s, 480, 653 + i * 96); }); c.textAlign = "left";
  }

  function analytics(c, color, big, small, t, series) {
    c.fillStyle = "#0b0b10"; c.fillRect(0, 0, W, H);
    glow(c, 270, 1100, 600, color + "66");
    c.fillStyle = "#a9a7b8"; c.font = font(600, 30); c.fillText(small, 40, 180);
    c.fillStyle = "#fff"; c.font = font(800, 112); c.fillText(big, 36, 300);
    const max = Math.max(...series);
    const pts = series.map((v, i) => [40 + i * 460 / (series.length - 1), 650 - v / max * 270]);
    const k = Math.min(1, t * 1.1);
    c.save(); c.beginPath(); c.rect(0, 0, 40 + 470 * k, H); c.clip();
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p));
    c.strokeStyle = color; c.lineWidth = 8; c.lineJoin = "round"; c.stroke();
    c.lineTo(500, 660); c.lineTo(40, 660); const gr = c.createLinearGradient(0, 380, 0, 660);
    gr.addColorStop(0, color + "77"); gr.addColorStop(1, color + "00"); c.fillStyle = gr; c.fill();
    c.restore();
    ["Watch time", "Saves", "Sends", "Follows"].forEach((n, i) => {
      const y = 730 + i * 92;
      c.fillStyle = "#ffffff12"; rr(c, 30, y, 480, 76, 22); c.fill();
      c.fillStyle = "#fff"; c.font = font(600, 28); c.fillText(n, 58, y + 48);
      c.fillStyle = color; rr(c, 270, y + 32, 210 * [.82, .64, .91, .47][i] * Math.min(1, t * 1.4), 12, 6); c.fill();
    });
  }

  function feed(c, color, t) {
    c.fillStyle = "#0b0b10"; c.fillRect(0, 0, W, H);
    const off = (t * 70) % 420;
    for (let i = -1; i < 4; i++) {
      const y = i * 420 - off + 140, n = (i + Math.floor(t * 70 / 420)) % 3;
      const col = [color, "#ff4fa3", "#4d8dff"][(n + 3) % 3];
      c.fillStyle = "#17171f"; rr(c, 24, y, 492, 396, 30); c.fill();
      c.save(); rr(c, 24, y + 80, 492, 240, 0); c.clip(); glow(c, 270, y + 200, 300, col + "dd"); c.restore();
      c.fillStyle = col; c.beginPath(); c.arc(70, y + 42, 22, 0, 7); c.fill();
      c.fillStyle = "#ffffffcc"; rr(c, 106, y + 30, 170, 14, 7); c.fill();
      c.fillStyle = "#ffffff55"; rr(c, 52, y + 342, 300, 14, 7); c.fill(); rr(c, 52, y + 368, 190, 12, 6); c.fill();
    }
    c.fillStyle = "#0b0b10"; c.fillRect(0, 0, W, 116);
    c.fillStyle = "#fff"; c.font = font(800, 40); c.fillText("For you", 36, 92);
  }

  function chrome(c) {
    c.fillStyle = "#000"; rr(c, 190, 22, 160, 44, 22); c.fill();
    c.fillStyle = "#fff"; c.font = font(700, 24); c.fillText("9:41", 48, 54);
  }

  /* 3D */
  let renderer, scene, camera, group, texture, rim, ok = false;
  function init(canvas) {
    try {
      const T = window.THREE;
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      scene = new T.Scene();
      camera = new T.PerspectiveCamera(30, 1, .1, 100);
      camera.position.z = 14;

      /* studio reflections painted on a canvas */
      const env = document.createElement("canvas"); env.width = 512; env.height = 256;
      const e = env.getContext("2d");
      e.fillStyle = "#14141a"; e.fillRect(0, 0, 512, 256);
      e.fillStyle = "#fff"; e.fillRect(60, 20, 46, 190); e.fillRect(350, 60, 20, 160); e.fillStyle = "#888"; e.fillRect(200, 0, 130, 30);
      const envTex = new T.CanvasTexture(env); envTex.mapping = T.EquirectangularReflectionMapping; envTex.colorSpace = T.SRGBColorSpace;
      scene.environment = new T.PMREMGenerator(renderer).fromEquirectangular(envTex).texture;

      const shape = (w, h, r) => {
        const s = new T.Shape(), x = -w / 2, y = -h / 2;
        s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
        s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
        s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
        return s;
      };
      const slab = (w, h, r, d, bevel, mat) => {
        const geo = new T.ExtrudeGeometry(shape(w, h, r), { depth: d, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 });
        geo.center();
        return new T.Mesh(geo, mat);
      };
      const metal = new T.MeshStandardMaterial({ color: 0x8d8a92, metalness: 1, roughness: .24 });
      const back = new T.MeshStandardMaterial({ color: 0x1b1b22, metalness: .7, roughness: .35 });
      const black = new T.MeshBasicMaterial({ color: 0x020203 });
      group = new T.Group();
      group.add(slab(2.36, 4.86, .38, .2, .05, metal));
      const bezel = new T.Mesh(new T.ShapeGeometry(shape(2.34, 4.84, .37), 24), black); bezel.position.z = .157; group.add(bezel);

      const sw = 2.22, sh = sw * H / W;
      const sg = new T.ShapeGeometry(shape(sw, sh, .3), 24);
      const pos = sg.attributes.position, uv = sg.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / sw + .5, pos.getY(i) / sh + .5);
      texture = new T.CanvasTexture(screen); texture.colorSpace = T.SRGBColorSpace; texture.anisotropy = 8;
      const face = new T.Mesh(sg, new T.MeshBasicMaterial({ map: texture, toneMapped: false })); face.position.z = .16; group.add(face);

      const rear = new T.Mesh(new T.ShapeGeometry(shape(2.34, 4.84, .37), 24), back); rear.position.z = -.157; rear.rotation.y = Math.PI; group.add(rear);
      const island = slab(.95, .95, .28, .06, .03, metal); island.position.set(.55, 1.75, -.19); group.add(island);
      [[.32, 1.98], [.32, 1.52], [.76, 1.75]].forEach(([x, y]) => {
        const lens = new T.Mesh(new T.CylinderGeometry(.18, .18, .1, 32), new T.MeshStandardMaterial({ color: 0x08080c, metalness: 1, roughness: .08 }));
        lens.rotation.x = Math.PI / 2; lens.position.set(x, y, -.28); group.add(lens);
      });
      [[-1.24, 1.0, .5], [-1.24, .35, .5], [1.24, .8, .8]].forEach(([x, y, l]) => {
        const b = new T.Mesh(new T.BoxGeometry(.05, l, .11), metal); b.position.set(x, y, 0); group.add(b);
      });
      scene.add(group);
      scene.add(new T.AmbientLight(0xffffff, .35));
      const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(3, 4, 6); scene.add(key);
      rim = new T.PointLight(0xff6a2b, 60, 30); rim.position.set(-4, -2, 1.5); scene.add(rim);
      ok = true;
    } catch (err) { ok = false; }
    return ok;
  }
  function resize(w, h) {
    if (!ok) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  function render(p, color) {
    if (!ok) return;
    const vh = 2 * 14 * Math.tan(15 * Math.PI / 180), vw = vh * camera.aspect;
    group.position.set((p.x - .5) * vw, (.5 - p.y) * vh, 0);
    group.rotation.set(p.rx, p.ry, p.rz);
    group.scale.setScalar(p.s * vh / 7.5 * 1.0);
    rim.color.set(color);
    renderer.render(scene, camera);
  }
  const update = () => { if (texture) texture.needsUpdate = true; };
  return { screen, g, post, analytics, feed, chrome, init, resize, render, update };
})();
