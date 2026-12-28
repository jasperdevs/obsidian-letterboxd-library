const { Notice, setIcon } = require('obsidian');

// The private diary is an ordinary Markdown note, so it outlives the plugin and syncs like any other note:
//   ## [Title (Year)](film link)
//   #### 2026-12-10
//   Entry text
// Films with no release year have empty brackets. Older versions wrote "null" there.
const FILM = /^## \[(.+) \((\d*|null)\)\]\((\S*)\)$/;
const yearText = film => film.year == null || film.year === 'null' ? '' : String(film.year);
const ENTRY = /^#### (\d{4}-\d{2}-\d{2})$/;
const INTRO = 'Private notes on films, saved by Letterboxd Library. They are never sent to Letterboxd.';

const isHeading = line => FILM.test(line) || ENTRY.test(line);
const unescaped = line => line.replace(/^\\+/, '');
// Text that looks like one of the headings above is stored with a leading backslash so it stays text.
const escapeLine = line => isHeading(unescaped(line)) ? `\\${line}` : line;
const unescapeLine = line => line.startsWith('\\') && isHeading(unescaped(line)) ? line.slice(1) : line;

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
}
function parseDiary(markdown) {
  const intro = [], films = [], known = new Map();
  let film = null, entry = null;
  for(const line of markdown.split(/\r?\n/)) {
    const heading = FILM.exec(line), dated = film && ENTRY.exec(line);
    if(heading) {
      const [, title, , url] = heading, year = yearText({ year: heading[2] });
      const key = JSON.stringify([title, year, url]);
      film = known.get(key);
      if(!film) { films.push(film = { title, year, url, entries: [] }); known.set(key, film); }
      entry = null;
    } else if(dated)film.entries.push(entry = { date: dated[1], lines: [] });
    else if(!film)intro.push(line);
    else if(entry || line.trim()) {
      if(!entry)film.entries.push(entry = { date: null, lines: [] });
      entry.lines.push(unescapeLine(line));
    }
  }
  for(const f of films)f.entries = f.entries.map(({ date, lines }) => ({ date, text: lines.join('\n').trim() })).filter(e => e.text);
  return { intro: intro.join('\n').trim(), films };
}
function diaryMarkdown({ intro, films }) {
  const parts = [intro];
  for(const film of films) {
    if(!film.entries.length)continue;
    parts.push(`## [${film.title} (${film.year})](${film.url})`);
    for(const { date, text } of film.entries) {
      if(date)parts.push(`#### ${date}`);
      parts.push(text.split('\n').map(escapeLine).join('\n'));
    }
  }
  return `${parts.filter(Boolean).join('\n\n')}\n`;
}
// Matches by link first. Title and year cover films whose link changed from an export's short link to a film page.
// `find` narrows the films to those with a link or title, for a diary that is asked about every film on screen.
function findFilm(diary, film, url, find = () => diary.films) {
  const isPage = value => value.includes('/film/');
  return url && find('url', url).find(f => f.url === url)
    || [f => f.year === yearText(film), f => !f.year || !yearText(film)].map(sameYear => find('title', film.title).find(f => f.title === film.title && sameYear(f) && (!f.url || !url || isPage(f.url) !== isPage(url)))).find(Boolean);
}
// Returns the note with one entry added (no previous), replaced, or removed (no next).
function changeDiary(markdown, film, url, previous, next) {
  const diary = parseDiary(markdown.trim() ? markdown : INTRO);
  let record = findFilm(diary, film, url);
  if(!record)diary.films.unshift(record = { title: film.title, year: yearText(film), url: url || '', entries: [] });
  const index = previous ? record.entries.findIndex(e => e.date === previous.date && e.text === previous.text) : -1;
  if(index >= 0)record.entries.splice(index, 1);
  if(next)record.entries.push({ date: next.date || null, text: next.text.replace(/\r\n/g, '\n').trim() });
  // Undated text can only sit directly under the film heading, so it always comes first.
  record.entries.sort((a, b) => a.date && b.date ? b.date.localeCompare(a.date) : Number(Boolean(a.date)) - Number(Boolean(b.date)));
  return diaryMarkdown(diary);
}

// The private diary section under a film. Its contents are only built once it is opened.
function renderDiary(parent, block, film, { open = false, note = '' } = {}) {
  const p = block.plugin, id = `${film.title}\u0000${film.year}`;
  const details = parent.createEl('details', { cls: 'lb-reviews lb-diary' });
  const summary = details.createEl('summary');
  setIcon(summary.createSpan({ cls: 'lb-diary-icon', attr: { 'aria-hidden': 'true' } }), 'lock');
  const label = summary.createSpan();
  const body = details.createDiv();
  const button = (row, text, action, cls = '') => {
    const el = row.createEl('button', { text, cls });
    el.addEventListener('click', () => action(el));
    return el;
  };
  const remove = async entry => {
    try { await p.saveDiaryEntry(film, entry, null); } catch { new Notice('Could not update the private diary.'); }
  };
  const drawEntry = entry => {
    const el = body.createDiv({ cls: 'lb-review' });
    const meta = el.createDiv({ cls: 'lb-review-meta lb-diary-meta' });
    meta.createSpan({ text: entry.date || 'No date' });
    button(meta, 'Edit', () => { p.diaryDrafts.set(id, { previous: entry, date: entry.date || '', text: entry.text }); draw(); body.querySelector('textarea')?.focus(); });
    const del = button(meta, 'Delete', () => { if(del.textContent === 'Delete')del.textContent = 'Delete for good?'; else remove(entry); });
    del.addEventListener('blur', () => { del.textContent = 'Delete'; });
    el.createDiv({ text: entry.text, cls: 'lb-review-text' });
  };
  const drawEditor = (draft, canCancel) => {
    const form = body.createDiv({ cls: 'lb-diary-editor' });
    const input = form.createEl('textarea', { attr: { rows: '4', placeholder: 'Short dated entry, only for you', 'aria-label': `Private diary entry for ${film.title}` } });
    input.value = draft.text;
    const row = form.createDiv({ cls: 'lb-diary-actions' });
    const date = row.createEl('input', { type: 'date', attr: { 'aria-label': 'Entry date' } });
    date.value = draft.date;
    // Unsaved text is kept outside the page so a refresh that redraws the list cannot lose it.
    const keep = () => { draft.text = input.value; draft.date = date.value; p.diaryDrafts.set(id, draft); };
    input.addEventListener('input', keep); date.addEventListener('change', keep);
    if(canCancel)button(row, 'Cancel', () => { p.diaryDrafts.delete(id); draw(); });
    const save = async () => {
      if(!input.value.trim() || saveButton.disabled) { input.focus(); return; }
      saveButton.disabled = true; keep(); p.diaryDrafts.delete(id);
      try { await p.saveDiaryEntry(film, draft.previous, { date: draft.date, text: draft.text }); }
      catch { p.diaryDrafts.set(id, draft); saveButton.disabled = false; new Notice('Could not save the private diary.'); }
    };
    const saveButton = button(row, 'Save', save, 'mod-cta');
    input.addEventListener('keydown', event => { if(event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); save(); } });
  };
  const draw = () => {
    const entries = p.diaryEntries(film), draft = p.diaryDrafts.get(id);
    label.textContent = entries.length > 1 ? `Private diary (${entries.length})` : 'Private diary';
    details.classList.toggle('lb-diary-written', entries.length > 0);
    body.empty();
    if(!details.open)return;
    if(note)body.createDiv({ text: note, cls: 'lb-film-logged' });
    const edited = draft?.previous && entries.find(e => e.date === draft.previous.date && e.text === draft.previous.text);
    for(const entry of entries)if(entry === edited)drawEditor(draft, true); else drawEntry(entry);
    if(draft && !edited)drawEditor(draft, entries.length > 0);
    else if(!entries.length)drawEditor({ previous: null, date: today(), text: '' }, false);
    else if(!draft)button(body, 'Add entry', () => { p.diaryDrafts.set(id, { previous: null, date: today(), text: '' }); draw(); body.querySelector('textarea')?.focus(); });
  };
  details.open = open || p.diaryDrafts.has(id);
  // Opening and closing only builds the contents once, so text being typed is never replaced.
  details.addEventListener('toggle', () => { if(details.open && !body.childElementCount)draw(); });
  block.diarySections.push(draw);
  draw();
}

// Finds films in a diary that has been read and will not change, without going through all of it each time.
function diaryFinder(diary) {
  const groups = { url: new Map(), title: new Map() };
  for(const film of diary.films)for(const [key, group] of Object.entries(groups)) { if(!group.has(film[key]))group.set(film[key], []); group.get(film[key]).push(film); }
  return (film, url) => findFilm(diary, film, url, (key, value) => groups[key].get(value) || []);
}
module.exports = { INTRO, parseDiary, changeDiary, findFilm, diaryFinder, renderDiary, today };
