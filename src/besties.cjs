const { Modal, Notice } = require('obsidian');

const FRIEND_PAGES = 40;
const FILM_PAGES = 40;
const COMPARE_BATCH = 10;
const PEOPLE_LIMIT = 40;
const ROWS_SHOWN = 8;
const USER = /^[a-z0-9_]{1,40}$/;
const isFilm = path => /^\/film\/[a-z0-9-]+\/$/.test(path);
const titleKey = film => `${film.title}\u0000${film.year}`;

function parseFavorites(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return [...doc.querySelectorAll('#favourites [data-item-link]')].map(el => ({ path: el.dataset.itemLink, title: (el.dataset.itemName || '').replace(/\s+\(\d{4}\)$/, '') })).filter(film => isFilm(film.path) && film.title).slice(0, 4);
}
function parsePeople(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html'), people = [];
  for(const el of doc.querySelectorAll('.person-summary')) {
    const link = el.querySelector('a.name'), username = (link?.getAttribute('href') || '').replace(/\//g, '').toLowerCase();
    if(!USER.test(username))continue;
    for(const badge of link.querySelectorAll('.badge'))badge.remove();
    people.push({ username, name: link.textContent.trim() || username, avatar: el.querySelector('img')?.getAttribute('src') || null });
  }
  return { people, next: Boolean(doc.querySelector('a.next')) };
}
// Every group of two or more favorites, largest first.
function favoriteGroups(films) {
  const groups = [];
  for(let mask=1;mask<1<<films.length;mask++) { const group = films.filter((_, i) => mask & 1<<i); if(group.length > 1)groups.push(group); }
  return groups.sort((a, b) => b.length-a.length);
}
// Compares two libraries. The match is how close the ratings are on films both rated, pulled towards 50% when only a few are shared.
function compareTaste(mine, theirs, myWatchlist = [], theirWatchlist = []) {
  const finder = films => {
    const known = new Map(films.flatMap(film => [[titleKey(film), film], [film.path, film]]));
    return film => known.get(film.path) || (film.year == null ? undefined : known.get(titleKey(film)));
  };
  const own = finder(mine), wanted = finder(myWatchlist), theyWant = finder(theirWatchlist);
  const small = ({ title, year, path }) => ({ title, year, path });
  const pairs = [], recommended = []; let common = 0;
  for(const film of theirs) {
    const match = own(film);
    if(match) { common++; if(match.rating && film.rating)pairs.push({ ...small(film), mine: match.rating, theirs: film.rating }); }
    else if(film.rating >= 4.5)recommended.push({ ...small(film), theirs: film.rating, wanted: Boolean(wanted(film)) });
  }
  const gap = pair => Math.abs(pair.mine-pair.theirs), n = pairs.length;
  const closeness = n ? Math.max(0, 1-pairs.reduce((sum, pair) => sum+gap(pair), 0)/n/2.5) : 0;
  const together = myWatchlist.filter(theyWant).map(small);
  return {
    match: n < 5 ? null : Math.round((closeness*n+5)/(n+10)*100), common, rated: n,
    loved: pairs.filter(pair => pair.mine >= 4 && pair.theirs >= 4).sort((a, b) => b.mine+b.theirs-a.mine-a.theirs).slice(0, 8),
    clashes: pairs.filter(pair => gap(pair) >= 1.5).sort((a, b) => gap(b)-gap(a)).slice(0, 5),
    recommended: recommended.sort((a, b) => Number(b.wanted)-Number(a.wanted) || b.theirs-a.theirs).slice(0, 30),
    together: together.slice(0, 20), togetherCount: together.length
  };
}
// Films that compared people love and you have not logged, with the ones several people agree on first.
function sharedRecommendations(taste, people, seen) {
  const films = new Map();
  for(const { username, name } of people)for(const film of taste[username]?.recommended || []) {
    if(seen(film))continue;
    if(!films.has(film.path))films.set(film.path, { ...film, from: [], score: 0 });
    const entry = films.get(film.path); entry.from.push(name); entry.score += film.theirs*(taste[username].match ?? 50);
  }
  return [...films.values()].sort((a, b) => b.from.length-a.from.length || Number(b.wanted)-Number(a.wanted) || b.score-a.score).slice(0, 12);
}

class Besties {
  constructor(plugin, tools) { this.plugin = plugin; this.tools = tools; this.busy = ''; this.error = ''; }
  get data() {
    const p = this.plugin, saved = p.data.besties;
    return saved?.username === p.settings.username ? saved : { username: p.settings.username, favorites: [], people: [], friends: [], taste: {}, lastSync: null };
  }
  draw() { for(const block of this.plugin.blocks)if(block.tab === 'besties')block.render(); }
  // Runs one job at a time and shows its progress in the tab.
  async run(message, job) {
    if(this.busy)return false;
    this.busy = message; this.error = ''; this.account = this.plugin.settings.username; this.draw();
    try { await job(); return true; }
    catch(error) { this.error = error.message || 'Letterboxd could not be read.'; return false; }
    finally { this.busy = ''; if(!this.plugin.unloaded)this.draw(); }
  }
  step(message) { this.busy = message; for(const block of this.plugin.blocks) { const el = block.containerEl.querySelector('.lb-besties-status'); if(el)el.textContent = message; } }
  find() {
    return this.run('Reading your favorite films…', async () => {
      const p = this.plugin, username = p.settings.username, favorites = parseFavorites(await p.fetchPublic(`/${username}/`)), found = new Map();
      this.step('Looking for people who share them…');
      const groups = favoriteGroups(favorites);
      const results = await this.tools.pool(groups, 3, group => p.fetchPublic(`/s/search/members/${group.map(film => `fan:${film.path.split('/')[2]}`).join('+')}/`).then(parsePeople));
      // Takes one person from each search in turn, so one pair of favorites cannot fill the whole list.
      for(let place=0;place<Math.max(0, ...results.map(({ people }) => people.length));place++) {
        results.forEach(({ people }, i) => {
          const person = people[place];
          if(!person || person.username === username)return;
          if(!found.has(person.username))found.set(person.username, { ...person, shared: [] });
          const entry = found.get(person.username);
          for(const { title } of groups[i])if(!entry.shared.includes(title))entry.shared.push(title);
        });
      }
      this.step('Reading who you follow…');
      const friends = [];
      for(let page=1;page<=FRIEND_PAGES;page++) {
        const { people, next } = parsePeople(await p.fetchPublic(`/${username}/following/${page > 1 ? `page/${page}/` : ''}`));
        friends.push(...people); if(!next)break;
      }
      const people = [...found.values()].sort((a, b) => b.shared.length-a.shared.length).slice(0, PEOPLE_LIMIT);
      await this.save({ username, favorites, people, friends, lastSync: new Date().toISOString() });
    });
  }
  save(patch) {
    // Results belong to the account they were loaded for.
    if(this.plugin.settings.username !== this.account)throw new Error('The Letterboxd account changed. Try again.');
    return this.plugin.saveBesties({ ...this.data, ...patch });
  }
  async films(path) {
    const p = this.plugin, { parseList, pool } = this.tools, first = parseList(await p.fetchPublic(path));
    const pages = first.next && first.films.length ? Math.min(FILM_PAGES, Math.ceil((first.count || 0)/first.films.length)) : 1;
    const rest = await pool(Array.from({ length: Math.max(0, pages-1) }, (_, i) => i+2), 6, page => p.fetchPublic(`${path}page/${page}/`).then(parseList));
    return [first, ...rest].flatMap(page => page.films);
  }
  async measure(username) {
    const theirs = await this.films(`/${username}/films/`), watchlist = await this.films(`/${username}/watchlist/`).catch(() => []);
    const p = this.plugin;
    return { ...compareTaste(p.activeFilms(), theirs, p.activeWatchlist(), watchlist), at: new Date().toISOString() };
  }
  compare(people) {
    return this.run('Comparing…', async () => {
      let failed = 0;
      for(let i=0;i<people.length && !this.plugin.unloaded;i++) {
        this.step(`Comparing with ${people[i].name}… ${i+1}/${people.length}`);
        try {
          const taste = await this.measure(people[i].username);
          await this.save({ taste: { ...this.data.taste, [people[i].username]: taste } });
        } catch(error) { failed++; if(people.length === 1 || failed > 2)throw new Error(`Could not read ${people[i].name}'s films. ${error.message}`); }
      }
      if(failed)new Notice(`${failed} ${failed === 1 ? 'person' : 'people'} could not be compared.`);
    });
  }
  // Someone typed in by hand is kept with the people you follow.
  async add(value) {
    const username = value.trim().replace(/^@/, '').toLowerCase();
    if(!USER.test(username) || username === this.plugin.settings.username) { new Notice('Enter someone else’s Letterboxd username.'); return; }
    const person = [...this.data.people, ...this.data.friends].find(entry => entry.username === username) || { username, name: username, avatar: null, added: true };
    if(await this.compare([person]) && person.added && !this.data.friends.some(entry => entry.username === username)) { await this.save({ friends: [...this.data.friends, person] }); this.draw(); }
  }
}

function filmLines(parent, films, detail) {
  for(const film of films) {
    const row = parent.createDiv({ cls: 'lb-highlight' }), caption = row.createDiv();
    const label = film.year == null ? film.title : `${film.title} (${film.year})`;
    if(isFilm(film.path))caption.createEl('a', { text: label, href: `https://letterboxd.com${film.path}`, attr: { target: '_blank', rel: 'noopener noreferrer' } }); else caption.createSpan({ text: label });
    row.createSpan({ text: detail(film), cls: 'lb-highlight-value' });
  }
}
function openTaste(plugin, person, taste) {
  const modal = new Modal(plugin.app);
  modal.titleEl.setText(`You and ${person.name}`);
  const el = modal.contentEl.createDiv({ cls: 'letterboxd-library' });
  el.createEl('p', { text: `${taste.match == null ? 'Too few shared ratings for a match.' : `${taste.match}% match.`} ${taste.common} films in common, ${taste.rated} rated by both.` });
  const section = (title, films, detail) => { if(!films.length)return; el.createDiv({ text: title, cls: 'lb-section-title lb-taste-title' }); filmLines(el, films, detail); };
  section('You both love', taste.loved, film => `${film.mine} ★ · ${film.theirs} ★`);
  section('You disagree on', taste.clashes, film => `You ${film.mine} ★ · them ${film.theirs} ★`);
  section(`On both watchlists${taste.togetherCount > taste.together.length ? ` · ${taste.together.length} of ${taste.togetherCount}` : ''}`, taste.together, () => '');
  section('They love, you have not logged', taste.recommended.slice(0, 12), film => `${film.theirs} ★${film.wanted ? ' · on your watchlist' : ''}`);
  modal.open();
}
function renderBesties(root, block) {
  const p = block.plugin, besties = p.besties, data = besties.data, wrap = root.createDiv({ cls: 'lb-besties' });
  const button = (parent, text, action, cls = '') => { const el = parent.createEl('button', { text, cls }); el.disabled = Boolean(besties.busy); el.addEventListener('click', action); return el; };
  if(besties.busy || besties.error)wrap.createDiv({ text: besties.busy || besties.error, cls: `lb-status lb-besties-status${besties.busy ? '' : ' lb-error'}`, attr: { role: 'status', 'aria-live': 'polite' } });
  if(!p.settings.username) { wrap.createDiv({ cls: 'lb-empty', text: 'Set your Letterboxd username to find besties.' }); return; }
  const tools = wrap.createDiv({ cls: 'lb-tools' });
  const input = tools.createEl('input', { type: 'text', placeholder: 'Compare with a username', attr: { 'aria-label': 'Compare with a username' } });
  input.value = block.bestieName || ''; input.addEventListener('input', () => { block.bestieName = input.value; });
  const add = () => { const name = input.value; block.bestieName = ''; besties.add(name); };
  input.addEventListener('keydown', event => { if(event.key === 'Enter' && !besties.busy)add(); });
  button(tools, 'Compare', add);
  button(tools, data.lastSync ? 'Find again' : 'Find besties', () => besties.find(), data.lastSync ? '' : 'mod-cta');
  if(!data.lastSync && !data.friends.length) { wrap.createDiv({ cls: 'lb-empty', text: 'Finds people on Letterboxd who share at least two of your four favorite films, and lists who you follow so you can compare ratings.' }); return; }
  const match = person => data.taste[person.username]?.match ?? -1;
  const personRow = (list, person, detail) => {
    const taste = data.taste[person.username], row = list.createDiv({ cls: 'lb-person' });
    const face = row.createDiv({ cls: 'lb-avatar' }), src = p.settings.showPosters && besties.tools.image(person.avatar);
    if(src)face.createEl('img', { attr: { src, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' } }).addEventListener('error', event => event.target.remove(), { once: true });
    const caption = row.createDiv({ cls: 'lb-film-caption' });
    caption.createEl('a', { text: person.name, href: `https://letterboxd.com/${person.username}/`, cls: 'lb-film-title', attr: { target: '_blank', rel: 'noopener noreferrer' } });
    const facts = [detail, taste && `${taste.common} films in common`].filter(Boolean).join(' · ');
    if(facts)caption.createDiv({ text: facts, cls: 'lb-film-meta' });
    if(taste)row.createEl('button', { text: taste.match == null ? 'Details' : `${taste.match}%`, cls: 'lb-match', attr: { 'aria-label': `Your match with ${person.name}` } }).addEventListener('click', () => openTaste(p, person, taste));
    else button(row, 'Compare', () => besties.compare([person])).setAttribute('aria-label', `Compare with ${person.name}`);
  };
  const section = (title, subtitle) => { const el = wrap.createEl('section', { cls: 'lb-besties-section' }); el.createDiv({ text: title, cls: 'lb-section-title' }); if(subtitle)el.createDiv({ text: subtitle, cls: 'lb-chart-subtitle' }); return el; };
  const personList = (list, key, people, detail) => {
    block.bestiesOpen ||= {};
    const open = block.bestiesOpen[key];
    for(const person of open ? people : people.slice(0, ROWS_SHOWN))personRow(list, person, detail(person));
    if(people.length > ROWS_SHOWN)list.createEl('button', { text: open ? 'Show fewer' : `Show all ${people.length}`, cls: 'lb-show-all' }).addEventListener('click', () => { block.bestiesOpen[key] = !open; block.render(); });
  };
  const everyone = [...new Map([...data.friends, ...data.people].map(person => [person.username, person])).values()];
  const seen = new Set(p.activeFilms().flatMap(film => [film.path, titleKey(film)]));
  const picks = sharedRecommendations(data.taste, everyone, film => seen.has(film.path) || seen.has(titleKey(film)));
  if(picks.length)filmLines(section('Loved by them, not logged by you', 'From everyone you have compared with.'), picks, film => `${film.from.length > 2 ? `${film.from.length} people` : film.from.join(' and ')}${film.wanted ? ' · on your watchlist' : ''}`);
  if(data.lastSync) {
    const total = data.favorites.length, shared = section('Same favorites', total ? `Yours: ${data.favorites.map(film => film.title).join(', ')}` : 'Add favorite films to your Letterboxd profile, then find again.');
    if(total && !data.people.length)shared.createDiv({ cls: 'lb-empty', text: 'Nobody found who shares two of them.' });
    personList(shared, 'people', [...data.people].sort((a, b) => b.shared.length-a.shared.length || match(b)-match(a)), person => `${person.shared.length} of ${total}: ${person.shared.join(', ')}`);
  }
  if(data.friends.length) {
    const friends = section('People you follow', 'The match shows how close your ratings are on films you both rated.'), waiting = data.friends.filter(person => !data.taste[person.username]);
    if(waiting.length)button(friends, `Compare ${waiting.length > COMPARE_BATCH ? `${COMPARE_BATCH} more` : 'all'}`, () => besties.compare(waiting.slice(0, COMPARE_BATCH)), 'lb-compare-more');
    personList(friends, 'friends', [...data.friends].sort((a, b) => match(b)-match(a)), () => '');
  }
}
module.exports = { Besties, renderBesties, parseFavorites, parsePeople, favoriteGroups, compareTaste, sharedRecommendations };
