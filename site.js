// Light and dark mode
const root = document.documentElement, toggle = document.querySelector('#theme');
const system = matchMedia('(prefers-color-scheme: dark)');
function paint() {
  const dark = root.dataset.theme === 'dark';
  toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  toggle.setAttribute('aria-label', toggle.title);
  document.querySelector('meta[name=theme-color]').content = dark ? '#151029' : '#f2f4fa';
}
function flip() {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  paint();
}
toggle.onclick = () => {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return flip();
  const b = toggle.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(flip).ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
    { duration: 600, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }));
};
system.addEventListener('change', e => {
  let saved; try { saved = localStorage.getItem('theme'); } catch {}
  if (!saved) { root.dataset.theme = e.matches ? 'dark' : 'light'; paint(); }
});
toggle.hidden = false;
paint();

// Attack simulation: each technique plays attack, alert, fix. Without JavaScript all three are shown in full.
const list = document.querySelector('.tabs');
const panels = [...document.querySelectorAll('.ex')];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let timers = [];
function play(p) {
  timers.forEach(clearTimeout);
  if (calm) return;
  p.classList.add('playing');
  p.dataset.phase = 0;
  timers = [[1, 350], [2, 3200], [3, 5600]].map(([n, ms]) => setTimeout(() => { p.dataset.phase = n; }, ms));
}
const tabs = panels.map((p, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'tab-' + p.id;
  b.textContent = p.dataset.name;
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-controls', p.id);
  b.onclick = () => select(i);
  p.setAttribute('role', 'tabpanel');
  p.setAttribute('aria-labelledby', b.id);
  list.append(b);
  return b;
});
function select(n, focus) {
  tabs.forEach((t, i) => {
    t.setAttribute('aria-selected', i === n);
    t.tabIndex = i === n ? 0 : -1;
    panels[i].hidden = i !== n;
  });
  play(panels[n]);
  if (focus) tabs[n].focus();
}
list.setAttribute('role', 'tablist');
list.addEventListener('keydown', e => {
  const n = tabs.indexOf(document.activeElement), last = tabs.length - 1;
  if (n < 0) return;
  const to = { ArrowRight: n === last ? 0 : n + 1, ArrowLeft: n ? n - 1 : last, Home: 0, End: last }[e.key];
  if (to !== undefined) { e.preventDefault(); select(to, true); }
});
select(0);
if (!calm) {
  const again = document.querySelector('.replay');
  again.hidden = false;
  again.onclick = () => play(panels.find(p => !p.hidden));
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { play(panels.find(p => !p.hidden)); o.disconnect(); } }, { threshold: .4 }).observe(panels[0]);
}

// Copy email
const copy = document.querySelector('#copy');
copy.hidden = !navigator.clipboard;
copy.onclick = async () => {
  try { await navigator.clipboard.writeText('donthula.rohith22@gmail.com'); copy.textContent = 'Email copied'; }
  catch { copy.textContent = 'Select the address to copy it'; }
  setTimeout(() => { copy.textContent = 'Copy email'; }, 2500);
};

// Mark the section being read in the nav
const links = [...document.querySelectorAll('.top nav a')];
const seen = new IntersectionObserver(es => es.forEach(e => {
  const a = links.find(l => l.hash === '#' + e.target.id);
  if (!a) return;
  if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
}), { rootMargin: '-45% 0px -54% 0px' });
document.querySelectorAll('main [id]').forEach(s => links.some(l => l.hash === '#' + s.id) && seen.observe(s));

// Hero: the plates follow the pointer, and merge into purple while the poster scrolls
const poster = document.querySelector('.poster'), track = document.querySelector('.track');
if (!calm) {
  if (matchMedia('(hover:hover)').matches) {
    let aim = 0, now = 0, running = false;
    const step = () => {
      now += (aim - now) * .12;
      poster.style.setProperty('--m', now.toFixed(4));
      running = Math.abs(aim - now) > .001;
      if (running) requestAnimationFrame(step);
    };
    poster.addEventListener('pointermove', e => { aim = e.clientX / innerWidth * 2 - 1; if (!running) { running = true; requestAnimationFrame(step); } });
  }
  const merge = () => {
    const room = track.offsetHeight - poster.offsetHeight;
    poster.style.setProperty('--o', Math.min(1, Math.max(0, scrollY / (room * .85))).toFixed(3));
  };
  addEventListener('scroll', merge, { passive: true });
  addEventListener('resize', merge);
  merge();
}

// Diagrams only move while they are on screen
const watch = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('seen', e.isIntersecting)));
document.querySelectorAll('.project figure').forEach(f => watch.observe(f));

// The skills circles start apart and slide together the first time they are seen
const venn = document.querySelector('.venn');
venn.classList.add('apart');
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { venn.classList.remove('apart'); o.disconnect(); } }, { rootMargin: '0px 0px -30% 0px' }).observe(venn);
