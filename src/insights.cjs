// Extra statistics: recent activity, reviews, and the directors, actors, genres and countries you watch most.
const { viewingDays, dayKey } = require('./search.cjs');
const isRated = film => Number.isFinite(film.rating) && film.rating >= .5 && film.rating <= 5;
const mean = films => films.reduce((sum, film) => sum+film.rating, 0)/films.length;
const GROUPS = [['directors', 'Directors', 'director'], ['actors', 'Actors', 'actor'], ['genres', 'Genres', 'genre'], ['countries', 'Countries', 'country']];
const MIN_RATED = 3;

// Film lengths, with the search that finds each.
const LENGTHS = [['< 1h', 'Under 1 hour', 0, 60, 'under 60 min'], ['1h', '1 hour to 1 hour 29', 60, 90, 'over 59 min under 90 min'], ['1½h', '1 hour 30 to 1 hour 59', 90, 120, 'over 89 min under 120 min'], ['2h', '2 hours to 2 hours 29', 120, 150, 'over 119 min under 150 min'], ['2½h', '2 hours 30 to 2 hours 59', 150, 180, 'over 149 min under 180 min'], ['3h+', '3 hours or more', 180, Infinity, 'over 179 min']];
// Making a date format takes far longer than using it, so each style is made once, and again when the computer's time zone changes.
const formats = new Map();
function dateFormat(style) {
  const key = JSON.stringify([style, new Date().getTimezoneOffset()]);
  if(!formats.has(key))formats.set(key, new Intl.DateTimeFormat(undefined, style));
  return formats.get(key);
}
const noon = day => new Date(`${day}T12:00:00`);

// When films were watched: how many each day, the longest run of days in a row, the busiest day and the days of the week.
function activity(films) {
  const days = new Map(), weekdays = Array(7).fill(0);
  for(const film of films)for(const day of viewingDays(film))if(!Number.isNaN(noon(day).getTime()))days.set(day, (days.get(day) || 0)+1);
  let streak = 0, run = 0, before = '', busiest = null;
  for(const day of [...days.keys()].sort()) {
    const date = noon(day), count = days.get(day);
    weekdays[(date.getDay()+6)%7] += count;
    date.setDate(date.getDate()-1);
    run = dayKey(date) === before ? run+1 : 1; before = day;
    streak = Math.max(streak, run);
    if(count > (busiest?.count || 0))busiest = { day, count };
  }
  return { days, weekdays, streak, busiest };
}
// The films rated highest. Rewatched ones come first among equals, then the latest.
const topFilms = (films, count) => films.filter(isRated).sort((a, b) => b.rating-a.rating || (b.watched?.length || 0)-(a.watched?.length || 0) || String(b.loggedDate || '').localeCompare(String(a.loggedDate || ''))).slice(0, count);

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
  const lengths = LENGTHS.map(([key, name, from, to, query]) => ({ key, name, query, count: films.filter(film => Number.isInteger(film.runtime) && film.runtime > 0 && film.runtime >= from && film.runtime < to).length }));
  const best = [...decades].filter(([, own]) => own.length >= MIN_RATED).map(([decade, own]) => ({ decade, average: mean(own), count: own.length })).sort((a, b) => b.average-a.average)[0] || null;
  return { ...activity(films), lengths, top: topFilms(films, 10), months, thisYear, reviewed, words, longest, longestWords, rewatched, mostWatched, bestDecade: best, groups, detailed: films.filter(film => film.directors).length };
}
function topNames(entries, order) {
  const list = order === 'rating' ? entries.filter(entry => entry.rated >= MIN_RATED) : entries.filter(entry => entry.count > 1);
  return list.sort((a, b) => (order === 'rating' ? b.average-a.average || b.count-a.count : b.count-a.count || (b.average || 0)-(a.average || 0)) || a.name.localeCompare(b.name)).slice(0, 10);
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
// The last 12 months as one square per day. The chart of months says the same to screen readers and keyboards.
function renderCalendar(panel, data, show, now = new Date()) {
  const DAYS = 7, start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  start.setDate(start.getDate()-(start.getDay()+6)%7-52*DAYS);
  const today = dayKey(now), label = (day, style) => dateFormat(style).format(noon(day)), films = count => `${count} ${count === 1 ? 'film' : 'films'}`;
  const dayName = dateFormat({ weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }), monthName = dateFormat({ month: 'short' });
  const section = panel.createEl('section', { cls: 'lb-facts-panel lb-wide lb-calendar-panel' });
  section.createDiv({ text: 'Your year in films', cls: 'lb-section-title' });
  const subtitle = section.createDiv({ cls: 'lb-chart-subtitle' });
  const scroll = section.createDiv({ cls: 'lb-calendar-scroll' }), grid = scroll.createDiv({ cls: 'lb-calendar' });
  let total = 0, active = 0, month = -1;
  for(let week=0;week<53;week++) {
    // A month is named above the first full week in it.
    if(start.getMonth() !== month) { if(week < 50)grid.createSpan({ text: monthName.format(start), cls: 'lb-calendar-month' }).style.gridColumn = `${week+1} / span 4`; month = start.getMonth(); }
    for(let i=0;i<DAYS;i++) {
      const day = dayKey(start), count = data.days.get(day) || 0, name = day > today ? '' : dayName.format(start);
      start.setDate(start.getDate()+1);
      if(day > today)continue;
      total += count; active += Number(count > 0);
      const cell = grid.createSpan({ cls: `lb-day lb-day-${Math.min(count, 4)}`, attr: { title: `${name}: ${count ? films(count) : 'no films'}` } });
      cell.style.gridColumn = String(week+1); cell.style.gridRow = String(i+2);
      if(count)cell.addEventListener('click', () => show(`watched:${day}`));
    }
  }
  subtitle.textContent = `${films(total)} on ${active} ${active === 1 ? 'day' : 'days'} in the last 12 months`;
  grid.setAttribute('role', 'img'); grid.setAttribute('aria-label', subtitle.textContent);
  const facts = section.createDiv({ cls: 'lb-calendar-facts' });
  if(data.streak > 1)facts.createSpan({ text: `Longest streak: ${data.streak} days in a row` });
  if(data.busiest?.count > 1)facts.createSpan({ text: `Busiest day: ${label(data.busiest.day, { month: 'short', day: 'numeric', year: 'numeric' })}, ${films(data.busiest.count)}` });
  // On narrow screens the calendar scrolls sideways, starting at today.
  const view = section.ownerDocument.defaultView;
  view?.requestAnimationFrame?.(() => { scroll.scrollLeft = scroll.scrollWidth; });
}
module.exports = { dateFormat, renderCalendar, insights, topNames, renderGroups };
