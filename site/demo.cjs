// Runs the real plugin on the website, with a saved library instead of a connection to Letterboxd.
const { app, Modal, Notice } = require('obsidian');
const LetterboxdLibrary = require('../src/plugin.cjs');
const { searchFilms } = require('../src/search.cjs');
const tour = require('./tour.cjs');

const USERNAME = 'huckles';
const FAVORITES = ['parasite-2019', 'stalker', 'perfect-blue', 'in-the-mood-for-love'];
const DIARY = `Private notes on films, saved by Letterboxd Library. They are never sent to Letterboxd.

## [Stalker (1979)](https://letterboxd.com/film/stalker/)

#### 2026-12-08

Third time, first time with headphones. The water never actually stops.

#### 2024-03-17

Watched it alone. Did not sleep.
`;
// Made-up people. Each number is a set of favorites in common, one bit per film.
const PEOPLE = [['Ana', 15], ['Theo', 7], ['Mika', 11], ['Jonas', 13], ['Priya', 3], ['Sol', 5], ['Wren', 6], ['Dario', 9], ['Kit', 12], ['Noor', 10], ['Elio', 1], ['June', 2], ['Bas', 4], ['Vera', 8], ['Otis', 1], ['Lena', 2]];

// Turns the Top 500 into a library: every fifth film is still on the watchlist, the rest are logged in list order.
// Ratings and dates are samples. They are the same on every visit, and the dates count back from today.
function sampleLibrary(list) {
  const chance = (film, salt) => { let hash = 2166136261; for(const char of film.path+salt)hash = Math.imul(hash ^ char.charCodeAt(0), 16777619); hash = Math.imul(hash ^ hash>>>15, 2246822507); return ((hash ^ hash>>>13)>>>0)/2**32; };
  const films = [], watchlist = [];
  let time = Date.now();
  list.forEach((film, i) => {
    if(i%5 === 4) { watchlist.push({ ...film, addedOrder: watchlist.length }); return; }
    time -= chance(film, 'gap')**2*9*864e5;
    const rating = chance(film, 'unrated') < .08 ? null : Math.min(5, Math.max(.5, Math.round((film.average-.35+(chance(film, 'rating')+chance(film, 'taste')-1)*1.5)*2)/2));
    films.push({ ...film, rating, loggedDate: new Date(time).toISOString() });
  });
  return { films, watchlist };
}
function besties(list) {
  const favorites = FAVORITES.map(slug => list.find(film => film.path === `/film/${slug}/`));
  const people = PEOPLE.map(([name, set]) => ({ username: `demo-${name.toLowerCase()}`, name, avatar: `https://a.ltrbxd.com/demo/face-${name.toLowerCase()}`, shared: favorites.filter((_, i) => set & 1<<i).map(film => film.path) }));
  return { username: USERNAME, favorites, people, fans: people.length, more: {}, lastSync: new Date().toISOString() };
}

// What belongs to Obsidian or needs Letterboxd is replaced. Everything else is the plugin as released.
class Demo extends LetterboxdLibrary {
  async refresh() {
    if(this.syncing)return false;
    this.syncing = true; this.progress = 'Checking for new films…'; this.updateStatus();
    await new Promise(done => setTimeout(done, 1200));
    this.syncing = false; this.progress = ''; this.updateStatus();
    new Notice('Up to date. This demo uses a saved library and does not contact Letterboxd.');
    return true;
  }
  chooseImport() { new Notice('In Obsidian, this opens your Letterboxd export.'); }
  async openView() { showLibrary(); }
  async openNote() { showLibrary(); }
  // The vault is only in memory here, so an exported file is also downloaded.
  async exportLibrary(options) {
    const path = await super.exportLibrary(options);
    if(path) {
      const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([app.files.get(path)], { type: 'text/csv' })), download: path.split('/').at(-1) });
      link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
    return path;
  }
}

let block, guide;
const root = document.getElementById('lb'), demo = document.getElementById('demo');
// Shows the library, optionally with a search already run.
function showLibrary(query = '') {
  document.querySelectorAll('.ob-modal[open]').forEach(dialog => dialog.close());
  guide.stop(); block.showInLibrary(query); root.scrollTop = 0;
}
app.openFile = path => {
  const text = app.files.get(path);
  if(text == null || text.startsWith('```')) { showLibrary(); return; }
  const modal = new Modal();
  modal.titleEl.setText(path);
  modal.contentEl.createEl('pre', { cls: 'ob-note', text });
  modal.open();
};

async function start() {
  const library = await window.topFilms; // Loaded by docs/site.js.
  const { films, watchlist } = sampleLibrary(library.films);
  const settings = { username: USERNAME, layout: 'grid', pageSize: 50, refreshBeforeCopy: false, privateDiary: true, notePath: 'Films/Letterboxd.md', diaryPath: 'Films/Letterboxd private diary.md' };
  app.files.set(settings.notePath, '```letterboxd-library\n```\n');
  app.files.set(settings.diaryPath, DIARY);
  const plugin = new Demo({ settings, username: USERNAME, lastSync: new Date().toISOString(), films, watchlist: { username: USERNAME, films: watchlist }, besties: besties(library.films) });
  await plugin.onload();
  root.replaceChildren();
  plugin.processor('', root, { addChild: child => { block = child; child.onload(); } });

  // Newly opened tabs play their entrance once. Typing in the search box does not.
  let settle;
  root.addEventListener('click', event => {
    if(!event.target.closest('.lb-nav button, .lb-hist-column, .lb-name, .lb-layout button'))return;
    root.scrollTop = 0; root.classList.remove('entering'); void root.offsetWidth; root.classList.add('entering');
    clearTimeout(settle); settle = setTimeout(() => root.classList.remove('entering'), 1400);
  }, true);
  document.addEventListener('click', event => {
    if(!event.target.closest('a[href*="/demo-"]'))return;
    event.preventDefault(); new Notice('A made-up person. In Obsidian, this opens their Letterboxd profile.');
  }, true);
  document.getElementById('open-library').addEventListener('click', () => showLibrary());
  document.getElementById('open-diary').addEventListener('click', () => plugin.openDiary());

  guide = tour(document.querySelector('.app'), root);
  // Example searches show what the plugin really finds.
  const image = film => document.createElement('div').createEl('img', { attr: { src: film.poster.replace('-0-70-0-105-', '-0-150-0-225-'), alt: film.title, loading: 'lazy', referrerpolicy: 'no-referrer' } });
  for(const button of document.querySelectorAll('#phrases button')) {
    const { films: found, labels, close } = searchFilms(films, button.dataset.query);
    button.createSpan({ cls: 'phrase-means', text: [`${found.length} ${found.length === 1 ? 'film' : 'films'}`, ...(close ? ['closest matches'] : []), ...labels].join(' · ') });
    button.createSpan({ cls: 'phrase-films' }).append(...found.slice(0, 5).map(image));
    button.addEventListener('click', () => { showLibrary(button.dataset.query); demo.scrollIntoView({ block: 'start' }); });
  }
}
start().catch(error => { console.error(error); document.getElementById('lb').textContent = 'The demo could not be loaded.'; });
