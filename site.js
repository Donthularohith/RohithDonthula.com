// Light and dark mode
const root = document.documentElement, toggle = document.querySelector('#theme');
const system = matchMedia('(prefers-color-scheme: dark)');
function paint() {
  const dark = root.dataset.theme === 'dark';
  toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  toggle.setAttribute('aria-label', toggle.title);
  document.querySelector('meta[name=theme-color]').content = dark ? '#151029' : '#f2f4fa';
}
toggle.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  paint();
};
system.addEventListener('change', e => {
  let saved; try { saved = localStorage.getItem('theme'); } catch {}
  if (!saved) { root.dataset.theme = e.matches ? 'dark' : 'light'; paint(); }
});
toggle.hidden = false;
paint();

// Technique tabs. Without JavaScript every exercise is simply shown in full.
const list = document.querySelector('.tabs');
const panels = [...document.querySelectorAll('.ex')];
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
  if (focus) tabs[n].focus();
}
list.setAttribute('role', 'tablist');
list.addEventListener('keydown', e => {
  const n = tabs.indexOf(document.activeElement), last = tabs.length - 1;
  const to = { ArrowRight: n === last ? 0 : n + 1, ArrowLeft: n ? n - 1 : last, Home: 0, End: last }[e.key];
  if (to !== undefined) { e.preventDefault(); select(to, true); }
});
select(0);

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

// The two hero plates follow the pointer, so the purple overlap moves
const poster = document.querySelector('.poster');
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)
  poster.addEventListener('pointermove', e => poster.style.setProperty('--m', (e.clientX / innerWidth * 2 - 1).toFixed(3)));

// Diagrams only move while they are on screen
const watch = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('seen', e.isIntersecting)));
document.querySelectorAll('.project figure').forEach(f => watch.observe(f));

// The skills circles start apart and slide together the first time they are seen
const venn = document.querySelector('.venn');
venn.classList.add('apart');
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { venn.classList.remove('apart'); o.disconnect(); } }, { rootMargin: '0px 0px -30% 0px' }).observe(venn);
