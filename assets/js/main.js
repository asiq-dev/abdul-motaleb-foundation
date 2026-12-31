(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const root = document.documentElement;
  const SITE = window.SITE, EN = window.EN;
  const moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (moving) root.classList.add("motion");

  /* ---------- Language ---------- */
  const BN = { title: document.title };
  const fields = [["i18n", null], ["i18nAlt", "alt"], ["i18nLabel", "aria-label"]];
  const nodes = fields.flatMap(([key, attr]) =>
    $$(`[data-${key.replace(/[A-Z]/g, c => "-" + c.toLowerCase())}]`).map(el => {
      const id = el.dataset[key];
      BN[id] ??= attr ? el.getAttribute(attr) : el.textContent;
      return { el, id, attr };
    }));
  let lang = "bn";
  const t = pair => pair[lang] || pair.bn || pair.en;

  function setLang(next, save) {
    lang = next === "en" ? "en" : "bn";
    const dict = lang === "en" ? EN : BN;
    root.lang = lang;
    document.title = dict.title;
    nodes.forEach(({ el, id, attr }) => {
      const text = dict[id] ?? BN[id];
      attr ? el.setAttribute(attr, text) : (el.textContent = text);
    });
    const b = $("#lang");
    b.textContent = lang === "bn" ? "EN" : "বাং";
    b.lang = lang === "bn" ? "en" : "bn";
    b.setAttribute("aria-label", lang === "bn" ? "Read this site in English" : "সাইটটি বাংলায় পড়ুন");
    fillDetails();
    splitWords();
    if (save) try { localStorage.setItem("lang", lang); } catch {}
    requestAnimationFrame(measure);
  }

  /* ---------- Details from config.js ---------- */
  function fillDetails() {
    const { contact: c, memory: m } = SITE;
    const items = [];
    const add = (label, text, href) => items.push([t(label), text, href]);
    if (c.email) add({ bn: "ইমেইল", en: "Email" }, c.email, "mailto:" + c.email);
    if (c.phone) add({ bn: "ফোন", en: "Phone" }, c.phone, "tel:" + c.phone.replace(/[^+\d]/g, ""));
    if (/^https:\/\//.test(c.facebook)) add({ bn: "ফেসবুক", en: "Facebook" }, c.facebook.replace(/^https:\/\/(www\.)?/, ""), c.facebook);
    if (t(c.address)) add({ bn: "ঠিকানা", en: "Address" }, t(c.address));
    $("#contacts").replaceChildren(...items.map(([label, text, href]) => {
      const li = document.createElement("li"), b = document.createElement("b"), v = document.createElement(href ? "a" : "span");
      b.textContent = label; v.textContent = text; if (href) v.href = href;
      li.append(b, v); return li;
    }));
    $("#soon").hidden = items.length > 0;

    $("#bio").textContent = t(m.bio); $("#bio").hidden = !t(m.bio);
    $$("#roles .extra").forEach(n => n.remove());
    [["born", "জন্ম", "Born"], ["died", "ইন্তেকাল", "Passed away"], ["home", "গ্রাম ও জেলা", "Home"], ["career", "কর্মজীবন", "Career"], ["war", "মুক্তিযুদ্ধ", "Liberation War"]].forEach(([k, bn, en]) => {
      if (!t(m[k])) return;
      const d = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      d.className = "extra"; dt.textContent = t({ bn, en }); dd.textContent = t(m[k]); d.append(dt, dd); $("#roles").append(d);
    });
    if (SITE.registration) {
      $(".notice h3").textContent = t({ bn: "নিবন্ধিত প্রতিষ্ঠান", en: "Registered foundation" });
      $("#status").textContent = t({ bn: "নিবন্ধন নম্বর: ", en: "Registration number: " }) + SITE.registration;
    }
  }
  if (SITE.memory.photo) {
    const img = new Image();
    img.className = "portrait"; img.alt = BN["memory.who"]; img.src = SITE.memory.photo;
    img.onload = () => $("#memoryPic").replaceChildren(img);
  }
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Menu ---------- */
  const nav = $("#nav"), burger = $("#burger"), head = $("#head");
  const menu = open => {
    nav.classList.toggle("open", open); root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    if (open) $("a", nav).focus({ preventScroll: true });
  };
  burger.onclick = () => menu(!nav.classList.contains("open"));
  nav.onclick = e => { if (e.target.closest("a")) menu(false); };
  addEventListener("keydown", e => {
    if (!nav.classList.contains("open")) return;
    if (e.key === "Escape") { menu(false); burger.focus(); }
    if (e.key === "Tab") {                       // keep focus inside the open menu
      const stops = [...$$("a", nav), $(".mark"), $("#lang"), burger], i = stops.indexOf(document.activeElement);
      e.preventDefault(); stops[(i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
    }
  });
  matchMedia("(min-width: 1101px)").addEventListener("change", () => menu(false));
  $("#lang").onclick = () => setLang(lang === "bn" ? "en" : "bn", true);

  /* ---------- Mission text lights up while it is read ---------- */
  const lit = $("#lit"); let words = [];
  function splitWords() {
    if (!moving) return;
    const text = lit.textContent;
    words = text.split(" ").map(w => { const s = document.createElement("span"); s.textContent = w; return s; });
    lit.replaceChildren(...words.flatMap((s, i) => i ? [" ", s] : [s]));
  }

  /* ---------- Scroll ---------- */
  // Positions inside the hero pictures, as a share of their width or height
  const FOCUS_P = .665, HORIZON_L = .581, HORIZON_P = .681;
  const hero = $(".hero"), wall = $("#wall"), sea = $("#sea"), copy = $("#heroCopy"), vision = $("#vision");
  const photos = $$("[data-parallax]"), sections = $$("#about,#memory,#mission,#work,#trust");
  let vh = innerHeight, heroSpan = 1, goal = 0, now = 0, lastY = scrollY, box = [];

  // Where the middle of the arch lands on screen, given object-fit: cover
  function measure() {
    vh = innerHeight; heroSpan = Math.max(1, hero.offsetHeight - vh);
    const img = $("img", wall), W = wall.offsetWidth, H = wall.offsetHeight, tall = W / H <= .9;
    const iw = img.naturalWidth || (tall ? 1080 : 2240), ih = img.naturalHeight || (tall ? 1990 : 1260);
    const k = Math.max(W / iw, H / ih), [fx, fy] = tall ? [.5, FOCUS_P] : [.744, .56];
    const [px, py] = getComputedStyle(img).objectPosition.split(" ").map(v => parseFloat(v) / 100);
    const x = (W - iw * k) * px + iw * k * fx, y = (H - ih * k) * py + ih * k * fy;
    [wall, sea].forEach(el => { el.style.setProperty("--ox", x + "px"); el.style.setProperty("--oy", y + "px"); });
    box = photos.map(el => { const r = el.parentElement.getBoundingClientRect(); return [r.top + scrollY, r.height]; });
    onScroll();
  }
  

  function onScroll() {
    const y = scrollY;
    goal = clamp((y - hero.offsetTop) / heroSpan);
    const inHero = moving && y < heroSpan;
    head.classList.toggle("solid", y > (moving ? heroSpan : 40));
    head.classList.toggle("away", !root.classList.contains("menu-open") && y > lastY + 2 && y > heroSpan + vh * .5 ? true : y < lastY - 2 || inHero ? false : head.classList.contains("away"));
    lastY = y;
    let here = "";
    sections.forEach(s => { if (s.getBoundingClientRect().top < vh * .45) here = s.id; });
    $$("a", nav).forEach(a => a.classList.toggle("here", a.hash === "#" + here));
    if (moving) {
      photos.forEach((el, i) => {
        const [top, h] = box[i] || [0, 0], p = (y + vh - top) / (vh + h);
        if (p > -.1 && p < 1.1) el.style.transform = `translate3d(0,${((clamp(p) - .5) * h * .13).toFixed(1)}px,0)`;
      });
      const r = lit.getBoundingClientRect(), n = span(vh * .82 - r.top, 0, r.height + vh * .22) * words.length;
      words.forEach((w, i) => w.classList.toggle("on", i < n));
      wake();
    }
  }

  function drawHero() {
    const p = now;
    const scale = Math.exp(Math.pow(span(p, .02, .62), 1.35) * Math.log(9));
    wall.style.transform = `scale(${scale.toFixed(4)})`;
    wall.style.opacity = 1 - span(p, .5, .62);
    wall.style.visibility = p > .63 ? "hidden" : "visible";
    copy.style.opacity = 1 - span(p, .06, .24);
    copy.style.pointerEvents = p > .15 ? "none" : "";
    sea.style.transform = `scale(${(1 + .16 * span(p, 0, 1)).toFixed(4)})`;
    const v = span(p, .56, .7);
    vision.style.opacity = v; vision.style.visibility = v ? "visible" : "hidden";
    vision.style.transform = `translate3d(0,${((1 - v) * 40).toFixed(1)}px,0)`;
  }
  let awake = false;
  function wake() { if (!awake) { awake = true; requestAnimationFrame(step); } }
  function step() {
    now += (goal - now) * .14;
    if (Math.abs(goal - now) < .0004) now = goal;
    drawHero();
    if (now !== goal) requestAnimationFrame(step); else awake = false;
  }

  /* ---------- Living water: a small shader over the sea picture ---------- */
  function water() {
    const cv = $("#water"), img = $("#seaImg"), gl = cv.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const tall = innerWidth / innerHeight <= .9;
    const w = Math.min(img.naturalWidth, tall ? 900 : 1600), h = Math.round(w * img.naturalHeight / img.naturalWidth);
    cv.width = w; cv.height = h; gl.viewport(0, 0, w, h);
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D s;uniform float t,h;
      void main(){float d=(v.y-h)/(1.-h);if(d<=0.){gl_FragColor=texture2D(s,v);return;}
      float z=1./(d+.05);
      float a=sin(z*5.+t*.9+v.x*9.)+.6*sin(z*9.3-t*.7-v.x*23.)+.4*sin(z*15.+t*1.3+v.x*51.);
      float k=smoothstep(0.,.06,d)*(.0012+.0050*d);
      vec3 c=texture2D(s,v+vec2(a*k*.7,a*k)).rgb;
      c+=vec3(1.,.86,.6)*pow(clamp(a*.5,0.,1.),6.)*.10*(1.-d)*smoothstep(0.,.05,d);
      gl_FragColor=vec4(c,1.);}`));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.uniform1f(gl.getUniformLocation(pr, "h"), tall ? HORIZON_P : HORIZON_L);
    const T = gl.getUniformLocation(pr, "t"); let on = true, last = 0;
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) requestAnimationFrame(loop); }).observe(hero);
    const loop = ms => {
      if (!on || document.hidden) return;
      if (ms - last > 30) { last = ms; gl.uniform1f(T, ms / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      requestAnimationFrame(loop);
    };
    document.addEventListener("visibilitychange", () => { if (!document.hidden && on) requestAnimationFrame(loop); });
    requestAnimationFrame(loop); cv.classList.add("on");
  }
  

  /* ---------- Start ---------- */
  let saved = null; try { saved = localStorage.getItem("lang"); } catch {}
  setLang(new URLSearchParams(location.search).get("lang") || saved || "bn");
  if (moving) {
    $$(".values svg *").forEach(el => el.setAttribute("pathLength", 1));
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -18% 0px" });
    $$(".values li").forEach(li => seen.observe(li));
    const img = $("#seaImg"); img.complete && img.naturalWidth ? water() : img.addEventListener("load", water, { once: true });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", measure);
  addEventListener("load", measure);
  document.fonts?.ready.then(measure);
  measure();
})();
