/* Count-up for key numbers. Runs once per element when it scrolls into view.
   Skips when the visitor prefers reduced motion or picked Quiet mode. */
(() => {
  const selector = ".proof-rail dt, .impact-grid strong, .measured strong, .achievement strong";
  const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "quiet";
  const parse = el => { const m = el.textContent.trim().match(/^(\d+(?:\.\d+)?)(\D*)$/); return m ? { raw: m[1], suffix: m[2], to: parseFloat(m[1]), dec: (m[1].split(".")[1] || "").length, pad: /^0\d/.test(m[1]) ? m[1].split(".")[0].length : 1 } : null; };
  const run = (el, p) => {
    const start = performance.now(), dur = 1100;
    const fmt = v => { const s = v.toFixed(p.dec); const [i, d] = s.split("."); return i.padStart(p.pad, "0") + (d ? "." + d : "") + p.suffix; };
    const tick = now => { const t = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - t, 3); el.textContent = fmt(p.to * e); if (t < 1) requestAnimationFrame(tick); else el.textContent = fmt(p.to); };
    requestAnimationFrame(tick);
  };
  const init = () => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      const p = entry.target._count;
      if (p && !quiet()) run(entry.target, p);
    }), { threshold: .6 });
    document.querySelectorAll(selector).forEach(el => { const p = parse(el); if (p) { el._count = p; io.observe(el); } });
  };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", init) : init();
})();
