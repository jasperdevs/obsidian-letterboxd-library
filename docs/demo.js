// Live demo of the library. Search runs the plugin's own code, built into search.js from src/search.cjs.
(() => {
  const film = (slug, title, year, runtime, rating, average, logged, directors, actors, genres, countries) => ({ slug, title, year, runtime, rating, average, loggedDate: logged, directors, actors, genres, countries });
  const LYNCH = ['David Lynch'], WILDER = ['Billy Wilder'];
  const watched = [
    film('the-cremator', 'The Cremator', 1969, 101, 3.5, 4.3, '2026-12-10', ['Juraj Herz'], ['Rudolf Hrušínský', 'Vlasta Chramostová'], ['Comedy', 'Horror', 'Drama', 'Crime'], ['Czechoslovakia']),
    film('wild-at-heart', 'Wild at Heart', 1990, 125, 4, 3.93, '2026-12-09', LYNCH, ['Nicolas Cage', 'Laura Dern', 'Willem Dafoe'], ['Crime', 'Thriller', 'Romance'], ['USA']),
    film('fire-walk-with-me', 'Twin Peaks: Fire Walk with Me', 1992, 135, 4.5, 4.36, '2026-12-09', LYNCH, ['Sheryl Lee', 'Ray Wise', 'Mädchen Amick'], ['Drama', 'Mystery', 'Horror'], ['USA']),
    film('eraserhead', 'Eraserhead', 1977, 89, 5, 3.8, '2026-12-08', LYNCH, ['Jack Nance', 'Charlotte Stewart'], ['Science Fiction', 'Horror'], ['USA']),
    film('twin-peaks', 'Twin Peaks', 1989, 116, null, 4.66, '2026-12-08', LYNCH, ['Kyle MacLachlan', 'Michael Ontkean'], ['Thriller', 'Drama', 'Mystery'], ['USA']),
    film('outer-space', 'Outer Space', 1999, 11, null, 3.97, '2026-11-29', ['Peter Tscherkassky'], ['Barbara Hershey'], ['Horror'], ['Austria']),
    film('lost-highway', 'Lost Highway', 1997, 134, 5, 4.12, '2026-11-28', LYNCH, ['Patricia Arquette', 'Bill Pullman'], ['Drama', 'Thriller', 'Mystery'], ['France', 'USA']),
    film('mulholland-drive', 'Mulholland Drive', 2001, 147, 5, 4.26, '2026-11-28', LYNCH, ['Naomi Watts', 'Laura Harring', 'Justin Theroux'], ['Drama', 'Mystery', 'Thriller'], ['France', 'USA']),
    film('witness-for-the-prosecution', 'Witness for the Prosecution', 1957, 116, 4, 4.42, '2026-11-27', WILDER, ['Tyrone Power', 'Marlene Dietrich', 'Charles Laughton'], ['Crime', 'Mystery', 'Drama'], ['USA']),
    film('the-game', 'The Game', 1997, 129, 4, 3.83, '2026-11-26', ['David Fincher'], ['Michael Douglas', 'Sean Penn'], ['Drama', 'Thriller', 'Mystery'], ['USA']),
    film('run-lola-run', 'Run Lola Run', 1998, 80, 4.5, 3.86, '2026-11-25', ['Tom Tykwer'], ['Franka Potente', 'Moritz Bleibtreu'], ['Action', 'Thriller', 'Drama'], ['Germany']),
    film('some-like-it-hot', 'Some Like It Hot', 1959, 123, 5, 4.29, '2026-11-25', WILDER, ['Marilyn Monroe', 'Tony Curtis', 'Jack Lemmon'], ['Romance', 'Crime', 'Comedy'], ['USA'])
  ];
  const watchlist = [
    film('a-brighter-summer-day', 'A Brighter Summer Day', 1991, 237, null, 4.49, '', ['Edward Yang'], [], [], []),
    film('uncle-boonmee', 'Uncle Boonmee Who Can Recall His Past Lives', 2010, 114, null, 3.92, '', ['Apichatpong Weerasethakul'], [], [], []),
    film('the-act-of-killing', 'The Act of Killing', 2012, 117, null, 4.43, '', ['Joshua Oppenheimer'], [], [], []),
    film('au-hasard-balthazar', 'Au Hasard Balthazar', 1966, 96, null, 4.06, '', ['Robert Bresson'], [], [], []),
    film('man-with-a-movie-camera', 'Man with a Movie Camera', 1929, 68, null, 4.25, '', ['Dziga Vertov'], [], [], []),
    film('memories-of-underdevelopment', 'Memories of Underdevelopment', 1968, 97, null, 3.88, '', ['Tomás Gutiérrez Alea'], [], [], [])
  ];
  const { searchFilms } = window.LetterboxdSearch;
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };
  const posterUrl = item => `assets/posters/${item.slug}.webp`;
  const poster = item => el('img', { src: posterUrl(item), alt: '', width: 200, height: 300 });
  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

  const SORTS = { order: ['Date logged', 'Date added'], title: ['Title'], year: ['Release year'], runtime: ['Runtime'], rating: ['Your rating', 'Average rating'] };
  const state = { tab: 'library', sort: 'order', down: true, layout: 'grid', pick: null, query: { library: '', watchlist: '' } };
  const isLibrary = () => state.tab === 'library';
  const score = item => isLibrary() ? item.rating : item.average;

  function results() {
    const films = isLibrary() ? watched : watchlist, found = searchFilms(films, state.query[state.tab]);
    // Both lists are written newest first, so "descending" keeps their order.
    const value = { order: item => -films.indexOf(item), title: item => item.title, year: item => item.year, runtime: item => item.runtime, rating: score }[state.sort];
    const sorted = [...found.films].sort((a, b) => {
      const x = value(a), y = value(b);
      if(x == null || y == null)return Number(x == null)-Number(y == null);
      return (typeof x === 'string' ? x.localeCompare(y) : x-y)*(state.down ? -1 : 1);
    });
    return { ...found, films: sorted };
  }

  function card(item) {
    const own = isLibrary(), value = score(item), shown = value == null ? '' : own ? `${value} ★` : value.toFixed(2);
    const button = el('button', { type: 'button', className: state.layout === 'grid' ? 'lb-card' : 'lb-row' },
      poster(item),
      el('span', { className: 'lb-title', textContent: item.title }),
      el('span', { className: 'lb-meta', textContent: state.layout === 'grid' ? item.year : `${item.year} · ${item.runtime} min` }),
      el('span', { className: 'lb-rating', textContent: shown }));
    button.addEventListener('click', () => openFilm(item));
    return button;
  }

  function pickPanel() {
    const again = el('button', { type: 'button', className: 'lb-button', textContent: 'Pick again' });
    again.addEventListener('click', () => { pick(); $('lb-results').querySelector('.lb-picked button')?.focus(); });
    return el('div', { className: 'lb-picked' }, poster(state.pick),
      el('div', {}, el('b', { textContent: 'Tonight’s pick' }), el('span', { className: 'lb-title', textContent: state.pick.title }), el('span', { className: 'lb-meta', textContent: `${state.pick.year} · ${state.pick.runtime} min` })), again);
  }

  function pick() {
    const { films } = results(), choices = films.length > 1 ? films.filter(item => item !== state.pick) : films;
    state.pick = choices[Math.floor(Math.random()*choices.length)] || null;
    render();
  }

  function chart(title, note, color, entries) {
    const most = Math.max(...entries.map(entry => entry.count));
    return el('div', { className: `lb-panel ${color}` }, el('b', { textContent: title }), el('span', { className: 'lb-meta', textContent: note }),
      el('div', { className: 'lb-bars' }, ...entries.map(({ label, count, query }) => {
        const bar = el('i'); bar.style.height = `${count/most*100}%`;
        const button = el('button', { type: 'button', disabled: !count, ariaLabel: `${label}: ${plural(count, 'film')}` }, el('span', { textContent: count || '' }), el('span', { className: 'lb-track' }, bar), el('span', { textContent: label }));
        button.addEventListener('click', () => run(query));
        return button;
      })));
  }

  function stats() {
    const rated = watched.filter(item => item.rating != null), average = rated.reduce((sum, item) => sum+item.rating, 0)/rated.length;
    const ratings = Array.from({ length: 10 }, (_, i) => (i+1)/2).map(value => ({ label: String(value), count: rated.filter(item => item.rating === value).length, query: `${value} stars` }));
    const decades = [1950, 1960, 1970, 1980, 1990, 2000].map(from => ({ label: `${from}s`, count: watched.filter(item => item.year >= from && item.year < from+10).length, query: `${from}s` }));
    const byLength = [...watched].sort((a, b) => b.runtime-a.runtime), minutes = watched.reduce((sum, item) => sum+item.runtime, 0);
    const fact = (label, value) => el('div', {}, el('dt', { textContent: label }), el('dd', { textContent: value }));
    const counts = new Map();
    for(const item of watched)for(const name of item.directors)counts.set(name, (counts.get(name) || 0)+1);
    const top = [...counts].sort((a, b) => b[1]-a[1]).slice(0, 4);
    return el('div', { className: 'lb-stats' },
      chart('Ratings', `${average.toFixed(2)} average · ${rated.length} rated`, 'green', ratings),
      chart('Release decades', `${Math.min(...watched.map(item => item.year))}–${Math.max(...watched.map(item => item.year))}`, 'blue', decades),
      el('div', { className: 'lb-panel' }, el('b', { textContent: 'Runtime' }), el('dl', {},
        fact('Total', `${Math.round(minutes/60)} h`), fact('Average', `${Math.round(minutes/watched.length)} min`),
        fact('Longest', `${byLength[0].title}, ${byLength[0].runtime} min`), fact('Shortest', `${byLength.at(-1).title}, ${byLength.at(-1).runtime} min`))),
      el('div', { className: 'lb-panel orange' }, el('b', { textContent: 'Directors' }), ...top.map(([name, count]) => {
        const bar = el('i'); bar.style.width = `${count/top[0][1]*100}%`;
        const button = el('button', { type: 'button', className: 'lb-director' }, el('span', { textContent: name }), el('span', { textContent: count }), bar);
        button.addEventListener('click', () => run(`director:"${name.toLowerCase()}"`));
        return button;
      })));
  }

  function render() {
    const charts = state.tab === 'stats', box = $('lb-results');
    for(const tab of document.querySelectorAll('.lb-tabs button')) {
      const on = tab.dataset.tab === state.tab;
      tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1;
    }
    $('lb-panel').setAttribute('aria-labelledby', `tab-${state.tab}`);
    document.querySelector('.lb-tools').hidden = document.querySelector('.lb-status').hidden = charts;
    if(charts) { $('lb-count').textContent = ''; box.replaceChildren(stats()); return; }
    const input = $('lb-search'), label = isLibrary() ? 'Search films' : 'Search watchlist';
    if(input.value !== state.query[state.tab])input.value = state.query[state.tab];
    input.placeholder = label; input.setAttribute('aria-label', label);
    $('lb-sort').replaceChildren(...Object.entries(SORTS).map(([value, names]) => el('option', { value, textContent: names[isLibrary() ? 0 : names.length-1], selected: value === state.sort })));
    $('lb-direction').textContent = state.down ? 'Descending' : 'Ascending';
    $('lb-copy').hidden = !isLibrary(); $('lb-pick').hidden = isLibrary();
    for(const button of document.querySelectorAll('[data-layout]'))button.setAttribute('aria-pressed', String(button.dataset.layout === state.layout));
    const { films, labels, close } = results();
    $('lb-count').textContent = [plural(films.length, 'film'), ...(close ? ['closest matches'] : []), ...labels].join(' · ');
    const list = el('div', { className: state.layout === 'grid' ? 'lb-grid' : 'lb-list' }, ...films.map(card));
    box.replaceChildren(...(state.pick && !isLibrary() ? [pickPanel()] : []), films.length ? list : el('p', { className: 'lb-empty', textContent: 'No films found.' }));
  }

  function run(query) {
    state.tab = 'library'; state.query.library = query; render();
    $('demo').scrollIntoView({ block: 'start' });
    $('lb-search').focus({ preventScroll: true });
  }

  function openFilm(item) {
    $('film-poster').src = posterUrl(item);
    $('film-title').textContent = item.title;
    $('film-meta').textContent = `${item.year} · ${item.runtime} min · ${item.directors.join(', ')}`;
    const facts = [['Your rating', item.rating && `${item.rating} ★`], ['Letterboxd average', item.average.toFixed(2)], ['Logged', item.loggedDate], ['Genres', item.genres.join(', ')], ['Cast', item.actors.join(', ')]];
    $('film-facts').replaceChildren(...facts.filter(([, value]) => value).map(([name, value]) => el('div', {}, el('dt', { textContent: name }), el('dd', { textContent: value }))));
    $('film').showModal();
  }

  // The same layout as the plugin's Copy button.
  function copyText() {
    const groups = new Map();
    for(const item of results().films) { const key = item.rating ?? 0; groups.set(key, [...(groups.get(key) || []), `${item.title} (${item.year})`]); }
    return [...groups].sort((a, b) => b[0]-a[0]).map(([rating, lines]) => `${rating ? `${rating} STAR RATED` : 'UNRATED'}:\n\n${lines.join('\n')}`).join('\n\n');
  }

  const tabs = [...document.querySelectorAll('.lb-tabs button')];
  const show = tab => { state.tab = tab.dataset.tab; state.pick = null; render(); };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(tab));
    tab.addEventListener('keydown', event => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if(!step)return;
      event.preventDefault();
      const next = tabs[(i+step+tabs.length)%tabs.length]; show(next); next.focus();
    });
  });
  $('lb-search').addEventListener('input', event => { state.query[state.tab] = event.target.value; render(); });
  $('lb-sort').addEventListener('change', event => { state.sort = event.target.value; state.down = state.sort !== 'title'; render(); });
  $('lb-direction').addEventListener('click', () => { state.down = !state.down; render(); });
  $('lb-pick').addEventListener('click', pick);
  $('lb-copy').addEventListener('click', async event => {
    const button = event.currentTarget;
    try { await navigator.clipboard.writeText(copyText()); button.textContent = 'Copied'; } catch { button.textContent = 'Copy failed'; }
    setTimeout(() => { button.textContent = 'Copy'; }, 1500);
  });
  for(const button of document.querySelectorAll('[data-layout]'))button.addEventListener('click', () => { state.layout = button.dataset.layout; render(); });
  $('film').addEventListener('click', event => { if(event.target === event.currentTarget)event.currentTarget.close(); });

  // Example searches, each with the films it really finds.
  for(const button of document.querySelectorAll('#phrases button')) {
    const { films, labels, close } = searchFilms(watched, button.dataset.query);
    button.append(
      el('span', { className: 'phrase-means', textContent: [plural(films.length, 'film'), ...(close ? ['closest matches'] : []), ...labels].join(' · ') }),
      el('span', { className: 'phrase-films' }, ...films.map(item => Object.assign(poster(item), { loading: 'lazy', alt: item.title }))));
    button.addEventListener('click', () => run(button.dataset.query));
  }

  // Besties: the combinations of favorites the plugin looks up for each choice.
  const favorites = ['eraserhead', 'mulholland-drive', 'run-lola-run', 'some-like-it-hot'].map(slug => watched.find(item => item.slug === slug));
  const choices = [...document.querySelectorAll('.besties-choice button')];
  function showGroups(size) {
    const groups = [];
    for(let mask=1;mask<1<<favorites.length;mask++) { const group = favorites.filter((_, i) => mask & 1<<i); if(group.length === size)groups.push(group); }
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i+1 === size)));
    $('besties-count').textContent = size === 1 ? 'Fans of any one of these films' : size === 4 ? 'People with all four of your favorites' : `People who share any of these ${groups.length} combinations`;
    $('besties-groups').replaceChildren(...groups.map(group => el('div', { role: 'img', ariaLabel: group.map(item => item.title).join(', ') }, ...group.map(poster))));
  }
  choices.forEach((button, i) => button.addEventListener('click', () => showGroups(i+1)));

  showGroups(3);
  render();
})();
