// Steam buttons and launch year are configured in src/site-config.json.
document.documentElement.classList.add('js');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

// Films play only while on screen, and stay on their posters for reduced motion.
const films = [...document.querySelectorAll('[data-film]')];
const visible = new Set();
const sync = film => (visible.has(film) && !reduced.matches ? film.play().catch(() => {}) : film.pause());
films.forEach(film => {
  if (reduced.matches) film.removeAttribute('autoplay');
  film.pause();
});
const filmWatch = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
  isIntersecting ? visible.add(target) : visible.delete(target);
  sync(target);
}));
films.forEach(film => filmWatch.observe(film));
reduced.addEventListener('change', () => films.forEach(sync));

// Content fades in once a third of it is on screen.
const revealWatch = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
  if (!isIntersecting) return;
  target.classList.add('in');
  target.closest('.scene')?.classList.add('in');
  revealWatch.unobserve(target);
}), { threshold: 0.35 });
document.querySelectorAll('[data-reveal]').forEach(copy => revealWatch.observe(copy));

// Feature films drift slower than the page as it scrolls. Each section fades and
// grows in as it scrolls up into view, and fades back as the next one covers it.
const layers = [...document.querySelectorAll('[data-parallax]')];
const frames = [...document.querySelectorAll('.hero, .scene, .end')];
let queued = false;
function drift() {
  queued = false;
  if (reduced.matches) {
    layers.forEach(layer => (layer.style.transform = ''));
    frames.forEach(frame => (frame.style.opacity = frame.style.transform = frame.style.transformOrigin = ''));
    return;
  }
  for (const layer of layers) {
    const box = layer.parentElement.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) continue;
    // -1 as the scene enters from below, 1 as it leaves at the top.
    const progress = (innerHeight / 2 - (box.top + box.height / 2)) / ((innerHeight + box.height) / 2);
    layer.style.transform = `translate3d(0, ${(progress * box.height * 0.1).toFixed(1)}px, 0)`;
  }
  const smooth = t => t * t * (3 - 2 * t);
  for (const frame of frames) {
    // Layout position, so the frame's own scale does not feed back into this.
    const top = frame.offsetTop - scrollY;
    const height = frame.offsetHeight;
    let shown = 1;
    let scale = 1;
    if (top > 0 && top < innerHeight) {
      // Arriving: 0 as its top edge enters at the bottom, 1 once it is 70% of the way up.
      const arrived = smooth(Math.min(1, (innerHeight - top) / (innerHeight * 0.7)));
      shown = 0.1 + arrived * 0.9;
      scale = 0.95 + arrived * 0.05;
      frame.style.transformOrigin = '50% 0';
    } else if (top <= 0 && top + height > 0 && !frame.classList.contains('end')) {
      // Leaving: 1 once it has scrolled 85% of its height away.
      const gone = smooth(Math.min(1, -top / (height * 0.85)));
      shown = 1 - gone * 0.9;
      scale = 1 - gone * 0.05;
      frame.style.transformOrigin = '50% 100%';
    }
    frame.style.opacity = shown === 1 ? '' : shown.toFixed(3);
    frame.style.transform = scale === 1 ? '' : `scale(${scale.toFixed(4)})`;
  }
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(drift); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
reduced.addEventListener('change', queue);
drift();
