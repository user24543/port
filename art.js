/* Hand-drawn SVG artwork for project screens and skills. */
window.ART = (() => {
  const INK = "#181238";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wrap = (text, n) => text.split(" ").reduce((lines, w) => {
    const last = lines[lines.length - 1];
    last && (last + " " + w).length <= n ? (lines[lines.length - 1] = last + " " + w) : lines.push(w);
    return lines;
  }, []);
  const eyes = (x, y, r) => [x, x + r * 2.1].map(cx =>
    `<circle cx="${cx}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${cx + r * .25}" cy="${y + r * .15}" r="${r * .45}" fill="${INK}"/>`).join("");

  const subjects = {
    bread: i => `<g transform="rotate(${[-6, 5, -3][i]} 120 250)">
      <path d="M40 285C30 215 75 180 125 182S215 215 202 285Q198 322 175 322H65Q44 320 40 285Z" fill="${i === 2 ? "#8a4b2d" : "#ffc466"}" stroke="${INK}" stroke-width="4"/>
      <path d="M78 213q14 14 8 34M118 202q14 16 7 38M158 213q13 14 8 32" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      ${eyes(98, 275, 13)}</g>`,
    kiosk: i => `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round">
      <path d="M45 205h150v140H45z" fill="#fff"/>
      <path d="M32 205l18-38h140l18 38q-15 18-29 0-15 18-30 0-14 18-29 0-15 18-30 0-14 18-29 0-15 18-29 0z" fill="#ff4fa3"/>
      <path d="M62 236h116v${[92, 56, 14][i]}H62z" fill="#caff45"/>
      ${i < 2 ? `<path d="M62 252h116M62 270h116M62 ${i ? 281 : 290}h116${i ? "" : "M62 310h116"}" fill="none"/>` : ""}</g>
      ${i ? eyes(103, 318, 13) : ""}`,
    wave: i => `<circle cx="${[170, 70, 120][i]}" cy="200" r="34" fill="#ffd23f" stroke="${INK}" stroke-width="4"/>
      <g stroke="${INK}" stroke-width="4">
      <path d="M-10 262q35-32 65 0t65 0 65 0 65 0v200H-10z" fill="#62d9d3"/>
      <path d="M-30 306q35-32 65 0t65 0 65 0 65 0 65 0v200H-30z" fill="#00a7a0"/></g>${eyes(98, 290, 13)}`
  };

  /* One phone screen: a mock post with a caption and a drawing. */
  function post(p, i) {
    const [accent, tint] = p.colors;
    const bg = [tint, "#fbfbff", "#fff4b8"][i % 3];
    const lines = wrap(p.screens[i], 14).map((l, n) => `<text x="20" y="${92 + n * 29}" font-size="26" font-weight="800" font-family="Bricolage,sans-serif" font-stretch="condensed" fill="${INK}">${esc(l)}</text>`).join("");
    return `<svg viewBox="0 0 240 466" role="img" aria-label="Mock post for ${esc(p.brand)}: ${esc(p.screens[i])}" preserveAspectRatio="xMidYMid slice">
      <rect width="240" height="466" fill="${bg}"/>
      <circle cx="31" cy="35" r="13" fill="${accent}" stroke="${INK}" stroke-width="2.5"/>
      <text x="52" y="40" font-size="13" font-weight="700" font-family="Bricolage,sans-serif" fill="${INK}">${esc(p.brand)}</text>
      ${lines}${subjects[p.art](i % 3)}
      <rect x="20" y="372" width="200" height="50" rx="12" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      <path d="M41 408c-20-13-10-30 0-19 10-11 20 6 0 19z" fill="#ff4fa3" stroke="${INK}" stroke-width="2"/>
      <path d="M62 391h64M62 403h44" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".5"/>
      <path d="M180 388l26 10-26 14 4-11z" fill="${accent}" stroke="${INK}" stroke-width="2"/>
    </svg>`;
  }

  const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const icons = {
    map: `<path d="M30 45l48-15 45 15 48-15v80l-48 15-45-15-48 15z" fill="#e3ddff" ${S}/><path d="M55 100q25-50 50-20t38-18" fill="none" ${S} stroke-dasharray="2 11"/><circle cx="145" cy="60" r="10" fill="#ff4fa3" ${S}/>`,
    stack: `<rect x="62" y="22" width="90" height="70" rx="10" fill="#caff45" ${S}/><rect x="50" y="42" width="90" height="70" rx="10" fill="#ff4fa3" ${S}/><rect x="38" y="62" width="90" height="70" rx="10" fill="#fff" ${S}/><path d="M72 82l28 15-28 16z" fill="#5a37ff" ${S}/>`,
    sprout: `<path d="M100 135V70" fill="none" ${S}/><path d="M100 90Q52 94 48 48q48-4 52 42zM100 72q2-46 54-48 0 50-54 48z" fill="#caff45" ${S}/><path d="M55 137h90" ${S}/>`,
    eye: `<path d="M20 80q80-80 160 0-80 80-160 0z" fill="#fff" ${S}/><circle cx="105" cy="78" r="30" fill="#5a37ff" ${S}/><circle cx="108" cy="78" r="13" fill="${INK}"/><circle cx="118" cy="68" r="7" fill="#fff"/>`,
    mega: `<path d="M45 65h30l70-35v100l-70-35H45z" fill="#ff4fa3" ${S}/><path d="M60 95l10 38h20l-10-38" fill="#fff" ${S}/><path d="M162 60l18-10M165 80h22M162 100l18 10" ${S}/>`,
    radar: `<circle cx="100" cy="80" r="62" fill="#e3ddff" ${S}/><circle cx="100" cy="80" r="36" fill="none" ${S}/><path d="M100 80l45-42" ${S}/><circle cx="74" cy="58" r="8" fill="#ff4fa3" ${S}/><circle cx="124" cy="108" r="6" fill="#caff45" ${S}/>`,
    bars: `<path d="M35 135h135" ${S}/><path d="M48 135V95h26v40M88 135V70h26v65" fill="#e3ddff" ${S}/><path d="M128 135V34h26v101" fill="#caff45" ${S}/>`,
    flag: `<path d="M55 140V25" fill="none" ${S}/><path d="M55 30q28-14 52 0t50 0v60q-26 14-50 0t-52 0z" fill="#caff45" ${S}/>${eyes(90, 60, 11)}<path d="M35 140h45" ${S}/>`
  };
  const icon = k => `<svg class="skill-art" viewBox="0 0 200 160" aria-hidden="true">${icons[k]}</svg>`;
  return { post, icon, esc };
})();
