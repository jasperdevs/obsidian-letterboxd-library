// Understands searches such as "4 stars 90s", "unrated shorts", "lynch under 2 hours" or "logged 2025".
// What it does not recognise is matched against titles, years, directors, actors and genres.
const clean = value => String(value ?? '').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const FILLER = new Set(['film', 'films', 'from', 'with', 'in', 'by', 'and']);
const FIELDS = { director: 'directors', actor: 'actors', genre: 'genres', country: 'countries' };
const indexed = new WeakMap();
function index(film) {
  let entry = indexed.get(film);
  if(!entry) {
    const title = clean(`${film.title} ${film.year ?? ''}`), split = list => (list || []).flatMap(name => clean(name).split(' '));
    entry = { title, tokens: title.split(' '), people: split([...(film.directors || []), ...(film.actors || [])]), genres: split(film.genres) };
    indexed.set(film, entry);
  }
  return entry;
}
// The days a film was watched, or logged when that is all Letterboxd gave. A log time counts on the day it was where you are.
function viewingDays(film) {
  if(film.watched?.length)return film.watched.map(date => String(date).slice(0, 10));
  const logged = String(film.loggedDate || ''), date = new Date(logged);
  if(!logged || Number.isNaN(date.getTime()))return [];
  return [logged.length === 10 ? logged : dayKey(date)];
}
const dayKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const isRated = value => Number.isFinite(value) && value >= .5 && value <= 5;
const inYears = (from, to) => film => film.year != null && film.year >= from && film.year <= to;
const hasRuntime = film => Number.isInteger(film.runtime) && film.runtime >= 0;

function parseSearch(query, { rating = film => film.rating, now = new Date() } = {}) {
  const conditions = [];
  let rest = ` ${query.toLocaleLowerCase().replace(/[“”]/g, '"').replace(/’/g, "'").replace(/\s+/g, ' ')} `;
  const take = (pattern, read) => { rest = rest.replace(pattern, (...match) => { conditions.push(read(match)); return ' '; }); };
  take(/ (director|actor|genre|country):\s*(?:"([^"]+)"|(\S+))(?= )/g, ([, field, exact, word]) => {
    const wanted = clean(exact || word);
    return { label: `${field}: ${exact || word}`, test: film => (film[FIELDS[field]] || []).some(name => exact ? clean(name) === wanted : clean(name).includes(wanted)) };
  });
  take(/"([^"]+)"/g, ([, phrase]) => { const wanted = clean(phrase); return { label: `“${phrase}”`, test: film => index(film).title.includes(wanted) }; });
  const stars = (value, compare) => ({
    label: `${{ '>': 'over ', '<': 'under ' }[compare] || ''}${value} ${value === 1 ? 'star' : 'stars'}${{ '>=': ' or more', '<=': ' or less' }[compare] || ''}`,
    test: film => {
      const own = rating(film);
      if(!isRated(own))return false;
      return compare === '>=' ? own >= value : compare === '<=' ? own <= value : compare === '>' ? own > value : compare === '<' ? own < value : Math.round(own*2)/2 === value;
    }
  });
  const compared = { over: '>', above: '>', under: '<', below: '<', 'at least': '>=', 'at most': '<=' };
  take(/ (>=|<=|>|<|over |above |under |below |at least |at most )?\s*([0-5](?:\.5)?)\s*(\+)?[ -]?(?:stars?|★)\s*(\+|or (?:more|higher|better|above)|or (?:less|lower|below))?(?= )/g, ([, before, value, plus, after]) =>
    stars(Number(value), before ? compared[before.trim()] || before.trim() : plus || after === '+' || /^or (?:more|higher|better|above)/.test(after || '') ? '>=' : after ? '<=' : ''));
  take(/ (★{1,5})(½)?(?= )/g, ([, full, half]) => stars(full.length + (half ? .5 : 0), ''));
  take(/ (under|below|less than|shorter than|over|above|more than|longer than|<=|>=|<|>)\s*(\d+(?:\.\d+)?)\s*(h|hrs?|hours?|m|mins?|minutes?)(?= )/g, ([, side, amount, unit]) => {
    const minutes = Number(amount)*(unit.startsWith('h') ? 60 : 1), least = /^(?:over|above|more|longer|>)/.test(side), equal = side.endsWith('=');
    return { label: `${least ? 'over' : 'under'} ${amount} ${unit.startsWith('h') ? 'h' : 'min'}`, test: film => hasRuntime(film) && (least ? film.runtime > minutes : film.runtime < minutes) || equal && film.runtime === minutes };
  });
  const logged = (start, label, verb) => ({ label: `${verb} ${label}`, test: film => (verb !== 'logged' && film.watched?.length ? film.watched : [String(film.loggedDate || '')]).some(date => date.startsWith(start)) });
  take(/ (logged|watched|seen)(?::| )(?:on )?(\d{4}-\d{2}-\d{2})(?= )/g, ([, verb, day]) => ({ label: `${verb} ${day}`, test: film => viewingDays(film).includes(day) }));
  take(/ (logged|watched|seen)(?::| )(?:in )?(\d{4}(?:-\d{2})?)(?= )/g, ([, verb, date]) => logged(date, date, verb));
  take(/ (logged|watched|seen) (this year|last year|this month)(?= )/g, ([, verb, when]) => {
    const year = now.getFullYear();
    return logged(when === 'last year' ? String(year-1) : when === 'this year' ? String(year) : `${year}-${String(now.getMonth()+1).padStart(2, '0')}`, when, verb);
  });
  take(/ ((?:18|19|20)\d\d) ?(?:-|–|to) ?((?:18|19|20)\d\d)(?= )/g, ([, a, b]) => ({ label: `${a}–${b}`, test: inYears(Math.min(a, b), Math.max(a, b)) }));
  take(/ (before|after|since) ((?:18|19|20)\d\d)(?= )/g, ([, side, year]) => ({ label: `${side} ${year}`, test: side === 'before' ? inYears(0, year-1) : inYears(side === 'since' ? Number(year) : Number(year)+1, 9999) }));
  take(/ (?:the )?'?((?:18|19|20)?\d0)'?s(?= )/g, ([, digits]) => {
    const decade = digits.length === 4 ? Number(digits) : Number(digits)+(Number(digits) <= 20 ? 2000 : 1900);
    return { label: `${decade}s`, test: inYears(decade, decade+9) };
  });
  take(/ (unrated|not rated|rated)(?= )/g, ([, word]) => word === 'rated' ? { label: 'rated', test: film => isRated(rating(film)) } : { label: 'unrated', test: film => !isRated(rating(film)) });
  take(/ (unreviewed|not reviewed|reviewed)(?= )/g, ([, word]) => word === 'reviewed' ? { label: 'reviewed', test: film => Boolean(film.reviews?.length) } : { label: 'no review', test: film => !film.reviews?.length });
  take(/ (?:rewatched|rewatches)(?= )/g, () => ({ label: 'rewatched', test: film => film.watched?.length > 1 }));
  take(/ (?:shorts|short films)(?= )/g, () => ({ label: 'shorts', test: film => hasRuntime(film) && film.runtime <= 40 }));
  take(/ (?:movies|features|feature films)(?= )/g, () => ({ label: 'movies', test: film => hasRuntime(film) && film.runtime > 40 }));
  rest = rest.replace(/ directed by /g, ' ');
  const words = clean(rest).split(' ').filter(word => word && !(conditions.length && FILLER.has(word)));
  return { conditions, words };
}
// Edit distance with swapped letters counted once, stopping as soon as it passes `limit`.
function within(a, b, limit) {
  if(Math.abs(a.length-b.length) > limit)return false;
  let before = [], last = Array.from({ length: b.length+1 }, (_, i) => i);
  for(let i=1;i<=a.length;i++) {
    const row = [i];
    for(let j=1;j<=b.length;j++) {
      row[j] = Math.min(last[j]+1, row[j-1]+1, last[j-1]+Number(a[i-1] !== b[j-1]));
      if(i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1])row[j] = Math.min(row[j], before[j-2]+1);
    }
    if(Math.min(...row) > limit)return false;
    before = last; last = row;
  }
  return last[b.length] <= limit;
}
const matches = (entry, word) => entry.title.includes(word) || entry.genres.includes(word) || word.length > 2 && entry.people.some(name => name.startsWith(word));
// Films share many words and names, so each one is compared with a typed word only once per search.
function nearMatcher() {
  const compared = new Map();
  return (entry, word) => {
    if(matches(entry, word))return true;
    const limit = word.length > 7 ? 2 : word.length > 3 ? 1 : 0;
    if(!limit)return false;
    if(!compared.has(word))compared.set(word, new Map());
    const known = compared.get(word), near = token => {
      if(!known.has(token))known.set(token, within(word, token, limit) || token.length > word.length && word.length > 4 && within(word, token.slice(0, word.length), limit));
      return known.get(token);
    };
    return entry.tokens.some(near) || entry.people.some(near) || entry.genres.some(near);
  };
}
// Prepares films for searching a few at a time, so the first letter typed is as quick as the rest.
function prepareSearch(films, start = 0) {
  const end = Math.min(films.length, start+250);
  for(let i=start;i<end;i++)index(films[i]);
  if(end < films.length)setTimeout(() => prepareSearch(films, end));
}
// Returns the matching films, what the search was understood as, and whether only near matches were found.
function searchFilms(films, query, options) {
  const literal = clean(query);
  if(!query.trim())return { films, labels: [], close: false };
  const { conditions, words } = parseSearch(query, options), allowed = film => conditions.every(condition => condition.test(film));
  // A title containing exactly what was typed always counts, so "Four Rooms" or "Shorts" can never be hidden by a filter.
  const find = match => films.filter(film => literal && index(film).title.includes(literal) || allowed(film) && words.every(word => match(index(film), word)));
  const usable = conditions.length || words.length;
  const exact = usable ? find(matches) : films.filter(film => film.title.includes(query.trim()));
  const close = !exact.length && words.length > 0;
  return { films: close ? find(nearMatcher()) : exact, labels: conditions.map(condition => condition.label), close };
}
module.exports = { viewingDays, dayKey, searchFilms, prepareSearch, clean };
