/* Sound and visual effects. All sounds are synthesised, so there are no audio files.
   Browsers only allow audio after a tap, click or key press. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const COLORS = ["#ff4fa3", "#5a37ff", "#caff45"];

  /* ---------- sound engine ---------- */
  let ctx, out, on = true;
  try { on = localStorage.getItem("mattia-sound") !== "off"; } catch {}

  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !on) return;
    if (!ctx) { ctx = new AC(); out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination); }
    if (ctx.state !== "running") ctx.resume();
  }
  ["pointerdown", "keydown", "touchend", "click"].forEach(n => addEventListener(n, unlock, true));

  /* one note: frequency, slide target, length, waveform, volume, delay */
  function tone(f, to = f, len = .08, type = "square", vol = .08, at = 0) {
    if (!on || !ctx) return;
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + len + .02);
  }
  const SFX = {
    hover: () => tone(880, 1180, .045, "triangle", .05),
    click: () => tone(520, 180, .09, "square", .07),
    swipe: () => { tone(260, 940, .14, "sine", .14); tone(1320, 1320, .05, "square", .04, .11); },
    open: () => [392, 523, 659, 1047].forEach((f, i) => tone(f, f, .09, "square", .06, i * .055)),
    close: () => [784, 523, 330].forEach((f, i) => tone(f, f, .07, "square", .05, i * .05)),
    coin: () => { tone(988, 988, .08, "square", .08); tone(1319, 1319, .35, "square", .08, .08); },
    boing: () => { tone(160, 620, .12, "sine", .18); tone(620, 240, .22, "sine", .14, .12); },
    ding: () => { tone(1568, 1568, .4, "sine", .07); tone(2093, 2093, .3, "sine", .04, .03); },
    note: i => { const f = [523, 587, 659, 784, 880, 1047][i]; tone(f, f, .28, "triangle", .16); }
  };

  /* ---------- particles ---------- */
  function particle(x, y, dx, dy, size, color, life) {
    const s = document.createElement("i");
    s.className = "fx-bit";
    s.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:${color}`;
    ($("dialog[open]") || document.body).append(s);
    s.animate([{ transform: "translate(-50%,-50%)", opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(200deg) scale(.2)`, opacity: 0 }],
      { duration: life, easing: "cubic-bezier(.15,.7,.3,1)" }).onfinish = () => s.remove();
  }
  function burst(x, y, n = 10, reach = 60) {
    if (reduce.matches) return;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + Math.random(), r = reach * (.5 + Math.random() * .6);
      particle(x, y, Math.cos(a) * r, Math.sin(a) * r, 6 + Math.random() * 7, COLORS[i % 3], 450 + Math.random() * 300);
    }
  }
  const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* ---------- sound toggle ---------- */
  const toggle = $("[data-sound]");
  const paint = () => {
    toggle.setAttribute("aria-pressed", on);
    toggle.dataset.tagLabel = on ? "sound off" : "sound on";
  };
  toggle.addEventListener("click", () => {
    on = !on;
    try { localStorage.setItem("mattia-sound", on ? "on" : "off"); } catch {}
    paint();
    if (on) { unlock(); SFX.coin(); }
  });
  paint();

  /* ---------- wiring ---------- */
  addEventListener("click", e => {
    const t = e.target.closest("a,button,.wordmark .l,.eye");
    if (!t || t === toggle) { if (!t && e.detail) burst(e.clientX, e.clientY, 6, 36); return; }
    const x = e.clientX || centre(t)[0], y = e.clientY || centre(t)[1];
    if (t.matches("[data-phone]")) { SFX.swipe(); burst(x, y, 12, 80); }
    else if (t.matches("[data-open]")) { SFX.open(); burst(x, y, 14, 90); }
    else if (t.matches("[data-close]")) SFX.close();
    else if (t.matches("[data-copy]")) { SFX.coin(); confetti(); }
    else if (t.matches(".wordmark .l")) { SFX.note($$(".wordmark .l").indexOf(t)); burst(x, y, 12, 90); }
    else if (t.matches(".eye") && !t.closest("a")) { SFX.boing(); dizzy(t); burst(x, y, 10, 90); }
    else { SFX.click(); burst(x, y, 8, 45); }
  }, true);
  $("[data-case]").addEventListener("cancel", SFX.close);

  let lastHover;
  addEventListener("pointerover", e => {
    if (e.pointerType !== "mouse") return;
    const t = e.target.closest("a,button,.wordmark .l");
    if (t && t !== lastHover) t.matches(".wordmark .l") ? SFX.note($$(".wordmark .l").indexOf(t)) : SFX.hover();
    lastHover = t;
  });

  /* slider: pitch follows the retention curve */
  let lastTick = 0;
  $("#scrub").addEventListener("input", e => {
    if (performance.now() - lastTick < 55) return;
    lastTick = performance.now();
    const face = $("[data-face]").transform.baseVal[0];
    const f = 900 - (face ? face.matrix.f : 90) * 4;
    tone(f, f, .05, "triangle", .08);
  });

  function dizzy(eye) {
    if (reduce.matches) return;
    $(".pupil", eye).animate([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ transform: `rotate(${i * 90}deg) translateX(${i % 8 ? 22 : 0}%) rotate(${-i * 90}deg)` })), 700);
  }
  function confetti() {
    if (reduce.matches) return;
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * innerWidth;
      particle(x, -12, (Math.random() - .5) * 160, innerHeight * (.4 + Math.random() * .6), 7 + Math.random() * 8, COLORS[i % 3], 900 + Math.random() * 900);
    }
  }

  /* each big number lands with a hit */
  addEventListener("counted", e => {
    const el = e.detail;
    SFX.ding();
    if (reduce.matches) return;
    el.parentElement.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], { duration: 320 });
    burst(...centre(el), 16, 130);
  });

  /* pixel trail behind the mouse */
  let lastBit = 0;
  addEventListener("pointermove", e => {
    if (reduce.matches || !fine.matches || e.pointerType !== "mouse" || performance.now() - lastBit < 45) return;
    lastBit = performance.now();
    particle(e.clientX, e.clientY, (Math.random() - .5) * 24, 14 + Math.random() * 18, 6, COLORS[Math.random() * 3 | 0], 500);
  }, { passive: true });

  /* the name drops in on load */
  if (!reduce.matches) {
    const name = $(".wordmark");
    $$(".l", name).forEach((l, i) => l.style.setProperty("--i", i));
    name.classList.add("intro");
    setTimeout(() => name.classList.remove("intro"), 1400);
  }
})();
