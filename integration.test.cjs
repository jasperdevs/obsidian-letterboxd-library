const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const { JSDOM } = require('jsdom');

function harness({mobile=false}={}) {
  const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://example.test/' });
  const { document, HTMLElement } = dom.window;
  HTMLElement.prototype.empty = function () { this.replaceChildren(); };
  HTMLElement.prototype.addClass = function (name) { this.classList.add(name); };
  HTMLElement.prototype.setText = function (text) { this.textContent = text; };
  HTMLElement.prototype.createEl = function (tag, options = {}) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(options)) {
      if (key === 'text') el.textContent = value;
      else if (key === 'cls') el.className = value;
      else if (key === 'attr') for (const [attr, v] of Object.entries(value)) el.setAttribute(attr, v);
      else el.setAttribute(key, value);
    }
    this.append(el); return el;
  };
  HTMLElement.prototype.createDiv = function (options) { return this.createEl('div', options); };
  HTMLElement.prototype.createSpan = function (options) { return this.createEl('span', options); };
  const notices = [], copies = [], requests = [], routes = new Map(), files = new Map(), menus = [];
  const app = {
    vault: {
      configDir: '.obsidian',
      adapter: {
        exists: async p => files.has(p),
        read: async p => files.get(p),
        write: async (p, content) => { files.set(p, content); },
        process: async (p, update) => { files.set(p, update(files.get(p))); }
      },
      getAbstractFileByPath: p => files.has(p) ? { path: p } : null,
      create: async (p, content) => { assert.ok(!files.has(p)); files.set(p, content); return { path: p }; },
      createFolder: async p => { files.set(p, null); },
      getAllLoadedFiles: () => [...files.keys()].map(p => ({ path: p })),
      getMarkdownFiles: () => [...files].filter(([p,content]) => p.endsWith('.md') && content !== null).map(([p]) => ({ path: p })),
      read: async file => files.get(file.path),
      process: async (file, change) => { files.set(file.path, change(files.get(file.path))); },
      handlers: {}, on(name, handler) { (this.handlers[name] ||= []).push(handler); return { name }; }
    },
    metadataCache: {
      getFileCache: file => { const block = /^---\n([\s\S]*?)\n---/.exec(files.get(file.path) || ''); return block ? { frontmatter: Object.fromEntries([...block[1].matchAll(/^(\w+): (.+)$/gm)].map(([, name, value]) => [name, JSON.parse(value)])) } : {}; },
      handlers: {}, on(name, handler) { (this.handlers[name] ||= []).push(handler); return { name }; }
    },
    workspace: { handlers: {}, onLayoutReady: callback => callback(), on(name, handler) { (this.handlers[name] ||= []).push(handler); return { name }; }, getLeaf: () => ({ openFile: async file => { app.openedFile = file.path; } }) }
  };
  class Plugin {
    constructor() { this.app = app; this.saved = { settings: { layout: 'list' } }; this.commands = []; }
    async loadData() { return this.saved; }
    async saveData(data) { this.saved = JSON.parse(JSON.stringify(data)); }
    registerView(type,creator) { this.viewFactory=creator; }
    addSettingTab(tab) { this.settingsTab = tab; }
    registerMarkdownCodeBlockProcessor(language, callback) { this.processor = callback; }
    addCommand(command) { this.commands.push(command); }
    addRibbonIcon() {}
    registerEvent(ref) { (this.events ||= []).push(ref); }
    registerDomEvent(el,name,handler,options) { el.addEventListener(name,handler,options); }
    registerEditorExtension(handler) { this.scrollHandler = handler; }
  }
  class Child { constructor(el) { this.containerEl = el; } registerDomEvent(el,name,handler) {el.addEventListener(name,handler);} }
  class SettingsTab { constructor(app, plugin) { this.app = app; this.plugin = plugin; this.containerEl = document.createElement('div'); } }
  class Modal {
    constructor() { this.contentEl = document.createElement('div'); this.titleEl = document.createElement('div'); app.modal = this; }
    open() { document.body.append(this.contentEl); }
    close() { this.contentEl.remove(); this.closed=true; }
  }
  class ItemView {
    constructor(leaf) {this.leaf=leaf;this.contentEl=document.createElement('div');}
    addChild(child) {child.onload();}
    removeChild(child) {child.onunload();}
  }
  class Setting {
    constructor(parent) { this.el = parent.createDiv(); }
    setName(name) { this.el.createSpan({ text: name }); return this; }
    setDesc(desc) { this.el.createSpan({ text: desc }); return this; }
    add(kind, callback) {
      const el = this.el.createEl(kind === 'button' ? 'button' : 'input');
      if (kind === 'toggle') el.type = 'checkbox';
      const component = {
        inputEl: el,
        setValue(value) { if (kind === 'toggle') el.checked = value; else el.value = value; return this; },
        setPlaceholder(value) { el.placeholder = value; return this; },
        setButtonText(value) { el.textContent = value; return this; },
        setDisabled(value) { el.disabled = value; return this; },
        onChange(callback) { el.addEventListener('change', () => callback(kind === 'toggle' ? el.checked : el.value)); return this; },
        onClick(callback) { el.onclick = callback; return this; }
      };
      callback(component); return this;
    }
    addText(callback) { return this.add('text', callback); }
    addToggle(callback) { return this.add('toggle', callback); }
    addButton(callback) { return this.add('button', callback); }
    addDropdown(callback) {
      const el=this.el.createEl('select');
      const component={addOption(value,text){el.createEl('option',{value,text});return this;},setValue(value){el.value=value;return this;},onChange(handler){el.addEventListener('change',()=>handler(el.value));return this;}};
      callback(component);return this;
    }
  }
  class Menu {
    constructor() { this.items = []; menus.push(this); }
    addItem(callback) { const item = { setTitle(value) { this.title = value; return this; }, onClick(value) { this.action = value; return this; } }; callback(item); this.items.push(item); return this; }
    showAtMouseEvent() {}
  }
  class AbstractInputSuggest {
    constructor(app,inputEl) {this.inputEl=inputEl;(app.suggests ||= []).push(this);}
    setValue(value) {this.inputEl.value=value;}
    close() {}
  }
  const api = { requireApiVersion: () => app.bases !== false, Platform: {isMobile:mobile}, AbstractInputSuggest, Plugin, PluginSettingTab: SettingsTab, Setting, Menu, Modal, ItemView, MarkdownRenderChild: Child,
    Notice: class { constructor(message) { notices.push(message); } },
    setIcon: (el, icon) => { el.dataset.icon = icon; },
    requestUrl: async ({ url }) => { requests.push(url); const response = routes.get(url); if (!response) return { status: 403, text: 'blocked' }; return typeof response === 'function' ? response() : response; }
  };
  const sandbox = { URL, TextDecoder, AbortController: dom.window.AbortController, window: { setTimeout, document }, setTimeout: (run, wait) => setTimeout(run, wait === 30000 ? app.requestTimeout ?? wait : wait), clearTimeout, document, DOMParser: dom.window.DOMParser, navigator: { clipboard: { writeText: async value => copies.push(value) } }, module: { exports: {} }, require: name => {if(name==='@codemirror/view')return {EditorView:{scrollHandler:{of:handler=>handler},updateListener:{of:handler=>handler}}};assert.equal(name,'obsidian','mobile runtime must not load Node modules');return api;} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'main.js'), 'utf8'), sandbox);
  const plugin = new sandbox.module.exports();
  app.workspace.ensureSideLeaf=async(type,side,options)=>{app.sideRequest={type,side,options};app.libraryView=plugin.viewFactory({});await app.libraryView.onOpen();return app.libraryView;};
  function render(source = '') {
    const root = document.createElement('div'); document.body.append(root);
    plugin.processor(source, root, { addChild: child => { child.onload(); } }); return root;
  }
  return { plugin, core: sandbox.module.exports.core, document, dom, notices, copies, requests, routes, files, menus, app, render };
}
function list(items, count, next) {
  return `<h1 class="section-heading"><span class="tooltip" title="${count} films"></span></h1><ul>${items.map(([slug,title,year,rating]) => `<li><div data-component-class="LazyPoster" data-item-link="/film/${slug}/" data-item-name="${title} (${year})"></div>${rating ? `<span class="rating rated-${rating*2}"></span>` : ''}</li>`).join('')}</ul>${next ? `<div class="paginate-nextprev"><a class="next" href="${next}">Next</a></div>` : ''}`;
}
function metadata(runtime) {
  return { status: 200, text: `<script type="application/ld+json">{"@type":"Movie","image":"https://a.ltrbxd.com/example-0-600-0-900-crop.jpg","dateCreated":"2020-06-01","aggregateRating":{"ratingValue":3.8}}</script>"duration":"PT${runtime}M"` };
}
function setupRoutes(h) {
  h.routes.set('https://letterboxd.com/reader_one/films/by/date/', { status: 200, text: list([['beta','Beta',2021,4]],3,'/reader_one/films/by/date/page/2/') });
  h.routes.set('https://letterboxd.com/reader_one/films/by/date/page/2/', { status: 200, text: list([['alpha','Alpha',2020,5],['short','Short',1900,null]],3) });
  h.routes.set('https://letterboxd.com/reader_one/rss/', { status: 200, text: '<rss><channel><item><link>https://letterboxd.com/reader_one/film/alpha/</link><pubDate>Wed, 28 Oct 2026 09:00:00 GMT</pubDate></item></channel></rss>' });
  for(const [slug,runtime] of [['alpha',90],['beta',100],['short',10]]) h.routes.set(`https://letterboxd.com/film/${slug}/`,metadata(runtime));
}
async function loaded() {
  const h=harness(); await h.plugin.onload(); await h.plugin.saveSettings({username:'reader_one'}); setupRoutes(h); assert.equal(await h.plugin.refresh(),true); return h;
}

test('refresh accepts a separate display name and a film with no release year', async () => {
  const h = harness();
  await h.plugin.onload();
  await h.plugin.saveSettings({username:'reader_one', refreshBeforeCopy:false});
  h.routes.set('https://letterboxd.com/reader_one/films/by/date/', {status:200, text:list([],2) +
    '<ul class="poster-grid"><li><div data-component-class="LazyPoster" data-target-link="https://letterboxd.com/film/known" data-item-name="Known" data-item-full-display-name="Known (2024)"></div><span class="rating rated-8"></span></li>' +
    '<li><div data-component-class="LazyPoster" data-item-link="/film/upcoming/" data-item-name="Upcoming"></div></li></ul>'});
  assert.equal(await h.plugin.refresh(), true);
  const [known, upcoming] = h.plugin.activeFilms();
  assert.equal(known.path, '/film/known/');
  assert.equal(known.year, 2024);
  assert.equal(known.rating, 4);
  assert.equal(upcoming.year, null);
  assert.equal(h.core.stats([upcoming]).decades.length, 0);
  assert.doesNotMatch(h.core.text([upcoming]), /null|0s/);
});

test('the watchlist can refresh and render on its own if the watched page cannot be parsed', async () => {
  const h = harness();
  await h.plugin.onload();
  await h.plugin.saveSettings({username:'reader_one'});
  setupRoutes(h);
  h.routes.set('https://letterboxd.com/reader_one/films/by/date/', {status:200, text:list([],1) +
    '<div data-component-class="LazyPoster" data-item-link="https://other.example/film/invalid/" data-item-name="Invalid (2020)"></div>'});
  h.routes.set('https://letterboxd.com/reader_one/watchlist/', {status:200, text:watchlistPage([['later','Later',2020,null]],1)});
  assert.equal(await h.plugin.refresh(), false);
  assert.match(h.plugin.error, /unfamiliar film format/);
  assert.equal(h.plugin.activeFilms().length, 0);
  assert.equal(h.plugin.activeWatchlist().length, 1);
  const root = h.render();
  [...root.querySelectorAll('.lb-nav button')].find(button => button.textContent === 'Watchlist').click();
  assert.equal(root.querySelector('.lb-film-title').textContent, 'Later');
  assert.equal(await h.plugin.copyWatchlist(), true);
  assert.equal(h.copies.at(-1), 'Later (2020)');
  assert.doesNotMatch(h.notices.at(-1), /Saved list used/);
});

test('list history restores removed titles after the plugin data file is lost', async () => {
  const h = await loaded();
  h.routes.set('https://letterboxd.com/reader_one/watchlist/', {status:200, text:watchlistPage([['later','Later',2020,null]],1)});
  assert.equal(await h.plugin.refresh(), true);
  h.routes.set('https://letterboxd.com/reader_one/films/by/date/', {status:200, text:list([['alpha','Alpha',2020,5]],1)});
  h.routes.set('https://letterboxd.com/reader_one/watchlist/', {status:200, text:watchlistPage([],0)});
  assert.equal(await h.plugin.refresh(), true);
  assert.equal(h.plugin.activeFilms().length, 1);
  assert.equal(h.plugin.activeWatchlist().length, 0);
  const restarted = new h.plugin.constructor();
  restarted.saved = null;
  await restarted.onload();
  assert.equal(restarted.activeFilms().length, 0);
  await restarted.openListHistory();
  const older = [...h.app.modal.contentEl.querySelectorAll('button')][1];
  assert.match(older.parentElement.textContent, /3 watched · 1 on watchlist/);
  await older.onclick();
  assert.equal(restarted.settings.username,'reader_one');
  assert.equal(restarted.activeFilms().length, 3);
  assert.equal(restarted.activeWatchlist()[0].title, 'Later');
});

test('fresh install opens a generic note and public settings without internal APIs', async () => {
  const h=harness(); await h.plugin.onload(); await h.plugin.openNote(); const root=h.render();
  assert.equal(h.app.openedFile,'Letterboxd.md'); assert.equal(h.plugin.activeFilms().length,0); assert.match(root.textContent,/Add your Letterboxd username/);
  h.plugin.openSettings(); assert.match(h.app.modal.contentEl.textContent,/Refresh before copying/); assert.equal(h.app.modal.contentEl.querySelector('input[type=checkbox]').checked,true);
  assert.doesNotMatch(h.app.modal.contentEl.textContent,/reader_one|reader_two/);
});
test('multi-page refresh reads all watched films, promotes recent logs, and keeps the library free of stats', async () => {
  const h=await loaded(), root=h.render();
  assert.equal(h.plugin.data.films.length,3); assert.equal(root.querySelector('[aria-label="Sort films"]').value,'logged');assert.equal(root.querySelector('[aria-label="Sort direction"]').value,'desc');
  assert.equal(root.querySelector('.lb-film-title').textContent,'Alpha');assert.equal(root.querySelectorAll('.lb-film').length,3);assert.equal(root.querySelector('.lb-overview'),null);
  assert.equal(root.querySelectorAll('.lb-stat-value').length,0);assert.equal(root.querySelectorAll('.lb-poster img').length,3);assert.equal(root.querySelectorAll('.lb-film details').length,0,'films without a review have no review section');
  const statsButton=[...root.querySelectorAll('button')].find(b=>b.textContent==='Stats');statsButton.click();
  assert.match(root.textContent,/Collection · 3 films/);assert.equal(root.querySelectorAll('.lb-format-legend').length,1);
  assert.equal(root.querySelectorAll('.lb-chart-panel').length,4);
});
test('copy uses a fresh snapshot; filters, direction, and resetting work with real DOM events', async () => {
  const h=await loaded(), root=h.render();
  const search=root.querySelector('input[type=search]');search.value='Beta';search.dispatchEvent(new h.dom.window.Event('input'));
  assert.equal(root.querySelectorAll('.lb-film').length,1);
  [...root.querySelectorAll('button')].find(b=>b.textContent==='Copy').click();await h.menus.at(-1).items[0].action();
  assert.equal(h.copies.at(-1).split('\n').filter(line=>line && !line.endsWith(':')).length,3);assert.ok(h.requests.filter(u=>u.endsWith('/films/by/date/')).length>=2);
  [...root.querySelectorAll('button')].find(b=>b.textContent==='Reset').click();assert.equal(root.querySelectorAll('.lb-film').length,3);
  assert.equal(root.querySelector('[aria-label="Sort films"]').value,'logged');assert.equal(root.querySelector('[aria-label="Sort direction"]').value,'desc');
});
test('routine refresh skips fresh film details and a failed stale fetch keeps saved details', async () => {
  const h=await loaded(), filmRequests=()=>h.requests.filter(u=>u.startsWith('https://letterboxd.com/film/'));
  h.requests.length=0;assert.equal(await h.plugin.refresh(),true);assert.equal(filmRequests().length,0);
  const old='2000-01-01T00:00:00.000Z';for(const f of h.plugin.data.films)f.metadataAt=old;
  h.routes.delete('https://letterboxd.com/film/alpha/');h.requests.length=0;
  assert.equal(await h.plugin.refresh(),true);assert.equal(filmRequests().length,3);
  const alpha=h.plugin.data.films.find(f=>f.path==='/film/alpha/'),beta=h.plugin.data.films.find(f=>f.path==='/film/beta/');
  assert.equal(alpha.metadataAt,old);assert.equal(alpha.runtime,90);assert.notEqual(beta.metadataAt,old);
});
test('stale film details refresh in small batches instead of all at once', async () => {
  const h=harness();await h.plugin.onload();await h.plugin.saveSettings({username:'reader_one'});
  const items=Array.from({length:40},(_,i)=>[`film-${i}`,`Film ${i}`,2000+i,null]);
  h.routes.set('https://letterboxd.com/reader_one/films/by/date/',{status:200,text:list(items,40)});
  for(const [slug] of items)h.routes.set(`https://letterboxd.com/film/${slug}/`,metadata(90));
  assert.equal(await h.plugin.refresh(),true);
  for(const f of h.plugin.data.films)f.metadataAt='2000-01-01T00:00:00.000Z';
  h.requests.length=0;assert.equal(await h.plugin.refresh(),true);
  assert.equal(h.requests.filter(u=>u.startsWith('https://letterboxd.com/film/')).length,30);
});
test('watched list pages load in parallel', async () => {
  const h=harness();await h.plugin.onload();await h.plugin.saveSettings({username:'reader_one'});
  const base='https://letterboxd.com/reader_one/films/by/date/',page=n=>[[`a${n}`,`A${n}`,2000,null],[`b${n}`,`B${n}`,2001,null]];
  h.routes.set(base,{status:200,text:list(page(1),6,'/reader_one/films/by/date/page/2/')});
  let release;const gate=new Promise(resolve=>{release=resolve;});
  h.routes.set(`${base}page/2/`,()=>gate.then(()=>({status:200,text:list(page(2),6,'/reader_one/films/by/date/page/3/')})));
  h.routes.set(`${base}page/3/`,{status:200,text:list(page(3),6)});
  for(const n of [1,2,3])for(const [slug] of page(n))h.routes.set(`https://letterboxd.com/film/${slug}/`,metadata(90));
  const pending=h.plugin.refresh();
  for(let i=0;i<20 && !h.requests.includes(`${base}page/3/`);i++)await new Promise(resolve=>setTimeout(resolve,0));
  assert.ok(h.requests.includes(`${base}page/3/`),'page 3 is requested while page 2 is still loading');
  release();assert.equal(await pending,true);assert.equal(h.plugin.data.films.length,6);
});
function watchlistPage(items, count, next) {
  return list(items, count, next).replace(/<h1 class="section-heading">.*?<\/h1>/, `<h1 class="section-heading">Reader wants to see <span class="js-watchlist-count">${count}&nbsp;titles</span></h1>`);
}
test('public watchlist loads with the library, shows its own tab and copies in added order', async () => {
  const h=harness();await h.plugin.onload();await h.plugin.saveSettings({username:'reader_one'});setupRoutes(h);
  h.routes.set('https://letterboxd.com/reader_one/watchlist/',{status:200,text:watchlistPage([['gamma','Gamma',1999,null],['delta','Delta',2010,null]],3,'/reader_one/watchlist/page/2/')});
  h.routes.set('https://letterboxd.com/reader_one/watchlist/page/2/',{status:200,text:watchlistPage([['alpha','Alpha',2020,null]],3)});
  h.routes.set('https://letterboxd.com/film/gamma/',metadata(95));h.routes.set('https://letterboxd.com/film/delta/',metadata(20));
  assert.equal(await h.plugin.refresh(),true);
  assert.equal(h.plugin.activeWatchlist().map(f=>f.title).join(),'Gamma,Delta,Alpha');
  assert.equal(h.plugin.activeWatchlist()[1].runtime,20);
  assert.equal(h.requests.filter(u=>u==='https://letterboxd.com/film/alpha/').length,1,'library details are reused for watchlist films');
  const root=h.render();[...root.querySelectorAll('button')].find(b=>b.textContent==='Watchlist').click();
  assert.deepEqual([...root.querySelectorAll('.lb-watchlist .lb-film-title')].map(a=>a.textContent),['Gamma','Delta','Alpha']);
  assert.equal(root.querySelectorAll('.lb-watchlist .lb-film .lb-rating').length,3,'watchlist rows show only the Letterboxd average');
  h.plugin.settings.refreshBeforeCopy=false;await h.plugin.copyWatchlist();
  assert.equal(h.copies.at(-1),'Gamma (1999)\nDelta (2010)\nAlpha (2020)');
  h.requests.length=0;assert.equal(await h.plugin.refresh(),true);
  assert.equal(h.requests.filter(u=>u.startsWith('https://letterboxd.com/film/')).length,0,'known watchlist details are not fetched again');
});
test('a private watchlist never blocks the library and keeps the saved watchlist', async () => {
  const h=await loaded();
  assert.equal(h.plugin.activeWatchlist().length,0);assert.match(h.plugin.watchlistError,/private/);assert.equal(h.plugin.activeFilms().length,3);
  h.routes.set('https://letterboxd.com/reader_one/watchlist/',{status:200,text:watchlistPage([['gamma','Gamma',1999,null]],1)});h.routes.set('https://letterboxd.com/film/gamma/',metadata(95));
  assert.equal(await h.plugin.refresh(),true);assert.equal(h.plugin.activeWatchlist().length,1);
  h.routes.delete('https://letterboxd.com/reader_one/watchlist/');
  assert.equal(await h.plugin.refresh(),true);assert.equal(h.plugin.activeWatchlist().length,1);
});
test('opening a note that starts with the library moves the cursor out of the block so Live Preview keeps it rendered', async () => {
  const h=await loaded();let text='```letterboxd-library\n```\n',cursor={line:0,ch:0};
  const editor={getCursor:()=>cursor,setCursor:c=>{cursor=c;},getValue:()=>text,replaceRange:(value,pos)=>{const lines=text.split('\n');lines[pos.line]+=value;text=lines.join('\n');}};
  const leaf=mode=>({view:{getViewType:()=>'markdown',getMode:()=>mode,editor}});
  h.plugin.keepLibraryRendered(leaf('preview'));assert.equal(cursor.line,0,'reading view is left alone');
  h.plugin.keepLibraryRendered(leaf('source'));assert.equal(cursor.line,2);assert.equal(text,'```letterboxd-library\n```\n');
  text='Intro\n```letterboxd-library\n```';cursor={line:1,ch:3};
  h.plugin.keepLibraryRendered(leaf('source'));assert.equal(cursor.line,3);assert.equal(text,'Intro\n```letterboxd-library\n```\n','a line is added only when the block ends the note');
  cursor={line:0,ch:2};h.plugin.keepLibraryRendered(leaf('source'));assert.equal(cursor.line,0,'a cursor outside the block stays put');
  text='```letterboxd-library\n```\n';cursor={line:1,ch:3};h.plugin.editingAt=Date.now();h.plugin.keepLibraryRendered(leaf('source'));assert.equal(cursor.line,1,'pressing Edit is not undone');
  h.plugin.startEditing(editor);assert.equal(text,'```letterboxd-library\n\n```\n');assert.deepEqual({...cursor},{line:1,ch:0},'typing goes inside the block');
  text='```letterboxd-library\ntab: stats\n```\n';cursor={line:2,ch:3};h.plugin.startEditing(editor);assert.deepEqual({...cursor},{line:1,ch:10});assert.match(text,/stats\n```\n$/,'nothing is added when there are options');
  h.plugin.editingAt=0;
  const doc=text=>{const lines=text.split('\n');return {line:n=>({text:lines[n-1],number:n}),lineAt:n=>({text:lines[n],number:n+1})};},parked=(text,line)=>h.plugin.scrollHandler({state:{doc:doc(text)}},{head:line});
  assert.equal(parked('```letterboxd-library\n```\n',2),true,'the note is not scrolled to the cursor parked below the list');
  assert.equal(parked('Intro\n```letterboxd-library\n\n```\n\nMine',4),true);
  assert.equal(parked('```letterboxd-library\ntab: stats\n```\n',3),true);assert.equal(parked('```letterboxd-library\n```\n```js\nx\n```\n',5),false);
  assert.equal(parked('```letterboxd-library\n```\nMine',2),false,'text of your own scrolls as usual');assert.equal(parked('```js\n```\n',2),false);assert.equal(parked('\n',0),false);
  const wait=ms=>new Promise(done=>setTimeout(done,ms)),pane=()=>{const el=h.document.createElement('div');el.scrollTop=4000;return {view:{file:{path:'Letterboxd.md'},editor:{cm:{scrollDOM:el,state:{doc:{...doc('```letterboxd-library\n```\n'),length:30},selection:{main:{head:2}}}}}}};};
  const opened=pane(),touched=pane(),top=leaf=>leaf.view.editor.cm.scrollDOM.scrollTop;h.app.workspace.getLeavesOfType=()=>[opened,touched];
  h.plugin.settleOpened();touched.view.editor.cm.scrollDOM.dispatchEvent(new h.dom.window.Event('wheel'));await wait(100);
  assert.equal(top(opened),0,'a newly opened library starts at the top');assert.equal(top(touched),4000,'scrolling straight away is respected');
  await wait(350);opened.view.editor.cm.scrollDOM.scrollTop=900;h.plugin.settleOpened();await wait(100);assert.equal(top(opened),900,'switching back to the tab keeps the place');
  assert.ok(h.app.workspace.handlers['file-open']?.length && h.app.workspace.handlers['active-leaf-change']?.length);
});
test('watchlist import from the export ZIP or watchlist.csv reuses library details and survives a private live watchlist', async () => {
  const h=await loaded();
  h.routes.set('https://boxd.it/W1',metadata(85));
  const csv='Date,Name,Year,Letterboxd URI\n2026-01-01,Older pick,2001,https://boxd.it/W1\n2026-11-01,Alpha,2020,https://boxd.it/AL\n';
  assert.equal(await h.plugin.importFile({name:'watchlist.csv',size:csv.length,text:async()=>csv}),true);
  assert.equal(h.plugin.activeWatchlist().map(f=>f.title).join(),'Alpha,Older pick','newest added first');
  assert.equal(h.plugin.activeWatchlist()[0].runtime,90,'Alpha details come from the library');
  assert.equal(h.requests.filter(u=>u==='https://boxd.it/AL').length,0);
  assert.equal(h.plugin.activeFilms().length,3,'the library is untouched');
  assert.equal(await h.plugin.refresh(),true);assert.equal(h.plugin.activeWatchlist().length,2);assert.match(h.plugin.watchlistError,/imported/);
  const root=h.render();[...root.querySelectorAll('button')].find(b=>b.textContent==='Watchlist').click();
  assert.equal(root.querySelector('.lb-watchlist .lb-status.lb-error'),null,'an imported list is not shown as an error');
});
test('pick a movie chooses from the filtered watchlist and can pick again', async () => {
  const h=harness();await h.plugin.onload();await h.plugin.saveSettings({username:'reader_one'});setupRoutes(h);
  h.routes.set('https://letterboxd.com/reader_one/watchlist/',{status:200,text:watchlistPage([['gamma','Gamma',1999,null],['delta','Delta',2010,null],['epsilon','Epsilon',2011,null]],3)});
  h.routes.set('https://letterboxd.com/film/gamma/',metadata(95));h.routes.set('https://letterboxd.com/film/delta/',metadata(20));h.routes.set('https://letterboxd.com/film/epsilon/',metadata(120));
  assert.equal(await h.plugin.refresh(),true);
  const root=h.render();[...root.querySelectorAll('button')].find(b=>b.textContent==='Watchlist').click();
  const type=root.querySelector('[aria-label="Watchlist film type"]');type.value='short';type.dispatchEvent(new h.dom.window.Event('change'));
  root.querySelector('.lb-pick-button').click();
  assert.equal(root.querySelector('.lb-pick .lb-film-title').textContent,'Delta','only the short can be picked');
  type.value='movie';type.dispatchEvent(new h.dom.window.Event('change'));
  const seen=new Set();for(let i=0;i<20;i++){[...root.querySelectorAll('.lb-pick button')].find(b=>b.textContent==='Pick again').click();seen.add(root.querySelector('.lb-pick .lb-film-title').textContent);}
  assert.equal([...seen].sort().join(),'Epsilon,Gamma','pick again alternates between the matching movies');
  root.querySelector('[aria-label="Clear pick"]').click();assert.equal(root.querySelector('.lb-pick'),null);
});
test('stats compare your ratings with Letterboxd and summarise the watchlist', async () => {
  const h=await loaded();
  const c=h.core.stats(h.plugin.activeFilms()).comparison;
  assert.equal(c.count,2);assert.equal(c.kindest.title,'Alpha');assert.equal(c.harshest,null);
  h.routes.set('https://letterboxd.com/reader_one/watchlist/',{status:200,text:watchlistPage([['gamma','Gamma',1999,null]],1)});h.routes.set('https://letterboxd.com/film/gamma/',metadata(95));
  assert.equal(await h.plugin.refresh(),true);
  const root=h.render();[...root.querySelectorAll('button')].find(b=>b.textContent==='Stats').click();
  assert.match(root.textContent,/You vs Letterboxd/);assert.match(root.textContent,/Kindest take/);assert.match(root.textContent,/Watchlist · 1 films/);
  root.querySelector('.lb-facts-panel .lb-pick-button').click();
  assert.equal(root.querySelector('.lb-pick .lb-film-title').textContent,'Gamma');
});
test('failed second page cannot replace the complete saved library', async () => {
  const h=await loaded(), before=JSON.stringify(h.plugin.data);
  h.routes.delete('https://letterboxd.com/reader_one/films/by/date/page/2/');assert.equal(await h.plugin.refresh(),false);assert.equal(JSON.stringify(h.plugin.data),before);
});
test('account changes cannot leak the previous account into the view, copy or export', async () => {
  const h=await loaded();await h.plugin.saveSettings({username:'reader_two'});const root=h.render();
  assert.equal(h.plugin.activeFilms().length,0);assert.equal(root.querySelectorAll('.lb-film').length,0);assert.equal(await h.plugin.exportLibrary(),null);
  assert.equal(h.plugin.data.username,'reader_one');await h.plugin.saveSettings({username:'reader_one'});assert.equal(h.plugin.activeFilms().length,3);
});
test('full export is independent of visible filters and never overwrites previous files', async () => {
  const h=await loaded();const first=await h.plugin.exportLibrary(),second=await h.plugin.exportLibrary();
  assert.notEqual(first,second);assert.match(second,/\(2\)/);assert.equal(h.files.get(first).split('\r\n').filter(Boolean).length,4);
});
test('unloading while refresh runs prevents late data writes', async () => {
  const h=await loaded(), before=JSON.stringify(h.plugin.data);let resume;
  const url='https://letterboxd.com/reader_one/films/by/date/';const response=h.routes.get(url);
  h.routes.set(url,()=>new Promise(resolve=>{resume=()=>resolve(response);}));const pending=h.plugin.refresh();h.plugin.onunload();resume();
  assert.equal(await pending,false);assert.equal(JSON.stringify(h.plugin.data),before);
});
test('a second reader can import CSV from an empty installation and sort newest logged first', async () => {
  const h=harness();await h.plugin.onload();await h.plugin.saveSettings({username:'reader_two'});
  h.routes.set('https://boxd.it/A1',metadata(100));h.routes.set('https://boxd.it/B2',metadata(15));
  await h.plugin.importFile({name:'watched.csv',size:160,text:async()=> 'Date,Name,Year,Letterboxd URI\n2026-01-01,Older log,2025,https://boxd.it/A1\n2026-10-28,New log,1900,https://boxd.it/B2\n'});
  assert.equal(h.plugin.data.username,'reader_two');assert.equal(h.plugin.activeFilms().length,2);
  const root=h.render();assert.equal(root.querySelector('.lb-film-title').textContent,'New log');
  assert.equal(h.plugin.activeFilms().filter(f=>h.core.kind(f)==='short').length,1);
  assert.ok(!JSON.stringify(h.plugin.saved).includes('reader_one'));
});
test('export log dates use diary entry dates instead of release years', async () => {
  const h=await loaded();const films=h.core.parseCsv('Date,Name,Year,Letterboxd URI\n2026-10-28,Old film,1888,https://boxd.it/A1\n2020-01-01,New film,2026,https://boxd.it/B2\n');
  assert.equal(h.core.filterFilms(films,{sort:'logged',direction:'desc'})[0].title,'Old film');
  assert.equal(h.core.validNotePath('Notes\\Letterboxd.md'),'Notes/Letterboxd.md');
  assert.throws(()=>h.core.validNotePath('../outside.md'));assert.throws(()=>h.core.validNotePath('C:/outside.md'));
});
function exportZip(files) {
  const local=[],directory=[];let offset=0;
  const crc32=data=>{let crc=0xffffffff;for(const byte of data){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;};
  for(const [name,content] of Object.entries(files)) {
    const filename=Buffer.from(name),data=Buffer.from(content),crc=crc32(data);
    const header=Buffer.alloc(30);header.writeUInt32LE(0x04034b50);header.writeUInt16LE(20,4);header.writeUInt32LE(crc,14);header.writeUInt32LE(data.length,18);header.writeUInt32LE(data.length,22);header.writeUInt16LE(filename.length,26);
    local.push(header,filename,data);
    const entry=Buffer.alloc(46);entry.writeUInt32LE(0x02014b50);entry.writeUInt16LE(20,4);entry.writeUInt16LE(20,6);entry.writeUInt32LE(crc,16);entry.writeUInt32LE(data.length,20);entry.writeUInt32LE(data.length,24);entry.writeUInt16LE(filename.length,28);entry.writeUInt32LE(offset,42);
    directory.push(entry,filename);offset+=30+filename.length+data.length;
  }
  const central=Buffer.concat(directory),end=Buffer.alloc(22),count=Object.keys(files).length;
  end.writeUInt32LE(0x06054b50);end.writeUInt16LE(count,8);end.writeUInt16LE(count,10);end.writeUInt32LE(central.length,12);end.writeUInt32LE(offset,16);
  return Buffer.concat([...local,central,end]);
}
function reviewFixture() {
  return exportZip({
    'watched.csv':'Date,Name,Year,Letterboxd URI\n2026-01-01,Alpha,2020,https://boxd.it/A1\n2026-10-01,Beta,2021,https://boxd.it/B2\n',
    'profile.csv':'Username,Email Address\nreader_two,private@example.test\n',
    'ratings.csv':'Name,Year,Rating\nAlpha,2020,4.5\n',
    'reviews.csv':'Date,Name,Year,Letterboxd URI,Rating,Review,Watched Date\n2026-01-01,Alpha,2020,https://boxd.it/revOne,4,"First review, with a comma.",2026-01-01\n2026-10-01,Alpha,2020,https://boxd.it/revTwo,3.5,"Second review\nwith a new line and ""quotes"".",2026-09-30\n2026-10-01,Beta,2021,https://boxd.it/revEmpty,2,,2026-09-30\n'
  });
}
test('complete ZIP imports every text review and preserves repeat-watch review ratings',()=>{
  const h=harness(),data=h.core.exportData(reviewFixture());
  assert.equal(data.username,'reader_two');assert.equal(data.films[0].reviews.length,2);assert.equal(data.films[1].reviews.length,0);
  assert.equal(data.films[0].reviews[0].rating,3.5);assert.equal(data.films[0].reviews[1].rating,4);assert.match(data.films[0].reviews[0].text,/new line and "quotes"/);
  assert.equal(data.films[0].rating,4.5);assert.ok(!JSON.stringify(data).includes('private@example.test'));
});
test('review sections start collapsed, render unsafe text inertly, and do not affect title-only copying',async()=>{
  const h=await loaded();const raw='<img src=x onerror=alert(1)>This is my review.';
  h.plugin.data.films[0].reviews=[{id:'one',text:raw,rating:4,date:'2026-10-01',source:'export'},{id:'two',text:'Another watch',rating:3,date:'2026-01-01',source:'export'}];
  const root=h.render(),details=[...root.querySelectorAll('details.lb-reviews')].find(d=>d.querySelector('.lb-review-text'));
  assert.ok(details);assert.equal(details.open,false);assert.equal(details.querySelector('summary').textContent,'Reviews (2)');
  assert.equal(details.querySelectorAll('.lb-review').length,2);assert.equal(details.querySelector('.lb-review-text').textContent,raw);assert.equal(details.querySelector('img,script'),null);
  h.plugin.settings.refreshBeforeCopy=false;await h.plugin.copyFilms('all');assert.equal(h.copies.at(-1),'5 STAR RATED:\n\nAlpha (2020)\n\n4 STAR RATED:\n\nBeta (2021)\n\nUNRATED:\n\nShort (1900)');
});
test('RSS text is sanitized, watch-only events are not reviews, and stored review history survives refresh',async()=>{
  const h=await loaded();
  h.plugin.data.films.find(f=>f.path==='/film/alpha/').reviews=[{id:'old',text:'Historical review',rating:3,date:'2020-01-01',source:'export'}];
  h.routes.set('https://letterboxd.com/reader_one/rss/',{status:200,text:'<rss xmlns:letterboxd="https://letterboxd.com"><channel><item><guid>letterboxd-review-123</guid><link>https://letterboxd.com/reader_one/film/alpha/</link><pubDate>Wed, 28 Oct 2026 09:00:00 GMT</pubDate><letterboxd:memberRating>4.5</letterboxd:memberRating><letterboxd:watchedDate>2026-10-27</letterboxd:watchedDate><description><![CDATA[<p><img src="https://example.test/poster.jpg"></p><p>New <em>review</em>.<br>Second line.</p><script>bad()</script>]]></description></item><item><guid>letterboxd-watch-124</guid><link>https://letterboxd.com/reader_one/film/beta/</link><pubDate>Wed, 28 Oct 2026 08:00:00 GMT</pubDate><description><![CDATA[<p>Watched on Tuesday October 27, 2026.</p>]]></description></item></channel></rss>'});
  await h.plugin.refresh();await h.plugin.refresh();
  const alpha=h.plugin.data.films.find(f=>f.path==='/film/alpha/');assert.equal(alpha.reviews.length,2);assert.equal(alpha.reviews[0].text,'New review.\nSecond line.');assert.equal(alpha.reviews[0].rating,4.5);
  assert.equal(h.plugin.data.films.find(f=>f.path==='/film/beta/').reviews.length,0);
});
test('review merge joins export/RSS aliases but keeps distinct review history',()=>{
  const h=harness();const review={id:'export',url:'https://boxd.it/R1',source:'export',text:'Same text',date:'2026-10-28',watchedDate:'2026-10-27',rating:4};
  const rss={...review,id:'rss',source:'rss',url:'https://letterboxd.com/reader_one/film/alpha/',date:'2026-10-28T12:00:00Z'};
  assert.equal(h.core.mergeReviews([review],[rss]).length,1);
  assert.equal(h.core.mergeReviews([review],[{...review,id:'other',url:'https://boxd.it/R2',date:'2025-01-01',watchedDate:'2025-01-01'}]).length,2);
});
test('all four CSV export choices include or omit review text and ratings independently',()=>{
  const h=harness();const film=h.core.exportData(reviewFixture()).films[0];film.average=3.8;
  for(const includeReviews of [false,true])for(const includeRatings of [false,true]) {
    const csv=h.core.libraryCsv([film],{includeReviews,includeRatings});
    assert.equal(csv.includes('"Reviews"'),includeReviews);assert.equal(csv.includes('Second review'),includeReviews);
    assert.equal(csv.includes('"Your rating"'),includeRatings);assert.equal(csv.includes('"Letterboxd average"'),includeRatings);
    assert.equal(csv.includes('3.5/5'),includeReviews && includeRatings);assert.equal(csv.includes('4/5'),includeReviews && includeRatings);
  }
});
test('export dialog makes text reviews opt-in and offers an independent ratings switch',async()=>{
  const h=await loaded();h.plugin.showExportOptions();const toggles=h.app.modal.contentEl.querySelectorAll('input[type=checkbox]');
  assert.equal(toggles.length,2);assert.equal(toggles[0].checked,true);assert.equal(toggles[1].checked,false);
});
test('side panel works while a source-mode note remains open and releases its component on close',async()=>{
  const h=await loaded();h.app.openedFile='Writing.md';h.app.workspace.editorMode='source';
  await h.plugin.openView();assert.equal(h.app.openedFile,'Writing.md');assert.equal(h.app.workspace.editorMode,'source');assert.equal(h.app.sideRequest.side,'right');
  assert.equal(h.app.libraryView.getViewType(),'letterboxd-library-view');assert.equal(h.app.libraryView.contentEl.querySelectorAll('.lb-film').length,3);assert.equal(h.plugin.blocks.size,1);
  await h.app.libraryView.onClose();assert.equal(h.plugin.blocks.size,0);
});
test('dates stay inside closed details and reviews do not repeat ratings or external links',async()=>{
  const h=await loaded();const film=h.plugin.data.films.find(f=>f.path==='/film/alpha/');film.reviews=[{id:'r',text:'Text review',rating:film.rating,watchedDate:'2026-10-27',date:'2026-10-28',url:'https://boxd.it/R1',source:'export'}];
  const root=h.render(),row=[...root.querySelectorAll('.lb-film')].find(row=>row.textContent.includes('Alpha'));
  const details=row.querySelector('details');assert.equal(details.open,false);assert.ok(row.querySelector('.lb-film-logged').closest('details'));
  assert.equal(row.querySelectorAll('.lb-rating').length,2);assert.equal(details.querySelectorAll('.lb-rating').length,0);
  assert.equal(details.querySelectorAll('a').length,0);assert.ok(!details.textContent.includes('View on Letterboxd'));
  assert.equal(row.querySelectorAll('.lb-review-meta').length,1);
});
const DIARY='Letterboxd private diary.md';
const rowOf=(root,title)=>[...root.querySelectorAll('.lb-film')].find(row=>row.textContent.includes(title));
const buttonOf=(root,text)=>[...root.querySelectorAll('button')].find(b=>b.textContent===text);
const settle=()=>new Promise(resolve=>setTimeout(resolve,20));
function write(h,row,text) {
  const details=row.querySelector('.lb-diary');details.open=true;details.dispatchEvent(new h.dom.window.Event('toggle'));
  const input=details.querySelector('textarea');input.value=text;input.dispatchEvent(new h.dom.window.Event('input',{bubbles:true}));
  return details;
}
test('the private diary is off by default and, once on, sits under every film next to any review',async()=>{
  const h=await loaded();h.plugin.data.films.find(f=>f.title==='Alpha').reviews=[{id:'one',text:'Public review',source:'export'}];
  const root=h.render();assert.equal(root.querySelectorAll('.lb-diary').length,0);
  await h.plugin.saveSettings({privateDiary:true});
  assert.equal(root.querySelectorAll('.lb-diary').length,3);
  assert.deepEqual([...rowOf(root,'Alpha').querySelectorAll('summary')].map(s=>s.textContent),['Review','Private diary']);
  assert.deepEqual([...rowOf(root,'Beta').querySelectorAll('summary')].map(s=>s.textContent),['Private diary']);
  assert.equal(h.files.has(DIARY),false,'nothing is written until there is something to save');
});
test('private diary entries are saved to a vault note, edited, deleted and never sent or exported',async()=>{
  const h=await loaded();await h.plugin.saveSettings({privateDiary:true});const root=h.render(),sent=h.requests.length;
  buttonOf(write(h,rowOf(root,'Beta'),'Watched with Sam.\n\n## Not a heading\n#### 2020-01-01'),'Save').click();await settle();
  assert.match(h.files.get(DIARY),/## \[Beta \(2021\)\]\(https:\/\/letterboxd\.com\/film\/beta\/\)\n\n#### \d{4}-\d{2}-\d{2}\n\nWatched with Sam\./);
  let row=rowOf(root,'Beta');assert.equal(row.querySelector('.lb-review-text').textContent,'Watched with Sam.\n\n## Not a heading\n#### 2020-01-01');
  buttonOf(row,'Edit').click();const edit=row.querySelector('textarea');edit.value='Second thoughts';buttonOf(row,'Save').click();await settle();
  assert.equal(row.querySelectorAll('.lb-review-text').length,1);assert.equal(row.querySelector('.lb-review-text').textContent,'Second thoughts');
  await h.plugin.refresh();await h.plugin.saveSettings({showPosters:false});
  assert.equal(h.plugin.diaryEntries({title:'Beta',year:2021,path:'/film/beta/'}).length,1,'refreshing keeps the diary');
  assert.ok(!JSON.stringify(h.plugin.saved).includes('Second thoughts'));
  await h.plugin.exportLibrary({includeReviews:true});assert.ok(![...h.files].some(([path,text])=>path.endsWith('.csv') && text.includes('Second thoughts')));
  assert.ok(h.requests.slice(sent).every(request=>!JSON.stringify(request).includes('Second')));
  row=rowOf(root,'Beta');const details=row.querySelector('.lb-diary');details.open=true;details.dispatchEvent(new h.dom.window.Event('toggle'));
  const del=buttonOf(row,'Delete');del.click();await settle();assert.match(h.files.get(DIARY),/Second thoughts/);del.click();await settle();
  assert.doesNotMatch(h.files.get(DIARY),/Second thoughts|Beta/);
});
test('unsaved private diary text survives a redraw and a failed save',async()=>{
  const h=await loaded();await h.plugin.saveSettings({privateDiary:true});const root=h.render();
  write(h,rowOf(root,'Beta'),'Half written');h.plugin.redraw();
  assert.equal(rowOf(root,'Beta').querySelector('textarea').value,'Half written');
  h.app.vault.create=async()=>{throw new Error('disk full');};buttonOf(rowOf(root,'Beta'),'Save').click();await settle();
  assert.match(h.notices.at(-1),/Could not save/);assert.equal(rowOf(root,'Beta').querySelector('textarea').value,'Half written');
});
test('private diary notes edited by hand keep their own text and film links that change still match',()=>{
  const {core}=harness(),film={title:'[REC]',year:2007};
  const start='---\ntags: [film]\n---\nMy own words.\n\n## [[REC] (2007)](https://boxd.it/abc)\n\nTyped by hand\n\n#### 2026-01-01\n\nOlder\n';
  const next=core.changeDiary(start,film,'https://letterboxd.com/film/rec/',null,{date:'2026-05-05',text:'Newer'});
  assert.match(next,/^---\ntags: \[film\]\n---\nMy own words\.\n/);
  assert.deepEqual(JSON.parse(JSON.stringify(core.parseDiary(next).films)),[{title:'[REC]',year:'2007',url:'https://boxd.it/abc',entries:[{date:null,text:'Typed by hand'},{date:'2026-05-05',text:'Newer'},{date:'2026-01-01',text:'Older'}]}]);
});
test('changes to the diary note outside the plugin appear, and renaming the note is followed',async()=>{
  const h=await loaded();await h.plugin.saveSettings({privateDiary:true});h.render();
  h.files.set(DIARY,'## [Beta (2021)](https://letterboxd.com/film/beta/)\n\n#### 2026-01-01\n\nFrom my phone\n');
  for(const handler of h.app.vault.handlers.modify)handler({path:DIARY});await settle();
  assert.equal(h.plugin.diaryEntries({title:'Beta',year:2021,path:'/film/beta/'})[0].text,'From my phone');
  for(const handler of h.app.vault.handlers.rename)handler({path:'Films/Diary.md'},DIARY);await settle();
  assert.equal(h.plugin.settings.diaryPath,'Films/Diary.md');
});
test('note settings suggest vault notes, and the diary can be opened, moved and kept off the library note',async()=>{
  const h=await loaded();
  for(const name of ['Films/Diary.md','Journal/Daily.md','Letterboxd.md'])h.files.set(name,'text');
  h.app.fileManager={renameFile:async(file,path)=>{h.files.set(path,h.files.get(file.path));h.files.delete(file.path);for(const handler of h.app.vault.handlers.rename)handler({path},file.path);}};
  h.plugin.openSettings();const el=h.app.modal.contentEl;
  assert.equal(buttonOf(el,'Open diary'),undefined,'diary options stay hidden until it is on');
  const toggle=[...el.querySelectorAll('input[type=checkbox]')].at(-1);h.app.suggests=[];toggle.checked=true;toggle.dispatchEvent(new h.dom.window.Event('change'));await settle();
  assert.equal(h.plugin.settings.privateDiary,true);assert.equal(h.app.suggests.length,2);
  const diary=h.app.suggests[1];assert.deepEqual([...diary.getSuggestions('dia film')],['Films/Diary.md']);assert.equal(diary.getSuggestions(DIARY).length,3,'the saved path lists every note even before that note exists');
  await h.plugin.saveDiaryEntry({title:'Beta',year:2021,path:'/film/beta/'},null,{date:'2026-01-01',text:'Mine'});assert.match(h.notices.at(-1),/saved in Letterboxd private diary\.md/);
  diary.inputEl.value='Secret/Films.md';diary.inputEl.dispatchEvent(new h.dom.window.Event('change'));await settle();
  assert.equal(h.plugin.settings.diaryPath,'Secret/Films.md');assert.match(h.files.get('Secret/Films.md'),/Mine/);assert.equal(h.files.has(DIARY),false);
  diary.selectSuggestion('Letterboxd.md');await settle();
  assert.equal(h.plugin.settings.diaryPath,'Secret/Films.md');assert.equal(diary.inputEl.value,'Secret/Films.md');assert.match(h.notices.at(-1),/shows your library/);
  diary.selectSuggestion('Films/Diary.md');await settle();assert.equal(h.plugin.settings.diaryPath,'Films/Diary.md');assert.match(h.files.get('Secret/Films.md'),/Mine/);
  buttonOf(el,'Open diary').click();await settle();assert.equal(h.app.openedFile,'Films/Diary.md');assert.equal(h.app.modal.closed,true);
});
const changed=(h,path)=>{for(const handler of h.app.metadataCache.handlers.changed)handler({path},h.files.get(path),h.app.metadataCache.getFileCache({path}));};
test('a film note is made once with its poster and details, then opened wherever it was moved',async()=>{
  const h=await loaded(),alpha=h.plugin.data.films.find(f=>f.title==='Alpha');
  Object.assign(alpha,{directors:['Ann "A" Lee'],actors:['Bo: Chen'],reviews:[{id:'one',text:'First line\n\n# Second',watchedDate:'2026-01-02',source:'export'}]});
  const root=h.render(),icon=()=>rowOf(root,'Alpha').querySelector('.lb-note-icon');
  assert.equal(root.querySelectorAll('.lb-note-icon').length,3);assert.equal(icon().getAttribute('aria-label'),'Create note for Alpha');
  const sent=h.requests.length;icon().click();await settle();
  const path='Film notes/Alpha (2020).md',note=h.files.get(path);assert.equal(h.app.openedFile,path);
  assert.match(note,/^---\ntitle: "Alpha"\nyear: 2020\ndirectors:\n  - "Ann \\"A\\" Lee"\ncast:\n  - "Bo: Chen"\nruntime: 90\nrating: 5\nletterboxd_rating: 3\.8\n/);
  assert.match(note,/letterboxd: "https:\/\/letterboxd\.com\/film\/alpha\/"\ncover: "https:\/\/a\.ltrbxd\.com\/example-0-600-0-900-crop\.jpg"\n---\n\n!\[Poster\|230\]\(https:/);
  assert.match(note,/## Notes\n\n\n\n## My review\n\n> Watched 2026-01-02\n>\n> First line\n>\n> # Second\n$/);
  assert.equal(h.requests.length,sent,'making a note contacts nobody');
  icon().click();await settle();assert.equal([...h.files.keys()].filter(p=>p.startsWith('Film notes/')).length,1,'a second click before Obsidian has read the note opens it');
  changed(h,path);assert.equal(icon().getAttribute('aria-label'),'Open note for Alpha');
  h.files.set('Essays/My Alpha essay.md',`${note}Mine`);h.files.delete(path);for(const handler of h.app.vault.handlers.rename)handler({path:'Essays/My Alpha essay.md'},path);
  icon().click();await settle();assert.equal(h.app.openedFile,'Essays/My Alpha essay.md');assert.equal(h.files.has(path),false);assert.match(h.files.get('Essays/My Alpha essay.md'),/Mine$/);
  h.files.delete('Essays/My Alpha essay.md');for(const handler of h.app.vault.handlers.delete)handler({path:'Essays/My Alpha essay.md'});
  assert.equal(icon().getAttribute('aria-label'),'Create note for Alpha');
});
test('film notes work from the grid, its film window and the watchlist, and never replace another note',async()=>{
  const h=await loaded();await h.plugin.saveSettings({layout:'grid',showPosters:false,filmNotesFolder:''});const root=h.render();
  h.files.set('Alpha (2020).md','Something else');
  root.querySelector('.lb-card').click();const modal=h.app.modal,button=modal.contentEl.querySelector('.lb-note-button');
  assert.match(modal.contentEl.textContent,/Create noteA full note with the poster/);button.click();await settle();
  assert.equal(modal.closed,true);assert.equal(h.app.openedFile,'Alpha (2020) 2.md');assert.equal(h.files.get('Alpha (2020).md'),'Something else');assert.doesNotMatch(h.files.get('Alpha (2020) 2.md'),/ltrbxd|cover/);
  changed(h,'Alpha (2020) 2.md');assert.deepEqual([...root.querySelectorAll('[title="Has a note"]')].map(el=>el.hidden),[false,true,true]);
  h.plugin.data.watchlist={username:'reader_one',films:[{title:'Later: Part 1/2?',year:2027,path:'/film/later/',addedOrder:0}]};
  buttonOf(root,'Watchlist').click();root.querySelector('a.lb-card').dispatchEvent(new h.dom.window.MouseEvent('contextmenu',{cancelable:true}));
  assert.deepEqual(h.menus.at(-1).items.map(item=>item.title),['Create note','Open on Letterboxd']);h.menus.at(-1).items[0].action();await settle();
  assert.equal(h.app.openedFile,'Later - Part 1-2 (2027).md');assert.match(h.files.get('Later - Part 1-2 (2027).md'),/\nrating:\n[\s\S]*## Notes\n\n$/);
  h.app.vault.create=async()=>{throw new Error('disk full');};assert.equal(await h.plugin.openFilmNote({title:'Broken',year:2000,path:'/film/broken/'}),false);assert.match(h.notices.at(-1),/Could not open a note for Broken/);
});
test('the library and the watchlist each open in the order last chosen for them',async()=>{
  const h=await loaded(),tab=(root,name)=>[...root.querySelectorAll('.lb-nav button')].find(b=>b.textContent===name).click();
  const order=(root,list)=>(list?['Sort watchlist','Watchlist sort direction']:['Sort films','Sort direction']).map(label=>root.querySelector(`[aria-label="${label}"]`).value).join();
  const choose=(root,label,value)=>{const el=root.querySelector(`[aria-label="${label}"]`);el.value=value;el.dispatchEvent(new h.dom.window.Event('change'));};
  const films=['Alpha','Beta'].map((title,i)=>({title,year:2000+i,path:`/film/w-${i}/`,addedOrder:i}));h.plugin.data.watchlist={username:'reader_one',films};
  const first=h.render(),other=h.render();
  choose(first,'Sort films','title');choose(first,'Sort direction','asc');
  tab(other,'Watchlist');assert.equal(order(other,true),'added,desc');choose(other,'Sort watchlist','year');await settle();
  assert.equal(h.plugin.saved.settings.librarySort,'title','sorting one tab in another note leaves the other tab alone');
  const again=h.render();assert.equal(order(again),'title,asc');tab(again,'Watchlist');assert.equal(order(again,true),'year,desc');
  assert.equal(again.querySelector('.lb-watchlist .lb-film-title').textContent,'Beta');
  const pick=h.render('limit: 1');assert.equal(order(pick),'logged,desc');choose(pick,'Sort films','rating');await settle();assert.equal(h.plugin.settings.librarySort,'title');
  tab(again,'Library');[...again.querySelectorAll('button')].find(b=>b.textContent==='Reset').click();await settle();assert.equal(order(h.render()),'logged,desc');
});
test('a code block can show one view, search or number of films, and says what it does not understand',async()=>{
  const h=await loaded(),titles=root=>[...root.querySelectorAll('.lb-film-title')].map(el=>el.textContent);
  assert.deepEqual(titles(h.render('search: 4 stars or more\nlimit: 1')),['Alpha']);assert.deepEqual(titles(h.render('search: beta')),['Beta']);
  assert.equal(h.render('layout: grid').querySelectorAll('.lb-card').length,3);
  await h.plugin.saveSettings({showStats:false});const stats=h.render('Tab: Stats');assert.ok(stats.querySelector('.lb-stats-grid'),'works with the tab turned off');assert.ok(stats.classList.contains('lb-embed'));
  const wrong=h.render('tab: nope\nlimit: 0');assert.match(wrong.textContent,/Not understood: tab: nope, limit: 0/);assert.equal(wrong.classList.contains('lb-embed'),false);
  assert.equal(h.render().classList.contains('lb-embed'),false);
  let sent;h.plugin.showInLibrary=query=>{sent=query;};[...stats.querySelectorAll('.lb-chart-green .lb-hist-column')].at(-1).click();
  assert.equal(sent,'5 stars');assert.ok(stats.querySelector('.lb-stats-grid'),'the note keeps showing its stats');
});
test('names in the film window show your films with them, and rewatches are counted and searchable',async()=>{
  const h=await loaded();const [a,b]=['Alpha','Beta'].map(title=>h.plugin.data.films.find(f=>f.title===title));
  Object.assign(a,{directors:['Ann Lee'],actors:['A','B','C','D','E'],genres:['Drama'],watched:['2026-01-02','2025-01-02','2024-01-01']});b.directors=['Someone'];
  h.plugin.data.films=[...h.plugin.data.films];const root=h.render();
  rowOf(root,'Alpha').querySelector('button.lb-film-title').click();const content=h.app.modal.contentEl;assert.match(content.textContent,/Directed by Ann Lee.*3 timesWatched.*With A, B, C, D, EDrama/);
  [...content.querySelectorAll('a.lb-link')].find(a=>a.textContent==='Ann Lee').click();assert.equal(h.app.modal.closed,true);assert.equal(root.querySelector('input[type=search]').value,'director:"Ann Lee"');assert.equal(root.querySelectorAll('.lb-film').length,1);
  buttonOf(root,'Stats').click();assert.match(root.querySelector('.lb-overview').textContent,/1Rewatched/);assert.match(root.textContent,/Most watchedAlpha3 times/);
  assert.deepEqual(h.core.searchFilms(h.plugin.data.films,'rewatched').films.map(f=>f.title),['Alpha']);
});
test('the poster you chose on Letterboxd is used, kept, changed and forgotten along with your choice there',async()=>{
  const h=await loaded(),chosen=(id,film='alpha')=>`https://letterboxd.com/film/${film}/poster/std/${id}/230/`,image=id=>`https://a.ltrbxd.com/own-${id}-0-230-0-345-crop.jpg`;
  const page=id=>h.routes.set('https://letterboxd.com/reader_one/films/by/date/',{status:200,text:list([['beta','Beta',2021,4],['short','Short',1900,null]],3)+`<ul><li><div data-component-class="LazyPoster" data-item-link="/film/alpha/" data-item-name="Alpha (2020)"${id?` data-resolvable-poster-path='{"preferredAlternativePosterId":"${id}"}'`:''}></div></li></ul>`});
  const alpha=()=>h.plugin.data.films.find(f=>f.title==='Alpha'),shown=()=>rowOf(h.render(),'Alpha').querySelector('.lb-poster img').src,asked=url=>h.requests.filter(r=>r===url).length;
  page(121);assert.equal(await h.plugin.refresh(),true);assert.match(shown(),/example-/,'the usual poster shows while Letterboxd refuses');
  h.routes.set(chosen(121),{status:200,text:JSON.stringify({url:image(121)})});await h.plugin.refresh();assert.match(shown(),/own-121-/);
  const before=asked(chosen(121));await h.plugin.refresh();assert.equal(asked(chosen(121)),before,'a poster is only asked for once');assert.match(shown(),/own-121-/);
  h.routes.set(chosen(7),{status:200,text:JSON.stringify({url:'https://evil.example/x.jpg'})});page(7);await h.plugin.refresh();assert.match(shown(),/example-/,'only pictures from Letterboxd are used');
  page(121);h.plugin.data.films=h.plugin.data.films.map(f=>f.title==='Alpha'?{...f,posterId:'121',ownPoster:{id:'121',url:image(121)}}:f);assert.match(shown(),/own-121-/);await h.plugin.saveSettings({ownPosters:false});assert.match(shown(),/example-/);await h.plugin.saveSettings({ownPosters:true});
  page(null);await h.plugin.refresh();assert.equal(alpha().posterId,undefined);assert.equal(alpha().ownPoster,undefined);
});
test('the view and what sizes the wall can be set in the settings',async()=>{
  const h=await loaded();h.plugin.data.films=h.plugin.data.films.map(f=>({...f,average:f.title==='Alpha'?1:4.5}));const root=h.render(),area=title=>{const [,,rows,columns]=[...root.querySelectorAll('.lb-card')].find(c=>c.getAttribute('aria-label').startsWith(title)).style.gridArea.match(/\d+/g).map(Number);return rows*columns;};
  const pick=async(value)=>{h.plugin.openSettings();const select=[...h.app.modal.contentEl.querySelectorAll('select')].find(s=>[...s.options].some(o=>o.value===value));select.value=value;select.dispatchEvent(new h.dom.window.Event('change'));await settle();};
  await pick('wall');assert.ok(area('Alpha')>area('Beta'));await pick('average');assert.ok(area('Alpha')<area('Beta'));
  await pick('list');assert.ok(root.querySelector('.lb-film'));assert.equal(root.querySelector('.lb-wall'),null);
});
test('the film window shows the backdrop, loads a missing one once, and works without pictures',async()=>{
  const h=await loaded(),url='https://letterboxd.com/film/alpha/',alpha=()=>h.plugin.data.films.find(f=>f.title==='Alpha'),asked=()=>h.requests.filter(r=>r===url).length;
  const open=async()=>{const root=h.render();rowOf(root,'Alpha').querySelector('button.lb-film-title').click();await settle();return h.app.modal.contentEl;};
  assert.equal(alpha().backdrop,null);const none=asked();assert.equal((await open()).querySelectorAll('.lb-backdrop img').length,1,'the blurred poster stays');assert.equal(asked(),none,'a film known to have none is not asked for again');
  const saved=alpha();delete saved.backdrop;const page=metadata(90);h.routes.set(url,{status:200,text:`${page.text}<div data-backdrop="https://a.ltrbxd.com/wide-1200-675-crop.jpg?v=1&amp;b=2"></div>`});
  assert.equal((await open()).querySelector('.lb-backdrop img:last-child').src,'https://a.ltrbxd.com/wide-1200-675-crop.jpg?v=1&b=2');await h.plugin.saveQueue;assert.equal(asked(),none+1);
  assert.deepEqual([...(await open()).querySelectorAll('a[target=_blank]')].map(a=>a.href),Array(4).fill(url),'poster, title, average and button open the film on Letterboxd');assert.equal(asked(),none+1);assert.match(alpha().backdrop,/wide-/);
  await h.plugin.saveSettings({showBackdrops:false});const calm=await open();assert.equal(calm.querySelector('.lb-backdrop'),null);assert.equal(calm.querySelectorAll('.lb-hero-poster img').length,1);
  await h.plugin.saveSettings({showPosters:false});const plain=await open();assert.equal(plain.querySelectorAll('img').length,0);assert.match(plain.textContent,/Your rating/);
});
test('film notes can link people and keep their poster offline, and fall back to the online poster',async()=>{
  const h=await loaded(),alpha=h.plugin.data.films.find(f=>f.title==='Alpha'),beta=h.plugin.data.films.find(f=>f.title==='Beta');Object.assign(alpha,{directors:['Ann [A] Lee'],actors:['Bo']});
  await h.plugin.saveSettings({linkPeople:true,savePosters:true});h.app.vault.createBinary=async(p,data)=>{h.files.set(p,data);};
  h.routes.set('https://a.ltrbxd.com/example-0-600-0-900-crop.jpg',{status:200,arrayBuffer:'jpg'});await h.plugin.openFilmNote(alpha);
  const note=h.files.get('Film notes/Alpha (2020).md');assert.match(note,/directors:\n  - "\[\[Ann A Lee\]\]"\ncast:\n  - "\[\[Bo\]\]"/);
  assert.match(note,/cover: "\[\[Film notes\/Posters\/Alpha \(2020\)\.jpg\]\]"\n---\n\n!\[\[Film notes\/Posters\/Alpha \(2020\)\.jpg\|230\]\]/);assert.equal(h.files.get('Film notes/Posters/Alpha (2020).jpg'),'jpg');
  h.routes.delete('https://a.ltrbxd.com/example-0-600-0-900-crop.jpg');await h.plugin.openFilmNote(beta);assert.match(h.files.get('Film notes/Beta (2021).md'),/!\[Poster\|230\]\(https:/);
});
test('the film shelf is made once, followed when moved, and hidden where Obsidian has no bases',async()=>{
  const h=await loaded(),path='Film notes/Film shelf.base';await h.plugin.openShelf();assert.equal(h.app.openedFile,path);assert.match(h.files.get(path),/image: note\.cover/);
  h.files.set(path,'mine');await h.plugin.openShelf();assert.equal(h.files.get(path),'mine');
  h.files.set('Shelf.base','mine');h.files.delete(path);for(const handler of h.app.vault.handlers.rename)handler({path:'Shelf.base'},path);await settle();
  await h.plugin.openShelf();assert.equal(h.app.openedFile,'Shelf.base');assert.equal(h.files.has(path),false);
  h.app.bases=false;h.plugin.openSettings();assert.equal(buttonOf(h.app.modal.contentEl,'Open shelf'),undefined);
});
test('film note names and folders are safe on every device',()=>{
  const {core}=harness();
  assert.equal(core.noteName({title:'...And Justice?',year:null}),'And Justice');assert.equal(core.noteName({title:'???',year:1999}),'Untitled film (1999)');
  assert.equal(core.noteName({title:'[REC]²: #1 | x^2',year:2009}),'REC² - 1 - x2 (2009)');
  assert.equal(core.validFolder(' /Films\\Notes/ '),'Films/Notes');assert.equal(core.validFolder(''),'');
  for(const bad of ['../out','.obsidian','C:/films'])assert.throws(()=>core.validFolder(bad),/inside your vault/);
});
const LISTS='.obsidian/letterboxd-library-history.json';
test('lists synced from another device during a refresh are kept, and the next refresh works',async()=>{
  const h=await loaded(),synced=JSON.parse(JSON.stringify(h.plugin.saved));synced.films[0].reviews=[{id:'phone',text:'From my phone',source:'export'}];
  const url='https://letterboxd.com/reader_one/films/by/date/',page=h.routes.get(url);
  h.routes.set(url,async()=>{h.plugin.saved=synced;await h.plugin.onExternalSettingsChange();return page;});
  assert.equal(await h.plugin.refresh(),false);assert.match(h.notices.at(-1),/changed on another device/);assert.match(JSON.stringify(h.plugin.saved),/From my phone/);
  h.routes.set(url,page);assert.equal(await h.plugin.refresh(),true);assert.match(JSON.stringify(h.plugin.saved),/From my phone/);
});
test('a damaged list history is set aside instead of blocking refreshes',async()=>{
  const h=await loaded();h.files.set(LISTS,'[{"films":');
  assert.equal(await h.plugin.refresh(),true);assert.equal(await h.plugin.refresh(),true);
  assert.equal(h.files.get(LISTS.replace('.json','-damaged.json')),'[{"films":');assert.equal(JSON.parse(h.files.get(LISTS))[0].films.length,3);
});
test('starting up leaves an existing list history alone',async()=>{
  const h=await loaded(),before=h.files.get(LISTS);h.app.vault.adapter.process=async()=>{throw new Error('should not rewrite');};
  await h.plugin.onload();assert.equal(h.files.get(LISTS),before);assert.doesNotMatch(h.notices.at(-1) || '',/history/);
});
test('the first refresh after a restart keeps the date of the saved list and writes the history once',async()=>{
  const h=await loaded(),history=JSON.parse(h.files.get(LISTS)),process=h.app.vault.adapter.process;let writes=0;
  history[0].savedAt='2020-01-01T00:00:00.000Z';h.files.set(LISTS,JSON.stringify(history));h.plugin.backedUpData=undefined;
  h.app.vault.adapter.process=(path,change)=>process(path,raw=>{const next=change(raw);if(next!==raw)writes++;return next;});
  h.routes.set('https://letterboxd.com/reader_one/films/by/date/',{status:200,text:list([['alpha','Alpha',2020,5]],1)});
  assert.equal(await h.plugin.refresh(),true);
  const after=JSON.parse(h.files.get(LISTS));assert.equal(writes,1);assert.equal(after[0].films.length,1);assert.equal(after[1].films.length,3);assert.equal(after[1].savedAt,'2020-01-01T00:00:00.000Z');
});
test('statistics are counted once per list and again after a refresh',async()=>{
  const h=await loaded();const facts=root=>[...root.querySelectorAll('.lb-overview .lb-fact-value')].map(el=>el.textContent);
  const root=h.render();[...root.querySelectorAll('.lb-nav button')].find(b=>b.textContent==='Stats').click();
  assert.equal(facts(root)[0],'3');
  h.routes.set('https://letterboxd.com/reader_one/films/by/date/',{status:200,text:list([['alpha','Alpha',2020,5]],1)});
  assert.equal(await h.plugin.refresh(),true);assert.equal(facts(root)[0],'1');
});
const LIST_URL='https://letterboxd.com/reader_one/films/by/date/',WATCH_URL='https://letterboxd.com/reader_one/watchlist/';
const many=(from,count,name='film')=>Array.from({length:count},(_,i)=>[`${name}-${from+i}`,`${name} ${from+i}`,2020,4]);
const next=(url,page)=>`${url.replace('https://letterboxd.com','')}page/${page}/`;
test('an unchanged watchlist is read from its first page, and in full after a change or a week',async()=>{
  const h=await loaded(),films=many(0,4,'later'),pages=list=>{h.routes.set(WATCH_URL,{status:200,text:watchlistPage(list.slice(0,2),list.length,next(WATCH_URL,2))});h.routes.set(`${WATCH_URL}page/2/`,{status:200,text:watchlistPage(list.slice(2),list.length)});};
  const read=async()=>{h.requests.length=0;assert.equal(await h.plugin.refresh(),true);return h.requests.filter(url=>url.startsWith(WATCH_URL)).length;};
  for(const [slug] of films)h.routes.set(`https://letterboxd.com/film/${slug}/`,metadata(90));
  pages(films);assert.equal(await read(),2);const content=()=>JSON.stringify(h.plugin.activeWatchlist().map(film=>Object.entries(film).sort())),before=content();
  assert.equal(await read(),1);assert.equal(content(),before);
  pages(films.slice(0,3));assert.equal(await read(),2,'a removed film');assert.equal(h.plugin.activeWatchlist().length,3);
  pages([films[3],...films.slice(0,2)]);assert.equal(await read(),2,'one added and one removed');assert.equal(h.plugin.activeWatchlist()[0].title,'later 3');
  h.plugin.data.watchlist.fullSync=new Date(Date.now()-8*86400000).toISOString();assert.equal(await read(),2,'a week later');
});
test('a watched film brings its details along from the watchlist',async()=>{
  const h=await loaded();h.routes.set('https://letterboxd.com/film/later-0/',metadata(77));h.routes.set(WATCH_URL,{status:200,text:watchlistPage(many(0,1,'later'),1)});
  assert.equal(await h.plugin.refresh(),true);h.requests.length=0;
  h.routes.set(WATCH_URL,{status:200,text:watchlistPage([],0)});h.routes.set(LIST_URL,{status:200,text:list(many(0,1,'later'),1)});
  assert.equal(await h.plugin.refresh(),true);assert.equal(h.plugin.activeFilms()[0].runtime,77);assert.ok(!h.requests.includes('https://letterboxd.com/film/later-0/'));
});
test('details already loaded are kept when Obsidian closes during a long refresh',async()=>{
  const h=harness();await h.plugin.onload();await h.plugin.saveSettings({username:'reader_one'});
  const films=many(0,260);h.routes.set(LIST_URL,{status:200,text:list(films,260)});let asked=0;
  for(const [slug] of films)h.routes.set(`https://letterboxd.com/film/${slug}/`,()=>{if(++asked===230)h.plugin.onunload();return metadata(90);});
  await h.plugin.refresh();
  const saved=h.plugin.saved.films;assert.equal(saved.length,260);assert.ok(saved.filter(film=>film.metadataAt).length>=200);
  assert.equal(JSON.parse(h.files.get(LISTS)).length,1,'the history is not rewritten for details');
});
test('a request to slow down stops details until a later refresh',async()=>{
  const h=await loaded(),films=many(0,40);h.routes.set(LIST_URL,{status:200,text:list(films,40)});
  for(const [slug] of films)h.routes.set(`https://letterboxd.com/film/${slug}/`,{status:429,text:'',headers:{'retry-after':'120'}});
  h.requests.length=0;assert.equal(await h.plugin.refresh(),true);
  assert.ok(h.requests.filter(url=>url.includes('/film/')).length<=6);assert.equal(h.plugin.activeFilms().length,40);
  for(const [slug] of films)h.routes.set(`https://letterboxd.com/film/${slug}/`,metadata(90));
  h.plugin.quietUntil=0;assert.equal(await h.plugin.refresh(),true);assert.ok(h.plugin.activeFilms().every(film=>film.runtime===90));
});
test('one film page that is out of order does not stop the details of the others',async()=>{
  const h=await loaded(),films=many(0,40);h.routes.set(LIST_URL,{status:200,text:list(films,40)});
  for(const [slug] of films)h.routes.set(`https://letterboxd.com/film/${slug}/`,metadata(90));
  h.routes.set('https://letterboxd.com/film/film-3/',{status:503,text:''});
  assert.equal(await h.plugin.refresh(),true);assert.equal(h.plugin.activeFilms().filter(film=>film.runtime===90).length,39);
});
test('a username changed during a refresh never gets the films of the previous one',async()=>{
  const h=await loaded(),before=JSON.stringify(h.plugin.saved.films),answer=h.routes.get(LIST_URL);
  h.routes.set(LIST_URL,async()=>{await h.plugin.saveSettings({username:'reader_two'});return {...answer,text:list([['alpha','Alpha',2020,1]],1)};});
  assert.equal(await h.plugin.refresh(),false);assert.match(h.notices.at(-1),/username changed/);
  assert.equal(h.plugin.settings.username,'reader_two');assert.equal(h.plugin.saved.username,'reader_one');assert.equal(JSON.stringify(h.plugin.saved.films),before);
});
test('details are asked for again after a month for recent films and three months for older ones, on the watchlist too',async()=>{
  const h=await loaded(),year=new Date().getFullYear(),ago=days=>new Date(Date.now()-days*86400000).toISOString();
  h.routes.set(WATCH_URL,{status:200,text:watchlistPage([['soon','Soon',year,null],['classic','Classic',1950,null]],2)});
  for(const slug of ['soon','classic'])h.routes.set(`https://letterboxd.com/film/${slug}/`,metadata(90));
  assert.equal(await h.plugin.refresh(),true);
  const asked=async days=>{for(const film of [...h.plugin.data.films,...h.plugin.data.watchlist.films])film.metadataAt=ago(film.title==='Soon'||film.title==='Classic' ? days : 1);h.requests.length=0;assert.equal(await h.plugin.refresh(),true);return h.requests.filter(url=>url.includes('/film/')).map(url=>url.split('/')[4]).sort();};
  assert.deepEqual(await asked(20),[]);assert.deepEqual(await asked(40),['soon']);assert.deepEqual(await asked(100),['classic','soon']);
});
test('an import shows details while they load and keeps them when Obsidian closes',async()=>{
  const h=harness();await h.plugin.onload();await h.plugin.saveSettings({username:'reader_one'});
  const films=many(0,150),csv=['Date,Name,Year,Letterboxd URI',...films.map(([,title],i)=>`2026-01-01,${title},2020,https://boxd.it/a${i}`)].join('\n');let asked=0;
  for(let i=0;i<films.length;i++)h.routes.set(`https://boxd.it/a${i}`,()=>{if(++asked===130)h.plugin.onunload();return metadata(90);});
  await h.plugin.importFile({name:'watched.csv',size:csv.length,text:async()=>csv});
  assert.equal(h.plugin.saved.films.length,150);assert.ok(h.plugin.saved.films.filter(film=>film.metadataAt).length>=100);
});
test('opening a film twice asks for its backdrop once',async()=>{
  const h=await loaded(),film=h.plugin.activeFilms()[0];delete film.backdrop;h.requests.length=0;
  await Promise.all([h.plugin.backdrop(film),h.plugin.backdrop(film)]);assert.equal(h.requests.length,1);
  await h.plugin.saveQueue;assert.equal(h.plugin.saved.films.find(one=>one.path===film.path).backdrop,null);
});
test('when one page of the list fails, the pages that loaded are not asked for again',async()=>{
  const h=await loaded(),films=many(0,10);let failed=false;
  for(const [slug] of films)h.routes.set(`https://letterboxd.com/film/${slug}/`,metadata(90));
  for(let page=1;page<=5;page++) {
    const answer={status:200,text:list(films.slice(page*2-2,page*2),10,page<5 ? next(LIST_URL,page+1) : undefined)};
    h.routes.set(page===1 ? LIST_URL : `${LIST_URL}page/${page}/`,page===3 ? ()=>{if(failed)return answer;failed=true;return {status:500,text:''};} : answer);
  }
  h.requests.length=0;assert.equal(await h.plugin.refresh(),true);assert.equal(h.plugin.activeFilms().length,10);
  assert.equal(h.requests.filter(url=>url.startsWith(LIST_URL)).length,6);
});
test('large libraries wait for a pause in typing before redrawing',async()=>{
  const h=await loaded();h.plugin.data.films=Array.from({length:2000},(_,i)=>({title:`Film ${i}`,year:2020,path:`/film/film-${i}/`,loggedDate:'2026-01-01'}));
  const root=h.render(),search=root.querySelector('input[type=search]'),count=()=>root.querySelector('.lb-result-count').textContent;search.dispatchEvent(new h.dom.window.Event('focus'));
  for(const value of ['Film 19','Film 1999']){search.value=value;search.dispatchEvent(new h.dom.window.Event('input'));}
  assert.equal(count(),'2000 films');await new Promise(done=>setTimeout(done,180));assert.equal(count(),'1 film');
});
test('a request that never answers does not block refreshing for good',async()=>{
  const h=await loaded();h.app.requestTimeout=5;h.routes.set('https://letterboxd.com/reader_one/films/by/date/',()=>new Promise(()=>{}));
  assert.equal(await h.plugin.refresh(),false);assert.match(h.notices.at(-1),/did not respond/);assert.equal(h.plugin.syncing,false);
});
test('a film window keeps working after the library behind it is redrawn',async()=>{
  const h=await loaded();await h.plugin.saveSettings({privateDiary:true,layout:'grid'});const root=h.render();
  root.querySelector('.lb-card').click();const content=h.app.modal.contentEl;h.plugin.redraw();
  content.querySelector('textarea').value='Once';buttonOf(content,'Save').click();await settle();
  assert.equal(content.querySelector('.lb-review-text').textContent,'Once');assert.equal(content.querySelector('textarea'),null);
  assert.match(root.querySelector('.lb-card').getAttribute('aria-label'),/in your private diary$/);
  h.app.modal.onClose();assert.equal([...h.plugin.blocks][0].windows.size,0);
});
test('film notes use an existing folder whose capitals differ, and films sharing a title keep separate notes',async()=>{
  const h=await loaded(),{vault}=h.app;h.files.set('Film Notes',null);const exists=vault.adapter.exists;
  vault.adapter.exists=async p=>await exists(p) || [...h.files.keys()].some(key=>key.toLowerCase()===p.toLowerCase());
  vault.createFolder=async()=>{throw new Error('Folder already exists.');};
  const home=id=>({title:'Home',year:2020,path:`https://boxd.it/${id}`});
  assert.equal(await h.plugin.openFilmNote(home('aaa')),true);assert.equal(h.app.openedFile,'Film Notes/Home (2020).md');changed(h,h.app.openedFile);
  assert.equal(await h.plugin.openFilmNote(home('bbb')),true);assert.equal(h.app.openedFile,'Film Notes/Home (2020) 2.md');
  assert.equal(h.plugin.filmNote({title:'Home',year:2020,path:'/film/home/'}).path,'Film Notes/Home (2020).md','a film page still finds the note made from its short link');
});
test('saving a new username loads its films, and an unknown one is explained',async()=>{
  const h=harness();await h.plugin.onload();setupRoutes(h);h.plugin.openSettings();
  const name=value=>{const el=h.app.modal.contentEl,input=el.querySelector('input');input.value=value;input.dispatchEvent(new h.dom.window.Event('change'));buttonOf(el,'Save').click();};
  name('reader_one');for(let i=0;i<20;i++)await settle();assert.equal(h.plugin.activeFilms().length,3);
  h.routes.set('https://letterboxd.com/nobody_here/films/by/date/',{status:404,text:''});name('nobody_here');for(let i=0;i<20;i++)await settle();
  assert.match(h.plugin.error,/No Letterboxd profile found for @nobody_here/);
});
test('the poster wall is the default layout',async()=>{
  const h=harness();h.plugin.saved=null;await h.plugin.onload();assert.equal(h.plugin.settings.layout,'wall');
});
test('grid view shows posters in both tabs, opens a film and is remembered',async()=>{
  const h=await loaded();await h.plugin.saveSettings({privateDiary:true});const root=h.render();
  root.querySelector('[aria-label="Grid view"]').click();await settle();
  assert.equal(h.plugin.saved.settings.layout,'grid');assert.equal(root.querySelectorAll('.lb-card').length,3);assert.equal(root.querySelectorAll('.lb-film').length,0);
  assert.match(root.querySelector('.lb-card img').getAttribute('src'),/-0-150-0-225-crop/);assert.equal(root.querySelector('[aria-label="Grid view"]').getAttribute('aria-pressed'),'true');
  root.querySelector('.lb-card').click();const modal=h.app.modal.contentEl;
  assert.match(h.app.modal.titleEl.textContent,/^Alpha \(2020\)$/);assert.match(modal.textContent,/View on Letterboxd/);const diary=modal.querySelector('.lb-diary');assert.equal(diary.open,true);
  const input=diary.querySelector('textarea');input.value='From the grid';buttonOf(diary,'Save').click();await settle();
  assert.equal(diary.querySelector('.lb-review-text').textContent,'From the grid');
  assert.deepEqual([...root.querySelectorAll('.lb-card-icon[title="In your private diary"]')].map(icon=>icon.hidden),[false,true,true]);
  h.plugin.data.watchlist={username:'reader_one',films:[{title:'Later',year:2022,path:'/film/later/',average:3.5,addedOrder:0}]};
  buttonOf(root,'Watchlist').click();assert.equal(root.querySelector('a.lb-card').getAttribute('href'),'https://letterboxd.com/film/later/');
  root.querySelector('[aria-label="List view"]').click();await settle();assert.equal(root.querySelectorAll('.lb-watchlist .lb-film').length,1);
});
test('wall captions are made once, when a poster is pointed at or reached with the keyboard',async()=>{
  const h=await loaded(),root=h.render('layout: wall'),card=root.querySelector('.lb-wall > .lb-card'),window=h.document.defaultView;
  assert.equal(root.querySelector('.lb-wall .lb-card-title'),null);assert.ok(card.getAttribute('aria-label'));
  card.dispatchEvent(new window.Event('pointerenter'));card.dispatchEvent(new window.Event('focusin',{bubbles:true}));card.dispatchEvent(new window.Event('pointerenter'));
  assert.equal(root.querySelectorAll('.lb-wall .lb-card-title').length,1);assert.equal(card.querySelectorAll('.lb-card-meta').length,1);
  assert.equal(card.querySelector('.lb-card-title').textContent,card.querySelector('.lb-card-poster > span').textContent);
});
test('a refresh that changes nothing does not write the list history, and a new rating does',async()=>{
  const h=await loaded(),process=h.app.vault.adapter.process;let writes=0;
  h.app.vault.adapter.process=async(path,change)=>process.call(h.app.vault.adapter,path,raw=>{const next=change(raw);if(path===LISTS&&next!==raw)writes++;return next;});
  const later=change=>h.plugin.saveLists({...h.plugin.data,lastSync:new Date(Date.now()+60000).toISOString(),films:h.plugin.data.films.map((film,i)=>({...film,...(i===0?change:{})}))});
  await later({});await later({});assert.equal(writes,0);
  await later({rating:0.5});assert.equal(writes,1);assert.equal(JSON.parse(h.files.get(LISTS))[0].films[0].rating,0.5);
});
test('the wall sizes posters by your rating, and the watchlist by the average',async()=>{
  const h=await loaded();h.plugin.data.films=[5,4.5,4,2,null].map((rating,i)=>({title:`Film ${i}`,year:2020,path:`/film/film-${i}/`,poster:'https://a.ltrbxd.com/x-0-70-0-105-crop.jpg',rating,average:5}));
  const root=h.render();root.querySelector('[aria-label^="Poster wall"]').click();await settle();
  assert.equal(h.plugin.saved.settings.layout,'wall');assert.equal(root.querySelectorAll('.lb-wall > .lb-card').length,5);
  const span=(name)=>Number([...root.querySelectorAll('.lb-wall > *')].find(card=>card.querySelector('.lb-card-poster > span').textContent===name).style.gridArea.match(/span (\d+)$/)[1]);
  const spans=[0,1,2,4,3].map(i=>span(`Film ${i}`));assert.deepEqual([...spans].sort((a,b)=>b-a),spans);assert.equal(new Set(spans).size,5);assert.ok(root.querySelector('.lb-card-small'));
  h.plugin.data.watchlist={username:'reader_one',films:[3,4.5].map((average,i)=>({title:`Later ${i}`,year:2022,path:`/film/later-${i}/`,average,addedOrder:i}))};
  buttonOf(root,'Watchlist').click();assert.ok(span('Later 1')>span('Later 0'));assert.equal(root.querySelectorAll('.lb-card-wrap').length,2);
  assert.equal(h.render('layout: wall').querySelectorAll('.lb-wall').length,1);
});
test('Live Preview controls do not send mouse or typing events to the note editor',async()=>{
  const h=await loaded();h.plugin.data.films[0].reviews=[{id:'one',text:'Review',source:'export'}];
  const root=h.render(),editor=h.document.createElement('div');root.parentNode.replaceChild(editor,root);editor.append(root);
  let mouseEvents=0,typingEvents=0,shortcuts=0;
  editor.addEventListener('mousedown',()=>mouseEvents++);editor.addEventListener('keydown',event=>{if(event.metaKey)shortcuts++;else typingEvents++;});
  const input=root.querySelector('input');input.dispatchEvent(new h.dom.window.MouseEvent('mousedown',{bubbles:true}));input.dispatchEvent(new h.dom.window.KeyboardEvent('keydown',{key:'a',bubbles:true}));
  assert.equal(mouseEvents,0);assert.equal(typingEvents,0);assert.equal(root.getAttribute('contenteditable'),'false');
  input.dispatchEvent(new h.dom.window.KeyboardEvent('keydown',{key:'p',metaKey:true,bubbles:true}));assert.equal(shortcuts,1);
  const details=root.querySelector('details');details.querySelector('summary').click();assert.equal(details.open,true);
});

test('pagination defaults to 50, navigates without duplicates, resets filters and never limits copy or export',async()=>{
  const h=await loaded();
  h.plugin.data.films=Array.from({length:123},(_,i)=>({title:`Film ${String(i+1).padStart(3,'0')}`,year:2020,path:`/film/film-${i}/`,runtime:i%2 ? 15 : 90,loggedDate:'2026-01-01'}));
  h.plugin.settings.refreshBeforeCopy=false;
  const root=h.render(),get=label=>root.querySelector(`[aria-label="${label}"]`);
  assert.equal(root.querySelectorAll('.lb-film').length,50);assert.equal(get('Films per page').value,'50');
  assert.equal(get('Previous page').disabled,true);assert.equal(get('Next page').disabled,false);
  const titles=()=>[...root.querySelectorAll('.lb-film-title')].map(el=>el.textContent);
  const first=titles();get('Next page').click();const second=titles();
  assert.equal(second.length,50);assert.equal(first.some(title=>second.includes(title)),false);
  get('Next page').click();assert.equal(titles().length,23);assert.equal(get('Next page').disabled,true);
  assert.match(root.querySelector('.lb-page-range').textContent,/101–123 of 123/);
  get('Go to page').value='0';get('Go to page').dispatchEvent(new h.dom.window.Event('change'));assert.deepEqual(titles(),first);
  get('Next page').click();get('Search films').value='123';get('Search films').dispatchEvent(new h.dom.window.Event('input'));
  assert.deepEqual(titles(),['Film 123']);assert.equal(root.querySelector('.lb-pagination').hidden,true);
  await h.plugin.copyFilms('all');assert.equal(h.copies.at(-1).split('\n').filter(line=>line && !line.endsWith(':')).length,123);
  const exported=await h.plugin.exportLibrary();assert.equal(h.files.get(exported).trim().split('\n').length,124);
  [...root.querySelectorAll('button')].find(el=>el.textContent==='Reset').click();
  get('Films per page').value='25';get('Films per page').dispatchEvent(new h.dom.window.Event('change'));await h.plugin.saveQueue;
  assert.equal(titles().length,25);assert.equal(h.plugin.saved.settings.pageSize,25);
  get('Go to page').value='4';get('Go to page').dispatchEvent(new h.dom.window.Event('change'));assert.equal(titles().length,23);
  get('Films per page').value='0';get('Films per page').dispatchEvent(new h.dom.window.Event('change'));await h.plugin.saveQueue;
  assert.equal(titles().length,123);assert.equal(root.querySelector('.lb-page-navigation').hidden,true);
  await h.plugin.saveSettings({pageSize:100});assert.equal(titles().length,100);get('Next page').click();assert.equal(titles().length,23);
  h.plugin.data.films=h.plugin.data.films.slice(0,10);h.plugin.redraw();assert.equal(titles().length,10);assert.equal(root.querySelector('.lb-pagination').hidden,true);
});

test('mobile opens and reuses a main-workspace library without touching the desktop sidebar',async()=>{
  const h=harness({mobile:true});await h.plugin.onload();
  let state,created=0,revealed;const leaf={setViewState:async value=>{state=value;}};
  h.app.workspace.getLeavesOfType=()=>created ? [leaf] : [];
  h.app.workspace.getLeaf=newLeaf=>{assert.equal(newLeaf,true);created++;return leaf;};
  h.app.workspace.revealLeaf=async value=>{revealed=value;};
  h.app.workspace.ensureSideLeaf=()=>{throw Error('Desktop sidebar should not open on mobile');};
  await h.plugin.openView();await h.plugin.openView();
  assert.equal(created,1);assert.equal(state.type,'letterboxd-library-view');assert.equal(revealed,leaf);
  h.plugin.openSettings();assert.match(h.app.modal.contentEl.textContent,/Open library/);assert.doesNotMatch(h.app.modal.contentEl.textContent,/Open side panel/);
});

test('mobile ZIP import handles compressed UTF-8 exports without Node runtime modules and rejects damaged archives',async()=>{
  const h=harness({mobile:true});await h.plugin.onload();
  const {zipSync,strToU8}=require('fflate');
  const zip=zipSync({'watched.csv':strToU8('Date,Name,Year,Letterboxd URI\n2026-10-28,Cléo from 5 to 7,1962,https://boxd.it/Ab1\n'),'profile.csv':strToU8('Username\nreader_one\n')});
  assert.equal(h.core.exportData(zip.buffer).films[0].title,'Cléo from 5 to 7');
  assert.equal(h.core.exportData(zip).username,'reader_one');
  const damaged=zip.slice();damaged[damaged.length-1]^=255;assert.throws(()=>h.core.exportData(damaged));
  const badCrc=zip.slice();const directory=badCrc.findIndex((v,i)=>v===0x50 && badCrc[i+1]===0x4b && badCrc[i+2]===1 && badCrc[i+3]===2);badCrc[directory+16]^=255;
  assert.throws(()=>h.core.exportData(badCrc),/Damaged export ZIP/);
  const oversized=zip.slice();new DataView(oversized.buffer).setUint32(directory+24,11*1024*1024,true);assert.throws(()=>h.core.exportData(oversized),/too large/);
  h.plugin.metadata=async()=>({runtime:90,average:4,releaseDate:'1962-04-11'});
  await h.plugin.importFile({name:'export.zip',size:zip.length,arrayBuffer:async()=>zip.buffer});
  assert.equal(h.plugin.activeFilms().length,1);assert.equal(h.plugin.activeFilms()[0].title,'Cléo from 5 to 7');
  const root=h.render();assert.equal(root.querySelectorAll('.lb-film').length,1);
  h.plugin.settings.refreshBeforeCopy=false;await h.plugin.copyFilms('all');assert.equal(h.copies.at(-1),'UNRATED:\n\nCléo from 5 to 7 (1962)');
  assert.ok(await h.plugin.exportLibrary());
});

test('mobile public refresh and attached file picker use browser APIs and keep all copy groups complete',async()=>{
  const h=harness({mobile:true});await h.plugin.onload();await h.plugin.saveSettings({username:'reader_one'});setupRoutes(h);
  assert.equal(await h.plugin.refresh(),true);assert.equal(h.plugin.activeFilms().length,3);
  for(const [group,count] of [['all',3],['movie',2],['short',1]]){await h.plugin.copyFilms(group);assert.equal(h.copies.at(-1).split('\n').filter(line=>line && !line.endsWith(':')).length,count);}
  h.plugin.chooseImport();const input=h.document.querySelector('input[type=file]');assert.ok(input);assert.match(input.accept,/application\/zip/);
  input.dispatchEvent(new h.dom.window.Event('cancel'));assert.equal(input.isConnected,false);
  h.plugin.chooseImport();h.plugin.onunload();assert.equal(h.document.querySelector('input[type=file]'),null);
});
test('refreshing after an import keeps imported reviews, log dates and details',async()=>{
  const h=harness();await h.plugin.onload();await h.plugin.saveSettings({username:'reader_two'});
  h.routes.set('https://boxd.it/A1',metadata(90));h.routes.set('https://boxd.it/B2',metadata(80));
  const zip=reviewFixture();await h.plugin.importFile({name:'export.zip',size:zip.length,arrayBuffer:async()=>zip});
  h.routes.set('https://letterboxd.com/reader_two/films/by/date/',{status:200,text:list([['beta','Beta',2021,4],['alpha','Alpha',2020,5]],2)});
  h.requests.length=0;assert.equal(await h.plugin.refresh(),true);
  const alpha=h.plugin.activeFilms().find(f=>f.title==='Alpha');
  assert.equal(alpha.path,'/film/alpha/');assert.equal(alpha.reviews.length,2);assert.equal(alpha.loggedDate,'2026-01-01');assert.equal(alpha.rating,5);assert.equal(alpha.runtime,90);
  assert.equal(h.requests.filter(u=>u.includes('/film/')).length,0,'details are not fetched twice');
});
test('films sharing a title and year are never matched to each other by name',async()=>{
  const h=harness();await h.plugin.onload();await h.plugin.saveSettings({username:'reader_two'});
  const csv='Date,Name,Year,Letterboxd URI\n2026-01-01,Twin,2020,https://boxd.it/T1\n2026-02-01,Twin,2020,https://boxd.it/T2\n';
  const load=()=>h.plugin.importFile({name:'watched.csv',size:csv.length,text:async()=>csv});
  await load();h.plugin.data.films[0].reviews=[{id:'x',text:'Mine',date:'2026-01-01'}];
  await load();assert.equal(h.plugin.activeFilms().length,2);
  h.routes.set('https://letterboxd.com/reader_two/films/by/date/',{status:200,text:list([['twin','Twin',2020,4],['twin-1','Twin',2020,5]],2)});
  await h.plugin.refresh();assert.equal(h.plugin.activeFilms().length,2);assert.ok(h.plugin.activeFilms().every(f=>!f.reviews.length));
});
test('importing an older export keeps newer log dates and reviews',async()=>{
  const h=await loaded();const alpha=()=>h.plugin.activeFilms().find(f=>f.title==='Alpha');
  alpha().reviews=[{id:'new',url:'https://letterboxd.com/reader_one/film/alpha/',text:'Written after the export',date:'2026-10-28',source:'rss'}];
  const zip=exportZip({'watched.csv':'Date,Name,Year,Letterboxd URI\n2019-05-05,Alpha,2020,https://boxd.it/A1\n','reviews.csv':'Date,Name,Year,Letterboxd URI,Rating,Review,Watched Date\n2019-05-05,Alpha,2020,https://boxd.it/rev,4,Old review,2019-05-05\n'});
  await h.plugin.importFile({name:'export.zip',size:zip.length,arrayBuffer:async()=>zip});
  assert.equal(h.plugin.error,'');assert.equal(alpha().loggedDate.slice(0,10),'2026-10-28');assert.equal(alpha().reviews.map(r=>r.text).join('|'),'Written after the export|Old review');
});
test('a first refresh shows the list before details load and stops asking once Letterboxd blocks it',async()=>{
  const h=harness();await h.plugin.onload();await h.plugin.saveSettings({username:'reader_one'});const root=h.render();
  const items=Array.from({length:200},(_,i)=>[`film-${i}`,`Film ${i}`,2000,3]);
  h.routes.set('https://letterboxd.com/reader_one/films/by/date/',{status:200,text:list(items,200)});
  let shown=null,saved=null;h.routes.set('https://letterboxd.com/film/film-0/',()=>{shown=root.querySelectorAll('.lb-card,.lb-film').length;saved=h.plugin.saved.films.length;return {status:403,text:''};});
  h.requests.length=0;assert.equal(await h.plugin.refresh(),true);
  assert.equal(shown,50);assert.equal(saved,200);assert.ok(h.requests.filter(u=>u.includes('/film/')).length<20);assert.match(h.notices.at(-1),/200 without film details/);
  for(const [slug] of items)h.routes.set(`https://letterboxd.com/film/${slug}/`,metadata(20));
  assert.equal(await h.plugin.refresh(),true);assert.equal(h.core.stats(h.plugin.activeFilms()).shorts,200,'the next refresh picks up where it stopped');
});
test('a redraw keeps the search field focused with its cursor',async()=>{
  const h=await loaded(),root=h.render(),search=()=>root.querySelector('input[type=search]');
  search().focus();search().value='Alp';search().dispatchEvent(new h.dom.window.Event('input'));search().setSelectionRange(1,2);
  h.plugin.redraw();assert.equal(h.document.activeElement,search());assert.equal(search().value,'Alp');assert.equal(search().selectionStart,1);assert.equal(search().selectionEnd,2);
});
test('settings and lists changed by another device replace the copy in memory',async()=>{
  const h=await loaded(),root=h.render();
  h.plugin.saved={...h.plugin.saved,films:h.plugin.saved.films.slice(0,1),settings:{...h.plugin.saved.settings,pageSize:25}};
  await h.plugin.onExternalSettingsChange();assert.equal(root.querySelectorAll('.lb-film').length,1);
  await h.plugin.saveSettings({showPosters:false});assert.equal(h.plugin.saved.films.length,1);assert.equal(h.plugin.saved.settings.pageSize,25);
});
test('long lists are drawn in batches while scrolling and keep their length on redraw',async()=>{
  const h=await loaded(),observers=[];
  h.dom.window.IntersectionObserver=class {constructor(callback){this.callback=callback;this.targets=[];observers.push(this);}observe(el){this.targets.push(el);}disconnect(){this.targets=[];}};
  h.plugin.data.films=Array.from({length:250},(_,i)=>({title:`Film ${i}`,year:2020,path:`/film/film-${i}/`,loggedDate:'2026-01-01'}));h.plugin.settings.pageSize=0;
  const root=h.render(),rows=()=>root.querySelectorAll('.lb-film').length,scroll=()=>observers.at(-1).callback([{isIntersecting:true}]);
  assert.equal(rows(),25);scroll();assert.equal(rows(),50);h.plugin.redraw();assert.equal(rows(),50);
  for(let i=0;i<8;i++)scroll();assert.equal(rows(),250);assert.equal(observers.at(-1).targets.length,0);assert.equal(new Set([...root.querySelectorAll('.lb-film-title')].map(el=>el.textContent)).size,250);
  const search=root.querySelector('input[type=search]');search.value='Film';search.dispatchEvent(new h.dom.window.Event('input'));assert.equal(rows(),25);
});
test('besties groups people by how many favorites they share',async()=>{
  const h=await loaded(),url=p=>`https://letterboxd.com${p}`,page=text=>({status:200,text});
  const person=(user,name)=>`<div class="person-summary"><a class="avatar" href="/${user}/"><img src="https://a.ltrbxd.com/avtr-0-80-0-80-crop.jpg"></a><h3><a href="/${user}/" class="name">${name}<span class="badge">Patron</span></a></h3></div>`;
  const search=(...slugs)=>url(`/s/search/members/${slugs.map(s=>`fan:${s}`).join('+')}/`);
  const root=h.render();buttonOf(root,'Besties').click();await settle();
  assert.match(root.querySelector('.lb-error').textContent,/HTTP 403/);
  h.routes.set(url('/reader_one/'),page(`<section id="favourites">${[['alpha','Alpha'],['beta','Beta'],['gamma','Gamma']].map(([s,t])=>`<div data-item-link="/film/${s}/" data-item-name="${t} (2020)"></div>`).join('')}</section>`));
  const me=person('reader_one','Me');
  h.routes.set(search('alpha','beta','gamma'),page(me));h.routes.set(search('alpha','beta'),page(person('twin','&lt;b&gt;Twin')+me));h.routes.set(search('beta','gamma'),page(''));h.routes.set(search('alpha','gamma'),page(''));
  for(const slug of ['beta','gamma'])h.routes.set(url(`/film/${slug}/fans/`),page(''));
  h.routes.set(url('/film/alpha/fans/'),page(`<a class="tooltip" title="1,200 fans">Fans</a>${person('twin','Twin')}${person('solo','Solo')}`));h.routes.set(url('/film/beta/fans/'),page(me+person('late','Late')));
  buttonOf(root,'Find besties').click();await settle();await settle();
  const people=()=>[...root.querySelectorAll('.lb-person')].map(el=>el.textContent),pressed=()=>root.querySelector('.lb-bestie-choice [aria-pressed="true"]').textContent;
  assert.equal(root.querySelector('.lb-error'),null);assert.equal(pressed(),'2','starts on the closest matches');assert.deepEqual(people(),['<b>TwinAlpha, Beta']);
  assert.equal(root.querySelector('.lb-bestie-total').textContent,'1 person');
  buttonOf(root,'1').click();assert.deepEqual(people().sort(),['LateBeta','SoloAlpha']);assert.equal(root.querySelector('.lb-bestie-total').textContent,'Showing 2 of about 1,200 people');
  const links=()=>[...root.querySelectorAll('.lb-bestie-links a')].map(a=>`${a.textContent} ${a.getAttribute('href')}`);
  assert.deepEqual(links(),['Alpha https://letterboxd.com/film/alpha/fans/','Beta https://letterboxd.com/film/beta/fans/','Gamma https://letterboxd.com/film/gamma/fans/']);
  const {besties}=h.plugin.data,twin=besties.people.find(p=>p.username==='twin');h.plugin.data.besties={...besties,more:{2:true},people:Array.from({length:60},(_,i)=>({...twin,username:`twin${i}`}))};
  buttonOf(root,'2').click();assert.equal(people().length,50);assert.equal(root.querySelector('.lb-bestie-total').textContent,'Showing 50 of 60+ people');assert.equal(links()[0],'Alpha + Beta https://letterboxd.com/search/members/fan:alpha+fan:beta/');h.plugin.data.besties=besties;
  buttonOf(root,'3').click();assert.deepEqual(people(),[]);assert.match(root.textContent,/Nobody found with all 3/);
  assert.equal(await h.plugin.refresh(),true);assert.equal(h.plugin.saved.besties.people.length,3,'a refresh keeps saved besties');
  h.requests.length=0;buttonOf(root,'Library').click();buttonOf(root,'Besties').click();await settle();assert.equal(h.requests.length,0,'looked up once a day');
  await assert.rejects(h.plugin.fetchPublic('/pal/settings/'),/Unexpected/);
  h.plugin.settings.username='someone_else';assert.equal(h.plugin.besties.data,null,'another account starts empty');
});
test('stats open the matching films and older libraries load missing directors',async()=>{
  const h=await loaded(),root=h.render();
  h.plugin.data.films=h.plugin.data.films.map(({directors,...film})=>film);h.requests.length=0;
  for(const slug of ['alpha','beta','short'])h.routes.set(`https://letterboxd.com/film/${slug}/`,page(slug));
  function page(){return {status:200,text:'<script type="application/ld+json">{"@type":"Movie","director":[{"name":"David Lynch"}],"genre":["Horror"],"countryOfOrigin":[{"name":"USA"}]}</script>"duration":"PT90M"'};}
  assert.equal(await h.plugin.refresh(),true);assert.equal(h.requests.filter(u=>u.includes('/film/')).length,3);assert.equal(h.plugin.activeFilms()[0].directors[0],'David Lynch');
  buttonOf(root,'Stats').click();root.querySelector('.lb-name').click();
  assert.equal(root.querySelector('input[type=search]').value,'director:"David Lynch"');assert.equal(root.querySelectorAll('.lb-film').length,3);assert.match(root.querySelector('.lb-result-count').textContent,/3 films · director: David Lynch/i);
  h.requests.length=0;await h.plugin.refresh();assert.equal(h.requests.filter(u=>u.includes('/film/')).length,0);
});
test('every tab except the library can be turned off in settings',async()=>{
  const h=await loaded(),root=h.render(),tabs=()=>[...root.querySelectorAll('.lb-nav button')].map(b=>b.textContent).join();
  assert.equal(tabs(),'Library,Watchlist,Stats,Besties');buttonOf(root,'Stats').click();h.plugin.openSettings();
  const toggle=async name=>{const box=[...h.app.modal.contentEl.querySelectorAll('div')].find(el=>el.textContent===`${name} tab`).querySelector('input');box.checked=!box.checked;box.dispatchEvent(new h.dom.window.Event('change'));await h.plugin.saveQueue;};
  await toggle('Stats');assert.equal(tabs(),'Library,Watchlist,Besties');assert.equal(root.querySelectorAll('.lb-film').length,3,'an open tab that is turned off falls back to the library');assert.equal(h.plugin.saved.settings.showStats,false);
  await toggle('Watchlist');await toggle('Besties');assert.equal(root.querySelector('.lb-nav').hidden,true);
  await toggle('Stats');assert.equal(tabs(),'Library,Stats');assert.equal(root.querySelector('.lb-nav').hidden,false);
});
const poster=(link,name)=>`<li><div data-component-class="LazyPoster" data-item-link="${link}" data-item-name="${name}"></div></li>`;
const csvFile=(name,text)=>({name,size:text.length,text:async()=>text,arrayBuffer:async()=>new TextEncoder().encode(text).buffer});
test('issue 5: films linked by ID refresh, get their details and appear in recent logs',async()=>{
  const h=await loaded();
  h.routes.set('https://letterboxd.com/reader_one/films/by/date/',{status:200,text:list([['alpha','Alpha',2020,5]],2)+`<ul class="poster-grid">${poster('/film/film:30998/','$ (1971)')}${poster('/film/alpha/','Alpha (2020)')}</ul>`});
  h.routes.set('https://letterboxd.com/film/film:30998/',metadata(121));
  h.routes.set('https://letterboxd.com/reader_one/rss/',{status:200,text:'<rss xmlns:letterboxd="x"><channel><item><link>https://letterboxd.com/reader_one/film/film:30998/</link><pubDate>Wed, 28 Oct 2026 09:00:00 GMT</pubDate><letterboxd:watchedDate>2026-10-27</letterboxd:watchedDate></item></channel></rss>'});
  assert.equal(await h.plugin.refresh(),true,h.plugin.error);
  const film=h.plugin.activeFilms().find(f=>f.title==='$');
  assert.equal(film.path,'/film/film:30998/');assert.equal(film.runtime,121);assert.equal(film.watched.join(),'2026-10-27');assert.equal(h.core.filmUrl(film),'https://letterboxd.com/film/film:30998/');
});
test('issue 4: when Letterboxd blocks the watched list, refresh adds recent logs from the feed and keeps every saved film',async()=>{
  const item=(slug,title,year,rating,day)=>`<item><guid>letterboxd-watch-${day}</guid><link>https://letterboxd.com/reader_one/film/${slug}/</link><pubDate>${day} Dec 2026 09:00:00 GMT</pubDate><letterboxd:watchedDate>2026-12-${day}</letterboxd:watchedDate><letterboxd:filmTitle>${title}</letterboxd:filmTitle><letterboxd:filmYear>${year}</letterboxd:filmYear>${rating ? `<letterboxd:memberRating>${rating}</letterboxd:memberRating>` : ''}</item>`;
  const feed=(...items)=>({status:200,text:`<rss xmlns:letterboxd="https://letterboxd.com"><channel>${items.join('')}</channel></rss>`});
  const watched='https://letterboxd.com/reader_one/films/by/date/',rss='https://letterboxd.com/reader_one/rss/';
  const h=await loaded();
  h.plugin.data.films=[...h.plugin.data.films,{title:'Imported',year:2019,path:'https://boxd.it/AbC',runtime:null,loggedDate:'2020-01-01',rating:3,watched:['2020-01-01']},{title:'Old import',year:2018,path:'https://boxd.it/XyZ',runtime:null,loggedDate:'2019-01-01',rating:2}];
  const before=JSON.stringify(h.plugin.data.films);
  h.routes.set(watched,{status:403,text:'blocked'});h.routes.set('https://letterboxd.com/film/new-one/',metadata(120));h.routes.set('https://letterboxd.com/film/imported/',metadata(95));
  h.routes.set(rss,{status:500,text:''});
  assert.equal(await h.plugin.refresh(),false);assert.match(h.plugin.error,/HTTP 403/);assert.equal(JSON.stringify(h.plugin.data.films),before,'nothing changes when the feed fails too');
  h.routes.set(rss,feed(item('new-one','New &amp; One',2026,4.5,21),item('alpha','Alpha',2020,'',20),item('imported','Imported',2019,4,19)));
  assert.equal(await h.plugin.refresh(),true,h.plugin.error);assert.equal(h.plugin.error,'');assert.ok(h.notices.some(n=>/only recently logged films/.test(n)));
  const films=h.plugin.activeFilms(),film=title=>films.find(f=>f.title===title);
  assert.equal(films.map(f=>f.title).sort().join(),'Alpha,Beta,Imported,New & One,Old import,Short');
  assert.equal(film('New & One').rating,4.5);assert.equal(film('New & One').runtime,120);assert.equal(film('New & One').year,2026);
  assert.equal(film('Alpha').rating,5,'a log without a rating keeps the saved one');assert.equal(film('Alpha').watched.join(),'2026-12-20');
  assert.equal(film('Imported').path,'/film/imported/');assert.equal(film('Imported').rating,4);assert.equal(film('Imported').watched.join(),'2026-12-19,2020-01-01');
  assert.equal(film('Old import').rating,2);assert.equal(film('Beta').runtime,100);
  assert.equal(h.core.filterFilms(films,{sort:'logged',direction:'desc'}).slice(0,3).map(f=>f.title).join(),'New & One,Alpha,Imported');
  assert.equal(await h.plugin.refresh(),true);assert.equal(h.plugin.activeFilms().length,6,'refreshing again adds nothing twice');
  const empty=harness();await empty.plugin.onload();await empty.plugin.saveSettings({username:'reader_one'});setupRoutes(empty);
  empty.routes.set(watched,{status:403,text:'blocked'});empty.routes.set(rss,feed(item('new-one','New',2026,4,21)));
  assert.equal(await empty.plugin.refresh(),false,'a feed is never shown as a whole library');assert.match(empty.plugin.error,/HTTP 403/);assert.equal(empty.plugin.activeFilms().length,0);
});
test('issue 5: one unreadable poster is skipped and reported, and a changed page still keeps the saved list',async()=>{
  const h=await loaded(),url='https://letterboxd.com/reader_one/films/by/date/',page=(good,bad)=>({status:200,text:list([],good.length+bad)+`<ul class="poster-grid">${good.map(([slug,title])=>poster(`/film/${slug}/`,`${title} (2020)`)).join('')}${poster('/somewhere/else/','Odd (2020)').repeat(bad)}</ul>`});
  h.routes.set(url,page([['alpha','Alpha'],['beta','Beta']],1));
  assert.equal(await h.plugin.refresh(),true,h.plugin.error);assert.match(h.notices.at(-1),/1 could not be read/);
  assert.equal(h.plugin.activeFilms().map(f=>f.title).sort().join(),'Alpha,Beta,Short','the film that became unreadable keeps its saved copy');
  h.routes.set(url,page([['alpha','Alpha']],9));assert.equal(await h.plugin.refresh(),false);assert.match(h.plugin.error,/unfamiliar film format/);assert.equal(h.plugin.activeFilms().length,3);
});
test('issues 2 and 4: exports with films that have no release year import everywhere',async()=>{
  const csv='Date,Name,Year,Letterboxd URI\n2026-01-01,Rush Hour 4,,https://boxd.it/RH4\n2026-01-02,Alpha,2020,https://boxd.it/A1\n';
  for(const mobile of [false,true]) {
    const h=harness({mobile});await h.plugin.onload();await h.plugin.saveSettings({username:'reader_one'});
    await h.plugin.importFile(csvFile('watched.csv',csv));assert.equal(h.plugin.error,'');assert.equal(h.plugin.activeFilms().length,2);
    assert.equal(await h.plugin.importFile(csvFile('watchlist.csv',csv)),true);assert.equal(h.plugin.activeWatchlist().length,2);
    const root=h.render();assert.match(root.textContent,/Rush Hour 4/);for(const tab of ['Watchlist','Stats']) {buttonOf(root,tab).click();assert.doesNotMatch(root.textContent,/null|NaN|undefined/);}
    const zip=exportZip({'watched.csv':csv,'watchlist.csv':csv,'profile.csv':'Username\nreader_one\n'});
    await h.plugin.importFile({name:'export.zip',size:zip.length,arrayBuffer:async()=>zip});assert.equal(h.plugin.error,'');assert.equal(h.plugin.activeWatchlist().length,2);
    assert.equal(await h.plugin.refresh(),false);assert.match(h.plugin.error,mobile ? /on some phones/ : /blocked this refresh/);assert.equal(h.plugin.activeFilms().length,2,'a blocked refresh keeps the import');
  }
});
test('issue 4: a ZIP without its file name and a ZIP with an outer folder still import',async()=>{
  const files={'watched.csv':'Date,Name,Year,Letterboxd URI\n2026-01-02,Alpha,2020,https://boxd.it/A1\n','profile.csv':'Username\nreader_one\n'};
  const nested=Object.fromEntries(Object.entries({'deleted/watched.csv':'junk'}).concat(Object.entries(files).map(([name,text])=>[`letterboxd-reader/${name}`,text])));
  for(const [name,content] of [['document:1000019',files],['export.zip',nested]]) {
    const h=harness({mobile:true}),zip=exportZip(content);await h.plugin.onload();
    await h.plugin.importFile({name,size:zip.length,arrayBuffer:async()=>new Uint8Array(zip).buffer});assert.equal(h.plugin.error,'',name);assert.equal(h.plugin.activeFilms().length,1);assert.equal(h.plugin.settings.username,'reader_one');
  }
});
test('issue 3: diary.csv adds watched dates that can be sorted, searched, shown and exported',async()=>{
  const diary='Date,Name,Year,Letterboxd URI,Rating,Rewatch,Tags,Watched Date\n2026-02-02,Beta,2021,https://boxd.it/d1,4,,,2026-02-01\n2025-06-06,Beta,2021,https://boxd.it/d2,4,,,2025-06-05\n2024-01-01,Alpha,2020,https://boxd.it/d3,5,,,2023-12-31\n2024-01-01,Elsewhere,2020,https://boxd.it/d4,5,,,2023-12-31\n';
  const empty=harness();await empty.plugin.onload();await empty.plugin.saveSettings({username:'reader_one'});await empty.plugin.importFile(csvFile('diary.csv',diary));assert.match(empty.plugin.error,/import your films first/);
  const h=await loaded();assert.equal(await h.plugin.importFile(csvFile('diary.csv',diary)),true,h.plugin.error);
  const film=title=>h.plugin.activeFilms().find(f=>f.title===title);
  assert.equal(h.plugin.activeFilms().length,3);assert.equal(film('Beta').watched.join(),'2026-02-01,2025-06-05');assert.match(h.notices.at(-1),/2 films · 1 not in your library/);
  assert.equal(h.core.filterFilms(h.plugin.activeFilms(),{sort:'watched',direction:'desc'}).map(f=>f.title).join(),'Beta,Alpha,Short');
  assert.equal(h.core.filterFilms(h.plugin.activeFilms(),{query:'watched 2025'}).map(f=>f.title).join(),'Beta');
  assert.match(h.core.libraryCsv(h.plugin.activeFilms()),/"2026-02-01; 2025-06-05"/);
  const root=h.render(),sort=root.querySelector('[aria-label="Sort films"]');sort.value='watched';sort.dispatchEvent(new h.dom.window.Event('change'));assert.match(root.querySelector('.lb-film-meta').textContent,/Watched .*2026.*2025/);
  assert.equal(await h.plugin.refresh(),true);assert.equal(film('Beta').watched.length,2,'a refresh keeps watched dates');
  await h.plugin.importFile(csvFile('diary.csv',diary));assert.equal(film('Beta').watched.length,2,'importing twice adds nothing');
});
test('no single odd row or poster can block an import or a refresh',async()=>{
  const titles=['$','1917','(500) Days of Summer','What? (2019)','Amélie','千と千尋の神隠し','"Quoted", with comma','S\u0000ystem','=SUM(A1)','null'];
  const quote=value=>`"${value.replace(/"/g,'""')}"`,row=(title,year,link)=>`2026-01-01,${quote(title)},${year},${link}\n`;
  const odd=[row('No link',2020,''),row('Other site',2020,'https://example.test/x'),row('',2020,'https://boxd.it/zz'),'2026-01-01\n','not,a,date,https://boxd.it/ok1,extra,cells\n'];
  const good=titles.map((title,i)=>row(title,['','2020','20O1','1.9'][i%4],`https://boxd.it/T${i}`));
  for(const bad of ['',...odd]) {
    const h=harness();await h.plugin.onload();await h.plugin.saveSettings({username:'reader_one'});
    const csv=`\uFEFFDate,Name,Year,Letterboxd URI\n${good.join('')}${bad}`.replace(/\n/g,'\r\n');
    await h.plugin.importFile(csvFile('watched.csv',csv));
    assert.equal(h.plugin.error,'',bad);for(const title of titles)assert.ok(h.plugin.activeFilms().some(f=>f.title===title),`${title} with ${bad}`);
    const root=h.render();for(const tab of ['Stats','Watchlist','Library'])buttonOf(root,tab).click();
    for(const title of titles)assert.ok(h.core.filterFilms(h.plugin.activeFilms(),{query:title}).some(f=>f.title===title),`search finds ${title}`);
  }
  const links=['/film/known/','/film/film:49101/','/film/known-2024/','https://letterboxd.com/film/known','/film/a_b/','/elsewhere/','',  '/film/../settings/','javascript:alert(1)'];
  for(const link of links) {
    const h=await loaded();h.routes.set('https://letterboxd.com/reader_one/films/by/date/',{status:200,text:list([],2)+`<ul class="poster-grid">${poster('/film/alpha/','Alpha (2020)')}${poster(link,'Odd')}</ul>`});
    assert.equal(await h.plugin.refresh(),true,`${link}: ${h.plugin.error}`);
    for(const film of h.plugin.activeFilms())assert.match(h.core.filmUrl(film),/^https:\/\/letterboxd\.com\/film\/[a-z0-9:_-]+\/$/);
  }
});
test('private diary entries on films with no release year are kept, including ones saved as null',()=>{
  const {core}=harness(),film={title:'Rush Hour 4',year:null},url='https://boxd.it/RH4';
  const once=core.changeDiary('',film,url,null,{date:'2026-01-01',text:'First'});
  assert.doesNotMatch(once,/null/);
  const twice=core.changeDiary(once,{...film,year:2027},'https://letterboxd.com/film/rush-hour-4/',null,{date:'2026-01-02',text:'Second'});
  assert.equal(core.parseDiary(twice).films.length,1);assert.equal(core.parseDiary(twice).films[0].entries.length,2);
  const old=core.parseDiary('## [Rush Hour 4 (null)](https://boxd.it/RH4)\n\n#### 2026-01-01\n\nOld entry\n');
  assert.equal(old.films[0].year,'');assert.equal(old.films[0].entries[0].text,'Old entry');
});
test('a film that gains a release year keeps its saved details when the export is imported again',async()=>{
  const h=await loaded(),csv='Date,Name,Year,Letterboxd URI\n2024-01-01,Alpha,,https://boxd.it/A1\n',saved=h.plugin.activeFilms().find(f=>f.title==='Alpha');
  h.plugin.data.films=h.plugin.data.films.map(f=>f===saved ? {...f,watched:['2026-05-05']} : f);
  await h.plugin.importFile(csvFile('watched.csv',csv));
  const [film]=h.plugin.activeFilms();
  assert.equal(film.path,saved.path);assert.equal(film.year,2020);assert.equal(film.watched.join(),'2026-05-05');
});
test('a CSV whose name is hidden never replaces the library',async()=>{
  const h=await loaded(),before=h.plugin.activeFilms().length;
  await h.plugin.importFile(csvFile('document:77','Date,Name,Year,Letterboxd URI\n2024-01-01,Wanted,2020,https://boxd.it/W1\n'));
  assert.match(h.plugin.error,/hid the name/);assert.equal(h.plugin.activeFilms().length,before);
});
