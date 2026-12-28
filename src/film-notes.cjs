const { setIcon } = require('obsidian');

// A film note is an ordinary note about one film. The plugin writes it once and never changes it again.
// It is found by its `letterboxd` property, so it can be renamed, moved or rewritten freely.
const isPage = url => url.includes('/film/');
const nameKey = (title, year) => `${title}\u0000${year ?? ''}`;

function noteName(film) {
  const title = film.title.replace(/\s*:\s+/g, ' - ').replace(/[\\/:|]/g, '-').replace(/[*?"<>#^[\]\x00-\x1f]/g, '').replace(/\s+/g, ' ').replace(/^[.\s]+|[.\s]+$/g, '');
  return `${[...title].slice(0, 80).join('').trim() || 'Untitled film'}${film.year == null ? '' : ` (${film.year})`}`;
}
// JSON strings are valid YAML, which keeps quotes and colons in titles safe.
function property(name, value) {
  if(Array.isArray(value))return value.length ? `${name}:\n${value.map(item => `  - ${JSON.stringify(item)}`).join('\n')}` : null;
  return value == null ? null : `${name}: ${JSON.stringify(value)}`;
}
// A shelf is an Obsidian base: posters of every film note, as cards or a table.
const SHELF = `filters:
  and:
    - '!note.letterboxd.isEmpty()'
properties:
  file.name:
    displayName: Film
  note.directors:
    displayName: Directors
  note.year:
    displayName: Year
  note.runtime:
    displayName: Minutes
  note.rating:
    displayName: Your rating
  note.letterboxd_rating:
    displayName: Letterboxd
views:
  - type: cards
    name: Posters
    image: note.cover
    imageAspectRatio: 1.5
    order:
      - file.name
      - note.rating
  - type: table
    name: Table
    order:
      - file.name
      - note.directors
      - note.year
      - note.runtime
      - note.rating
      - note.letterboxd_rating
`;
const personLink = name => `[[${name.replace(/[[\]|#^\\/:]/g, ' ').replace(/\s+/g, ' ').trim()}]]`;
// `image` is a poster saved in the vault, used instead of the online one.
function filmNote(film, { url, poster, image, linkPeople = false, reviews = [] }) {
  const people = names => linkPeople ? names?.map(personLink) : names;
  const properties = [
    property('title', film.title), property('year', film.year), property('directors', people(film.directors)), property('cast', people(film.actors)),
    property('genres', film.genres), property('countries', film.countries), property('runtime', film.runtime),
    // Left empty when unrated, so it can be filled in by hand.
    film.rating == null ? 'rating:' : property('rating', film.rating),
    property('letterboxd_rating', film.average), property('watched', film.watched), property('letterboxd', url), property('cover', image ? `[[${image}]]` : poster)
  ].filter(Boolean);
  const parts = [`---\n${properties.join('\n')}\n---`];
  if(image)parts.push(`![[${image}|230]]`);
  else if(poster)parts.push(`![Poster|230](${poster})`);
  parts.push('## Notes\n\n');
  if(reviews.length)parts.push(reviews.length === 1 ? '## My review' : '## My reviews');
  for(const { text, watchedDate } of reviews)parts.push([...(watchedDate ? [`Watched ${watchedDate}`, ''] : []), ...text.split(/\r?\n/)].map(line => `> ${line}`.trimEnd()).join('\n'));
  return `${parts.join('\n\n').trimEnd()}\n${reviews.length ? '' : '\n'}`;
}

// Remembers which notes belong to films, so a long list does not search the vault once per film.
class FilmNotes {
  constructor(app) { this.app = app; this.index = null; }
  read() {
    if(this.index)return this.index;
    const index = this.index = { urls: new Map(), names: new Map(), paths: new Set() };
    for(const file of this.app.vault.getMarkdownFiles()) {
      const data = this.app.metadataCache.getFileCache(file)?.frontmatter, url = data?.letterboxd;
      if(typeof url !== 'string' || !url)continue;
      index.paths.add(file.path);
      if(!index.urls.has(url))index.urls.set(url, file);
      // Title and year cover films whose link changed from an export's short link to a film page, or the reverse.
      const key = nameKey(data.title, data.year);
      if(!index.names.has(key))index.names.set(key, []);
      index.names.get(key).push({ file, url });
    }
    return index;
  }
  find(film, url) {
    const { urls, names } = this.read();
    return urls.get(url) || names.get(nameKey(film.title, film.year))?.find(note => !url || isPage(note.url) !== isPage(url))?.file || null;
  }
  // Returns whether a changed, renamed or deleted file could be a film note.
  changed(path, frontmatter) {
    if(this.index && !this.index.paths.has(path) && !frontmatter?.letterboxd)return false;
    this.index = null;
    return true;
  }
}

// The button that makes a film's note, or opens it once there is one. Rows get only an icon.
function renderNoteButton(parent, block, film, { full = false, onOpen } = {}) {
  const p = block.plugin;
  const wrap = full ? parent.createDiv({ cls: 'lb-note' }) : parent;
  const button = wrap.createEl('button', { cls: full ? 'lb-note-button mod-cta' : 'clickable-icon lb-note-icon' });
  const icon = full ? button.createSpan({ cls: 'lb-note-button-icon', attr: { 'aria-hidden': 'true' } }) : button;
  const label = full && button.createSpan(), hint = full && wrap.createSpan({ cls: 'lb-note-hint' });
  const draw = () => {
    const exists = Boolean(p.filmNote(film)), text = exists ? 'Open note' : 'Create note';
    setIcon(icon, exists ? 'file-text' : 'file-plus');
    button.classList.toggle('lb-note-exists', exists);
    if(full)button.classList.toggle('mod-cta', !exists);
    button.setAttribute('aria-label', `${text} for ${film.title}`);
    if(!full) { button.setAttribute('title', text); return; }
    label.textContent = text;
    hint.textContent = exists ? '' : 'A full note with the poster and film details.';
  };
  button.addEventListener('click', async () => { if(await p.openFilmNote(film))onOpen?.(); });
  block.noteMarks.push({ el: button, draw });
  draw();
}

module.exports = { FilmNotes, SHELF, filmNote, noteName, renderNoteButton };
