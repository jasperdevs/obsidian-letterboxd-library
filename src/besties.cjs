// Besties: people on Letterboxd whose four favorite films overlap with yours.
const MAX_AGE = 86400000;
// Member search lists 20 people at most. A film's own fans page also says how many fans there are.
const SEARCH_LIMIT = 20;
// The page shows the first people. Links to Letterboxd cover the rest.
const SHOWN = 50;
const fansPath = film => `${film.path}fans/`;
const searchPath = films => `/search/members/${films.map(film => `fan:${film.path.split('/')[2]}`).join('+')}/`;

function parseFavorites(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return [...doc.querySelectorAll('#favourites [data-item-link]')]
    .map(el => ({ path: el.dataset.itemLink, title: (el.dataset.itemName || '').replace(/\s+\(\d{4}\)$/, '') }))
    .filter(film => /^\/film\/[a-z0-9][a-z0-9:_-]*\/$/.test(film.path) && film.title).slice(0, 4);
}
function parsePeople(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html'), people = [];
  for(const el of doc.querySelectorAll('.person-summary')) {
    const link = el.querySelector('a.name'), username = (link?.getAttribute('href') || '').replace(/\//g, '').toLowerCase();
    if(!/^[a-z0-9_]{1,40}$/.test(username))continue;
    for(const badge of link.querySelectorAll('.badge'))badge.remove();
    people.push({ username, name: link.textContent.trim() || username, avatar: el.querySelector('img')?.getAttribute('src') || null });
  }
  return people;
}
function parseFanCount(html) {
  const label = new DOMParser().parseFromString(html, 'text/html').querySelector('.tooltip[title$=" fans"], [title$="\u00a0fans"]')?.getAttribute('title');
  return Number((label || '').replace(/\D/g, '')) || 0;
}
// Every combination of two or more favorites, largest first.
function combinations(films) {
  const groups = [];
  for(let mask=1;mask<1<<films.length;mask++) { const group = films.filter((_, i) => mask & 1<<i); if(group.length > 1)groups.push(group); }
  return groups.sort((a, b) => b.length-a.length);
}

class Besties {
  constructor(plugin, tools) { this.plugin = plugin; this.tools = tools; this.busy = false; this.error = ''; }
  get data() {
    const saved = this.plugin.data.besties;
    return saved?.username === this.plugin.settings.username ? saved : null;
  }
  draw() { for(const block of this.plugin.blocks)if(block.tab === 'besties')block.render(); }
  // Opening the tab looks people up once a day.
  open() { if(!(Date.now()-Date.parse(this.data?.lastSync) < MAX_AGE))return this.find(); }
  async find() {
    const p = this.plugin, username = p.settings.username;
    if(this.busy || !username)return;
    this.busy = true; this.error = ''; this.draw();
    try {
      const favorites = parseFavorites(await p.fetchPublic(`/${username}/`)), people = new Map(), more = {};
      let fans = 0;
      const searches = combinations(favorites).map(films => ({ films, path: `/s${searchPath(films)}` }));
      for(const film of favorites)searches.push({ films: [film], path: fansPath(film) });
      // One search that fails does not hide the people found by the others.
      let failed = 0;
      const results = await this.tools.pool(searches, 4, async ({ films, path }) => {
        const html = await p.fetchPublic(path).catch(error => { if(++failed === searches.length)throw error; return ''; }), found = parsePeople(html);
        if(films.length === 1)fans += parseFanCount(html);
        else if(found.length >= SEARCH_LIMIT)more[films.length] = true;
        return found;
      });
      // Takes one person from each list in turn, so the result is a mix of films.
      for(let place=0;place<Math.max(0, ...results.map(found => found.length));place++)results.forEach((found, i) => {
        const person = found[place];
        if(!person || person.username === username)return;
        if(!people.has(person.username))people.set(person.username, { ...person, shared: [] });
        const { shared } = people.get(person.username);
        for(const { path } of searches[i].films)if(!shared.includes(path))shared.push(path);
      });
      await p.saveBesties({ username, favorites, people: [...people.values()], fans, more, lastSync: new Date().toISOString() });
    } catch(error) { this.error = error.message || 'Letterboxd could not be read.'; }
    finally { this.busy = false; if(!p.unloaded)this.draw(); }
  }
}

function renderBesties(root, block) {
  const p = block.plugin, besties = p.besties, data = besties.data, wrap = root.createDiv({ cls: 'lb-besties' });
  const message = text => wrap.createDiv({ cls: 'lb-empty', text });
  if(!p.settings.username) { message('Set your Letterboxd username to find besties.'); return; }
  if(besties.error)wrap.createDiv({ text: besties.error, cls: 'lb-status lb-error', attr: { role: 'status' } });
  if(!data) {
    if(besties.busy)message('Looking for people with your favorite films…');
    else wrap.createEl('button', { text: 'Find besties' }).addEventListener('click', () => besties.find());
    return;
  }
  const { favorites, people } = data;
  if(!favorites.length) {
    message('Pick your favorite films on your Letterboxd profile first.');
    wrap.createEl('button', { text: 'Check again' }).addEventListener('click', () => besties.find());
    return;
  }
  const posters = wrap.createDiv({ cls: 'lb-favorites' }), known = new Map([...p.activeWatchlist(), ...p.activeFilms()].map(film => [film.path, p.posterOf(film)]));
  for(const { path, title } of favorites) {
    const poster = posters.createDiv({ cls: 'lb-card-poster', attr: { title } }); poster.createSpan({ text: title });
    const src = p.settings.showPosters && besties.tools.image(known.get(path), 150, 225);
    if(src)poster.createEl('img', { attr: { src, alt: '', referrerpolicy: 'no-referrer' } }).addEventListener('error', event => event.target.remove(), { once: true });
  }
  const sharing = count => people.filter(person => person.shared.length === count);
  const counts = favorites.map((_, i) => i+1);
  // Starts on the closest matches there are.
  const chosen = counts.includes(block.bestieCount) ? block.bestieCount : [...counts].reverse().find(count => sharing(count).length) || 1;
  const choice = wrap.createDiv({ cls: 'lb-bestie-choice', attr: { role: 'group', 'aria-label': 'Favorites in common' } });
  choice.createSpan({ text: 'Favorites in common' });
  for(const count of counts)
    choice.createEl('button', { text: String(count), attr: { 'aria-label': `${count} in common`, 'aria-pressed': String(count === chosen) } }).addEventListener('click', () => { block.bestieCount = count; block.render(); });
  const found = sharing(chosen);
  const shown = found.slice(0, SHOWN), all = chosen === 1 ? Math.max(data.fans, found.length) : found.length;
  const amount = `${chosen === 1 && data.fans ? 'about ' : ''}${all.toLocaleString()}${data.more[chosen] ? '+' : ''} ${all === 1 ? 'person' : 'people'}`;
  wrap.createDiv({ cls: 'lb-bestie-total', text: besties.busy ? 'Updating…' : all > shown.length ? `Showing ${shown.length} of ${amount}` : amount, attr: { role: 'status', 'aria-live': 'polite' } });
  if(!found.length)message(`Nobody found with ${chosen === favorites.length && chosen > 1 ? `all ${chosen}` : chosen} of your favorites.`);
  for(const person of shown) {
    const row = wrap.createEl('a', { cls: 'lb-person', href: `https://letterboxd.com/${person.username}/`, attr: { target: '_blank', rel: 'noopener noreferrer' } });
    const face = row.createDiv({ cls: 'lb-avatar' }), src = p.settings.showPosters && besties.tools.image(person.avatar, 80, 80);
    if(src)face.createEl('img', { attr: { src, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' } }).addEventListener('error', event => event.target.remove(), { once: true });
    const caption = row.createDiv({ cls: 'lb-film-caption' });
    caption.createDiv({ text: person.name });
    caption.createDiv({ text: favorites.filter(film => person.shared.includes(film.path)).map(film => film.title).join(', '), cls: 'lb-film-meta' });
  }
  if(all <= shown.length && !data.more[chosen])return;
  // Letterboxd has no single page for these, so there is one link per film or combination.
  const links = wrap.createDiv({ cls: 'lb-bestie-links' });
  links.createDiv({ text: 'Show all on Letterboxd' });
  const groups = chosen === 1 ? favorites.map(film => [film]) : combinations(favorites).filter(group => group.length === chosen);
  for(const group of groups)
    links.createEl('a', { text: group.map(film => film.title).join(' + '), href: `https://letterboxd.com${group.length === 1 ? fansPath(group[0]) : searchPath(group)}`, attr: { target: '_blank', rel: 'noopener noreferrer' } });
}
module.exports = { Besties, renderBesties, parseFavorites, parsePeople, parseFanCount, combinations };
