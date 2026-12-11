const { AbstractInputSuggest } = require('obsidian');

// Suggests the vault's notes while typing a note path.
module.exports = class NoteSuggest extends AbstractInputSuggest {
  constructor(app, inputEl, onPick) { super(app, inputEl); this.app = app; this.onPick = onPick; }
  getSuggestions(query) {
    const paths = this.app.vault.getMarkdownFiles().map(file => file.path).sort((a, b) => a.localeCompare(b));
    // The saved path is already filled in when the field is focused, so it lists everything instead of only itself.
    if(paths.includes(query))return paths;
    const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
    return paths.filter(path => words.every(word => path.toLocaleLowerCase().includes(word)));
  }
  renderSuggestion(path, el) { el.setText(path); }
  selectSuggestion(path) { this.setValue(path); this.close(); this.onPick(path); }
};
