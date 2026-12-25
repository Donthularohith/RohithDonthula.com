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
  if (!document.startViewTransition || calm) return flip();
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
const asked = matchMedia('(prefers-reduced-motion:reduce)').matches, off = root.classList.contains('still');
const calm = asked || off;
const ICONS = [
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="5"/><path d="m11.5 11.5 9-9M16 7l3 3"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h5v-5h5v-5h5V6M14 6l4-4 4 4"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>'];
let timers = [];
function play(p) {
  timers.forEach(clearTimeout);
  if (calm) return;
  p.classList.add('playing');
  p.dataset.phase = 0;
  tabs.forEach((t, i) => { t.classList.remove('run'); if (panels[i] === p) { void t.offsetWidth; t.classList.add('run'); } });
  timers = [[1, 350], [2, 3200], [3, 5600]].map(([n, ms]) => setTimeout(() => { p.dataset.phase = n; }, ms));
}
const tabs = panels.map((p, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'tab-' + p.id;
  b.innerHTML = ICONS[i];
  b.append(p.dataset.name);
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

// Red, blue and purple squares fly out of a button
function burst(el) {
  if (calm) return;
  const b = el.getBoundingClientRect();
  for (let i = 0; i < 40; i++) {
    const s = document.createElement('i'), a = Math.random() * 6.3, d = 90 + Math.random() * 190;
    s.className = 'bit';
    s.style.cssText = `left:${b.left + b.width / 2}px;top:${b.top + b.height / 2}px;background:var(--${['red', 'blue', 'paper'][i % 3]})`;
    document.body.append(s);
    s.animate([{ transform: 'none' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 60}px) rotate(${d * 2}deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d + 90}px) rotate(${d * 3}deg) scale(.2)`, opacity: 0 }],
      { duration: 1100, easing: 'cubic-bezier(.15,.8,.4,1)' }).onfinish = () => s.remove();
  }
}

// Copy email
const copy = document.querySelector('#copy');
copy.hidden = !navigator.clipboard;
copy.onclick = async () => {
  try { await navigator.clipboard.writeText('donthula.rohith22@gmail.com'); copy.textContent = 'Email copied'; burst(copy); }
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

  // A field of cells flickers over the plates, lights up around the pointer and ripples on a click
  const cv = poster.querySelector('canvas'), g = cv.getContext('2d'), S = 38;
  let cells = [], cols = 0, px = -999, py = -999, wave = null, live = true;
  const fit = () => {
    cv.width = poster.clientWidth; cv.height = poster.clientHeight;
    cols = Math.ceil(cv.width / S);
    cells = Array.from({ length: cols * Math.ceil(cv.height / S) }, () => ({ at: Math.random() * 6.3, v: .4 + Math.random() * 1.3, top: Math.random() < .22 ? .22 : .05 }));
  };
  const draw = t => {
    if (!live) return;
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#fff';
    cells.forEach((c, i) => {
      const x = i % cols * S, y = Math.floor(i / cols) * S, d = Math.hypot(x + S / 2 - px, y + S / 2 - py);
      let a = c.top * Math.max(0, Math.sin(t / 1000 * c.v + c.at));
      if (d < 170) a += (1 - d / 170) * .38;
      if (wave) { const w = Math.abs(Math.hypot(x - wave.x, y - wave.y) - (t - wave.t) * .9); if (w < 50) a += (1 - w / 50) * .55 * Math.max(0, 1 - (t - wave.t) / 1500); }
      if (a > .01) { g.globalAlpha = Math.min(a, .75); g.fillRect(x + 2, y + 2, S - 4, S - 4); }
    });
    requestAnimationFrame(draw);
  };
  const spot = e => { const b = poster.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  poster.addEventListener('pointermove', e => { [px, py] = spot(e); });
  poster.addEventListener('pointerleave', () => { px = py = -999; });
  poster.addEventListener('pointerdown', e => { const [x, y] = spot(e); wave = { x, y, t: performance.now() }; });
  fit();
  addEventListener('resize', fit);
  new IntersectionObserver(es => { const was = live; live = es[0].isIntersecting; if (live && !was) requestAnimationFrame(draw); }).observe(poster);
  requestAnimationFrame(draw);
}

// Diagrams only move while they are on screen
const watch = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('seen', e.isIntersecting)));
document.querySelectorAll('.project figure').forEach(f => watch.observe(f));

// The skills circles start apart and slide together the first time they are seen
const venn = document.querySelector('.venn');
venn.classList.add('apart');
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { venn.classList.remove('apart'); o.disconnect(); } }, { rootMargin: '0px 0px -30% 0px' }).observe(venn);

// On phones, long lists show their first items and a button for the rest. Wider screens show everything
const fold = (box, items, keep, label, place = box) => {
  const rest = [...items].slice(keep);
  if (!label && rest.length < 2) return;
  const b = document.createElement('button'), more = label || `Show ${rest.length} more`, less = label ? 'Hide the steps' : 'Show less';
  rest.forEach(el => el.classList.add('xtra'));
  box.classList.add('fold');
  b.type = 'button'; b.className = 'unfold'; b.textContent = more;
  b.setAttribute('aria-expanded', 'false');
  b.onclick = () => {
    const open = box.classList.toggle('open');
    b.textContent = open ? less : more;
    b.setAttribute('aria-expanded', open);
    if (!open && box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' });
  };
  place.append(b);
};
document.querySelectorAll('.tri .off,.tri .def').forEach(x => fold(x, x.querySelectorAll('li'), 1));
document.querySelectorAll('.job .body>div').forEach(x => fold(x, x.querySelectorAll('li'), 2));
document.querySelectorAll('.earlier').forEach(x => fold(x, x.querySelectorAll('details'), 2));
document.querySelectorAll('.venn>div').forEach(x => fold(x, x.querySelectorAll('li'), 3));
document.querySelectorAll('.flow').forEach(x => fold(x, [x.querySelector('.path')], 0, 'See the steps', x.querySelector('figcaption')));

// Workflow pictures open in a larger view
const zoom = document.querySelector('#zoom');
document.querySelectorAll('[data-zoom]').forEach(b => b.onclick = () => {
  const from = b.closest('.flow').querySelector('img'), to = zoom.querySelector('img');
  to.src = from.src; to.alt = from.alt;
  zoom.showModal();
});
zoom.querySelector('button').onclick = () => zoom.close();
zoom.onclick = e => { if (e.target === zoom) zoom.close(); };

if (!calm) {
  // Lists and cards arrive one after another the first time they are seen
  const arrive = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); arrive.unobserve(e.target); setTimeout(() => e.target.classList.remove('rise', 'in'), 1500); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.tri .off li,.tri .def li,.tri .mid>*,.steps li,.tiles li,.now article,.earlier details,.creds li,.about p').forEach(el => {
    el.classList.add('rise');
    el.style.setProperty('--i', [...el.parentElement.children].indexOf(el) % 6);
    arrive.observe(el);
  });

  // Headings: words swing up from behind a line. The name does the same, letter by letter
  const lift = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('up'); lift.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('h2').forEach(el => {
    el.innerHTML = el.textContent.split(' ').map((w, i) => `<span class="wd"><span style="--n:${i}">${w}</span></span>`).join(' ');
    lift.observe(el);
  });
  const h1 = document.querySelector('h1');
  let n = 0;
  h1.setAttribute('aria-label', h1.textContent);
  const spell = s => [...s].map(l => l === ' ' ? ' ' : `<span class="ch" aria-hidden="true" style="--n:${n++}">${l}</span>`).join('');
  h1.innerHTML = spell('Rohith') + ' <span>' + spell('Donthula') + '</span>';
  document.querySelectorAll('.motto span').forEach(s => { s.innerHTML = `<em>${s.textContent}</em>`; });

  // Small drawings run only while they are on screen
  const alive = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)));
  document.querySelectorAll('.now article').forEach(a => alive.observe(a));

  // Certification tiles lean towards the pointer, and the contact photo's inks shift with it
  if (matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('.tiles li').forEach(t => {
      t.addEventListener('pointermove', e => {
        const b = t.getBoundingClientRect();
        t.style.transform = `perspective(700px) rotateY(${((e.clientX - b.left) / b.width - .5) * 18}deg) rotateX(${(.5 - (e.clientY - b.top) / b.height) * 18}deg) scale(1.03)`;
      });
      t.addEventListener('pointerleave', () => { t.style.transform = ''; });
    });
    const contact = document.querySelector('.contact');
    contact.addEventListener('pointermove', e => {
      const b = contact.getBoundingClientRect();
      contact.style.setProperty('--mx', ((e.clientX - b.left) / b.width * 2 - 1).toFixed(2));
      contact.style.setProperty('--my', ((e.clientY - b.top) / b.height * 2 - 1).toFixed(2));
    });
  }

  // Numbers count up when their job comes into view
  const count = job => job.querySelectorAll('dd:not(.word)').forEach(d => {
    if (d.dataset.done) return;
    d.dataset.done = 1;
    const full = d.textContent, [, a, n, z] = full.match(/^(\D*)(\d+)(.*)$/), t0 = performance.now();
    const tick = t => {
      const k = Math.min(1, (t - t0) / 1100);
      d.textContent = k < 1 ? a + Math.round(n * (1 - (1 - k) ** 3)) + z : full;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const reel = document.querySelector('.reel'), jobs = [...reel.querySelectorAll('.job')], pips = [...reel.querySelectorAll('.pips i')];
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !reel.classList.contains('on')) count(e.target); }), { threshold: .3 });
  jobs.forEach(x => seen.observe(x));

  const flows = [...document.querySelectorAll('.flow')], titles = [...document.querySelectorAll('.project h3')], mottos = [...document.querySelectorAll('.motto em')], bar = document.querySelector('.top');
  const size = () => { reel.classList.toggle('on', innerWidth >= 1000 && innerHeight >= 720); move(); };
  const move = () => {
    bar.style.setProperty('--read', (scrollY / (document.documentElement.scrollHeight - innerHeight)).toFixed(4));
    flows.forEach(f => {
      const b = f.getBoundingClientRect();
      if (b.top < innerHeight && b.bottom > 0) f.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight - b.top) / (innerHeight * .75))).toFixed(3));
    });
    // Project names grow from thin to bold, and the motto slides in from both sides, as they rise up the screen
    const rise = (el, span) => Math.min(1, Math.max(0, (innerHeight - el.getBoundingClientRect().top) / (innerHeight * span)));
    titles.forEach(t => t.style.setProperty('--w', Math.round(200 + rise(t.parentElement, .6) * 700)));
    mottos.forEach((m, i) => m.style.setProperty('--x', ((1 - rise(m.parentElement, .7)) * (i ? 45 : -45)).toFixed(2) + 'vw'));
    if (!reel.classList.contains('on')) return;
    const top = reel.getBoundingClientRect().top, t = Math.max(0, -top) / innerHeight;
    let at = 0;
    jobs.forEach((x, i) => {
      if (!i) return;
      const k = Math.min(1, Math.max(0, (t - (i - 1) * 1.05 - .45) / .6));
      x.style.setProperty('--c', (k * 145).toFixed(1) + '%');
      if (k > .45) at = i;
    });
    if (top < innerHeight * .5) count(jobs[at]);
    pips.forEach((x, i) => x.classList.toggle('at', i === at));
  };
  addEventListener('scroll', move, { passive: true });
  addEventListener('resize', size);
  size();
}

// Footer switch for all motion
const motion = document.querySelector('#motion');
motion.hidden = asked;
motion.textContent = off ? 'Turn animations on' : 'Turn animations off';
motion.onclick = () => {
  try { localStorage.setItem('motion', off ? 'on' : 'off'); } catch {}
  location.reload();
};
