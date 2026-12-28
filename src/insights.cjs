// Extra statistics: recent activity, reviews, and the directors, actors, genres and countries you watch most.
const isRated = film => Number.isFinite(film.rating) && film.rating >= .5 && film.rating <= 5;
const mean = films => films.reduce((sum, film) => sum+film.rating, 0)/films.length;
const GROUPS = [['directors', 'Directors', 'director'], ['actors', 'Actors', 'actor'], ['genres', 'Genres', 'genre'], ['countries', 'Countries', 'country']];
const MIN_RATED = 3;

function insights(films, now = new Date()) {
  const months = [];
  for(let back=11;back>=0;back--) {
    const month = new Date(now.getFullYear(), now.getMonth()-back, 1);
    months.push([`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2, '0')}`, 0]);
  }
  const byMonth = new Map(months.map(entry => [entry[0], entry])), decades = new Map();
  let thisYear = 0, reviewed = 0, words = 0, longest = null, longestWords = 0, rewatched = 0, mostWatched = null;
  for(const film of films) {
    const date = String(film.loggedDate || '');
    if(date.startsWith(String(now.getFullYear())))thisYear++;
    const month = byMonth.get(date.slice(0, 7));
    if(month)month[1]++;
    if(film.reviews?.length)reviewed++;
    if(film.watched?.length > 1) { rewatched++; if(film.watched.length > (mostWatched?.watched.length || 0))mostWatched = film; }
    for(const review of film.reviews || []) {
      const count = review.text.split(/\s+/).filter(Boolean).length;
      words += count;
      if(count > longestWords) { longestWords = count; longest = film; }
    }
    if(isRated(film) && film.year != null) {
      const decade = Math.floor(film.year/10)*10;
      if(!decades.has(decade))decades.set(decade, []);
      decades.get(decade).push(film);
    }
  }
  const groups = {};
  for(const [key] of GROUPS) {
    const names = new Map();
    for(const film of films)for(const name of new Set(film[key] || [])) {
      if(!names.has(name))names.set(name, []);
      names.get(name).push(film);
    }
    groups[key] = [...names].map(([name, own]) => { const rated = own.filter(isRated); return { name, count: own.length, rated: rated.length, average: rated.length ? mean(rated) : null }; });
  }
  const best = [...decades].filter(([, own]) => own.length >= MIN_RATED).map(([decade, own]) => ({ decade, average: mean(own), count: own.length })).sort((a, b) => b.average-a.average)[0] || null;
  return { months, thisYear, reviewed, words, longest, longestWords, rewatched, mostWatched, bestDecade: best, groups, detailed: films.filter(film => film.directors).length };
}
function topNames(entries, order) {
  const list = order === 'rating' ? entries.filter(entry => entry.rated >= MIN_RATED) : entries.filter(entry => entry.count > 1);
  return list.sort((a, b) => (order === 'rating' ? b.average-a.average || b.count-a.count : b.count-a.count || (b.average || 0)-(a.average || 0)) || a.name.localeCompare(b.name)).slice(0, 8);
}
// One panel that switches between directors, actors, genres and countries. Names open those films in the library.
function renderGroups(panel, block, data, total, show) {
  const section = panel.createEl('section', { cls: 'lb-facts-panel lb-wide' });
  const head = section.createDiv({ cls: 'lb-group-head' });
  const pick = (label, options, value, change) => {
    const select = head.createEl('select', { attr: { 'aria-label': label } });
    for(const [key, text] of options)select.createEl('option', { value: key, text });
    select.value = value; select.addEventListener('change', () => { change(select.value); draw(); });
  };
  block.statGroup ||= 'directors'; block.statOrder ||= 'count';
  pick('Statistic', GROUPS, block.statGroup, value => { block.statGroup = value; });
  pick('Order', [['count', 'Most watched'], ['rating', 'Highest rated']], block.statOrder, value => { block.statOrder = value; });
  const body = section.createDiv({ cls: 'lb-names' });
  const draw = () => {
    body.empty();
    const [key,, field] = GROUPS.find(([name]) => name === block.statGroup), names = topNames([...data.groups[key]], block.statOrder), most = Math.max(1, ...names.map(entry => entry.count));
    if(!names.length)body.createDiv({ cls: 'lb-chart-subtitle', text: !data.detailed ? 'Refresh the library to load directors, actors, genres and countries.' : block.statOrder === 'rating' ? `Rate at least ${MIN_RATED} films by the same name to see this.` : 'Nothing appears more than once yet.' });
    for(const { name, count, average } of names) {
      const row = body.createEl('button', { cls: 'lb-name', attr: { 'aria-label': `${name}: ${count} films. Show in library.` } });
      row.createSpan({ cls: 'lb-name-bar' }).style.width = `${count/most*100}%`;
      row.createSpan({ text: name, cls: 'lb-name-text' });
      row.createSpan({ text: `${count} films`, cls: 'lb-name-count' });
      row.createSpan({ text: average == null ? '—' : `${average.toFixed(2)} ★`, cls: 'lb-name-rating' });
      row.addEventListener('click', () => show(`${field}:"${name}"`));
    }
  };
  draw();
  if(data.detailed && data.detailed < total)section.createDiv({ cls: 'lb-updated', text: `Based on ${data.detailed} of ${total} films. Refresh to load the rest.` });
}
module.exports = { insights, topNames, renderGroups };
