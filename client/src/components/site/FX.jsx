import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const mq = query => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false);

// Light visual polish. Everything heavy (cursor spotlight, magnetic buttons, gold dust, scroll reveals)
// runs only on laptops/desktops with a mouse. Phones and tablets get a plain, fast page.
export default function FX() {
  const { pathname } = useLocation();

  // Scroll progress bar (cheap, one transform per frame)
  useEffect(() => {
    const bar = document.createElement('div');
    bar.className = 'fx-progress';
    document.body.appendChild(bar);
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement;
      bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); bar.remove(); };
  }, []);

  // Desktop-only: spotlight + magnetic buttons
  useEffect(() => {
    if (mq('(prefers-reduced-motion: reduce)') || !mq('(min-width: 981px) and (hover: hover) and (pointer: fine)')) return undefined;
    const cleanups = [];

    let frame = 0, last = null;
    const run = () => {
      frame = 0;
      const e = last; if (!e) return;
      const hero = document.querySelector('.hero-section');
      if (hero) {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
        hero.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
      document.querySelectorAll('.hero-button, .header-visit').forEach(b => {
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        b.style.transform = Math.hypot(dx, dy) < 90 ? `translate(${dx * 0.18}px, ${dy * 0.3}px)` : '';
      });
    };
    const onMove = e => { last = e; if (!frame) frame = requestAnimationFrame(run); };
    window.addEventListener('pointermove', onMove, { passive: true });
    cleanups.push(() => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(frame); });
    return () => cleanups.forEach(fn => fn());
  }, []);

  // Desktop-only: gold dust behind the home hero. Paused when off-screen or the tab is hidden.
  useEffect(() => {
    if (pathname !== '/' || mq('(prefers-reduced-motion: reduce)') || !mq('(min-width: 981px) and (hover: hover) and (pointer: fine)')) return undefined;
    const hero = document.querySelector('.hero-section');
    if (!hero) return undefined;
    const canvas = document.createElement('canvas');
    canvas.className = 'fx-dust';
    hero.prepend(canvas);
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, raf = 0, visible = true;
    const size = () => { w = canvas.width = hero.clientWidth; h = canvas.height = hero.clientHeight; };
    size();
    window.addEventListener('resize', size);
    const dots = Array.from({ length: 36 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.5, v: Math.random() * 0.0006 + 0.0002, a: Math.random() * 0.5 + 0.2 }));
    const draw = () => {
      raf = 0;
      if (!visible || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      dots.forEach(d => {
        d.y -= d.v; if (d.y < -0.02) { d.y = 1.02; d.x = Math.random(); }
        ctx.beginPath(); ctx.arc(d.x * w, d.y * h, d.r, 0, 6.283);
        ctx.fillStyle = `rgba(230,200,116,${d.a})`; ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); });
    io.observe(hero);
    document.addEventListener('visibilitychange', start);
    start();
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', start); cancelAnimationFrame(raf); window.removeEventListener('resize', size); canvas.remove(); };
  }, [pathname]);

  return null;
}
