(() => {
  const logos = document.getElementById("logos");
  logos.innerHTML += logos.innerHTML;


  /* ---------- tools strip: scrolls by itself, and can be swiped or dragged ---------- */
  const mq = document.querySelector(".marquee");
  const SPEED = 25;                      // pixels per second (lower = slower)
  let mqPaused = false, mqPos = 0, mqLast = performance.now(), mqTimer, dragX = null, dragStart = 0;
  const hold = () => { mqPaused = true; clearTimeout(mqTimer); };
  const release = () => { clearTimeout(mqTimer); mqTimer = setTimeout(() => { mqPos = mq.scrollLeft; mqPaused = false; }, 1200); };
  mq.addEventListener("pointerdown", e => {
    hold();
    if (e.pointerType === "mouse") { dragX = e.clientX; dragStart = mq.scrollLeft; mq.classList.add("drag"); mq.setPointerCapture(e.pointerId); }
  });
  mq.addEventListener("pointermove", e => { if (dragX !== null) mq.scrollLeft = dragStart - (e.clientX - dragX); });
  const endDrag = () => { dragX = null; mq.classList.remove("drag"); release(); };
  mq.addEventListener("pointerup", endDrag);
  mq.addEventListener("pointercancel", endDrag);
  mq.addEventListener("touchstart", hold, { passive: true });
  mq.addEventListener("touchend", release, { passive: true });
  mq.addEventListener("wheel", () => { hold(); release(); }, { passive: true });
  function strip(now) {
    const dt = Math.min(64, now - mqLast); mqLast = now;
    const half = logos.scrollWidth / 2;
    if (!mqPaused && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      mqPos += SPEED * dt / 1000;
      if (mqPos >= half) mqPos -= half;
      mq.scrollLeft = mqPos;
    } else {
      if (mq.scrollLeft >= half) mq.scrollLeft -= half;
      else if (mq.scrollLeft < 1) mq.scrollLeft += half;
    }
    requestAnimationFrame(strip);
  }
  requestAnimationFrame(strip);

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- nav background after scrolling ---------- */
  const nav = document.getElementById("nav");
  const onNav = () => nav.classList.toggle("scrolled", scrollY > 40);
  addEventListener("scroll", onNav, { passive: true }); onNav();

  /* ---------- fade/slide sections in ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  /* ---------- "All projects" toggle ---------- */
  const moreBtn = document.getElementById("moreBtn"), more = document.getElementById("more");
  moreBtn.addEventListener("click", () => {
    const open = more.hidden;
    more.hidden = !open;
    moreBtn.setAttribute("aria-expanded", open);
    moreBtn.firstChild.textContent = open ? "Show less " : "All projects ";
    if (open) more.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });

  /* ---------- results carousel arrows ---------- */
  const track = document.getElementById("track");
  const step = () => (track.querySelector(".ach").offsetWidth + 18) * 2;
  document.getElementById("prev").onclick = () => track.scrollBy({ left: -step(), behavior: "smooth" });
  document.getElementById("next").onclick = () => track.scrollBy({ left: step(), behavior: "smooth" });

  /* ---------- copy email ---------- */
  const mail = document.getElementById("copyMail"), copied = document.getElementById("copied");
  mail.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(mail.dataset.mail); copied.textContent = "Email copied"; }
    catch { location.href = "mailto:" + mail.dataset.mail; }
    setTimeout(() => copied.textContent = "", 2200);
  });

  /* ---------- canvases that only animate while on screen ---------- */
  const live = new Set();
  const vis = new IntersectionObserver(es => es.forEach(e => {
    e.isIntersecting ? live.add(e.target) : live.delete(e.target);
  }));
  function fit(c) {
    const d = Math.min(devicePixelRatio || 1, 2), r = c.getBoundingClientRect();
    const w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return d;
  }

  // radio waveform
  const wave = document.querySelector("canvas.wave");
  function drawWave(t) {
    const d = fit(wave), g = wave.getContext("2d"), W = wave.width, H = wave.height;
    g.clearRect(0, 0, W, H);
    const mid = H * 0.32;
    const lines = [[1, 0.9, 2.2], [0.55, 0.45, 1.2], [0.35, 0.25, 1]];
    lines.forEach(([amp, alpha, lw], k) => {
      g.beginPath();
      for (let x = 0; x <= W; x += 3) {
        const u = x / W;
        const env = Math.exp(-Math.pow((u - 0.55) * 3.2, 2));
        const y = mid + Math.sin(u * 38 - t * 0.003 + k) * H * 0.13 * amp * env
                      + Math.sin(u * 9 + t * 0.001 + k * 2) * H * 0.03;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.strokeStyle = `rgba(255,77,90,${alpha})`; g.lineWidth = lw * d;
      g.shadowColor = "rgba(255,60,70,.8)"; g.shadowBlur = k ? 0 : 14 * d;
      g.stroke();
    });
    g.shadowBlur = 0;
  }

  // dotted globe
  const globe = document.querySelector("canvas.globe");
  const pts = [];
  { const n = 1400, gold = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), a = gold * i; pts.push([Math.cos(a) * r, y, Math.sin(a) * r]); } }
  function drawGlobe(t) {
    const d = fit(globe), g = globe.getContext("2d"), W = globe.width, H = globe.height;
    g.clearRect(0, 0, W, H);
    const R = Math.min(W * 0.62, H * 0.95), cx = W * 0.82, cy = H * 0.98;
    const a = t * 0.00012, ca = Math.cos(a), sa = Math.sin(a), tilt = 0.42, ct = Math.cos(tilt), st = Math.sin(tilt);
    for (const [x, y, z] of pts) {
      const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      if (z2 < -0.05) continue;
      const px = cx + x1 * R, py = cy + y2 * R;
      if (px < -4 || py < -4 || px > W + 4 || py > H + 4) continue;
      const k = 0.25 + 0.75 * Math.max(0, z2);
      g.fillStyle = `rgba(${200 + 55 * k | 0},${40 + 40 * k | 0},${50 + 30 * k | 0},${0.15 + 0.85 * k})`;
      g.beginPath(); g.arc(px, py, (1 + 1.6 * k) * d, 0, 6.283); g.fill();
    }
  }

  [wave, globe].forEach(c => vis.observe(c));
  function loop(t) {
    if (live.has(wave)) drawWave(t);
    if (live.has(globe)) drawGlobe(t);
    if (!reduce) requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  if (reduce) addEventListener("resize", () => { drawWave(0); drawGlobe(0); });

  /* ---------- film: scroll-scrubbed frame sequence ---------- */
  const N = 240;
      // frames 24–27 are a blink, so they are skipped
  const src = i => { let n = i + 1; if (n >= 24 && n <= 27) n = n < 26 ? 23 : 28; return `frames/f${String(n).padStart(3, "0")}.webp`; };
  const cv = document.getElementById("filmCanvas"), ctx = cv.getContext("2d");
  const trackEl = document.querySelector(".film-track"), bar = document.getElementById("filmBar");
  const play = document.querySelector(".film-play"), caps = [...document.querySelectorAll(".film-cap")];
  const imgs = new Array(N), ready = new Uint8Array(N);
  let started = false, drawn = -1, cur = 0, target = 0, last = performance.now();

  function startLoading() {
    if (started) return; started = true;
    const order = [], seen = new Uint8Array(N);
    for (const s of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += s) if (!seen[i]) { seen[i] = 1; order.push(i); }
    if (!seen[N - 1]) order.push(N - 1);
    let q = 0;
    const next = () => {
      if (q >= order.length) return;
      const i = order[q++], im = new Image();
      im.src = src(i);
      im.decode().then(() => { imgs[i] = im; ready[i] = 1; drawn = -1; next(); }, next);
    };
    for (let c = 0; c < 6; c++) next();
  }
  new IntersectionObserver(es => { if (es[0].isIntersecting) startLoading(); }, { rootMargin: "1600px 0px" }).observe(trackEl);

  const nearest = i => { if (ready[i]) return i; for (let s = 1; s < N; s++) { if (ready[i - s]) return i - s; if (ready[i + s]) return i + s; } return -1; };
  function drawFrame(i) {
    const k = nearest(i);
    if (k < 0 || k === drawn) return;
    drawn = k;
    const im = imgs[k], W = cv.width, H = cv.height;
    const s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  }
  function measure() {
    const r = trackEl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    target = p * (N - 1);
    bar.style.transform = `scaleX(${p})`;
    play.classList.toggle("gone", p > 0.02);
    caps.forEach(c => c.classList.toggle("on", p >= +c.dataset.from && p < +c.dataset.to));
  }
  function resize() { fit(cv); drawn = -1; measure(); }
  function tick(now) {
    const dt = Math.min(64, now - last); last = now;
    cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt / 90));
    if (Math.abs(target - cur) < 0.01) cur = target;
    if (started) drawFrame(Math.round(cur));
    requestAnimationFrame(tick);
  }
  addEventListener("scroll", measure, { passive: true });
  addEventListener("resize", resize);
  resize(); cur = target;
  requestAnimationFrame(tick);


const cwTrack = document.getElementById("cwTrack");
if (cwTrack) {
  const cwStep = () => (cwTrack.querySelector(".cw").offsetWidth + 18) * 2;
  document.getElementById("cwPrev").onclick = () => cwTrack.scrollBy({ left: -cwStep(), behavior: "smooth" });
  document.getElementById("cwNext").onclick = () => cwTrack.scrollBy({ left: cwStep(), behavior: "smooth" });
}

  
})();
