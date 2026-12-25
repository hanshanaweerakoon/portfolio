(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav background after scrolling */
  const nav = document.getElementById("nav");
  const onNav = () => nav.classList.toggle("scrolled", scrollY > 40);
  addEventListener("scroll", onNav, { passive: true }); onNav();

  /* fade sections in */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  /* animations play only while on screen */
  const vids = document.querySelectorAll("video[data-auto]");
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !reduce) { v.preload = "auto"; v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: 0.35 });
  vids.forEach(v => { vio.observe(v); if (reduce) v.controls = true; });

  /* click an image to see it full size */
  const lb = document.getElementById("lightbox"), lbImg = lb.querySelector("img");
  document.addEventListener("click", e => {
    const img = e.target.closest("img[data-zoom]");
    if (img && !img.parentNode.classList.contains("missing")) {
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lb.hidden = false;
    } else if (!lb.hidden && (e.target === lb || e.target.closest(".lightbox button") || e.target === lbImg)) {
      lb.hidden = true; lbImg.src = "";
    }
  });
  addEventListener("keydown", e => { if (e.key === "Escape" && !lb.hidden) { lb.hidden = true; lbImg.src = ""; } });
})();
