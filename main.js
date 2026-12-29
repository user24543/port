(() => {
  const C = window.CONTENT, P = window.Phone;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const narrow = () => innerWidth <= 900;
  const root = document.documentElement;

  /* ---------- sound (synthesised, starts after the first tap) ---------- */
  let ac, soundOn = true;
  try { soundOn = localStorage.getItem("mattia-sound") !== "off"; } catch {}
  const unlock = () => {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A || !soundOn) return;
    ac ||= new A();
    if (ac.state !== "running") ac.resume();
  };
  ["pointerdown", "keydown", "touchend"].forEach(n => addEventListener(n, unlock, true));
  function tone(f, to, len, vol = .05, at = 0, type = "sine") {
    if (!ac || !soundOn) return;
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
  }
  const sfx = {
    whoosh: () => { tone(140, 620, .35, .08); tone(900, 1400, .25, .015, .05, "triangle"); },
    tick: () => tone(1400, 1100, .05, .025),
    click: () => tone(420, 160, .12, .09),
    open: () => [440, 660, 880].forEach((f, i) => tone(f, f * 1.01, .3, .05, i * .06)),
    ding: () => { tone(1046, 1046, .35, .07); tone(1568, 1568, .5, .05, .08); }
  };
  const soundBtn = $("[data-sound]");
  soundBtn.setAttribute("aria-pressed", soundOn);
  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn; soundBtn.setAttribute("aria-pressed", soundOn);
    try { localStorage.setItem("mattia-sound", soundOn ? "on" : "off"); } catch {}
    if (soundOn) { unlock(); sfx.ding(); }
  });
  addEventListener("click", e => { if (e.target.closest("a,button") && !e.target.closest("[data-sound],[data-copy],[data-open]")) sfx.click(); });
  addEventListener("pointerover", e => { if (e.pointerType === "mouse" && e.target.closest("a,button,.grid li") && !e.target.closest("a,button,.grid li").contains(e.relatedTarget)) sfx.tick(); });

  /* ---------- tooltip ---------- */
  const tip = $("[data-tip]");
  const showTip = e => {
    const t = e.target.closest?.("[data-v]");
    tip.classList.toggle("on", !!t);
    if (!t) return;
    tip.textContent = t.dataset.v;
    tip.style.translate = `${clamp(e.clientX + 14, 0, innerWidth - 150)}px ${e.clientY - 40}px`;
  };
  addEventListener("pointermove", showTip, { passive: true });
  addEventListener("pointerdown", showTip, { passive: true });
  addEventListener("scroll", () => tip.classList.remove("on"), { passive: true });

  /* ---------- content ---------- */
  $("[data-year]").textContent = new Date().getFullYear();
  const mail = $("[data-email]"); mail.href = "mailto:" + C.email; mail.innerHTML = esc(C.email).replace("@", "<wbr>@");

  const fmtBA = v => v >= 1000 ? +(v / 1000).toFixed(1) + "K" : String(v);
  const beforeAfter = p => {
    const m = Math.max(p.chart.before, p.chart.after);
    return `<div class="ba">${[["Before", p.chart.before], ["After", p.chart.after]].map(([n, v]) => `<div data-v="${n}: ${v.toLocaleString("en-GB")}"><b>${fmtBA(v)}</b><i style="--h:${v / m * 62}px"></i><small>${n}</small></div>`).join("")}</div>`;
  };
  const results = p => `<ul class="results">${p.results.map(([v, l]) => `<li><b>${esc(v)}</b><span>${esc(l)}</span></li>`).join("")}</ul>`;
  $("[data-projects]").innerHTML = C.projects.map((p, i) => `
    <article class="card" style="--c:${p.color};--i:${i}">
      <div>
        <p class="card__brand">${esc(p.brand)}</p><p class="card__cat">${esc(p.category)}</p>
        <h3>${esc(p.title)}</h3><p class="lead">${esc(p.summary)}</p>
        ${results(p)}
        <button type="button" class="btn" data-open="${p.id}">Open case file</button>
      </div>
      <div class="card__art">
        <canvas width="540" height="1140" role="img" aria-label="Mock video post: ${esc(p.post)}" data-art="${p.id}"></canvas>
        <div class="lift glass"><p>${esc(p.chart.label)}</p>${beforeAfter(p)}</div>
      </div>
    </article>`).join("");

  const dialog = $("[data-case]");
  let lenis;
  $$("[data-open]").forEach(b => b.addEventListener("click", () => {
    const p = C.projects.find(x => x.id === b.dataset.open);
    dialog.style.setProperty("--c", p.color);
    $("[data-case-body]").innerHTML = `<h3 id="case-title">${esc(p.title)}</h3><p class="card__cat">${esc(p.brand)}. ${esc(p.category)}.</p>
      ${results(p)}
      <h4>The problem</h4><p>${esc(p.challenge)}</p><h4>The strategy</h4><p>${esc(p.strategy)}</p>
      <h4>What we did</h4><ul>${p.execution.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <h4>My role</h4><p>${esc(p.role)}</p><h4>${esc(p.chart.label)}</h4>${beforeAfter(p)}`;
    dialog.showModal(); lenis?.stop(); sfx.open();
    $("[data-case-body]").scrollTop = 0;
    dialog.append(tip);
  }));
  $("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => { lenis?.start(); document.body.append(tip); });

  $("[data-skills]").innerHTML = C.skills.map(([n, l]) => `<li class="glass reveal"><b>${esc(n)}</b><span>${esc(l)}</span></li>`).join("");
  const words = C.skills.map(s => s[0]).join(" ✦ ") + " ✦ ";
  $$("[data-marquee]").forEach(el => el.textContent = words.repeat(2));

  const toast = $("[data-toast]"); let toastT;
  $("[data-copy]").addEventListener("click", async () => {
    let msg = "Email copied";
    try { await navigator.clipboard.writeText(C.email); sfx.ding(); }
    catch { getSelection().selectAllChildren(mail); msg = "Couldn't copy. The address is selected, copy it by hand."; }
    toast.textContent = msg; toast.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("on"), 3000);
  });

  /* ---------- charts ---------- */
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
  const lines = (w, ys) => ys.map(y => `<path class="grid-l" d="M0 ${y}H${w}"/>`).join("");
  const num = v => v.toLocaleString("en-GB", { maximumFractionDigits: 2 });
  function drawChart(m) {
    const W = 400, H = 190, s = m.series, max = Math.max(...s);
    let body = "";
    if (m.chart === "area") {
      const pts = s.map((v, i) => [i * W / (s.length - 1), 160 - v / max * 130]);
      const d = pts.map((p, i) => (i ? "L" : "M") + p.map(n => n.toFixed(1)).join(" ")).join("");
      body = `<defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m.color}" stop-opacity=".55"/><stop offset="1" stop-color="${m.color}" stop-opacity="0"/></linearGradient></defs>
        ${lines(W, [30, 73, 117, 160])}<path class="fillp" d="${d}V160H0Z" fill="url(#fill)"/><path class="linep" pathLength="1" d="${d}" fill="none" stroke="${m.color}" stroke-width="2.5" stroke-linejoin="round"/>
        <circle class="endp" cx="${W}" cy="${pts.at(-1)[1]}" r="5" fill="${m.color}" stroke="#15151c" stroke-width="2"/><text class="val" x="${W}" y="${pts.at(-1)[1] - 12}" text-anchor="end">${num(s.at(-1))}</text>
        ${pts.map((p, i) => `<rect class="hit" x="${p[0] - 18}" y="0" width="36" height="165" data-v="Month ${i + 1}: ${num(s[i])}"/>`).join("")}
        <text x="0" y="182">Month 1</text><text x="${W}" y="182" text-anchor="end">Month ${s.length}</text>`;
    } else if (m.chart === "bars") {
      const bw = W / s.length;
      body = lines(W, [30, 73, 117, 160]) + s.map((v, i) => {
        const h = v / max * 130, x = i * bw + 3, y = 160 - h, w = bw - 6, r = Math.min(4, h);
        return `<path class="barp" d="M${x} 160V${y + r}q0 ${-r} ${r} ${-r}H${x + w - r}q${r} 0 ${r} ${r}V160Z" fill="${m.split && i < m.split ? "#77758a" : m.color}"/><rect class="hit" x="${i * bw}" y="0" width="${bw}" height="165" data-v="Month ${i + 1}: ${num(v)}"/>`;
      }).join("") + (m.split ? `<text x="0" y="182">Before the strategy</text><text x="${W}" y="182" text-anchor="end">After</text>` : `<text x="0" y="182">Month 1</text><text x="${W}" y="182" text-anchor="end">Month ${s.length}</text>`);
    } else {
      body = [["Spend", s[0], 45, "#77758a"], ["Revenue", s[1], 115, m.color]].map(([n, v, y, c]) => {
        const w = v / max * 330;
        return `<text x="0" y="${y}">${n}</text><g data-v="${n}: €${num(v)}"><rect class="barx" x="0" y="${y + 10}" width="${w}" height="30" rx="4" fill="${c}"/></g><text class="val" x="${w + 10}" y="${y + 30}">€${num(v)}</text>`;
      }).join("");
    }
    return svg(W, H, body, m.title);
  }

  /* pinned numbers */
  let current = -1, counter = { v: 0 };
  const dots = $("[data-dots]");
  dots.innerHTML = C.metrics.map((m, i) => `<button type="button" aria-label="Show ${esc(m.label)}" data-i="${i}"></button>`).join("");
  const fmt = (m, v) => (m.prefix || "") + v.toFixed(m.decimals || 0) + m.suffix;
  function setMetric(i, sound = true) {
    if (i === current) return;
    current = i;
    const m = C.metrics[i];
    $("[data-label]").textContent = m.label;
    $("[data-context]").textContent = m.context;
    $("[data-chart-title]").textContent = m.title;
    $("[data-plot]").innerHTML = drawChart(m);
    $$("button", dots).forEach((b, n) => n === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    const el = $("[data-num]");
    gsap.killTweensOf(counter);
    if (reduce) { el.textContent = fmt(m, m.value); return; }
    counter.v = 0; el.textContent = fmt(m, 0);
    gsap.to(counter, { v: m.value, duration: 1.1, ease: "power3.out", onUpdate: () => el.textContent = fmt(m, counter.v) });
    gsap.fromTo("[data-label],[data-context]", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .08, ease: "power3.out" });
    const plot = $("[data-plot]");
    const q = s => $$(s, plot);
    q(".linep").forEach(p => gsap.fromTo(p, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" }));
    if (q(".fillp").length) gsap.from(q(".fillp,.endp"), { opacity: 0, duration: .8, delay: .5 });
    if (q(".barp").length) gsap.from(q(".barp"), { scaleY: 0, transformOrigin: "50% 100%", duration: .7, stagger: .045, ease: "back.out(1.6)" });
    if (q(".barx").length) gsap.from(q(".barx"), { scaleX: 0, transformOrigin: "0% 50%", duration: 1, stagger: .25, ease: "power3.out" });
    if (sound) sfx.whoosh();
  }
  const numbersSection = $("#numbers");
  $$("button", dots).forEach(b => b.addEventListener("click", () => {
    const y = numbersSection.offsetTop + (numbersSection.offsetHeight - innerHeight) * (+b.dataset.i + .5) / C.metrics.length;
    lenis ? lenis.scrollTo(y) : scrollTo({ top: y });
  }));

  /* dashboard widgets */
  const beats = [[0,100,"Hook: open on the question, not the logo."],[3,74,"Promise: say what they get if they stay."],[9,46,"The dip: most videos die here. Cut the explaining."],[16,63,"Twist: something changes, so people come back."],[24,58,"Payoff: keep the promise from second three."],[30,71,"Send it: end on a reason to share."]];
  const retAt = t => {
    let i = 0; while (i < beats.length - 2 && t > beats[i + 1][0]) i++;
    const [a, b] = [beats[i], beats[i + 1]], k = (t - a[0]) / (b[0] - a[0]);
    return a[1] + (b[1] - a[1]) * (1 - Math.cos(Math.PI * k)) / 2;
  };
  let rd = ""; for (let t = 0; t <= 30; t += .5) rd += `${t ? "L" : "M"}${(t / 30 * 360).toFixed(1)} ${(125 - retAt(t) * 1.15).toFixed(1)}`;
  $("[data-retention]").innerHTML = svg(360, 130, `${lines(360, [10, 67, 125])}<path d="${rd}V125H0Z" fill="var(--accent)" opacity=".16"/><path d="${rd}" fill="none" stroke="var(--accent)" stroke-width="2.5"/><path class="ph" d="M0 0V125" stroke="#fff" stroke-dasharray="2 4" opacity=".6"/><circle class="pd" r="6" fill="#fff" stroke="var(--accent)" stroke-width="3"/>`, "Example retention curve: a strong hook, a dip, then a payoff");
  const scrub = $("#scrub");
  function setRet(t) {
    const x = t / 30 * 360, v = retAt(t);
    scrub.value = t;
    $(".ph").setAttribute("transform", `translate(${x} 0)`);
    $(".pd").setAttribute("cx", x); $(".pd").setAttribute("cy", 125 - v * 1.15);
    $("[data-ret-val]").textContent = `${Math.round(v)}% at ${Math.round(t)}s`;
    $("[data-moment]").textContent = [...beats].reverse().find(b => t >= b[0] - 1)[2];
  }
  let touched = 0;
  scrub.addEventListener("input", () => { touched = performance.now(); setRet(+scrub.value); sfx.tick(); });
  setRet(9);
  const sources = [["For you", 62], ["Sends", 17], ["Followers", 14], ["Search", 7]];
  $("[data-sources]").innerHTML = sources.map(([n, v]) => `<div class="row" data-v="${n}: ${v}%"><span>${n}</span><span><i style="--w:${v}%"></i></span><b>${v}%</b></div>`).join("");
  $("[data-signals]").innerHTML = [["Saves", 34], ["Sends", 21], ["Comments", 9]].map(([n, v]) => `<div class="row" data-v="${n}: ${v} per 1,000 views"><span>${n.replace("Comments", "Replies")}</span><span><i style="--w:${v / 34 * 100}%"></i></span><b>${v}</b></div>`).join("");
  const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  $("[data-heat]").innerHTML = [["8:00", [2,3,2,3,2,1,1]], ["13:00", [4,5,4,5,4,3,2]], ["19:00", [7,8,9,10,7,5,6]], ["22:00", [5,6,6,7,8,6,5]]]
    .flatMap(([h, r]) => r.map((v, d) => `<i style="opacity:${.1 + v / 11}" data-v="${days[d]} ${h}: ${v}/10"></i>`)).join("");

  /* ---------- smooth scroll and reveals ---------- */
  gsap.registerPlugin(ScrollTrigger);
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: .09, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (!reduce) {
    $$("[data-split]").forEach(el => {
      el.setAttribute("aria-label", el.textContent);
      el.innerHTML = el.textContent.split(" ").map(w => `<span class="w" aria-hidden="true"><span>${esc(w)}</span></span>`).join(" ");
      gsap.from($$(".w>span", el), { yPercent: 115, rotate: 6, duration: 1, stagger: .07, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    ScrollTrigger.batch(".reveal", { start: "top 92%", onEnter: els => gsap.fromTo(els, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .9, stagger: .09, ease: "power3.out" }) });
    gsap.set(".reveal", { opacity: 0 });
    $$(".card").forEach((card, i, all) => {
      if (i < all.length - 1) gsap.to(card, { scale: .9, filter: "brightness(.45)", ease: "none", scrollTrigger: { trigger: all[i + 1], start: "top 70%", end: "top 15%", scrub: true } });
      gsap.from($$(".ba i", card), { scaleY: 0, duration: 1, stagger: .2, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 55%" } });
      gsap.fromTo($(".lift", card), { y: 90 }, { y: -50, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
    });
    $$("[data-marquee]").forEach(el => {
      const dir = +el.dataset.marquee;
      gsap.fromTo(el, { xPercent: dir > 0 ? 0 : -45 }, { xPercent: dir > 0 ? -45 : 0, ease: "none", scrollTrigger: { trigger: "#skills", start: "top bottom", end: "bottom top", scrub: .6 } });
    });
    gsap.to(".giant", { scale: 1.35, yPercent: -30, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 35%", scrub: true } });
    gsap.from(".giant span", { yPercent: 40, opacity: 0, duration: 1.4, ease: "power4.out" });
  } else {
    ScrollTrigger.create({ trigger: ".hero", start: "bottom 70%", onToggle: s => $(".giant").style.opacity = s.isActive || s.progress ? 0 : 1, end: "max" });
  }
  if (fine && !reduce) $$(".grid li").forEach(li => {
    li.addEventListener("pointermove", e => {
      const r = li.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      li.style.setProperty("--mx", x + "px"); li.style.setProperty("--my", y + "px");
      gsap.to(li, { rotateY: (x / r.width - .5) * 12, rotateX: (.5 - y / r.height) * 12, transformPerspective: 700, duration: .4 });
    });
    li.addEventListener("pointerleave", () => gsap.to(li, { rotateX: 0, rotateY: 0, duration: .6 }));
  });

  /* ---------- the phone: a pose for each section, blended while scrolling ---------- */
  const has3d = P.init($("#stage"));
  if (!has3d) $("#stage").remove();
  const pose = (x, y, s, ry, rx = 0, rz = 0) => ({ x, y, s, ry, rx, rz });
  const POSES = {
    wide: { hero: pose(.5,.46,.92,-.32,.06,.05), about: pose(.77,.52,1.02,-.62,.04,-.06), numbers: pose(.69,.45,1,.42,.02,.04), dash: pose(.52,.47,.98,0), away: pose(.5,1.7,.8,2.6,.3), contact: pose(.89,.47,.62,Math.PI * 2 - .45,.08,-.12) },
    narrow: { hero: pose(.5,.35,.6,-.32,.06,.05), about: pose(.5,.23,.48,-.55,.04,-.06), numbers: pose(.3,.29,.55,.4,.02,.04), dash: pose(.5,.64,.55,-.2), away: pose(.5,1.7,.6,2.6,.3), contact: pose(.5,-.4,.4,Math.PI * 2 - .3,.1,-.1) }
  };
  const sections = $$("[data-pose]");
  let spans = [];
  function measure() {
    P.resize(innerWidth, $("#stage")?.clientHeight || innerHeight);
    spans = sections.map(el => {
      const top = el.getBoundingClientRect().top + scrollY;
      let end = top + Math.max(0, el.offsetHeight - innerHeight);
      let start = top;
      if (el.id === "about" || (el.id === "dash" && narrow())) { start = top; end = top + el.offsetHeight * .4; }
      return { el, name: el.dataset.pose, start, end };
    });
  }
  function poseAt(y) {
    const set = POSES[narrow() ? "narrow" : "wide"];
    for (let i = 0; i < spans.length; i++) {
      const s = spans[i], n = spans[i + 1];
      if (y <= s.end || !n) {
        const p = i && y < s.start ? spans[i - 1] : null;
        if (!p) return { ...set[s.name], name: s.name, fade: 1 };
        let k = clamp((y - p.end) / Math.max(1, s.start - p.end)); k = k * k * (3 - 2 * k);
        const a = set[p.name], b = set[s.name], out = {};
        for (const key in a) out[key] = lerp(a[key], b[key], k);
        out.name = k > .5 ? s.name : p.name;
        return out;
      }
    }
    return { ...set.hero, name: "hero" };
  }

  C.projects.forEach(p => { P.post($(`[data-art="${p.id}"]`).getContext("2d"), p.color, p.post, p.brand, 2); });
  const colors = { hero: "#ff6a2b", about: "#8b6bff", dash: "#1fd1bd", contact: "#ff6a2b", away: "#8b6bff" };
  let accent = "#ff6a2b", shown = null, mouse = { x: 0, y: 0 }, screenKey = "", keyTime = 0, lastDraw = 0;
  addEventListener("pointermove", e => { mouse = { x: e.clientX / innerWidth - .5, y: e.clientY / innerHeight - .5 }; }, { passive: true });

  function setAccent(c) {
    if (c === accent) return;
    accent = c;
    gsap.to(root, { "--accent": c, duration: reduce ? 0 : .7 });
  }
  function frame(time) {
    const y = scrollY, max = root.scrollHeight - innerHeight;
    $(".progress i").style.scale = `${max ? y / max : 0} 1`;
    const target = poseAt(y);
    if (!shown) shown = { ...target };
    const k = reduce ? 1 : .11;
    for (const key of ["x","y","s","ry","rx","rz"]) shown[key] = lerp(shown[key], target[key], k);
    const name = target.name;

    const ns = numbersSection.getBoundingClientRect();
    const np = clamp(-ns.top / (ns.height - innerHeight));
    const inNumbers = ns.top < innerHeight * .5 && ns.bottom > innerHeight * .5;
    const idx = Math.min(C.metrics.length - 1, Math.floor(np * C.metrics.length));
    if (inNumbers) setMetric(idx);

    let color = colors[name] || "#ff6a2b";
    if (name === "numbers") color = C.metrics[Math.max(0, current)].color;
    if (name === "away") {
      const card = $$(".card").filter(c => c.getBoundingClientRect().top < innerHeight * .6).length;
      if ($("#work").getBoundingClientRect().bottom > innerHeight * .5) color = C.projects[Math.max(0, card - 1)].color;
    }
    setAccent(color);

    /* dashboard: widgets drift at different depths, retention plays with scroll */
    const d = $("#dash").getBoundingClientRect();
    if (!narrow() && !reduce && d.top < innerHeight && d.bottom > 0) {
      const p = clamp((innerHeight - d.top) / (d.height));
      $$("[data-depth]").forEach(el => {
        const z = +el.dataset.depth, enter = 1 - clamp(p / .45);
        el.style.transform = `translate3d(${mouse.x * -18 * z}px,${enter * 260 * z - (p - .6) * 40 * z + mouse.y * -12 * z}px,0)`;
        el.style.opacity = clamp(1.25 - enter * 1.3);
      });
      if (performance.now() - touched > 4000) setRet(Math.round(clamp((p - .25) / .6) * 60) / 2);
    }

    /* phone screen, redrawn about 30 times a second while visible */
    if (has3d && shown.y < 1.45 && time - lastDraw > .032) {
      lastDraw = time;
      const key = name === "numbers" ? "n" + current : name;
      if (key !== screenKey) { screenKey = key; keyTime = time; }
      const t = reduce ? 3 : time, since = reduce ? 3 : time - keyTime, g = P.g;
      if (name === "hero") P.post(g, "#ff6a2b", "Stop scrolling.", "@mattia", t);
      else if (name === "about") P.feed(g, "#8b6bff", t);
      else if (name === "numbers") { const m = C.metrics[Math.max(0, current)]; P.analytics(g, m.color, fmt(m, m.value), m.label.replace(".", ""), since, m.series); }
      else if (name === "dash") P.analytics(g, "#1fd1bd", "2m 14s", "Average session", since, [3,5,4,6,8,7,9,11,10,13]);
      else P.post(g, "#ff6a2b", "Let's make them stop.", "@mattia", t);
      P.chrome(g); P.update();
    }
    const wob = reduce ? 0 : 1;
    P.render({ ...shown, ry: shown.ry + wob * (Math.sin(time * .7) * .06 + mouse.x * .35), rx: shown.rx + wob * mouse.y * .18, y: shown.y + wob * Math.sin(time * 1.1) * .006 }, color);
    const stage = $("#stage");
    if (stage) stage.style.opacity = narrow() && name === "about" ? .55 : 1;
  }
  measure();
  addEventListener("resize", measure);
  new ResizeObserver(() => { measure(); ScrollTrigger.refresh(); }).observe($("main"));
  document.fonts.ready.then(() => { C.projects.forEach(p => P.post($(`[data-art="${p.id}"]`).getContext("2d"), p.color, p.post, p.brand, 2)); measure(); ScrollTrigger.refresh(); });
  setMetric(0, false);
  gsap.ticker.add(frame);

  const links = $$(".nav nav a");
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.hash === "#" + e.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section").forEach(s => spy.observe(s));
})();
