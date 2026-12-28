// The parts of Obsidian the plugin uses, for the website demo. Files live in memory and nothing is sent anywhere.
const ICONS = {
  clapperboard: '<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9M12.4 3.4l3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  'layout-grid': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  'layout-dashboard': '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  'message-square-text': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM13 8H7M17 12H7"/>',
  'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
  'external-link': '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  'file-plus': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M9 15h6M12 18v-6"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  shuffle: '<path d="M2 18h1.4a4 4 0 0 0 3.3-1.7l6.6-8.6A4 4 0 0 1 16.6 6H22"/><path d="m18 2 4 4-4 4M2 6h1.9a4 4 0 0 1 3.3 1.8l.6.9M22 18h-5.4a4 4 0 0 1-3.2-1.6l-.7-.9"/><path d="m18 14 4 4-4 4"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>'
};
// The demo's made-up people get a drawn avatar at this address. Posters come from Letterboxd, as in the plugin.
const LOCAL = /^https:\/\/a\.ltrbxd\.com\/demo\/face-/;
const FACES = ['#ff9a3c', '#40bd71', '#4a9fe8', '#d86a8f', '#8f78e8', '#37a9a3'];
function imageUrl(src) {
  const letter = src.replace(LOCAL, '')[0].toUpperCase(), color = FACES[letter.charCodeAt(0)%FACES.length];
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect width="36" height="36" fill="${color}"/><text x="18" y="24" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="600" fill="#101010">${letter}</text></svg>`)}`;
}

Object.assign(HTMLElement.prototype, {
  empty() { this.replaceChildren(); },
  addClass(name) { this.classList.add(name); },
  setText(text) { this.textContent = text; },
  createEl(tag, { text, cls, attr = {}, ...props } = {}) {
    const el = document.createElement(tag);
    if(text != null)el.textContent = text;
    if(cls)el.className = cls;
    if(tag === 'img' && LOCAL.test(attr.src))attr = { ...attr, src: imageUrl(attr.src), srcset: null };
    for(const [name, value] of Object.entries({ ...props, ...attr }))if(value != null)el.setAttribute(name, value);
    this.append(el);
    return el;
  },
  createDiv(options) { return this.createEl('div', options); },
  createSpan(options) { return this.createEl('span', options); }
});

function setIcon(el, name) {
  el.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

const files = new Map(), handlers = {};
const fire = (name, path) => { for(const handler of handlers[name] || [])handler({ path }); };
// Reads the simple properties the plugin writes, which are JSON values.
function frontmatter(text) {
  const block = /^---\n([\s\S]*?)\n---/.exec(text || '');
  if(!block)return;
  return Object.fromEntries([...block[1].matchAll(/^(\w+): (.+)$/gm)].map(([, name, value]) => [name, JSON.parse(value)]));
}
const write = (path, content) => { const name = files.has(path) ? 'modify' : 'create'; files.set(path, content); fire(name, path); for(const handler of handlers.changed || [])handler({ path }, content, { frontmatter: frontmatter(content) }); return { path }; };
const app = {
  files,
  vault: {
    configDir: '.obsidian',
    adapter: {
      exists: async path => files.has(path), read: async path => files.get(path),
      write: async (path, content) => { files.set(path, content); }, process: async (path, change) => { files.set(path, change(files.get(path))); }
    },
    getAbstractFileByPath: path => files.has(path) ? { path } : null,
    getMarkdownFiles: () => [...files.keys()].filter(path => path.endsWith('.md')).map(path => ({ path })),
    create: async (path, content) => write(path, content),
    createFolder: async () => {},
    read: async file => files.get(file.path),
    process: async (file, change) => { write(file.path, change(files.get(file.path))); },
    on(name, handler) { (handlers[name] ||= []).push(handler); }
  },
  metadataCache: { getFileCache: file => ({ frontmatter: frontmatter(files.get(file.path)) }), on(name, handler) { (handlers[name] ||= []).push(handler); } },
  fileManager: { renameFile: async (file, path) => { files.set(path, files.get(file.path)); files.delete(file.path); } },
  workspace: { on() {}, onLayoutReady: callback => callback(), getLeaf: () => ({ openFile: async file => app.openFile(file.path) }), ensureSideLeaf: async () => app.openFile(null) }
};

class Plugin {
  constructor(saved) { this.app = app; this.saved = saved; }
  async loadData() { return structuredClone(this.saved); }
  async saveData(data) { this.saved = structuredClone(data); }
  registerMarkdownCodeBlockProcessor(_language, callback) { this.processor = callback; }
  registerView() {} addSettingTab() {} addCommand() {} addRibbonIcon() {} registerEvent() {} registerEditorExtension() {} registerDomEvent() {}
}
class MarkdownRenderChild {
  constructor(el) { this.containerEl = el; }
  registerDomEvent(el, name, handler) { el.addEventListener(name, handler); }
}
class Modal {
  constructor() {
    this.dialog = this.modalEl = document.createElement('dialog'); this.dialog.className = 'ob-modal';
    const close = this.dialog.createEl('button', { cls: 'clickable-icon ob-close', attr: { 'aria-label': 'Close' } });
    setIcon(close, 'x'); close.addEventListener('click', () => this.close());
    this.titleEl = this.dialog.createDiv({ cls: 'ob-modal-title' });
    this.contentEl = this.dialog.createDiv({ cls: 'ob-modal-content' });
    this.dialog.addEventListener('click', event => {
      const box = this.dialog.getBoundingClientRect(), inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
      if(event.target === this.dialog && !inside)this.close();
    });
    this.dialog.addEventListener('close', () => { document.body.append(...this.dialog.querySelectorAll('.ob-notice')); this.dialog.remove(); });
  }
  open() { document.body.append(this.dialog); this.dialog.showModal(); }
  close() { this.dialog.close(); }
}
class Notice {
  constructor(message) {
    // A dialog covers the page, so its notices have to live inside it.
    const host = [...document.querySelectorAll('dialog[open]')].at(-1) || document.body;
    const el = host.createDiv({ cls: 'ob-notice', text: message, attr: { role: 'status' } });
    setTimeout(() => el.remove(), 4000);
  }
}
class Menu {
  constructor() { this.el = document.createElement('div'); this.el.className = 'ob-menu'; this.el.setAttribute('role', 'menu'); }
  addItem(build) {
    const button = this.el.createEl('button', { attr: { role: 'menuitem' } });
    const item = { setTitle(title) { button.textContent = title; return item; }, onClick(action) { button.addEventListener('click', action); return item; } };
    build(item);
    return this;
  }
  showAtMouseEvent(event) {
    const box = event.currentTarget.getBoundingClientRect(), trigger = event.currentTarget;
    document.body.append(this.el);
    Object.assign(this.el.style, { top: `${box.bottom+scrollY+4}px`, left: `${Math.max(8, box.right-this.el.offsetWidth)}px` });
    this.el.querySelector('button').focus({ preventScroll: true });
    const done = new AbortController(), close = () => { done.abort(); this.el.remove(); };
    this.el.addEventListener('click', close);
    setTimeout(() => {
      addEventListener('click', close, { signal: done.signal, capture: true, once: true });
      addEventListener('keydown', key => { if(key.key === 'Escape') { close(); trigger.focus(); } }, { signal: done.signal });
    });
  }
}
class Setting {
  constructor(parent) { this.el = parent.createDiv({ cls: 'setting-item' }); this.info = this.el.createDiv({ cls: 'setting-item-info' }); this.control = this.el.createDiv({ cls: 'setting-item-control' }); }
  setName(name) { this.name = name; this.info.createDiv({ text: name }); return this; }
  setDesc(text) { this.info.createDiv({ text, cls: 'setting-item-description' }); return this; }
  add(tag, attr, build) {
    const el = this.control.createEl(tag, { attr: { ...(tag !== 'button' && { 'aria-label': this.name }), ...attr } }), toggle = attr.type === 'checkbox';
    build({
      inputEl: el,
      setValue(value) { if(toggle)el.checked = value; else el.value = value; return this; },
      setPlaceholder(value) { el.placeholder = value; return this; },
      setButtonText(value) { el.textContent = value; return this; },
      setDisabled(value) { el.disabled = value; return this; },
      addOption(value, text) { el.createEl('option', { value, text }); return this; },
      onChange(action) { el.addEventListener('change', () => action(toggle ? el.checked : el.value)); return this; },
      onClick(action) { el.addEventListener('click', action); return this; }
    });
    return this;
  }
  addText(build) { return this.add('input', { type: 'text' }, build); }
  addToggle(build) { return this.add('input', { type: 'checkbox', role: 'switch', class: 'ob-toggle' }, build); }
  addButton(build) { return this.add('button', { type: 'button' }, build); }
  addDropdown(build) { return this.add('select', {}, build); }
}
class PluginSettingTab {}
class ItemView {}
class AbstractInputSuggest { constructor(_app, inputEl) { this.inputEl = inputEl; } }

module.exports = {
  EditorView: { scrollHandler: { of() {} }, updateListener: { of() {} } }, app, Plugin, PluginSettingTab, Setting, Menu, Modal, ItemView, MarkdownRenderChild, AbstractInputSuggest, Notice, setIcon,
  Platform: { get isMobile() { return innerWidth < 640; } },
  requireApiVersion: () => false,
  requestUrl: async () => ({ status: 503, text: '' })
};
