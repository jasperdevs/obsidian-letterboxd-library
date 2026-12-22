const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Light switch: remembers the visitor's choice. The new theme spreads out from the switch.
const themeSwitch = document.getElementById('theme-switch');
const showTheme = theme => { root.dataset.theme = theme; themeSwitch.setAttribute('aria-checked', String(theme === 'light')); };
showTheme(root.dataset.theme);
themeSwitch.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light', box = themeSwitch.getBoundingClientRect();
  localStorage.setItem('theme', next);
  if(still || !document.startViewTransition) { showTheme(next); return; }
  const x = box.left+box.width/2, y = box.top+box.height/2, radius = Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y));
  document.startViewTransition(() => showTheme(next)).ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
    { duration: 550, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
});

// Live GitHub star count. The pill simply shows no number if GitHub is unreachable.
fetch('https://api.github.com/repos/jasperdevs/obsidian-letterboxd-library')
  .then(response => response.ok ? response.json() : null)
  .then(repo => {
    const badge = document.querySelector('[data-stars]');
    if(!repo || !Number.isFinite(repo.stargazers_count) || !badge)return;
    badge.textContent = repo.stargazers_count >= 1000 ? `${(repo.stargazers_count/1000).toFixed(1)}k` : String(repo.stargazers_count);
    badge.hidden = false;
  })
  .catch(() => {});

// Every poster on the page comes from Letterboxd's Top 500 Films.
const poster = film => Object.assign(new Image(200, 300), { referrerPolicy: 'no-referrer', src: film.poster.replace('-0-70-0-105-', '-0-300-0-450-'), alt: '' });

// Two rows of posters drifting in opposite directions. Each row is doubled so the loop has no seam.
function showWall(films) {
  for(const row of [films.slice(0, 16), films.slice(16, 32)]) {
    const el = document.createElement('div');
    el.append(...[...row, ...row].map(poster));
    document.getElementById('wall').append(el);
  }
}

// Besties: the combinations of favorites the plugin looks up for each choice.
let favorites = [];
const choices = [...document.querySelectorAll('.besties-choice button')];
function showGroups(size) {
  const groups = [];
  for(let mask=1;mask<1<<favorites.length;mask++) { const group = favorites.filter((_, i) => mask & 1<<i); if(group.length === size)groups.push(group); }
  choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i+1 === size)));
  document.getElementById('besties-count').textContent = size === 1 ? 'Fans of any one of these films' : size === 4 ? 'People with all four of your favorites' : `People who share any of these ${groups.length} combinations`;
  document.getElementById('besties-groups').replaceChildren(...groups.map((group, i) => {
    const el = document.createElement('div');
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', group.map(film => film.title).join(', ')); el.style.setProperty('--i', i);
    el.append(...group.map(poster));
    return el;
  }));
}
choices.forEach((button, i) => button.addEventListener('click', () => showGroups(i+1)));
// The demo uses this list too. A failed download is tried twice more, because nothing in the demo works without it.
async function loadList(tries = 3) {
  try {
    const response = await fetch('library.json');
    if(!response.ok)throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch(error) {
    if(tries === 1)throw error;
    await new Promise(done => setTimeout(done, 700));
    return loadList(tries-1);
  }
}
window.topFilms = loadList();
window.topFilms.then(({ films }) => {
  showWall(films);
  favorites = ['parasite-2019', 'stalker', 'perfect-blue', 'in-the-mood-for-love'].map(slug => films.find(film => film.path === `/film/${slug}/`));
  document.getElementById('besties-films').append(...favorites.map(poster));
  showGroups(3);
}).catch(error => console.error(error));

// Sections arrive as they scroll into view. Anything already on screen, and everyone who prefers less motion, just sees them.
if(!still) {
  for(const text of document.querySelectorAll('.note-body p')) {
    let i = 0;
    text.replaceChildren(...text.textContent.split(/(\s+)/).map(part => part.trim() ? Object.assign(document.createElement('span'), { textContent: part, style: `--i:${i++}` }) : part));
  }
  const arrivals = new IntersectionObserver(entries => {
    for(const { target, isIntersecting } of entries)if(isIntersecting) { target.classList.add('in'); arrivals.unobserve(target); }
  }, { rootMargin: '0px 0px -12% 0px' });
  for(const group of ['.section-header', '.phrases li', '.split > *', '.more > div', '.steps li', '.install-actions', '.faq-item'])
    document.querySelectorAll(group).forEach(el => {
      if(el.getBoundingClientRect().top < innerHeight)return;
      el.classList.add('arrive'); el.style.setProperty('--n', [...el.parentElement.children].indexOf(el)%6); arrivals.observe(el);
    });
}
