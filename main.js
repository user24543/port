(() => {
  const C = window.CONTENT, A = window.ART, esc = A.esc;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");

  /* ---- basic content ---- */
  $("[data-availability]").textContent = C.availability;
  $("[data-year]").textContent = new Date().getFullYear();
  const mail = $("[data-email]");
  mail.innerHTML = esc(C.contact.email).replace("@", "<wbr>@");
  mail.href = "mailto:" + C.contact.email;

  /* ---- numbers ---- */
  const fmt = (m, v) => (m.prefix || "") + v.toFixed(m.decimals || 0) + (m.suffix || "");
  $("[data-metrics]").innerHTML = C.metrics.map(m => `
    <div class="stat">
      <dt>${esc(m.label)}</dt>
      <dd class="num"><span class="sr-only">${esc(fmt(m, m.value))}</span><span aria-hidden="true" data-count="${m.id}">${esc(fmt(m, m.value))}</span></dd>
      <dd class="ctx">${esc(m.context)}</dd>
    </div>`).join("");

  if (!reduce.matches && "IntersectionObserver" in window) {
    const countIO = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const m = C.metrics.find(x => x.id === e.target.dataset.count);
      let start;
      const step = t => {
        start ??= t;
        const k = Math.min((t - start) / 1600, 1);
        e.target.textContent = fmt(m, m.value * (1 - Math.pow(1 - k, 4)));
        if (k < 1) requestAnimationFrame(step);
        else dispatchEvent(new CustomEvent("counted", { detail: e.target }));
      };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    $$("[data-count]").forEach(el => { const m = C.metrics.find(x => x.id === el.dataset.count); el.textContent = fmt(m, 0); countIO.observe(el); });
  }

  /* ---- projects ---- */
  const screen = (p, i) => p.images[i] ? `<img src="${esc(p.images[i])}" alt="${esc(p.brand + ": " + p.screens[i])}" loading="lazy">` : A.post(p, i);
  const results = p => `<ul class="results">${p.results.map(([v, l]) => `<li><b>${esc(v)}</b><span>${esc(l)}</span></li>`).join("")}</ul>`;
  $("[data-projects]").innerHTML = C.projects.map(p => `
    <article class="project" style="--accent:${p.colors[0]};--tint:${p.colors[1]}" aria-labelledby="t-${p.id}">
      <div class="stage">
        <button type="button" class="phone" data-phone="${p.id}" data-tag-label="next post" aria-label="Show next post from ${esc(p.brand)}">
          <span class="screen" data-screen>${screen(p, 0)}</span>
          <span class="pips" aria-hidden="true">${p.screens.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</span>
        </button>
      </div>
      <div>
        <p class="project__brand">${esc(p.brand)}</p>
        <p class="project__cat">${esc(p.category)}</p>
        <h3 id="t-${p.id}">${esc(p.title)}</h3>
        <p class="project__sum">${esc(p.summary)}</p>
        <dl class="facts">
          <div><dt>My role</dt><dd>${esc(p.role)}</dd></div>
          <div><dt>Strategy</dt><dd>${esc(p.strategy)}</dd></div>
        </dl>
        ${results(p)}
        <button type="button" class="btn" data-open="${p.id}">Open case file</button>
      </div>
    </article>`).join("");

  const shown = {};
  const dialog = $("[data-case]");
  document.addEventListener("click", e => {
    const phone = e.target.closest("[data-phone]");
    if (phone) {
      const p = C.projects.find(x => x.id === phone.dataset.phone);
      const i = shown[p.id] = ((shown[p.id] || 0) + 1) % p.screens.length;
      $("[data-screen]", phone).innerHTML = screen(p, i);
      $$(".pips i", phone).forEach((el, n) => el.classList.toggle("on", n === i));
      if (!reduce.matches) $("[data-screen]", phone).animate([{ transform: "translateY(40%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.9,.3,1)" });
      phone.setAttribute("aria-label", `Post ${i + 1} of ${p.screens.length}: ${p.screens[i]}. Show next post from ${p.brand}`);
    }
    const open = e.target.closest("[data-open]");
    if (open) openCase(C.projects.find(x => x.id === open.dataset.open));
  });

  function openCase(p) {
    const max = Math.max(p.chart.before, p.chart.after);
    const row = (name, v, cls) => `<div class="${cls}"><span>${name}</span><span><i style="--w:${(v / max * 100).toFixed(1)}%"></i></span><b>${v.toLocaleString("en-GB")}</b></div>`;
    dialog.style.setProperty("--accent", p.colors[0]);
    $("[data-case-file]").textContent = p.id + "_case.zip";
    $("[data-case-body]").innerHTML = `
      <h3 id="case-title">${esc(p.title)}</h3>
      <p><b>${esc(p.brand)}</b>. ${esc(p.category)}.</p>
      <h4>The problem</h4><p>${esc(p.challenge)}</p>
      <h4>The strategy</h4><p>${esc(p.strategy)}</p>
      <h4>What we did</h4><ul>${p.execution.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <h4>My role</h4><p>${esc(p.role)}</p>
      <h4>Results</h4>${results(p)}
      <p><b>${esc(p.chart.label)}</b></p>
      <div class="chart">${row("Before", p.chart.before, "before")}${row("After", p.chart.after, "after")}</div>`;
    dialog.showModal();
    $("[data-case-body]").scrollTop = 0;
  }
  $("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });

  /* ---- expertise ---- */
  const gets = s => `<ul class="gets">${s.gets.map(g => `<li>${esc(g)}</li>`).join("")}</ul>`;
  $("[data-skills]").innerHTML = C.expertise.map((s, i) => `
    <li><button type="button" class="skill__btn" data-skill="${i}" aria-pressed="false">${esc(s.name)}</button>
    <div class="skill__inline"><p>${esc(s.line)}</p>${gets(s)}</div></li>`).join("");
  let current = -1;
  function pick(i, animate = true) {
    if (i === current) return;
    current = i;
    const s = C.expertise[i];
    $$("[data-skill]").forEach((b, n) => {
      b.setAttribute("aria-pressed", n === i);
      b.parentElement.classList.toggle("open", n === i);
    });
    $("[data-preview-file]").textContent = s.name.toLowerCase().replace(/ /g, "_") + ".txt";
    const body = $("[data-preview-body]");
    body.innerHTML = `${A.icon(s.icon)}<p>${esc(s.line)}</p>${gets(s)}`;
    if (animate && !reduce.matches) body.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], 250);
  }
  $$("[data-skill]").forEach(b => {
    const i = +b.dataset.skill;
    b.addEventListener("click", () => pick(i));
    b.addEventListener("pointerenter", () => fine.matches && innerWidth > 960 && pick(i));
    b.addEventListener("focus", () => innerWidth > 960 && pick(i));
  });
  pick(0, false);

  /* ---- contact ---- */
  const toast = $("[data-toast]");
  let toastTimer;
  const say = msg => {
    toast.textContent = msg;
    toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("on"), 3200);
  };

  $("[data-copy]").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(C.contact.email);
      say("Email copied");
    } catch {
      getSelection().selectAllChildren(mail);
      say("Couldn't copy. The address is selected, copy it by hand.");
    }
  });

  const words = ["Watch time", "Saves", "Sends", "Hooks", "Comments", "Formats", "Community", "Reach"];
  const run = words.map(w => `<span>${w}</span><span>✦</span>`).join("");
  $("[data-ticker]").innerHTML = run + run;

  /* ---- retention window ---- */
  const beats = [
    { t: 0, y: 100, name: "Hook", tip: "Open on the question, not the logo." },
    { t: 3, y: 74, name: "Promise", tip: "Say what they get if they stay." },
    { t: 9, y: 46, name: "The dip", tip: "Most videos die here. Cut the explaining." },
    { t: 16, y: 63, name: "Twist", tip: "Something changes, so people come back." },
    { t: 24, y: 58, name: "Payoff", tip: "Keep the promise from second three." },
    { t: 30, y: 71, name: "Send it", tip: "End on a reason to share or rewatch." }
  ];
  const px = t => t / 30 * 400, py = y => 170 - y * 1.55;
  const valueAt = t => {
    let i = 0;
    while (i < beats.length - 2 && t > beats[i + 1].t) i++;
    const a = beats[i], b = beats[i + 1], k = (t - a.t) / (b.t - a.t);
    return a.y + (b.y - a.y) * (1 - Math.cos(Math.PI * k)) / 2;
  };
  let d = "";
  for (let t = 0; t <= 30.001; t += .25) d += `${t ? "L" : "M"}${px(t).toFixed(1)} ${py(valueAt(t)).toFixed(1)}`;
  $("[data-curve]").setAttribute("d", d);
  $("[data-fill]").setAttribute("d", d + "L400 180L0 180Z");
  const scrub = $("#scrub");
  function setTime(t) {
    const y = valueAt(t), beat = [...beats].reverse().find(b => t >= b.t - 1) || beats[0];
    scrub.value = t;
    scrub.setAttribute("aria-valuetext", `${Math.round(t)} seconds, ${beat.name}`);
    $("[data-playhead]").setAttribute("x1", px(t)); $("[data-playhead]").setAttribute("x2", px(t));
    $("[data-face]").setAttribute("transform", `translate(${px(t)} ${py(y)})`);
    $("[data-mouth]").setAttribute("d", y > 62 ? "M-6 4Q0 11 6 4" : y > 52 ? "M-6 6H6" : "M-6 8Q0 2 6 8");
    $("[data-moment]").textContent = beat.name;
    $("[data-tip]").textContent = beat.tip;
  }
  let playing = !reduce.matches, clock = 0, last, heroVisible = true;
  setTime(playing ? 0 : 16);
  const play = now => {
    if (!playing) return;
    if (last && heroVisible) clock = (clock + Math.min(now - last, 60) / 320) % 30;
    last = now;
    if (heroVisible) setTime(clock);
    requestAnimationFrame(play);
  };
  requestAnimationFrame(play);
  scrub.addEventListener("input", () => { playing = false; setTime(+scrub.value); });
  new IntersectionObserver(([e]) => heroVisible = e.isIntersecting).observe($(".hero"));

  /* draggable window (mouse and pen; touch scrolls the page as usual) */
  const win = $("[data-drag]"), handle = $("[data-handle]");
  let drag, off = { x: 0, y: 0 };
  handle.addEventListener("pointerdown", e => {
    if (!fine.matches) return;
    drag = { x: e.clientX - off.x, y: e.clientY - off.y };
    handle.setPointerCapture(e.pointerId);
    win.classList.add("dragging");
  });
  handle.addEventListener("pointermove", e => {
    if (!drag) return;
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    off = { x: clamp(e.clientX - drag.x, innerWidth * .4), y: clamp(e.clientY - drag.y, 260) };
    win.style.setProperty("--dx", off.x + "px"); win.style.setProperty("--dy", off.y + "px");
  });
  ["pointerup", "pointercancel"].forEach(n => handle.addEventListener(n, () => { drag = null; win.classList.remove("dragging"); }));
  handle.addEventListener("dblclick", () => { off = { x: 0, y: 0 }; win.style.removeProperty("--dx"); win.style.removeProperty("--dy"); });
  if (fine.matches) handle.dataset.tagLabel = "drag me";

  /* ---- eyes follow the pointer, then blink ---- */
  const eyes = $$("[data-eye]");
  let mouse, queued = false;
  function look() {
    queued = false;
    eyes.forEach(eye => {
      const r = eye.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const dx = mouse.x - (r.left + r.width / 2), dy = mouse.y - (r.top + r.height / 2);
      const k = Math.min(1, Math.hypot(dx, dy) / 200) * r.width * .18 / (Math.hypot(dx, dy) || 1);
      eye.style.setProperty("--px", dx * k + "px"); eye.style.setProperty("--py", dy * k + "px");
    });
  }
  const tag = $("[data-tag]");
  addEventListener("pointermove", e => {
    mouse = { x: e.clientX, y: e.clientY };
    if (!queued) { queued = true; requestAnimationFrame(look); }
    if (!fine.matches || e.pointerType === "touch") return;
    const t = e.target.closest?.("[data-tag-label],[data-open],.email a,[data-copy]");
    const label = t && (t.dataset.tagLabel || (t.matches("[data-open]") ? "open" : t.matches("[data-copy]") ? "copy" : "write"));
    tag.classList.toggle("on", !!label);
    if (label) tag.textContent = label;
    tag.style.translate = `${e.clientX + 16}px ${e.clientY + 18}px`;
  }, { passive: true });
  addEventListener("scroll", () => tag.classList.remove("on"), { passive: true });
  if (!reduce.matches) $$("[data-blink]").forEach(eye => {
    const blink = () => {
      eye.classList.add("blink");
      setTimeout(() => eye.classList.remove("blink"), 140);
    };
    const loop = () => setTimeout(() => { blink(); loop(); }, 2600 + Math.random() * 3800);
    loop();
    eye.addEventListener("pointerenter", blink);
  });

  /* ---- reveal + current section ---- */
  if ("IntersectionObserver" in window) {
    if (!reduce.matches) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }), { rootMargin: "0px 0px -8% 0px" });
      $$(".about__statement, .loop, .project .stage").forEach(el => { el.classList.add("reveal"); io.observe(el); });
    }
    const links = $$(".bar nav a");
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.hash === "#" + e.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section").forEach(s => spy.observe(s));
  }
})();
