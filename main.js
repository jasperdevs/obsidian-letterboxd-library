var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/fflate/esm/browser.js
function inflateSync(data, opts) {
  return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
}
var u8, u16, i32, fleb, fdeb, clim, freb, _a, fl, revfl, _b, fd, revfd, rev, x, i, hMap, flt, i, i, i, i, fdt, i, flrm, fdrm, max, bits, bits16, shft, slc, ec, err, inflt, et, td, tds;
var init_browser = __esm({
  "node_modules/fflate/esm/browser.js"() {
    u8 = Uint8Array;
    u16 = Uint16Array;
    i32 = Int32Array;
    fleb = new u8([
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      1,
      1,
      1,
      2,
      2,
      2,
      2,
      3,
      3,
      3,
      3,
      4,
      4,
      4,
      4,
      5,
      5,
      5,
      5,
      0,
      /* unused */
      0,
      0,
      /* impossible */
      0
    ]);
    fdeb = new u8([
      0,
      0,
      0,
      0,
      1,
      1,
      2,
      2,
      3,
      3,
      4,
      4,
      5,
      5,
      6,
      6,
      7,
      7,
      8,
      8,
      9,
      9,
      10,
      10,
      11,
      11,
      12,
      12,
      13,
      13,
      /* unused */
      0,
      0
    ]);
    clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
    freb = function(eb, start) {
      var b = new u16(31);
      for (var i = 0; i < 31; ++i) {
        b[i] = start += 1 << eb[i - 1];
      }
      var r = new i32(b[30]);
      for (var i = 1; i < 30; ++i) {
        for (var j = b[i]; j < b[i + 1]; ++j) {
          r[j] = j - b[i] << 5 | i;
        }
      }
      return { b, r };
    };
    _a = freb(fleb, 2);
    fl = _a.b;
    revfl = _a.r;
    fl[28] = 258, revfl[258] = 28;
    _b = freb(fdeb, 0);
    fd = _b.b;
    revfd = _b.r;
    rev = new u16(32768);
    for (i = 0; i < 32768; ++i) {
      x = (i & 43690) >> 1 | (i & 21845) << 1;
      x = (x & 52428) >> 2 | (x & 13107) << 2;
      x = (x & 61680) >> 4 | (x & 3855) << 4;
      rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
    }
    hMap = (function(cd, mb, r) {
      var s = cd.length;
      var i = 0;
      var l = new u16(mb);
      for (; i < s; ++i) {
        if (cd[i])
          ++l[cd[i] - 1];
      }
      var le = new u16(mb);
      for (i = 1; i < mb; ++i) {
        le[i] = le[i - 1] + l[i - 1] << 1;
      }
      var co;
      if (r) {
        co = new u16(1 << mb);
        var rvb = 15 - mb;
        for (i = 0; i < s; ++i) {
          if (cd[i]) {
            var sv = i << 4 | cd[i];
            var r_1 = mb - cd[i];
            var v = le[cd[i] - 1]++ << r_1;
            for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
              co[rev[v] >> rvb] = sv;
            }
          }
        }
      } else {
        co = new u16(s);
        for (i = 0; i < s; ++i) {
          if (cd[i]) {
            co[i] = rev[le[cd[i] - 1]++] >> 15 - cd[i];
          }
        }
      }
      return co;
    });
    flt = new u8(288);
    for (i = 0; i < 144; ++i)
      flt[i] = 8;
    for (i = 144; i < 256; ++i)
      flt[i] = 9;
    for (i = 256; i < 280; ++i)
      flt[i] = 7;
    for (i = 280; i < 288; ++i)
      flt[i] = 8;
    fdt = new u8(32);
    for (i = 0; i < 32; ++i)
      fdt[i] = 5;
    flrm = /* @__PURE__ */ hMap(flt, 9, 1);
    fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
    max = function(a) {
      var m = a[0];
      for (var i = 1; i < a.length; ++i) {
        if (a[i] > m)
          m = a[i];
      }
      return m;
    };
    bits = function(d, p, m) {
      var o = p / 8 | 0;
      return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
    };
    bits16 = function(d, p) {
      var o = p / 8 | 0;
      return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
    };
    shft = function(p) {
      return (p + 7) / 8 | 0;
    };
    slc = function(v, s, e) {
      if (s == null || s < 0)
        s = 0;
      if (e == null || e > v.length)
        e = v.length;
      return new u8(v.subarray(s, e));
    };
    ec = [
      "unexpected EOF",
      "invalid block type",
      "invalid length/literal",
      "invalid distance",
      "stream finished",
      "no stream handler",
      ,
      // determined by compression function
      "no callback",
      "invalid UTF-8 data",
      "extra field too long",
      "date not in range 1980-2099",
      "filename too long",
      "stream finishing",
      "invalid zip data"
      // determined by unknown compression method
    ];
    err = function(ind, msg, nt) {
      var e = new Error(msg || ec[ind]);
      e.code = ind;
      if (Error.captureStackTrace)
        Error.captureStackTrace(e, err);
      if (!nt)
        throw e;
      return e;
    };
    inflt = function(dat, st, buf, dict) {
      var sl = dat.length, dl = dict ? dict.length : 0;
      if (!sl || st.f && !st.l)
        return buf || new u8(0);
      var noBuf = !buf;
      var resize = noBuf || st.i != 2;
      var noSt = st.i;
      if (noBuf)
        buf = new u8(sl * 3);
      var cbuf = function(l2) {
        var bl = buf.length;
        if (l2 > bl) {
          var nbuf = new u8(Math.max(bl * 2, l2));
          nbuf.set(buf);
          buf = nbuf;
        }
      };
      var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
      var tbts = sl * 8;
      do {
        if (!lm) {
          final = bits(dat, pos, 1);
          var type = bits(dat, pos + 1, 3);
          pos += 3;
          if (!type) {
            var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
            if (t > sl) {
              if (noSt)
                err(0);
              break;
            }
            if (resize)
              cbuf(bt + l);
            buf.set(dat.subarray(s, t), bt);
            st.b = bt += l, st.p = pos = t * 8, st.f = final;
            continue;
          } else if (type == 1)
            lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
          else if (type == 2) {
            var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
            var tl = hLit + bits(dat, pos + 5, 31) + 1;
            pos += 14;
            var ldt = new u8(tl);
            var clt = new u8(19);
            for (var i = 0; i < hcLen; ++i) {
              clt[clim[i]] = bits(dat, pos + i * 3, 7);
            }
            pos += hcLen * 3;
            var clb = max(clt), clbmsk = (1 << clb) - 1;
            var clm = hMap(clt, clb, 1);
            for (var i = 0; i < tl; ) {
              var r = clm[bits(dat, pos, clbmsk)];
              pos += r & 15;
              var s = r >> 4;
              if (s < 16) {
                ldt[i++] = s;
              } else {
                var c = 0, n = 0;
                if (s == 16)
                  n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i - 1];
                else if (s == 17)
                  n = 3 + bits(dat, pos, 7), pos += 3;
                else if (s == 18)
                  n = 11 + bits(dat, pos, 127), pos += 7;
                while (n--)
                  ldt[i++] = c;
              }
            }
            var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
            lbt = max(lt);
            dbt = max(dt);
            lm = hMap(lt, lbt, 1);
            dm = hMap(dt, dbt, 1);
          } else
            err(1);
          if (pos > tbts) {
            if (noSt)
              err(0);
            break;
          }
        }
        if (resize)
          cbuf(bt + 131072);
        var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
        var lpos = pos;
        for (; ; lpos = pos) {
          var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
          pos += c & 15;
          if (pos > tbts) {
            if (noSt)
              err(0);
            break;
          }
          if (!c)
            err(2);
          if (sym < 256)
            buf[bt++] = sym;
          else if (sym == 256) {
            lpos = pos, lm = null;
            break;
          } else {
            var add = sym - 254;
            if (sym > 264) {
              var i = sym - 257, b = fleb[i];
              add = bits(dat, pos, (1 << b) - 1) + fl[i];
              pos += b;
            }
            var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
            if (!d)
              err(3);
            pos += d & 15;
            var dt = fd[dsym];
            if (dsym > 3) {
              var b = fdeb[dsym];
              dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
            }
            if (pos > tbts) {
              if (noSt)
                err(0);
              break;
            }
            if (resize)
              cbuf(bt + 131072);
            var end = bt + add;
            if (bt < dt) {
              var shift = dl - dt, dend = Math.min(dt, end);
              if (shift + bt < 0)
                err(3);
              for (; bt < dend; ++bt)
                buf[bt] = dict[shift + bt];
            }
            for (; bt < end; ++bt)
              buf[bt] = buf[bt - dt];
          }
        }
        st.l = lm, st.p = lpos, st.b = bt, st.f = final;
        if (lm)
          final = 1, st.m = lbt, st.d = dm, st.n = dbt;
      } while (!final);
      return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
    };
    et = /* @__PURE__ */ new u8(0);
    td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
    tds = 0;
    try {
      td.decode(et, { stream: true });
      tds = 1;
    } catch (e) {
    }
  }
});

// src/inflate.mjs
var inflate_exports = {};
__export(inflate_exports, {
  inflateSync: () => inflateSync
});
var init_inflate = __esm({
  "src/inflate.mjs"() {
    init_browser();
  }
});

// src/diary.cjs
var require_diary = __commonJS({
  "src/diary.cjs"(exports2, module2) {
    var { Notice: Notice2, setIcon: setIcon2 } = require("obsidian");
    var FILM = /^## \[(.+) \((\d*|null)\)\]\((\S*)\)$/;
    var yearText = (film) => film.year == null || film.year === "null" ? "" : String(film.year);
    var ENTRY = /^#### (\d{4}-\d{2}-\d{2})$/;
    var INTRO2 = "Private notes on films, saved by Letterboxd Library. They are never sent to Letterboxd.";
    var isHeading = (line) => FILM.test(line) || ENTRY.test(line);
    var unescaped = (line) => line.replace(/^\\+/, "");
    var escapeLine = (line) => isHeading(unescaped(line)) ? `\\${line}` : line;
    var unescapeLine = (line) => line.startsWith("\\") && isHeading(unescaped(line)) ? line.slice(1) : line;
    function today2() {
      const now = /* @__PURE__ */ new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    }
    function parseDiary2(markdown) {
      const intro = [], films = [];
      let film = null, entry = null;
      for (const line of markdown.split(/\r?\n/)) {
        const heading = FILM.exec(line), dated = film && ENTRY.exec(line);
        if (heading) {
          const [, title, , url] = heading, year = yearText({ year: heading[2] });
          film = films.find((f) => f.title === title && f.year === year && f.url === url);
          if (!film) films.push(film = { title, year, url, entries: [] });
          entry = null;
        } else if (dated) film.entries.push(entry = { date: dated[1], lines: [] });
        else if (!film) intro.push(line);
        else if (entry || line.trim()) {
          if (!entry) film.entries.push(entry = { date: null, lines: [] });
          entry.lines.push(unescapeLine(line));
        }
      }
      for (const f of films) f.entries = f.entries.map(({ date, lines }) => ({ date, text: lines.join("\n").trim() })).filter((e) => e.text);
      return { intro: intro.join("\n").trim(), films };
    }
    function diaryMarkdown({ intro, films }) {
      const parts = [intro];
      for (const film of films) {
        if (!film.entries.length) continue;
        parts.push(`## [${film.title} (${film.year})](${film.url})`);
        for (const { date, text: text2 } of film.entries) {
          if (date) parts.push(`#### ${date}`);
          parts.push(text2.split("\n").map(escapeLine).join("\n"));
        }
      }
      return `${parts.filter(Boolean).join("\n\n")}
`;
    }
    function findFilm2(diary, film, url) {
      const isPage = (value) => value.includes("/film/");
      return diary.films.find((f) => url && f.url === url) || [(f) => f.year === yearText(film), (f) => !f.year || !yearText(film)].map((sameYear) => diary.films.find((f) => f.title === film.title && sameYear(f) && (!f.url || !url || isPage(f.url) !== isPage(url)))).find(Boolean);
    }
    function changeDiary2(markdown, film, url, previous, next) {
      const diary = parseDiary2(markdown.trim() ? markdown : INTRO2);
      let record = findFilm2(diary, film, url);
      if (!record) diary.films.unshift(record = { title: film.title, year: yearText(film), url: url || "", entries: [] });
      const index = previous ? record.entries.findIndex((e) => e.date === previous.date && e.text === previous.text) : -1;
      if (index >= 0) record.entries.splice(index, 1);
      if (next) record.entries.push({ date: next.date || null, text: next.text.replace(/\r\n/g, "\n").trim() });
      record.entries.sort((a, b) => a.date && b.date ? b.date.localeCompare(a.date) : Number(Boolean(a.date)) - Number(Boolean(b.date)));
      return diaryMarkdown(diary);
    }
    function renderDiary2(parent, block, film, { open = false, note = "" } = {}) {
      const p = block.plugin, id = `${film.title}\0${film.year}`;
      const details = parent.createEl("details", { cls: "lb-reviews lb-diary" });
      const summary = details.createEl("summary");
      setIcon2(summary.createSpan({ cls: "lb-diary-icon", attr: { "aria-hidden": "true" } }), "lock");
      const label = summary.createSpan();
      const body = details.createDiv();
      const button = (row, text2, action, cls = "") => {
        const el = row.createEl("button", { text: text2, cls });
        el.addEventListener("click", () => action(el));
        return el;
      };
      const remove = async (entry) => {
        try {
          await p.saveDiaryEntry(film, entry, null);
        } catch {
          new Notice2("Could not update the private diary.");
        }
      };
      const drawEntry = (entry) => {
        const el = body.createDiv({ cls: "lb-review" });
        const meta = el.createDiv({ cls: "lb-review-meta lb-diary-meta" });
        meta.createSpan({ text: entry.date || "No date" });
        button(meta, "Edit", () => {
          p.diaryDrafts.set(id, { previous: entry, date: entry.date || "", text: entry.text });
          draw();
          body.querySelector("textarea")?.focus();
        });
        const del = button(meta, "Delete", () => {
          if (del.textContent === "Delete") del.textContent = "Delete for good?";
          else remove(entry);
        });
        del.addEventListener("blur", () => {
          del.textContent = "Delete";
        });
        el.createDiv({ text: entry.text, cls: "lb-review-text" });
      };
      const drawEditor = (draft, canCancel) => {
        const form = body.createDiv({ cls: "lb-diary-editor" });
        const input = form.createEl("textarea", { attr: { rows: "4", placeholder: "Short dated entry, only for you", "aria-label": `Private diary entry for ${film.title}` } });
        input.value = draft.text;
        const row = form.createDiv({ cls: "lb-diary-actions" });
        const date = row.createEl("input", { type: "date", attr: { "aria-label": "Entry date" } });
        date.value = draft.date;
        const keep = () => {
          draft.text = input.value;
          draft.date = date.value;
          p.diaryDrafts.set(id, draft);
        };
        input.addEventListener("input", keep);
        date.addEventListener("change", keep);
        if (canCancel) button(row, "Cancel", () => {
          p.diaryDrafts.delete(id);
          draw();
        });
        const save = async () => {
          if (!input.value.trim() || saveButton.disabled) {
            input.focus();
            return;
          }
          saveButton.disabled = true;
          keep();
          p.diaryDrafts.delete(id);
          try {
            await p.saveDiaryEntry(film, draft.previous, { date: draft.date, text: draft.text });
          } catch {
            p.diaryDrafts.set(id, draft);
            saveButton.disabled = false;
            new Notice2("Could not save the private diary.");
          }
        };
        const saveButton = button(row, "Save", save, "mod-cta");
        input.addEventListener("keydown", (event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            save();
          }
        });
      };
      const draw = () => {
        const entries = p.diaryEntries(film), draft = p.diaryDrafts.get(id);
        label.textContent = entries.length > 1 ? `Private diary (${entries.length})` : "Private diary";
        details.classList.toggle("lb-diary-written", entries.length > 0);
        body.empty();
        if (!details.open) return;
        if (note) body.createDiv({ text: note, cls: "lb-film-logged" });
        const edited = draft?.previous && entries.find((e) => e.date === draft.previous.date && e.text === draft.previous.text);
        for (const entry of entries) if (entry === edited) drawEditor(draft, true);
        else drawEntry(entry);
        if (draft && !edited) drawEditor(draft, entries.length > 0);
        else if (!entries.length) drawEditor({ previous: null, date: today2(), text: "" }, false);
        else if (!draft) button(body, "Add entry", () => {
          p.diaryDrafts.set(id, { previous: null, date: today2(), text: "" });
          draw();
          body.querySelector("textarea")?.focus();
        });
      };
      details.open = open || p.diaryDrafts.has(id);
      details.addEventListener("toggle", () => {
        if (details.open && !body.childElementCount) draw();
      });
      block.diarySections.push(draw);
      draw();
    }
    module2.exports = { INTRO: INTRO2, parseDiary: parseDiary2, changeDiary: changeDiary2, findFilm: findFilm2, renderDiary: renderDiary2, today: today2 };
  }
});

// src/film-notes.cjs
var require_film_notes = __commonJS({
  "src/film-notes.cjs"(exports2, module2) {
    var { setIcon: setIcon2 } = require("obsidian");
    var isPage = (url) => url.includes("/film/");
    var nameKey = (title, year) => `${title}\0${year ?? ""}`;
    function noteName2(film) {
      const title = film.title.replace(/\s*:\s+/g, " - ").replace(/[\\/:|]/g, "-").replace(/[*?"<>#^[\]\x00-\x1f]/g, "").replace(/\s+/g, " ").replace(/^[.\s]+|[.\s]+$/g, "");
      return `${[...title].slice(0, 80).join("").trim() || "Untitled film"}${film.year == null ? "" : ` (${film.year})`}`;
    }
    function property(name, value) {
      if (Array.isArray(value)) return value.length ? `${name}:
${value.map((item) => `  - ${JSON.stringify(item)}`).join("\n")}` : null;
      return value == null ? null : `${name}: ${JSON.stringify(value)}`;
    }
    var SHELF2 = `filters:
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
    var personLink = (name) => `[[${name.replace(/[[\]|#^\\/:]/g, " ").replace(/\s+/g, " ").trim()}]]`;
    function filmNote2(film, { url, poster, image, linkPeople = false, reviews = [] }) {
      const people = (names) => linkPeople ? names?.map(personLink) : names;
      const properties = [
        property("title", film.title),
        property("year", film.year),
        property("directors", people(film.directors)),
        property("cast", people(film.actors)),
        property("genres", film.genres),
        property("countries", film.countries),
        property("runtime", film.runtime),
        // Left empty when unrated, so it can be filled in by hand.
        film.rating == null ? "rating:" : property("rating", film.rating),
        property("letterboxd_rating", film.average),
        property("watched", film.watched),
        property("letterboxd", url),
        property("cover", image ? `[[${image}]]` : poster)
      ].filter(Boolean);
      const parts = [`---
${properties.join("\n")}
---`];
      if (image) parts.push(`![[${image}|230]]`);
      else if (poster) parts.push(`![Poster|230](${poster})`);
      parts.push("## Notes\n\n");
      if (reviews.length) parts.push(reviews.length === 1 ? "## My review" : "## My reviews");
      for (const { text: text2, watchedDate } of reviews) parts.push([...watchedDate ? [`Watched ${watchedDate}`, ""] : [], ...text2.split(/\r?\n/)].map((line) => `> ${line}`.trimEnd()).join("\n"));
      return `${parts.join("\n\n").trimEnd()}
${reviews.length ? "" : "\n"}`;
    }
    var FilmNotes2 = class {
      constructor(app) {
        this.app = app;
        this.index = null;
      }
      read() {
        if (this.index) return this.index;
        const index = this.index = { urls: /* @__PURE__ */ new Map(), names: /* @__PURE__ */ new Map(), paths: /* @__PURE__ */ new Set() };
        for (const file of this.app.vault.getMarkdownFiles()) {
          const data = this.app.metadataCache.getFileCache(file)?.frontmatter, url = data?.letterboxd;
          if (typeof url !== "string" || !url) continue;
          index.paths.add(file.path);
          if (!index.urls.has(url)) index.urls.set(url, file);
          const key = nameKey(data.title, data.year);
          if (!index.names.has(key)) index.names.set(key, []);
          index.names.get(key).push({ file, url });
        }
        return index;
      }
      find(film, url) {
        const { urls, names } = this.read();
        return urls.get(url) || names.get(nameKey(film.title, film.year))?.find((note) => !url || isPage(note.url) !== isPage(url))?.file || null;
      }
      // Returns whether a changed, renamed or deleted file could be a film note.
      changed(path, frontmatter) {
        if (this.index && !this.index.paths.has(path) && !frontmatter?.letterboxd) return false;
        this.index = null;
        return true;
      }
    };
    function renderNoteButton2(parent, block, film, { full = false, onOpen } = {}) {
      const p = block.plugin;
      const wrap = full ? parent.createDiv({ cls: "lb-note" }) : parent;
      const button = wrap.createEl("button", { cls: full ? "lb-note-button mod-cta" : "clickable-icon lb-note-icon" });
      const icon = full ? button.createSpan({ cls: "lb-note-button-icon", attr: { "aria-hidden": "true" } }) : button;
      const label = full && button.createSpan(), hint = full && wrap.createSpan({ cls: "lb-note-hint" });
      const draw = () => {
        const exists = Boolean(p.filmNote(film)), text2 = exists ? "Open note" : "Create note";
        setIcon2(icon, exists ? "file-text" : "file-plus");
        button.classList.toggle("lb-note-exists", exists);
        if (full) button.classList.toggle("mod-cta", !exists);
        button.setAttribute("aria-label", `${text2} for ${film.title}`);
        if (!full) {
          button.setAttribute("title", text2);
          return;
        }
        label.textContent = text2;
        hint.textContent = exists ? "" : "A full note with the poster and film details.";
      };
      button.addEventListener("click", async () => {
        if (await p.openFilmNote(film)) onOpen?.();
      });
      block.noteMarks.push({ el: button, draw });
      draw();
    }
    module2.exports = { FilmNotes: FilmNotes2, SHELF: SHELF2, filmNote: filmNote2, noteName: noteName2, renderNoteButton: renderNoteButton2 };
  }
});

// src/note-suggest.cjs
var require_note_suggest = __commonJS({
  "src/note-suggest.cjs"(exports2, module2) {
    var { AbstractInputSuggest } = require("obsidian");
    module2.exports = class NoteSuggest extends AbstractInputSuggest {
      constructor(app, inputEl, saved, onPick) {
        super(app, inputEl);
        this.app = app;
        this.saved = saved;
        this.onPick = onPick;
      }
      getSuggestions(query) {
        const paths = this.app.vault.getMarkdownFiles().map((file) => file.path).sort((a, b) => a.localeCompare(b));
        if (query === this.saved()) return paths;
        const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
        return paths.filter((path) => words.every((word) => path.toLocaleLowerCase().includes(word)));
      }
      renderSuggestion(path, el) {
        el.setText(path);
      }
      selectSuggestion(path) {
        this.setValue(path);
        this.close();
        this.onPick(path);
      }
    };
  }
});

// src/wall.cjs
var require_wall = __commonJS({
  "src/wall.cjs"(exports2, module2) {
    var known = (value) => typeof value === "number" && Number.isFinite(value);
    var WIDTHS = [6, 8, 10, 12, 14, 16, 20, 24, 28, 34];
    var UNRATED = 4;
    var COLUMN = 5.5;
    var FEWEST = 68;
    var AHEAD = 16;
    var SECTION = 20;
    var SLIGHT = 0.18;
    var MOST = 0.42;
    var stepOf = (rating) => known(rating) ? Math.max(0, Math.min(9, Math.round(rating * 2) - 1)) : UNRATED;
    function wallRating2(films) {
      return films.some((film) => known(film.rating)) ? (film) => film.rating : (film) => film.average;
    }
    var SHAPES = WIDTHS.map((usual, step) => {
      const least = step ? WIDTHS[step - 1] * usual : usual * usual * 0.8, most = step < 9 ? WIDTHS[step + 1] * usual : usual * usual * 1.35, shapes = [];
      for (let width = 3; width < 60; width++) {
        const heights = [];
        for (let height = 3; height < 60; height++) {
          const bend = Math.abs(Math.log(width / height)), area = width * height;
          if (area > least && area < most && bend <= MOST) heights.push({ height, bend, cost: bend * 14 + (bend > SLIGHT ? (bend - SLIGHT) * 60 + 6 : 0) + Math.abs(Math.log(area / usual / usual)) * 4 });
        }
        if (heights.length) shapes.push({ width, heights: heights.sort((a, b) => a.cost - b.cost) });
      }
      return { shapes, narrowest: shapes[0].width };
    });
    var seeded = (seed) => () => (seed = seed * 16807 % 2147483647) / 2147483647;
    function attempt(skyline, queue, count, chance) {
      const tops = skyline.slice(), columns = tops.length, left = queue.slice(), tiles = [], holes = [];
      let bent = 0;
      while (left.length && tiles.length < count) {
        let from = 0;
        for (let i = 1; i < columns; i++) if (tops[i] < tops[from]) from = i;
        let to = from + 1;
        while (to < columns && tops[to] === tops[from]) to++;
        const room = to - from, y = tops[from], before = from ? tops[from - 1] - y : Infinity, after = to < columns ? tops[to] - y : Infinity;
        const near = Math.min(AHEAD, left.length);
        const choices = left[0].passed > AHEAD * 2 ? 1 : near;
        let pick = null, lowest = Infinity, tried = 0;
        for (let i = 0; i < choices; i++) {
          const { step } = left[i];
          if (tried & 1 << step) continue;
          tried |= 1 << step;
          let other = left.length === 1 ? 0 : Infinity;
          for (let j = 0; j < near; j++) if (j !== i) other = Math.min(other, SHAPES[left[j].step].narrowest);
          for (const { width, heights } of SHAPES[step].shapes) {
            if (width > room) break;
            const rest = room - width;
            if (rest && rest < other) continue;
            const bonus = rest ? 3 : 13;
            for (const { height, bend, cost } of heights) {
              if (cost + i * 0.35 - bonus >= lowest) break;
              const evenBefore = height === before, evenAfter = height === after;
              let total = cost + i * 0.35 + chance() * 4;
              if (!rest) total -= 6;
              if (evenBefore || evenAfter) total -= 3;
              if (!rest && evenBefore && evenAfter) total -= 4;
              if (!evenBefore && Math.abs(height - before) < 4) total += 2;
              if (!rest && !evenAfter && Math.abs(height - after) < 4) total += 2;
              if (rest && rest < 12) total += 3;
              if (total < lowest) {
                lowest = total;
                pick = { i, width, height, bend };
              }
            }
          }
        }
        if (!pick) {
          const height = Math.min(before, after);
          holes.push({ x: from, y, width: room, height });
          tops.fill(y + height, from, to);
          continue;
        }
        const [film] = left.splice(pick.i, 1);
        for (let i = 0; i < pick.i; i++) left[i] = { ...left[i], passed: left[i].passed + 1 };
        const x = before >= after ? from : to - pick.width;
        tiles.push({ index: film.index, x, y, width: pick.width, height: pick.height });
        bent += pick.bend + (pick.bend > SLIGHT ? pick.bend * 3 : 0);
        tops.fill(y + pick.height, x, x + pick.width);
      }
      const empty = holes.reduce((sum, hole) => sum + hole.width * hole.height, 0);
      return { tops, left, tiles, holes, empty, bent, score: empty * 3 + bent * 8 + (Math.max(...tops) - Math.min(...tops)) * (left.length ? 0.5 : 4) };
    }
    function fill(steps, columns, attempts) {
      const random = seeded(7), tiles = [], holes = [];
      let queue = steps.map((step, index) => ({ step, index, passed: 0 })), tops = Array(columns).fill(0), empty = 0, bent = 0;
      while (queue.length) {
        let best = null;
        for (let i = 0; i < attempts; i++) {
          const next = attempt(tops, queue, SECTION, i ? random : () => 0);
          if (!best || next.score < best.score) best = next;
          if (i >= 5 && !best.empty && best.bent < best.tiles.length * 0.05) break;
        }
        tiles.push(...best.tiles);
        holes.push(...best.holes);
        queue = best.left;
        tops = best.tops;
        empty += best.empty;
        bent += best.bent;
      }
      return { columns, tiles, holes, empty, bent };
    }
    function coverHoles({ tiles, holes }) {
      for (const hole of holes) {
        let best = null, least = Infinity;
        for (const tile of tiles) {
          const x = Math.min(tile.x, hole.x), y = Math.min(tile.y, hole.y), width = Math.max(tile.x + tile.width, hole.x + hole.width) - x, height = Math.max(tile.y + tile.height, hole.y + hole.height) - y;
          const more = width * height - tile.width * tile.height;
          if (more < least) {
            least = more;
            best = { tile, x, y, width, height };
          }
        }
        if (best) Object.assign(best.tile, { x: best.x, y: best.y, width: best.width, height: best.height, behind: true });
      }
      return tiles;
    }
    var recent = /* @__PURE__ */ new Map();
    function packWall2(films, rating, width = 0) {
      const steps = films.map((film) => stepOf(rating(film))), usual = Math.max(FEWEST, Math.round((width || 700) / COLUMN)), key = `${usual}:${steps.join("")}`;
      if (recent.has(key)) return recent.get(key);
      const sample = steps.slice(0, 50);
      let columns = usual, lowest = Infinity;
      for (let i = 0; i < 13; i++) {
        const count = Math.round(usual * (1 + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * 0.02)), { empty, bent } = fill(sample, count, 4), score = empty / count * 10 + bent / (sample.length || 1) * 30 + i * 0.05;
        if (score < lowest) {
          lowest = score;
          columns = count;
        }
        if (!empty && bent < sample.length * 0.04) break;
      }
      const wall = { columns, tiles: coverHoles(fill(steps, columns, 32)) };
      if (recent.size > 7) recent.delete(recent.keys().next().value);
      recent.set(key, wall);
      return wall;
    }
    module2.exports = { packWall: packWall2, wallRating: wallRating2, WIDTHS };
  }
});

// src/search.cjs
var require_search = __commonJS({
  "src/search.cjs"(exports2, module2) {
    var clean = (value) => String(value ?? "").toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    var FILLER = /* @__PURE__ */ new Set(["film", "films", "from", "with", "in", "by", "and"]);
    var FIELDS = { director: "directors", actor: "actors", genre: "genres", country: "countries" };
    var indexed = /* @__PURE__ */ new WeakMap();
    function index(film) {
      let entry = indexed.get(film);
      if (!entry) {
        const title = clean(`${film.title} ${film.year ?? ""}`), split = (list) => (list || []).flatMap((name) => clean(name).split(" "));
        entry = { title, tokens: title.split(" "), people: split([...film.directors || [], ...film.actors || []]), genres: split(film.genres) };
        indexed.set(film, entry);
      }
      return entry;
    }
    function viewingDays(film) {
      if (film.watched?.length) return film.watched.map((date2) => String(date2).slice(0, 10));
      const logged = String(film.loggedDate || ""), date = new Date(logged);
      if (!logged || Number.isNaN(date.getTime())) return [];
      return [logged.length === 10 ? logged : dayKey(date)];
    }
    var dayKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    var isRated = (value) => Number.isFinite(value) && value >= 0.5 && value <= 5;
    var inYears = (from, to) => (film) => film.year != null && film.year >= from && film.year <= to;
    var hasRuntime = (film) => Number.isInteger(film.runtime) && film.runtime >= 0;
    function parseSearch(query, { rating = (film) => film.rating, now = /* @__PURE__ */ new Date() } = {}) {
      const conditions = [];
      let rest = ` ${query.toLocaleLowerCase().replace(/[“”]/g, '"').replace(/’/g, "'").replace(/\s+/g, " ")} `;
      const take = (pattern, read) => {
        rest = rest.replace(pattern, (...match) => {
          conditions.push(read(match));
          return " ";
        });
      };
      take(/ (director|actor|genre|country):\s*(?:"([^"]+)"|(\S+))(?= )/g, ([, field, exact, word]) => {
        const wanted = clean(exact || word);
        return { label: `${field}: ${exact || word}`, test: (film) => (film[FIELDS[field]] || []).some((name) => exact ? clean(name) === wanted : clean(name).includes(wanted)) };
      });
      take(/"([^"]+)"/g, ([, phrase]) => {
        const wanted = clean(phrase);
        return { label: `\u201C${phrase}\u201D`, test: (film) => index(film).title.includes(wanted) };
      });
      const stars = (value, compare) => ({
        label: `${{ ">": "over ", "<": "under " }[compare] || ""}${value} ${value === 1 ? "star" : "stars"}${{ ">=": " or more", "<=": " or less" }[compare] || ""}`,
        test: (film) => {
          const own = rating(film);
          if (!isRated(own)) return false;
          return compare === ">=" ? own >= value : compare === "<=" ? own <= value : compare === ">" ? own > value : compare === "<" ? own < value : Math.round(own * 2) / 2 === value;
        }
      });
      const compared = { over: ">", above: ">", under: "<", below: "<", "at least": ">=", "at most": "<=" };
      take(/ (>=|<=|>|<|over |above |under |below |at least |at most )?\s*([0-5](?:\.5)?)\s*(\+)?[ -]?(?:stars?|★)\s*(\+|or (?:more|higher|better|above)|or (?:less|lower|below))?(?= )/g, ([, before, value, plus, after]) => stars(Number(value), before ? compared[before.trim()] || before.trim() : plus || after === "+" || /^or (?:more|higher|better|above)/.test(after || "") ? ">=" : after ? "<=" : ""));
      take(/ (★{1,5})(½)?(?= )/g, ([, full, half]) => stars(full.length + (half ? 0.5 : 0), ""));
      take(/ (under|below|less than|shorter than|over|above|more than|longer than|<=|>=|<|>)\s*(\d+(?:\.\d+)?)\s*(h|hrs?|hours?|m|mins?|minutes?)(?= )/g, ([, side, amount, unit]) => {
        const minutes = Number(amount) * (unit.startsWith("h") ? 60 : 1), least = /^(?:over|above|more|longer|>)/.test(side), equal = side.endsWith("=");
        return { label: `${least ? "over" : "under"} ${amount} ${unit.startsWith("h") ? "h" : "min"}`, test: (film) => hasRuntime(film) && (least ? film.runtime > minutes : film.runtime < minutes) || equal && film.runtime === minutes };
      });
      const logged = (start, label, verb) => ({ label: `${verb} ${label}`, test: (film) => (verb !== "logged" && film.watched?.length ? film.watched : [String(film.loggedDate || "")]).some((date) => date.startsWith(start)) });
      take(/ (logged|watched|seen)(?::| )(?:on )?(\d{4}-\d{2}-\d{2})(?= )/g, ([, verb, day]) => ({ label: `${verb} ${day}`, test: (film) => viewingDays(film).includes(day) }));
      take(/ (logged|watched|seen)(?::| )(?:in )?(\d{4}(?:-\d{2})?)(?= )/g, ([, verb, date]) => logged(date, date, verb));
      take(/ (logged|watched|seen) (this year|last year|this month)(?= )/g, ([, verb, when]) => {
        const year = now.getFullYear();
        return logged(when === "last year" ? String(year - 1) : when === "this year" ? String(year) : `${year}-${String(now.getMonth() + 1).padStart(2, "0")}`, when, verb);
      });
      take(/ ((?:18|19|20)\d\d) ?(?:-|–|to) ?((?:18|19|20)\d\d)(?= )/g, ([, a, b]) => ({ label: `${a}\u2013${b}`, test: inYears(Math.min(a, b), Math.max(a, b)) }));
      take(/ (before|after|since) ((?:18|19|20)\d\d)(?= )/g, ([, side, year]) => ({ label: `${side} ${year}`, test: side === "before" ? inYears(0, year - 1) : inYears(side === "since" ? Number(year) : Number(year) + 1, 9999) }));
      take(/ (?:the )?'?((?:18|19|20)?\d0)'?s(?= )/g, ([, digits]) => {
        const decade = digits.length === 4 ? Number(digits) : Number(digits) + (Number(digits) <= 20 ? 2e3 : 1900);
        return { label: `${decade}s`, test: inYears(decade, decade + 9) };
      });
      take(/ (unrated|not rated|rated)(?= )/g, ([, word]) => word === "rated" ? { label: "rated", test: (film) => isRated(rating(film)) } : { label: "unrated", test: (film) => !isRated(rating(film)) });
      take(/ (unreviewed|not reviewed|reviewed)(?= )/g, ([, word]) => word === "reviewed" ? { label: "reviewed", test: (film) => Boolean(film.reviews?.length) } : { label: "no review", test: (film) => !film.reviews?.length });
      take(/ (?:rewatched|rewatches)(?= )/g, () => ({ label: "rewatched", test: (film) => film.watched?.length > 1 }));
      take(/ (?:shorts|short films)(?= )/g, () => ({ label: "shorts", test: (film) => hasRuntime(film) && film.runtime <= 40 }));
      take(/ (?:movies|features|feature films)(?= )/g, () => ({ label: "movies", test: (film) => hasRuntime(film) && film.runtime > 40 }));
      rest = rest.replace(/ directed by /g, " ");
      const words = clean(rest).split(" ").filter((word) => word && !(conditions.length && FILLER.has(word)));
      return { conditions, words };
    }
    function within(a, b, limit) {
      if (Math.abs(a.length - b.length) > limit) return false;
      let before = [], last = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= a.length; i++) {
        const row = [i];
        for (let j = 1; j <= b.length; j++) {
          row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + Number(a[i - 1] !== b[j - 1]));
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
        }
        if (Math.min(...row) > limit) return false;
        before = last;
        last = row;
      }
      return last[b.length] <= limit;
    }
    var matches = (entry, word) => entry.title.includes(word) || entry.genres.includes(word) || word.length > 2 && entry.people.some((name) => name.startsWith(word));
    function nearMatcher() {
      const compared = /* @__PURE__ */ new Map();
      return (entry, word) => {
        if (matches(entry, word)) return true;
        const limit = word.length > 7 ? 2 : word.length > 3 ? 1 : 0;
        if (!limit) return false;
        if (!compared.has(word)) compared.set(word, /* @__PURE__ */ new Map());
        const known = compared.get(word), near = (token) => {
          if (!known.has(token)) known.set(token, within(word, token, limit) || token.length > word.length && word.length > 4 && within(word, token.slice(0, word.length), limit));
          return known.get(token);
        };
        return entry.tokens.some(near) || entry.people.some(near) || entry.genres.some(near);
      };
    }
    function prepareSearch2(films, start = 0) {
      const end = Math.min(films.length, start + 250);
      for (let i = start; i < end; i++) index(films[i]);
      if (end < films.length) setTimeout(() => prepareSearch2(films, end));
    }
    function searchFilms2(films, query, options) {
      const literal = clean(query);
      if (!query.trim()) return { films, labels: [], close: false };
      const { conditions, words } = parseSearch(query, options), allowed = (film) => conditions.every((condition) => condition.test(film));
      const find = (match) => films.filter((film) => literal && index(film).title.includes(literal) || allowed(film) && words.every((word) => match(index(film), word)));
      const usable = conditions.length || words.length;
      const exact = usable ? find(matches) : films.filter((film) => film.title.includes(query.trim()));
      const close = !exact.length && words.length > 0;
      return { films: close ? find(nearMatcher()) : exact, labels: conditions.map((condition) => condition.label), close };
    }
    module2.exports = { viewingDays, dayKey, searchFilms: searchFilms2, prepareSearch: prepareSearch2, clean };
  }
});

// src/insights.cjs
var require_insights = __commonJS({
  "src/insights.cjs"(exports2, module2) {
    var { viewingDays, dayKey } = require_search();
    var isRated = (film) => Number.isFinite(film.rating) && film.rating >= 0.5 && film.rating <= 5;
    var mean = (films) => films.reduce((sum, film) => sum + film.rating, 0) / films.length;
    var GROUPS = [["directors", "Directors", "director"], ["actors", "Actors", "actor"], ["genres", "Genres", "genre"], ["countries", "Countries", "country"]];
    var MIN_RATED = 3;
    var LENGTHS = [["< 1h", "Under 1 hour", 0, 60, "under 60 min"], ["1h", "1 hour to 1 hour 29", 60, 90, "over 59 min under 90 min"], ["1\xBDh", "1 hour 30 to 1 hour 59", 90, 120, "over 89 min under 120 min"], ["2h", "2 hours to 2 hours 29", 120, 150, "over 119 min under 150 min"], ["2\xBDh", "2 hours 30 to 2 hours 59", 150, 180, "over 149 min under 180 min"], ["3h+", "3 hours or more", 180, Infinity, "over 179 min"]];
    var noon = (day) => /* @__PURE__ */ new Date(`${day}T12:00:00`);
    function activity(films) {
      const days = /* @__PURE__ */ new Map(), weekdays = Array(7).fill(0);
      for (const film of films) for (const day of viewingDays(film)) if (!Number.isNaN(noon(day).getTime())) days.set(day, (days.get(day) || 0) + 1);
      let streak = 0, run = 0, before = "", busiest = null;
      for (const day of [...days.keys()].sort()) {
        const date = noon(day), count = days.get(day);
        weekdays[(date.getDay() + 6) % 7] += count;
        date.setDate(date.getDate() - 1);
        run = dayKey(date) === before ? run + 1 : 1;
        before = day;
        streak = Math.max(streak, run);
        if (count > (busiest?.count || 0)) busiest = { day, count };
      }
      return { days, weekdays, streak, busiest };
    }
    var topFilms = (films, count) => films.filter(isRated).sort((a, b) => b.rating - a.rating || (b.watched?.length || 0) - (a.watched?.length || 0) || String(b.loggedDate || "").localeCompare(String(a.loggedDate || ""))).slice(0, count);
    function insights2(films, now = /* @__PURE__ */ new Date()) {
      const months = [];
      for (let back = 11; back >= 0; back--) {
        const month = new Date(now.getFullYear(), now.getMonth() - back, 1);
        months.push([`${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`, 0]);
      }
      const byMonth = new Map(months.map((entry) => [entry[0], entry])), decades = /* @__PURE__ */ new Map();
      let thisYear = 0, reviewed = 0, words = 0, longest = null, longestWords = 0, rewatched = 0, mostWatched = null;
      for (const film of films) {
        const date = String(film.loggedDate || "");
        if (date.startsWith(String(now.getFullYear()))) thisYear++;
        const month = byMonth.get(date.slice(0, 7));
        if (month) month[1]++;
        if (film.reviews?.length) reviewed++;
        if (film.watched?.length > 1) {
          rewatched++;
          if (film.watched.length > (mostWatched?.watched.length || 0)) mostWatched = film;
        }
        for (const review of film.reviews || []) {
          const count = review.text.split(/\s+/).filter(Boolean).length;
          words += count;
          if (count > longestWords) {
            longestWords = count;
            longest = film;
          }
        }
        if (isRated(film) && film.year != null) {
          const decade = Math.floor(film.year / 10) * 10;
          if (!decades.has(decade)) decades.set(decade, []);
          decades.get(decade).push(film);
        }
      }
      const groups = {};
      for (const [key] of GROUPS) {
        const names = /* @__PURE__ */ new Map();
        for (const film of films) for (const name of new Set(film[key] || [])) {
          if (!names.has(name)) names.set(name, []);
          names.get(name).push(film);
        }
        groups[key] = [...names].map(([name, own]) => {
          const rated = own.filter(isRated);
          return { name, count: own.length, rated: rated.length, average: rated.length ? mean(rated) : null };
        });
      }
      const lengths = LENGTHS.map(([key, name, from, to, query]) => ({ key, name, query, count: films.filter((film) => Number.isInteger(film.runtime) && film.runtime > 0 && film.runtime >= from && film.runtime < to).length }));
      const best = [...decades].filter(([, own]) => own.length >= MIN_RATED).map(([decade, own]) => ({ decade, average: mean(own), count: own.length })).sort((a, b) => b.average - a.average)[0] || null;
      return { ...activity(films), lengths, top: topFilms(films, 10), months, thisYear, reviewed, words, longest, longestWords, rewatched, mostWatched, bestDecade: best, groups, detailed: films.filter((film) => film.directors).length };
    }
    function topNames2(entries, order) {
      const list = order === "rating" ? entries.filter((entry) => entry.rated >= MIN_RATED) : entries.filter((entry) => entry.count > 1);
      return list.sort((a, b) => (order === "rating" ? b.average - a.average || b.count - a.count : b.count - a.count || (b.average || 0) - (a.average || 0)) || a.name.localeCompare(b.name)).slice(0, 10);
    }
    function renderGroups2(panel, block, data, total, show) {
      const section = panel.createEl("section", { cls: "lb-facts-panel lb-wide" });
      const head = section.createDiv({ cls: "lb-group-head" });
      const pick = (label, options, value, change) => {
        const select2 = head.createEl("select", { attr: { "aria-label": label } });
        for (const [key, text2] of options) select2.createEl("option", { value: key, text: text2 });
        select2.value = value;
        select2.addEventListener("change", () => {
          change(select2.value);
          draw();
        });
      };
      block.statGroup || (block.statGroup = "directors");
      block.statOrder || (block.statOrder = "count");
      pick("Statistic", GROUPS, block.statGroup, (value) => {
        block.statGroup = value;
      });
      pick("Order", [["count", "Most watched"], ["rating", "Highest rated"]], block.statOrder, (value) => {
        block.statOrder = value;
      });
      const body = section.createDiv({ cls: "lb-names" });
      const draw = () => {
        body.empty();
        const [key, , field] = GROUPS.find(([name]) => name === block.statGroup), names = topNames2([...data.groups[key]], block.statOrder), most = Math.max(1, ...names.map((entry) => entry.count));
        if (!names.length) body.createDiv({ cls: "lb-chart-subtitle", text: !data.detailed ? "Refresh the library to load directors, actors, genres and countries." : block.statOrder === "rating" ? `Rate at least ${MIN_RATED} films by the same name to see this.` : "Nothing appears more than once yet." });
        for (const { name, count, average } of names) {
          const row = body.createEl("button", { cls: "lb-name", attr: { "aria-label": `${name}: ${count} films. Show in library.` } });
          row.createSpan({ cls: "lb-name-bar" }).style.width = `${count / most * 100}%`;
          row.createSpan({ text: name, cls: "lb-name-text" });
          row.createSpan({ text: `${count} films`, cls: "lb-name-count" });
          row.createSpan({ text: average == null ? "\u2014" : `${average.toFixed(2)} \u2605`, cls: "lb-name-rating" });
          row.addEventListener("click", () => show(`${field}:"${name}"`));
        }
      };
      draw();
      if (data.detailed && data.detailed < total) section.createDiv({ cls: "lb-updated", text: `Based on ${data.detailed} of ${total} films. Refresh to load the rest.` });
    }
    function renderCalendar2(panel, data, show, now = /* @__PURE__ */ new Date()) {
      const DAYS = 7, start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
      start.setDate(start.getDate() - (start.getDay() + 6) % 7 - 52 * DAYS);
      const today2 = dayKey(now), label = (day, style) => new Intl.DateTimeFormat(void 0, style).format(noon(day)), films = (count) => `${count} ${count === 1 ? "film" : "films"}`;
      const dayName = new Intl.DateTimeFormat(void 0, { weekday: "short", month: "short", day: "numeric", year: "numeric" }), monthName = new Intl.DateTimeFormat(void 0, { month: "short" });
      const section = panel.createEl("section", { cls: "lb-facts-panel lb-wide lb-calendar-panel" });
      section.createDiv({ text: "Your year in films", cls: "lb-section-title" });
      const subtitle = section.createDiv({ cls: "lb-chart-subtitle" });
      const scroll = section.createDiv({ cls: "lb-calendar-scroll" }), grid = scroll.createDiv({ cls: "lb-calendar" });
      let total = 0, active = 0, month = -1;
      for (let week = 0; week < 53; week++) {
        if (start.getMonth() !== month) {
          if (week < 50) grid.createSpan({ text: monthName.format(start), cls: "lb-calendar-month" }).style.gridColumn = `${week + 1} / span 4`;
          month = start.getMonth();
        }
        for (let i = 0; i < DAYS; i++) {
          const day = dayKey(start), count = data.days.get(day) || 0, name = day > today2 ? "" : dayName.format(start);
          start.setDate(start.getDate() + 1);
          if (day > today2) continue;
          total += count;
          active += Number(count > 0);
          const cell = grid.createSpan({ cls: `lb-day lb-day-${Math.min(count, 4)}`, attr: { title: `${name}: ${count ? films(count) : "no films"}` } });
          cell.style.gridColumn = String(week + 1);
          cell.style.gridRow = String(i + 2);
          if (count) cell.addEventListener("click", () => show(`watched:${day}`));
        }
      }
      subtitle.textContent = `${films(total)} on ${active} ${active === 1 ? "day" : "days"} in the last 12 months`;
      grid.setAttribute("role", "img");
      grid.setAttribute("aria-label", subtitle.textContent);
      const facts = section.createDiv({ cls: "lb-calendar-facts" });
      if (data.streak > 1) facts.createSpan({ text: `Longest streak: ${data.streak} days in a row` });
      if (data.busiest?.count > 1) facts.createSpan({ text: `Busiest day: ${label(data.busiest.day, { month: "short", day: "numeric", year: "numeric" })}, ${films(data.busiest.count)}` });
      const view = section.ownerDocument.defaultView;
      view?.requestAnimationFrame?.(() => {
        scroll.scrollLeft = scroll.scrollWidth;
      });
    }
    module2.exports = { renderCalendar: renderCalendar2, insights: insights2, topNames: topNames2, renderGroups: renderGroups2 };
  }
});

// src/besties.cjs
var require_besties = __commonJS({
  "src/besties.cjs"(exports2, module2) {
    var MAX_AGE = 864e5;
    var SEARCH_LIMIT = 20;
    var SHOWN = 50;
    var fansPath = (film) => `${film.path}fans/`;
    var searchPath = (films) => `/search/members/${films.map((film) => `fan:${film.path.split("/")[2]}`).join("+")}/`;
    function parseFavorites2(html) {
      const doc = new DOMParser().parseFromString(html, "text/html");
      return [...doc.querySelectorAll("#favourites [data-item-link]")].map((el) => ({ path: el.dataset.itemLink, title: (el.dataset.itemName || "").replace(/\s+\(\d{4}\)$/, "") })).filter((film) => /^\/film\/[a-z0-9][a-z0-9:_-]*\/$/.test(film.path) && film.title).slice(0, 4);
    }
    function parsePeople2(html) {
      const doc = new DOMParser().parseFromString(html, "text/html"), people = [];
      for (const el of doc.querySelectorAll(".person-summary")) {
        const link = el.querySelector("a.name"), username = (link?.getAttribute("href") || "").replace(/\//g, "").toLowerCase();
        if (!/^[a-z0-9_]{1,40}$/.test(username)) continue;
        for (const badge of link.querySelectorAll(".badge")) badge.remove();
        people.push({ username, name: link.textContent.trim() || username, avatar: el.querySelector("img")?.getAttribute("src") || null });
      }
      return people;
    }
    function parseFanCount(html) {
      const label = new DOMParser().parseFromString(html, "text/html").querySelector('.tooltip[title$=" fans"], [title$="\xA0fans"]')?.getAttribute("title");
      return Number((label || "").replace(/\D/g, "")) || 0;
    }
    function combinations2(films) {
      const groups = [];
      for (let mask = 1; mask < 1 << films.length; mask++) {
        const group = films.filter((_, i) => mask & 1 << i);
        if (group.length > 1) groups.push(group);
      }
      return groups.sort((a, b) => b.length - a.length);
    }
    var Besties2 = class {
      constructor(plugin, tools) {
        this.plugin = plugin;
        this.tools = tools;
        this.busy = false;
        this.error = "";
      }
      get data() {
        const saved = this.plugin.data.besties;
        return saved?.username === this.plugin.settings.username ? saved : null;
      }
      draw() {
        for (const block of this.plugin.blocks) if (block.tab === "besties") block.render();
      }
      // Opening the tab looks people up once a day.
      open() {
        if (!(Date.now() - Date.parse(this.data?.lastSync) < MAX_AGE)) return this.find();
      }
      async find() {
        const p = this.plugin, username = p.settings.username;
        if (this.busy || !username) return;
        this.busy = true;
        this.error = "";
        this.draw();
        try {
          const favorites = parseFavorites2(await p.fetchPublic(`/${username}/`)), people = /* @__PURE__ */ new Map(), more = {};
          let fans = 0;
          const searches = combinations2(favorites).map((films) => ({ films, path: `/s${searchPath(films)}` }));
          for (const film of favorites) searches.push({ films: [film], path: fansPath(film) });
          let failed = 0;
          const results = await this.tools.pool(searches, 4, async ({ films, path }) => {
            const html = await p.fetchPublic(path).catch((error) => {
              if (++failed === searches.length) throw error;
              return "";
            }), found = parsePeople2(html);
            if (films.length === 1) fans += parseFanCount(html);
            else if (found.length >= SEARCH_LIMIT) more[films.length] = true;
            return found;
          });
          for (let place = 0; place < Math.max(0, ...results.map((found) => found.length)); place++) results.forEach((found, i) => {
            const person = found[place];
            if (!person || person.username === username) return;
            if (!people.has(person.username)) people.set(person.username, { ...person, shared: [] });
            const { shared } = people.get(person.username);
            for (const { path } of searches[i].films) if (!shared.includes(path)) shared.push(path);
          });
          await p.saveBesties({ username, favorites, people: [...people.values()], fans, more, lastSync: (/* @__PURE__ */ new Date()).toISOString() });
        } catch (error) {
          this.error = error.message || "Letterboxd could not be read.";
        } finally {
          this.busy = false;
          if (!p.unloaded) this.draw();
        }
      }
    };
    function renderBesties2(root, block) {
      const p = block.plugin, besties = p.besties, data = besties.data, wrap = root.createDiv({ cls: "lb-besties" });
      const message = (text2) => wrap.createDiv({ cls: "lb-empty", text: text2 });
      if (!p.settings.username) {
        message("Set your Letterboxd username to find besties.");
        return;
      }
      if (besties.error) wrap.createDiv({ text: besties.error, cls: "lb-status lb-error", attr: { role: "status" } });
      if (!data) {
        if (besties.busy) message("Looking for people with your favorite films\u2026");
        else wrap.createEl("button", { text: "Find besties" }).addEventListener("click", () => besties.find());
        return;
      }
      const { favorites, people } = data;
      if (!favorites.length) {
        message("Pick your favorite films on your Letterboxd profile first.");
        wrap.createEl("button", { text: "Check again" }).addEventListener("click", () => besties.find());
        return;
      }
      const posters = wrap.createDiv({ cls: "lb-favorites" }), known = new Map([...p.activeWatchlist(), ...p.activeFilms()].map((film) => [film.path, p.posterOf(film)]));
      for (const { path, title } of favorites) {
        const poster = posters.createDiv({ cls: "lb-card-poster", attr: { title } });
        poster.createSpan({ text: title });
        const src = p.settings.showPosters && besties.tools.image(known.get(path), 150, 225);
        if (src) poster.createEl("img", { attr: { src, alt: "", referrerpolicy: "no-referrer" } }).addEventListener("error", (event) => event.target.remove(), { once: true });
      }
      const sharing = (count) => people.filter((person) => person.shared.length === count);
      const counts = favorites.map((_, i) => i + 1);
      const chosen = counts.includes(block.bestieCount) ? block.bestieCount : [...counts].reverse().find((count) => sharing(count).length) || 1;
      const choice = wrap.createDiv({ cls: "lb-bestie-choice", attr: { role: "group", "aria-label": "Favorites in common" } });
      choice.createSpan({ text: "Favorites in common" });
      for (const count of counts)
        choice.createEl("button", { text: String(count), attr: { "aria-label": `${count} in common`, "aria-pressed": String(count === chosen) } }).addEventListener("click", () => {
          block.bestieCount = count;
          block.render();
        });
      const found = sharing(chosen);
      const shown = found.slice(0, SHOWN), all = chosen === 1 ? Math.max(data.fans, found.length) : found.length;
      const amount = `${chosen === 1 && data.fans ? "about " : ""}${all.toLocaleString()}${data.more[chosen] ? "+" : ""} ${all === 1 ? "person" : "people"}`;
      wrap.createDiv({ cls: "lb-bestie-total", text: besties.busy ? "Updating\u2026" : all > shown.length ? `Showing ${shown.length} of ${amount}` : amount, attr: { role: "status", "aria-live": "polite" } });
      if (!found.length) message(`Nobody found with ${chosen === favorites.length && chosen > 1 ? `all ${chosen}` : chosen} of your favorites.`);
      for (const person of shown) {
        const row = wrap.createEl("a", { cls: "lb-person", href: `https://letterboxd.com/${person.username}/`, attr: { target: "_blank", rel: "noopener noreferrer" } });
        const face = row.createDiv({ cls: "lb-avatar" }), src = p.settings.showPosters && besties.tools.image(person.avatar, 80, 80);
        if (src) face.createEl("img", { attr: { src, alt: "", loading: "lazy", referrerpolicy: "no-referrer" } }).addEventListener("error", (event) => event.target.remove(), { once: true });
        const caption = row.createDiv({ cls: "lb-film-caption" });
        caption.createDiv({ text: person.name });
        caption.createDiv({ text: favorites.filter((film) => person.shared.includes(film.path)).map((film) => film.title).join(", "), cls: "lb-film-meta" });
      }
      if (all <= shown.length && !data.more[chosen]) return;
      const links = wrap.createDiv({ cls: "lb-bestie-links" });
      links.createDiv({ text: "Show all on Letterboxd" });
      const groups = chosen === 1 ? favorites.map((film) => [film]) : combinations2(favorites).filter((group) => group.length === chosen);
      for (const group of groups)
        links.createEl("a", { text: group.map((film) => film.title).join(" + "), href: `https://letterboxd.com${group.length === 1 ? fansPath(group[0]) : searchPath(group)}`, attr: { target: "_blank", rel: "noopener noreferrer" } });
    }
    module2.exports = { Besties: Besties2, renderBesties: renderBesties2, parseFavorites: parseFavorites2, parsePeople: parsePeople2, parseFanCount, combinations: combinations2 };
  }
});

// src/plugin.cjs
var { Plugin, PluginSettingTab, Setting, Menu, Modal, ItemView, MarkdownRenderChild, Notice, Platform, requestUrl, requireApiVersion, setIcon } = require("obsidian");
var { EditorView } = require("@codemirror/view");
var { inflateSync: inflateSync2 } = (init_inflate(), __toCommonJS(inflate_exports));
var { INTRO, parseDiary, changeDiary, findFilm, renderDiary, today } = require_diary();
var { FilmNotes, SHELF, filmNote, noteName, renderNoteButton } = require_film_notes();
var NoteSuggest = require_note_suggest();
var { packWall, wallRating } = require_wall();
var { searchFilms, prepareSearch } = require_search();
var { renderCalendar, insights, topNames, renderGroups } = require_insights();
var { Besties, renderBesties, parseFavorites, parsePeople, combinations } = require_besties();
var PAGE_SIZES = [25, 50, 100, 0];
var pageSize = (value) => PAGE_SIZES.includes(value) ? value : 50;
var LIBRARY_VIEW = "letterboxd-library-view";
var OPTIONAL_TABS = [["watchlist", "Watchlist", "showWatchlist"], ["stats", "Stats", "showStats"], ["besties", "Besties", "showBesties"]];
var DEFAULT_SETTINGS = { showWatchlist: true, showStats: true, showBesties: true, username: "", notePath: "Letterboxd.md", showPosters: true, refreshBeforeCopy: true, pageSize: 50, layout: "wall", wallSize: "own", ownPosters: true, showBackdrops: true, privateDiary: false, diaryPath: "Letterboxd private diary.md", filmNotesFolder: "Film notes", linkPeople: false, savePosters: false };
var BASES_VERSION = "1.9.10";
var REQUEST_CONCURRENCY = 6;
var REQUEST_TIMEOUT = 3e4;
var METADATA_MAX_AGE = 30 * 864e5;
var STALE_PER_REFRESH = 30;
var BACKFILL_PER_REFRESH = 500;
var HISTORY_LIMIT = 5;
var DETAIL_FAILURE_LIMIT = 12;
var EARLY_SAVE_SIZE = 25;
var DETAILS_PER_SAVE = 100;
var WATCHLIST_FULL_AGE = 7 * 864e5;
var LIST_BATCH = 25;
var LARGE_LIBRARY = 1500;
var TYPING_PAUSE = 120;
var UNREADABLE_LIMIT = 5;
var FILM_PATH = /^\/film\/[a-z0-9][a-z0-9:_-]*\/$/;
var FILM_LINK = /^https:\/\/(?:boxd\.it\/[A-Za-z0-9]+|letterboxd\.com\/film\/[a-z0-9][a-z0-9:_-]*\/?)$/;
var listMembership = ({ account, username, films, watchlist }) => JSON.stringify([
  account,
  username,
  films.map((film) => film.path).sort(),
  watchlist?.username,
  watchlist?.films.map((film) => film.path).sort()
]);
function parseListHistory(raw) {
  const history = JSON.parse(raw);
  if (!Array.isArray(history) || history.some(
    (snapshot) => !snapshot || typeof snapshot.account !== "string" || typeof snapshot.username !== "string" || !Number.isFinite(Date.parse(snapshot.savedAt)) || !Array.isArray(snapshot.films) || snapshot.watchlist != null && !Array.isArray(snapshot.watchlist.films)
  )) throw new Error("List history could not be read.");
  return history;
}
async function pool(items, limit, task) {
  const results = new Array(items.length);
  let next = 0, failed = false;
  const worker = async () => {
    while (next < items.length && !failed) {
      const i = next++;
      try {
        results[i] = await task(items[i], i);
      } catch (error) {
        failed = true;
        throw error;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
async function request(options) {
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Letterboxd did not respond. Try again later.")), REQUEST_TIMEOUT);
  });
  try {
    return await Promise.race([requestUrl(options), late]);
  } finally {
    clearTimeout(timer);
  }
}
var TITLE_ORDER = new Intl.Collator("en", { sensitivity: "base", numeric: true });
var LOCALE_ORDER = new Intl.Collator();
var codeOrder = (a, b) => a < b ? -1 : a > b ? 1 : 0;
var LINE = (f) => f.year == null ? f.title : `${f.title} (${f.year})`;
var filmKey = (f) => `${f.title}\0${f.year}`;
function uniqueByTitle(films, keyOf = filmKey) {
  const byTitle = /* @__PURE__ */ new Map();
  for (const film of films) {
    const key = keyOf(film);
    byTitle.set(key, byTitle.has(key) ? null : film);
  }
  return byTitle;
}
function matchByTitle(from, to) {
  const title = (f) => f.title, source = uniqueByTitle(from), target = uniqueByTitle(to), sourceTitles = uniqueByTitle(from, title), targetTitles = uniqueByTitle(to, title);
  return (film) => {
    if (source.get(filmKey(film)) !== film) return null;
    if (target.has(filmKey(film))) return target.get(filmKey(film));
    const named = sourceTitles.get(film.title) === film ? targetTitles.get(film.title) : null;
    return named && film.year == null !== (named.year == null) ? named : null;
  };
}
var laterDate = (a, b) => (a || "") > (b || "") ? a : b || null;
var detailFields = ({ runtime, releaseDate: releaseDate2, poster, backdrop, average, directors, actors, genres, countries, metadataAt }) => ({ runtime, releaseDate: releaseDate2, poster, backdrop, average, directors, actors, genres, countries, metadataAt });
var wantsPoster = (film) => Boolean(film.posterId) && film.ownPoster?.id !== film.posterId && FILM_PATH.test(film.path);
var kind = (f) => Number.isInteger(f.runtime) && f.runtime >= 0 ? f.runtime <= 40 ? "short" : "movie" : "unknown";
var selected = /* @__PURE__ */ new WeakMap();
function select(films, group = "all") {
  let groups = selected.get(films);
  if (!groups) {
    groups = /* @__PURE__ */ new Map();
    selected.set(films, groups);
  }
  if (!groups.has("all")) groups.set("all", [...new Map(films.map((f) => [f.path, f])).values()].sort((a, b) => TITLE_ORDER.compare(a.title, b.title) || a.year - b.year));
  if (!groups.has(group)) groups.set(group, groups.get("all").filter((f) => kind(f) === group));
  return groups.get(group).slice();
}
function text(films, group) {
  const filmsByDate = filterFilms(films, { category: group, sort: "logged", direction: "desc" });
  const groups = /* @__PURE__ */ new Map(), unrated = [];
  for (const film of filmsByDate) {
    if (!Number.isFinite(film.rating) || film.rating < 0.5 || film.rating > 5) unrated.push(LINE(film));
    else {
      if (!groups.has(film.rating)) groups.set(film.rating, []);
      groups.get(film.rating).push(LINE(film));
    }
  }
  const sections = [];
  for (let rating = 5; rating >= 0.5; rating -= 0.5) if (groups.has(rating)) sections.push(`${rating} STAR RATED:

${groups.get(rating).join("\n")}`);
  if (unrated.length) sections.push(`UNRATED:

${unrated.join("\n")}`);
  return sections.join("\n\n");
}
function parseList(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const poster = '[data-component-class="LazyPoster"]';
  const gridRows = doc.querySelectorAll(`.poster-list ${poster}, .poster-grid ${poster}`);
  const rows = gridRows.length ? gridRows : doc.querySelectorAll(poster);
  const films = [...rows].flatMap((el) => {
    const { itemLink, targetLink, itemName, itemFullDisplayName } = el.dataset;
    const path = [itemLink, targetLink].map((link) => /^(?:https:\/\/letterboxd\.com)?(\/film\/[a-z0-9][a-z0-9:_-]*)\/?$/.exec(link || "")?.[1]).find(Boolean);
    const names = [itemFullDisplayName, itemName, el.querySelector("img[alt]")?.alt].map((name) => name?.trim()).filter(Boolean);
    const match = names.map((name) => /^(.+)\s+\((\d{4})\)$/.exec(name)).find(Boolean);
    const title = match?.[1].trim() || names[0];
    if (!path || !title) return [];
    const ratingClass = el.closest("li")?.querySelector(".rating")?.className || "";
    const rated = /\brated-(\d+)\b/.exec(ratingClass);
    const rating = rated && Number(rated[1]) >= 1 && Number(rated[1]) <= 10 ? Number(rated[1]) / 2 : null;
    const posterId = /"preferredAlternativePosterId"\s*:\s*"(\d{1,12})"/.exec(el.dataset.resolvablePosterPath || "")?.[1];
    return [{ title, year: match ? Number(match[2]) : null, path: `${path}/`, runtime: null, rating, ...posterId ? { posterId } : {} }];
  });
  const skipped = rows.length - films.length;
  if (skipped && !films.length) throw new Error("Letterboxd returned an unfamiliar film format. Your saved list was kept.");
  const next = doc.querySelector(".paginate-nextprev a.next")?.getAttribute("href");
  const countText = doc.querySelector(".section-heading .tooltip[title]")?.getAttribute("title") || doc.querySelector(".js-watchlist-count")?.textContent || "";
  const countMatch = /([\d,\s\u00a0]+)\s+(?:films?|titles?)/.exec(countText);
  return { films, next, skipped, count: countMatch ? Number(countMatch[1].replace(/\D/g, "")) : null };
}
function parseRuntime(html) {
  const duration = /"duration"\s*:\s*"PT(?:(\d+)H)?(?:(\d+)M)?"/.exec(html);
  if (duration && (duration[1] || duration[2])) return Number(duration[1] || 0) * 60 + Number(duration[2] || 0);
  const mins = /(\d+)(?:&nbsp;|\s)*mins/.exec(html);
  return mins ? Number(mins[1]) : null;
}
var csvYear = (value) => /^\d{4}$/.test(value || "") ? Number(value) : null;
function parseCsv(csv) {
  const rows = csvRows(csv.replace(/^\uFEFF/, ""));
  const headers = rows.shift() || [];
  const title = headers.indexOf("Name"), year = headers.indexOf("Year"), uri = headers.indexOf("Letterboxd URI");
  if (title < 0 || year < 0 || uri < 0 || headers.includes("Rating")) throw new Error("Choose the original Letterboxd export ZIP, or its watched.csv, watchlist.csv or diary.csv.");
  const films = rows.filter((r) => r[title]?.trim() && FILM_LINK.test(r[uri] || "")).map((r) => ({ title: r[title], year: csvYear(r[year]), path: r[uri], runtime: null, loggedDate: releaseDate(r[headers.indexOf("Date")]), loggedOrder: null }));
  if (rows.length && !films.length) throw new Error("No films could be read from this file. Your saved list was kept.");
  films.skipped = rows.length - films.length;
  return films;
}
var isDiaryCsv = (csv) => {
  const [headers = []] = csvRows(csv.split(/\r?\n/, 1)[0].replace(/^\uFEFF/, ""));
  return headers.includes("Name") && headers.includes("Watched Date") && !headers.includes("Review");
};
function parseDiaryCsv(csv) {
  const [headers = [], ...rows] = csvRows(csv.replace(/^\uFEFF/, "")), column = (name) => headers.indexOf(name), films = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const title = row[column("Name")], key = filmKey({ title, year: csvYear(row[column("Year")]) });
    if (!title) continue;
    if (!films.has(key)) films.set(key, { loggedDate: null, watched: [] });
    const film = films.get(key), watched = releaseDate(row[column("Watched Date")]);
    film.loggedDate = laterDate(film.loggedDate, releaseDate(row[column("Date")]));
    if (watched && !film.watched.includes(watched)) film.watched.push(watched);
  }
  return films;
}
var latestFirst = (dates) => [...new Set(dates)].sort().reverse();
function addDiary(film, diary, newest, entry = diary.get(filmKey(film))) {
  if (!entry) return false;
  film.loggedDate = laterDate(film.loggedDate, entry.loggedDate);
  film.watched = latestFirst([...entry.watched, ...(film.watched || []).filter((date) => date > newest)]);
  return true;
}
var newestWatch = (diary) => [...diary.values()].flatMap((entry) => entry.watched).sort().at(-1) || "";
function zipEntry(bytes, filename = "watched.csv") {
  const data = ArrayBuffer.isView(bytes) ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength) : new Uint8Array(bytes);
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength), decoder = new TextDecoder();
  const u162 = (offset2) => view.getUint16(offset2, true), u32 = (offset2) => view.getUint32(offset2, true);
  let end = -1;
  for (let i = data.length - 22; i >= Math.max(0, data.length - 65557); i--) if (u32(i) === 101010256 && i + 22 + u162(i + 20) === data.length) {
    end = i;
    break;
  }
  if (end < 0 || u162(end + 4) !== 0 || u162(end + 6) !== 0 || u162(end + 8) !== u162(end + 10)) throw new Error("Invalid export ZIP.");
  let offset = u32(end + 16);
  const count = u162(end + 10), directoryEnd = offset + u32(end + 12);
  if (count === 65535 || directoryEnd > end) throw new Error("Unsupported export ZIP.");
  for (let n = 0; n < count; n++) {
    if (offset + 46 > directoryEnd || u32(offset) !== 33639248) throw new Error("Invalid ZIP directory.");
    const flags = u162(offset + 8), method = u162(offset + 10), checksum = u32(offset + 16), size = u32(offset + 20), uncompressed = u32(offset + 24);
    const nameLength = u162(offset + 28), extra = u162(offset + 30), comment = u162(offset + 32), next = offset + 46 + nameLength + extra + comment;
    if (next > directoryEnd) throw new Error("Invalid ZIP directory.");
    const name = decoder.decode(data.subarray(offset + 46, offset + 46 + nameLength));
    if (name === filename || name.endsWith(`/${filename}`) && /^[^/]+$/.test(name.slice(0, -filename.length - 1)) && !/^(?:deleted|orphaned|likes|lists)\//.test(name)) {
      if (uncompressed > 10 * 1024 * 1024) throw new Error(`${filename} is too large.`);
      if (flags & 1) throw new Error("Encrypted export ZIPs are not supported.");
      const local = u32(offset + 42);
      if (local + 30 > offset || u32(local) !== 67324752) throw new Error("Invalid ZIP file.");
      const start = local + 30 + u162(local + 26) + u162(local + 28);
      if (start + size > offset) throw new Error("Invalid ZIP file.");
      const compressed = data.subarray(start, start + size);
      if (method !== 0 && method !== 8) throw new Error("Unsupported ZIP compression. Extract watched.csv and import it.");
      const output = method === 0 ? compressed : inflateSync2(compressed, { out: new Uint8Array(uncompressed) });
      let crc = 4294967295;
      for (const byte of output) {
        crc ^= byte;
        for (let bit = 0; bit < 8; bit++) crc = crc >>> 1 ^ (crc & 1 ? 3988292384 : 0);
      }
      if (output.length !== uncompressed || (crc ^ 4294967295) >>> 0 !== checksum) throw new Error("Damaged export ZIP.");
      return decoder.decode(output);
    }
    offset = next;
  }
  return null;
}
function watchedFromZip(bytes) {
  const csv = zipEntry(bytes);
  if (csv === null) throw new Error("This ZIP does not contain watched.csv.");
  return csv;
}
function csvRows(csv) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < csv.length; i++) {
    const c = csv[i];
    if (c === '"') {
      if (quoted && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = !quoted;
    } else if (c === "," && !quoted) {
      row.push(field);
      field = "";
    } else if ((c === "\n" || c === "\r") && !quoted) {
      if (c === "\r" && csv[i + 1] === "\n") i++;
      row.push(field);
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  row.push(field);
  if (row.some(Boolean)) rows.push(row);
  if (quoted) throw new Error("Invalid CSV.");
  return rows;
}
function validUsername(value) {
  const username = String(value || "").trim().replace(/^@/, "").toLowerCase();
  if (username && !/^[a-z0-9_]{1,40}$/.test(username)) throw new Error("Enter a Letterboxd username.");
  return username;
}
function validNotePath(value) {
  const path = String(value || "").trim().replace(/\\/g, "/");
  if (!path.endsWith(".md") || /[:\x00-\x1f]/.test(path) || path.startsWith("/") || path.split("/").some((part) => !part || part === ".." || part.startsWith("."))) throw new Error("Enter a vault-relative Markdown path.");
  return path;
}
function validFolder(value) {
  const folder = String(value || "").trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  try {
    if (folder) validNotePath(`${folder}/note.md`);
  } catch {
    throw new Error("Enter a folder inside your vault.");
  }
  return folder;
}
function filmUrl(film) {
  const value = film.path || "";
  if (FILM_PATH.test(value)) return `https://letterboxd.com${value}`;
  if (FILM_LINK.test(value)) return value;
  return null;
}
function smallPoster(url, width = 70, height = 105) {
  if (typeof url !== "string") return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port || !["a.ltrbxd.com", "s.ltrbxd.com"].includes(parsed.hostname)) return null;
    return url.replace(/-0-\d+-0-\d+-crop\./, `-0-${width}-0-${height}-crop.`);
  } catch {
    return null;
  }
}
function backdropUrl(html) {
  const url = /\bdata-backdrop="([^"]+)"/.exec(html)?.[1].replace(/&amp;/g, "&");
  return smallPoster(url);
}
function releaseDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const year = Number(value.slice(0, 4)), month = Number(value.slice(5, 7)), day = Number(value.slice(8, 10));
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return month >= 1 && month <= 12 && day >= 1 && day <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ? value : null;
}
function releaseKey(film) {
  return releaseDate(film.releaseDate) || (film.year == null ? "" : `${film.year}-00-00`);
}
function releaseLabel(film) {
  const date = releaseDate(film?.releaseDate);
  return date ? new Intl.DateTimeFormat(void 0, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(/* @__PURE__ */ new Date(`${date}T00:00:00Z`)) : String(film?.year ?? "\u2014");
}
var dayLabel = (date) => new Intl.DateTimeFormat(void 0, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(/* @__PURE__ */ new Date(`${date}T00:00:00Z`));
function loggedLabel(film) {
  const value = film.loggedDate;
  if (!value) return "Logged date unavailable";
  const day = releaseDate(value);
  const date = new Date(day ? `${day}T00:00:00Z` : value);
  if (!Number.isFinite(date.getTime())) return "Logged date unavailable";
  const options = { day: "numeric", month: "short", year: "numeric" };
  if (day) options.timeZone = "UTC";
  return `Logged ${new Intl.DateTimeFormat(void 0, options).format(date)}`;
}
function validReviewUrl(value) {
  if (typeof value !== "string") return null;
  return /^https:\/\/(?:boxd\.it\/[A-Za-z0-9]+|letterboxd\.com\/[a-z0-9_]+\/film\/[a-z0-9][a-z0-9:_-]*\/(?:[0-9]+\/)?)$/.test(value) ? value : null;
}
function mergeReviews(existing = [], incoming = []) {
  const result = existing.filter((r) => r && typeof r.text === "string" && r.text.trim()).map((r) => ({ ...r }));
  const normalized = (value) => value.trim().replace(/\s+/g, " ");
  for (const review of incoming) {
    if (!review || typeof review.text !== "string" || !review.text.trim()) continue;
    const index = result.findIndex((previous) => previous.id && previous.id === review.id || previous.url && previous.url === review.url || previous.source !== review.source && normalized(previous.text) === normalized(review.text) && (previous.watchedDate && previous.watchedDate === review.watchedDate || previous.date && review.date && String(previous.date).slice(0, 10) === String(review.date).slice(0, 10)));
    if (index < 0) result.push({ ...review });
    else result[index] = { ...result[index], ...review, id: result[index].id };
  }
  return result.sort((a, b) => (Date.parse(b.date || "") || 0) - (Date.parse(a.date || "") || 0));
}
function reviewHtmlText(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  for (const el of doc.querySelectorAll("img,script,style,iframe,object,embed,form")) el.remove();
  for (const el of doc.querySelectorAll("p")) {
    if (/^Watched (?:on|before) (?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) .+\d{4}\.$/.test(el.textContent.trim())) el.remove();
    else el.append("\n\n");
  }
  for (const el of doc.querySelectorAll("br")) el.replaceWith("\n");
  return (doc.body.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
}
function libraryCsv(films, { includeRatings = true, includeReviews = false } = {}) {
  const cell = (value) => {
    let output = String(value ?? "");
    if (/^[=+@\-\t\r\n]/.test(output)) output = `'${output}`;
    return `"${output.replace(/"/g, '""')}"`;
  };
  const header = ["Title", "Year", "Release date", "Type", "Runtime (minutes)", "Logged date", "Watched dates"];
  if (includeRatings) header.push("Your rating", "Letterboxd average");
  header.push("Letterboxd URL");
  if (includeReviews) header.push("Review count", "Reviews", "Review links");
  const rows = [header];
  for (const f of select(films)) {
    const row = [f.title, f.year, releaseDate(f.releaseDate), kind(f), f.runtime, f.loggedDate, (f.watched || []).join("; ")];
    if (includeRatings) row.push(f.rating, f.average);
    row.push(filmUrl(f));
    if (includeReviews) {
      const reviews = mergeReviews([], f.reviews || []);
      const content = reviews.map((review, index) => {
        const date = review.watchedDate || String(review.date || "").slice(0, 10);
        return [`Review ${index + 1}${date ? ` \xB7 ${date}` : ""}${includeRatings && review.rating != null ? ` \xB7 ${review.rating}/5` : ""}`, review.text].join("\n");
      }).join("\n\n");
      row.push(reviews.length, content, reviews.map((r) => validReviewUrl(r.url) || "").join("\n"));
    }
    rows.push(row);
  }
  return rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
function parseMetadata(html) {
  let movie;
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    let json;
    try {
      json = JSON.parse(match[1].replace(/\/\*[^]*?\*\//g, ""));
    } catch {
      continue;
    }
    const nodes = Array.isArray(json) ? json : json["@graph"] || [json];
    movie = nodes.find((n) => n["@type"] === "Movie" || Array.isArray(n["@type"]) && n["@type"].includes("Movie"));
    if (movie) break;
  }
  if (!movie && parseRuntime(html) === null) throw new Error("Film details unavailable.");
  const rating = Number(movie?.aggregateRating?.ratingValue);
  const names = (value, limit) => [value || []].flat().map((entry) => typeof entry === "string" ? entry : entry?.name).filter((name) => typeof name === "string" && name).slice(0, limit);
  return {
    directors: names(movie?.director, 5),
    actors: names(movie?.actor, 8),
    genres: names(movie?.genre, 8),
    countries: names(movie?.countryOfOrigin, 5),
    runtime: parseRuntime(html),
    releaseDate: releaseDate(movie?.dateCreated) || releaseDate(movie?.datePublished),
    poster: smallPoster(typeof movie?.image === "object" ? movie.image.url : movie?.image),
    backdrop: backdropUrl(html),
    average: Number.isFinite(rating) && rating >= 0.5 && rating <= 5 ? rating : null,
    metadataAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
function stats(films) {
  const unique = select(films), rated = unique.filter((f) => Number.isFinite(f.rating) && f.rating >= 0.5 && f.rating <= 5);
  const runtimeFilms = unique.filter((f) => Number.isInteger(f.runtime) && f.runtime >= 0).sort((a, b) => a.runtime - b.runtime);
  let oldest = null, newest = null, oldestKey = "", newestKey = "";
  for (const f of unique) {
    const key = releaseKey(f);
    if (!key) continue;
    if (!oldest || (codeOrder(key, oldestKey) || LOCALE_ORDER.compare(f.title, oldest.title)) < 0) {
      oldest = f;
      oldestKey = key;
    }
    if (!newest || (codeOrder(key, newestKey) || LOCALE_ORDER.compare(f.title, newest.title)) >= 0) {
      newest = f;
      newestKey = key;
    }
  }
  const ratingValues = rated.map((f) => f.rating).sort((a, b) => a - b);
  const decades = /* @__PURE__ */ new Map(), ratings = /* @__PURE__ */ new Map();
  for (let r = 0.5; r <= 5; r += 0.5) ratings.set(r, 0);
  for (const f of unique) if (f.year != null) {
    const decade = Math.floor(f.year / 10) * 10;
    decades.set(decade, (decades.get(decade) || 0) + 1);
  }
  for (const f of rated) ratings.set(f.rating, (ratings.get(f.rating) || 0) + 1);
  const compared = rated.filter((f) => Number.isFinite(f.average)), gap = (f) => f.rating - f.average;
  let kindest = null, harshest = null;
  for (const f of compared) {
    if (!kindest || gap(f) > gap(kindest)) kindest = f;
    if (!harshest || gap(f) < gap(harshest)) harshest = f;
  }
  const loggedYears = /* @__PURE__ */ new Map();
  for (const f of unique) {
    const year = Number(String(f.loggedDate || "").slice(0, 4));
    if (year > 1900) loggedYears.set(year, (loggedYears.get(year) || 0) + 1);
  }
  return {
    total: unique.length,
    movies: unique.filter((f) => kind(f) === "movie").length,
    shorts: unique.filter((f) => kind(f) === "short").length,
    unknown: unique.filter((f) => kind(f) === "unknown").length,
    hours: unique.reduce((sum, f) => sum + (Number.isInteger(f.runtime) && f.runtime >= 0 ? f.runtime : 0), 0) / 60,
    average: rated.length ? rated.reduce((sum, f) => sum + f.rating, 0) / rated.length : null,
    averageRuntime: runtimeFilms.length ? runtimeFilms.reduce((sum, f) => sum + f.runtime, 0) / runtimeFilms.length : null,
    runtimeCount: runtimeFilms.length,
    longest: runtimeFilms.at(-1) || null,
    shortest: runtimeFilms[0] || null,
    oldest,
    newest,
    partialReleaseDates: unique.filter((f) => f.year != null && !releaseDate(f.releaseDate)).length,
    fiveStars: rated.filter((f) => f.rating === 5).length,
    fourPlus: rated.filter((f) => f.rating >= 4).length,
    median: ratingValues.length ? (ratingValues[Math.floor((ratingValues.length - 1) / 2)] + ratingValues[Math.floor(ratingValues.length / 2)]) / 2 : null,
    rated: rated.length,
    decades: [...decades].sort((a, b) => a[0] - b[0]),
    ratings: [...ratings],
    loggedYears: [...loggedYears].sort((a, b) => a[0] - b[0]),
    comparison: compared.length ? {
      count: compared.length,
      yours: compared.reduce((sum, f) => sum + f.rating, 0) / compared.length,
      theirs: compared.reduce((sum, f) => sum + f.average, 0) / compared.length,
      kindest: kindest && gap(kindest) > 0 ? kindest : null,
      harshest: harshest && gap(harshest) < 0 ? harshest : null
    } : null
  };
}
var counted = /* @__PURE__ */ new WeakMap();
function statistics(films) {
  const day = (/* @__PURE__ */ new Date()).toDateString();
  if (counted.get(films)?.day !== day) counted.set(films, { day, results: [stats(films), insights(select(films))] });
  return counted.get(films).results;
}
function filterFilms(films, options = {}) {
  const { category = "all", query = "", ratingFilter = "all", decade = "all", sort = "title", direction = "asc", rating, report } = options;
  const keys = sort === "year" ? new Map(films.map((f) => [f, releaseKey(f)])) : sort === "watched" ? new Map(films.map((f) => [f, f.watched?.[0] || ""])) : null;
  const logged = sort === "logged" ? new Map(films.map((f) => [f, Date.parse(f.loggedDate || "")])) : null;
  const searched = searchFilms(select(films, category), query, { rating });
  report?.(searched);
  const result = searched.films.filter((f) => {
    const rated = Number.isFinite(f.rating) && f.rating >= 0.5 && f.rating <= 5;
    if (ratingFilter === "rated" && !rated || ratingFilter === "unrated" && rated) return false;
    if (ratingFilter === "fourPlus" && (!rated || f.rating < 4)) return false;
    if (ratingFilter.startsWith("rating:") && (!rated || f.rating !== Number(ratingFilter.slice(7)))) return false;
    return decade === "all" || f.year != null && Math.floor(f.year / 10) * 10 === Number(decade);
  });
  const sign = direction === "desc" ? -1 : 1;
  result.sort((a, b) => {
    if (sort === "logged") {
      const aDate = logged.get(a), bDate = logged.get(b);
      if (Number.isFinite(aDate) && Number.isFinite(bDate)) return sign * (aDate - bDate) || LOCALE_ORDER.compare(a.title, b.title);
      if (Number.isFinite(aDate)) return -1;
      if (Number.isFinite(bDate)) return 1;
      if (Number.isInteger(a.loggedOrder) && Number.isInteger(b.loggedOrder)) return -sign * (a.loggedOrder - b.loggedOrder);
      return LOCALE_ORDER.compare(a.title, b.title);
    }
    if (sort === "added") return -sign * ((a.addedOrder ?? 0) - (b.addedOrder ?? 0));
    if (sort === "title") return sign * (TITLE_ORDER.compare(a.title, b.title) || a.year - b.year);
    if (keys) {
      const aKey = keys.get(a), bKey = keys.get(b);
      return Number(!aKey) - Number(!bKey) || sign * codeOrder(aKey, bKey) || LOCALE_ORDER.compare(a.title, b.title);
    }
    const aValue = a[sort], bValue = b[sort];
    if (aValue == null || !Number.isFinite(aValue)) return bValue == null || !Number.isFinite(bValue) ? LOCALE_ORDER.compare(a.title, b.title) : 1;
    if (bValue == null || !Number.isFinite(bValue)) return -1;
    return sign * (aValue - bValue) || TITLE_ORDER.compare(a.title, b.title);
  });
  return result;
}
function parseRecentLogs(xml) {
  const document2 = new DOMParser().parseFromString(xml, "text/xml");
  const entries = [];
  for (const item of document2.getElementsByTagName("item")) {
    const link = item.getElementsByTagName("link")[0]?.textContent || "";
    const match = /^https:\/\/letterboxd\.com\/[a-z0-9_]+\/film\/([a-z0-9][a-z0-9:_-]*)\//.exec(link);
    const date = new Date(item.getElementsByTagName("pubDate")[0]?.textContent || "");
    if (match && Number.isFinite(date.getTime())) {
      const guid = item.getElementsByTagName("guid")[0]?.textContent || "";
      const text2 = guid && !guid.startsWith("letterboxd-review-") ? "" : reviewHtmlText(item.getElementsByTagName("description")[0]?.textContent || "");
      const ratingText = item.getElementsByTagName("letterboxd:memberRating")[0]?.textContent;
      const rating = ratingText ? Number(ratingText) : null;
      const url = validReviewUrl(link);
      const review = text2 && url ? { id: url, url, date: date.toISOString(), watchedDate: releaseDate(item.getElementsByTagName("letterboxd:watchedDate")[0]?.textContent), rating: Number.isFinite(rating) && rating >= 0.5 && rating <= 5 ? rating : null, text: text2, source: "rss" } : null;
      const year = Number(item.getElementsByTagName("letterboxd:filmYear")[0]?.textContent);
      entries.push({ path: `/film/${match[1]}/`, title: item.getElementsByTagName("letterboxd:filmTitle")[0]?.textContent.trim() || "", year: year || null, rating: Number.isFinite(rating) && rating >= 0.5 && rating <= 5 ? rating : null, loggedDate: date.toISOString(), watchedDate: releaseDate(item.getElementsByTagName("letterboxd:watchedDate")[0]?.textContent), review });
    }
  }
  return entries;
}
function exportData(bytes) {
  const films = parseCsv(watchedFromZip(bytes));
  const ratingCsv = zipEntry(bytes, "ratings.csv");
  if (ratingCsv) {
    const [headers, ...rows] = csvRows(ratingCsv);
    const name = headers.indexOf("Name"), year = headers.indexOf("Year"), rating = headers.indexOf("Rating");
    const ratings = new Map(rows.map((row) => [filmKey({ title: row[name], year: csvYear(row[year]) }), Number(row[rating])]));
    for (const film of films) {
      const value = ratings.get(filmKey(film));
      film.rating = Number.isFinite(value) && value >= 0.5 && value <= 5 && value * 2 % 1 === 0 ? value : null;
    }
  }
  const diaryCsv = zipEntry(bytes, "diary.csv");
  if (diaryCsv) {
    const diary = parseDiaryCsv(diaryCsv);
    for (const film of films) addDiary(film, diary, "");
  }
  const reviewsCsv = zipEntry(bytes, "reviews.csv");
  if (reviewsCsv !== null) {
    const [headers, ...rows] = csvRows(reviewsCsv);
    const byFilm = /* @__PURE__ */ new Map();
    if (!["Name", "Year", "Review", "Letterboxd URI"].every((name) => headers.includes(name))) throw new Error("Invalid reviews.csv in export.");
    for (const row of rows) {
      const text2 = (row[headers.indexOf("Review")] || "").trim();
      if (!text2) continue;
      const url = validReviewUrl(row[headers.indexOf("Letterboxd URI")]);
      const key = filmKey({ title: row[headers.indexOf("Name")], year: csvYear(row[headers.indexOf("Year")]) });
      const value = row[headers.indexOf("Rating")], rating = value ? Number(value) : null;
      const review = { id: url || `${row[headers.indexOf("Date")]} ${text2.slice(0, 40)}`, url, date: releaseDate(row[headers.indexOf("Date")]), watchedDate: releaseDate(row[headers.indexOf("Watched Date")]), rating: Number.isFinite(rating) && rating >= 0.5 && rating <= 5 ? rating : null, text: text2, source: "export" };
      byFilm.set(key, mergeReviews(byFilm.get(key) || [], [review]));
    }
    for (const film of films) film.reviews = byFilm.get(filmKey(film)) || [];
  }
  let username = "";
  const profile = zipEntry(bytes, "profile.csv");
  if (profile) {
    const [headers, row] = csvRows(profile);
    try {
      username = validUsername(row?.[headers.indexOf("Username")]);
    } catch {
    }
  }
  const watchlistCsv = zipEntry(bytes, "watchlist.csv");
  const wanted = watchlistCsv === null ? null : parseCsv(watchlistCsv);
  return { films, username, skipped: films.skipped + (wanted?.skipped || 0), watchlist: wanted && watchlistItems(wanted) };
}
function watchlistItems(rows) {
  return rows.map((row, index) => ({ row, index })).sort((a, b) => codeOrder(b.row.loggedDate || "", a.row.loggedDate || "") || a.index - b.index).map(({ row }, addedOrder) => ({ title: row.title, year: row.year, path: row.path, addedOrder }));
}
function blockOptions(source) {
  const options = {}, wrong = [];
  for (const line of source.split("\n").map((line2) => line2.trim()).filter(Boolean)) {
    const [, name, value] = /^(\w+)\s*:\s*(.+)$/.exec(line) || [], key = name?.toLowerCase(), choice = value?.toLowerCase();
    if (key === "tab" && ["library", "watchlist", "stats"].includes(choice)) options.tab = choice;
    else if (key === "layout" && ["list", "grid", "wall"].includes(choice)) options.layout = choice;
    else if (key === "limit" && /^[1-9]\d{0,3}$/.test(value)) options.limit = Number(value);
    else if (key === "search") options.search = value;
    else wrong.push(line);
  }
  return { options: Object.keys(options).length ? options : null, wrong };
}
var LibraryBlock = class extends MarkdownRenderChild {
  constructor(el, plugin, source = "") {
    super(el);
    const { options, wrong } = blockOptions(source);
    this.embed = options;
    this.wrongOptions = wrong;
    this.plugin = plugin;
    this.page = 0;
    this.filter = "all";
    this.query = "";
    this.tab = "library";
    this.sort = "logged";
    this.direction = "desc";
    this.ratingFilter = "all";
    this.decade = "all";
    this.diarySections = [];
    this.noteMarks = [];
    this.windows = /* @__PURE__ */ new Set();
    if (options) {
      this.tab = options.tab || "library";
      this.query = this.watchQuery = options.search || "";
    }
  }
  get layout() {
    return this.embed?.layout || this.plugin.settings.layout;
  }
  onload() {
    const root = this.containerEl;
    root.setAttribute("contenteditable", "false");
    for (const name of ["pointerdown", "mousedown", "click", "dblclick"]) this.registerDomEvent(root, name, (event) => event.stopPropagation());
    this.registerDomEvent(root, "keydown", (event) => {
      if (!event.metaKey && !event.ctrlKey && !event.altKey && event.target.closest?.("input,select,textarea,button,summary")) event.stopPropagation();
    });
    this.plugin.blocks.add(this);
    this.render();
  }
  onunload() {
    this.listObserver?.disconnect();
    this.wallObserver?.disconnect();
    this.plugin.blocks.delete(this);
  }
  updateStatus() {
    const p = this.plugin, root = this.containerEl, header = root.querySelector(".lb-header");
    if (!header) {
      this.render();
      return;
    }
    let status = header.nextElementSibling?.classList.contains("lb-status") ? header.nextElementSibling : null;
    const message = p.error || p.progress;
    if (message) {
      if (!status) {
        status = root.ownerDocument.createElement("div");
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        header.after(status);
      }
      status.className = `lb-status${p.error ? " lb-error" : ""}`;
      status.textContent = message;
    } else status?.remove();
    const refresh = header.querySelector('[aria-label="Refresh library"]');
    if (refresh) refresh.disabled = p.syncing || !p.settings.username;
    for (const copy of root.querySelectorAll(".lb-copy")) {
      copy.textContent = p.copying ? "Copying\u2026" : "Copy";
      copy.disabled = Boolean(p.copying || p.syncing && !p.refreshPromise);
    }
  }
  iconButton(parent, icon, label, callback) {
    const button = parent.createEl("button", { cls: "clickable-icon", attr: { "aria-label": label, title: label } });
    setIcon(button, icon);
    button.addEventListener("click", callback);
    return button;
  }
  layoutButtons(parent) {
    const p = this.plugin, group = parent.createDiv({ cls: "lb-layout", attr: { role: "group", "aria-label": "Layout" } });
    for (const [layout, icon, label] of [["list", "list", "List view"], ["grid", "layout-grid", "Grid view"], ["wall", "layout-dashboard", "Poster wall, sized by rating"]])
      this.iconButton(group, icon, label, () => p.saveSettings({ layout })).setAttribute("aria-pressed", String(p.settings.layout === layout));
  }
  // Redraws the private diary sections on screen without touching the rest of the list.
  updateDiary() {
    for (const view of [this, ...this.windows]) for (const draw of view.diarySections) draw();
  }
  // Switches note buttons on screen between creating and opening.
  updateNotes() {
    for (const view of [this, ...this.windows]) for (const mark of view.noteMarks) mark.draw();
  }
  // Rebuilds everything for new data and stays at the same place in the page.
  redraw() {
    let page = this.containerEl;
    while (page && !page.scrollTop) page = page.parentElement;
    const top = page?.scrollTop;
    this.render();
    if (page && page.scrollTop !== top) page.scrollTop = top;
  }
  // Rebuilds everything, then puts the cursor back in the field being typed in.
  render() {
    const root = this.containerEl, active = root.ownerDocument.activeElement;
    const label = active !== root && root.contains(active) ? active.getAttribute("aria-label") : null;
    const { selectionStart, selectionEnd } = label ? active : {};
    this.build();
    const field = label && [...root.querySelectorAll("[aria-label]")].find((el) => el.getAttribute("aria-label") === label);
    if (!field) return;
    field.focus({ preventScroll: true });
    if (typeof selectionStart === "number") field.setSelectionRange(selectionStart, selectionEnd);
  }
  // Draws the first films and adds the rest while scrolling, so "All" stays fast with thousands of films.
  // `keep` redraws as many as were already on screen, which holds the scroll position.
  fillList(list, films, add, keep) {
    this.listObserver?.disconnect();
    this.listObserver = null;
    const Observer = list.ownerDocument.defaultView?.IntersectionObserver;
    let drawn = 0;
    const more = (count) => {
      const end = Math.min(films.length, drawn + count);
      while (drawn < end) add(films[drawn++]);
      this.drawn = drawn;
      if (drawn === films.length) return;
      this.listObserver.observe(list.children[Math.max(0, drawn - 10)]);
      this.listObserver.observe(list.lastElementChild);
    };
    if (Observer) this.listObserver = new Observer((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      this.listObserver.disconnect();
      more(LIST_BATCH);
    });
    more(Observer ? Math.max(LIST_BATCH, keep ? this.drawn || 0 : 0) : films.length);
  }
  // Works out where every film goes on the wall and returns them in that order. The wall is packed again when its width changes.
  packFilms(list, films, rating, redraw) {
    const width = list.clientWidth, { columns, tiles } = packWall(films, rating, width), Observer = list.ownerDocument.defaultView?.ResizeObserver;
    this.tiles = new Map(tiles.map((tile) => [films[tile.index], tile]));
    list.style.setProperty("--lb-wall-columns", String(columns));
    this.wallObserver?.disconnect();
    if (Observer) {
      let waiting;
      this.wallObserver = new Observer(() => {
        clearTimeout(waiting);
        if (list.clientWidth && Math.abs(list.clientWidth - width) > 24) waiting = setTimeout(() => {
          if (list.isConnected) redraw();
        }, width ? 120 : 0);
      });
      this.wallObserver.observe(list);
    }
    return tiles.map((tile) => films[tile.index]);
  }
  build() {
    const p = this.plugin, root = this.containerEl;
    this.listObserver?.disconnect();
    this.wallObserver?.disconnect();
    root.empty();
    root.addClass("letterboxd-library");
    this.diarySections = [];
    this.noteMarks = [];
    if (this.embed) root.addClass("lb-embed");
    if (this.wrongOptions.length) root.createDiv({ cls: "lb-status lb-error", text: `Not understood: ${this.wrongOptions.join(", ")}. You can use tab (library, watchlist, stats), search, limit and layout (list, grid, wall).` });
    const films = p.activeFilms();
    const header = root.createDiv({ cls: "lb-header" });
    const profile = header.createEl("a", { cls: "lb-profile", href: p.settings.username ? `https://letterboxd.com/${p.settings.username}/` : "https://letterboxd.com/", attr: { target: "_blank", rel: "noopener noreferrer" } });
    setIcon(profile.createSpan({ cls: "lb-logo", attr: { "aria-hidden": "true" } }), "clapperboard");
    profile.createSpan({ text: p.settings.username ? `@${p.settings.username}` : "Letterboxd" });
    const actions = header.createDiv({ cls: "lb-header-actions" });
    this.iconButton(actions, "refresh-cw", "Refresh library", () => p.refresh()).disabled = p.syncing || !p.settings.username;
    this.iconButton(actions, "history", "List history", () => p.openListHistory());
    this.iconButton(actions, "settings", "Letterboxd Library settings", () => p.openSettings());
    if (p.error || p.progress) root.createDiv({ text: p.error || p.progress, cls: `lb-status${p.error ? " lb-error" : ""}`, attr: { role: "status", "aria-live": "polite" } });
    if (!p.settings.username && !films.length) {
      const empty = root.createDiv({ cls: "lb-empty" });
      empty.createEl("p", { text: "Add your Letterboxd username or import your export to see your films here." });
      const settingsButton = empty.createEl("button", { text: "Open settings" });
      settingsButton.addEventListener("click", () => p.openSettings());
      return;
    }
    const tabs = [["library", "Library"], ...OPTIONAL_TABS.filter(([, , setting]) => p.settings[setting])];
    if (!this.embed && !tabs.some(([tab]) => tab === this.tab)) {
      this.tab = "library";
      this.page = 0;
    }
    const nav = root.createDiv({ cls: "lb-nav", attr: { "aria-label": "Library views" } });
    nav.hidden = tabs.length === 1;
    for (const [tab, label] of tabs) {
      const button = nav.createEl("button", { text: label, attr: { "aria-label": label, "aria-pressed": String(this.tab === tab) } });
      button.addEventListener("click", () => {
        this.tab = tab;
        this.page = 0;
        this.drawn = 0;
        this.render();
        if (tab === "besties") p.besties.open();
      });
    }
    if (this.tab === "stats") this.renderStats(root, ...statistics(films));
    else if (this.tab === "besties") renderBesties(root, this);
    else if (this.tab === "watchlist") this.renderWatchlist(root, p.activeWatchlist());
    else if (films.length) this.renderLibrary(root, films);
    else {
      const empty = root.createDiv({ cls: "lb-empty" });
      empty.createEl("p", { text: p.syncing ? "Loading your films\u2026" : "No films yet. Refresh to load them from Letterboxd, or import your export." });
      if (!p.syncing) for (const [text2, action] of [["Refresh", () => p.refresh()], ["Import export", () => p.chooseImport()]]) empty.createEl("button", { text: text2 }).addEventListener("click", action);
    }
    if (p.data.lastSync) root.createDiv({ text: `Updated ${new Date(p.data.lastSync).toLocaleDateString()}`, cls: "lb-updated" });
  }
  onSearch(input, films, read, draw) {
    let waiting;
    input.addEventListener("focus", () => prepareSearch(films), { once: true });
    input.addEventListener("input", () => {
      read();
      clearTimeout(waiting);
      if (films.length < LARGE_LIBRARY) draw();
      else waiting = setTimeout(() => {
        if (input.isConnected) draw();
      }, TYPING_PAUSE);
    });
  }
  // Shows what a search was understood as, and says so when nothing matched exactly.
  searchNote({ labels, close }) {
    return [close ? "closest matches" : "", ...labels].filter(Boolean).map((label) => ` \xB7 ${label}`).join("");
  }
  // Returns false so a chart does not also redraw. A single view has no way back to itself, so it opens the full library instead.
  showInLibrary(query) {
    if (this.embed) {
      this.plugin.showInLibrary(query);
      return false;
    }
    this.query = query;
    this.filter = "all";
    this.ratingFilter = "all";
    this.decade = "all";
    this.page = 0;
    this.drawn = 0;
    this.tab = "library";
    this.render();
    this.focusLibrary();
    return false;
  }
  // The chart that was clicked is gone, so keyboard users continue from the tab they were sent to.
  focusLibrary() {
    this.containerEl.querySelector(".lb-nav button")?.focus({ preventScroll: true });
  }
  renderStats(root, summary, extra) {
    const panel = root.createDiv({ cls: "lb-stats-grid" });
    const overview = panel.createEl("section", { cls: "lb-overview" });
    const hours = Math.round(summary.hours);
    for (const [value, label] of [[summary.total, "Films"], [`${hours.toLocaleString()} h`, hours >= 48 ? `Watched, ${(hours / 24).toFixed(hours < 240 ? 1 : 0)} days` : "Watched"], [summary.average === null ? "\u2014" : `${summary.average.toFixed(2)} \u2605`, "Average rating"], [extra.thisYear, "Logged this year"], [extra.months.at(-1)[1], "Logged this month"], [extra.reviewed, "Reviewed"], ...extra.rewatched ? [[extra.rewatched, "Rewatched"]] : []]) {
      const item = overview.createDiv();
      item.createSpan({ text: value.toLocaleString(), cls: "lb-fact-value" });
      item.createSpan({ text: label, cls: "lb-stat-label" });
    }
    if (extra.top.length >= 5) {
      const section = panel.createEl("section", { cls: "lb-facts-panel lb-wide" });
      section.createDiv({ text: "Your top films", cls: "lb-section-title" });
      const posters = section.createDiv({ cls: "lb-grid lb-top" });
      for (const film of extra.top) this.filmCard(posters, film, true);
    }
    if (extra.days.size) renderCalendar(panel, extra, (query) => this.showInLibrary(query));
    const chart = (title, subtitle, entries, format, color, onClick, short = String) => {
      const section = panel.createEl("section", { cls: `lb-chart-panel ${color}`, attr: { "aria-label": title } });
      section.createDiv({ text: title, cls: "lb-section-title" });
      section.createDiv({ text: subtitle, cls: "lb-chart-subtitle" });
      const histogram = section.createDiv({ cls: "lb-histogram" });
      const max2 = Math.max(1, ...entries.map(([, count]) => count));
      for (const [key, count] of entries) {
        const column = histogram.createEl(onClick ? "button" : "div", { cls: "lb-hist-column", attr: { title: `${format(key)}: ${count} films`, "aria-label": `${format(key)}: ${count} films${onClick ? ". Show in library." : ""}` } });
        column.createSpan({ text: String(count), cls: "lb-hist-count" });
        const track = column.createDiv({ cls: "lb-hist-track" });
        track.createDiv({ cls: "lb-hist-bar" }).style.height = `${count / max2 * 100}%`;
        column.createSpan({ text: short(key), cls: "lb-hist-label" });
        if (onClick) column.addEventListener("click", () => {
          if (onClick(key) === false) return;
          this.page = 0;
          this.drawn = 0;
          this.tab = "library";
          this.render();
          this.focusLibrary();
        });
      }
    };
    chart("Ratings", `${summary.average === null ? "\u2014" : summary.average.toFixed(2)} average \xB7 ${summary.rated} rated`, summary.ratings, (key) => `${key} stars`, "lb-chart-green", (key) => {
      if (this.embed) return this.showInLibrary(`${key} stars`);
      this.ratingFilter = `rating:${key}`;
      this.filter = "all";
      this.decade = "all";
      this.query = "";
    });
    chart("Release decades", `${summary.oldest?.year ?? "\u2014"}\u2013${summary.newest?.year ?? "\u2014"}`, summary.decades, (key) => `${key}s`, "lb-chart-blue", (key) => {
      if (this.embed) return this.showInLibrary(`${key}s`);
      this.decade = String(key);
      this.filter = "all";
      this.ratingFilter = "all";
      this.query = "";
    });
    renderGroups(panel, this, extra, summary.total, (query) => this.showInLibrary(query));
    const timed = extra.lengths.reduce((sum, { count }) => sum + count, 0), length = (key) => extra.lengths.find((entry) => entry.key === key);
    if (timed) chart("Film length", `${summary.averageRuntime === null ? "\u2014" : Math.round(summary.averageRuntime)} min average`, extra.lengths.map(({ key, count }) => [key, count]), (key) => length(key).name, "lb-chart-orange", (key) => this.showInLibrary(length(key).query));
    if (extra.days.size) {
      const weekday = (day, style) => new Intl.DateTimeFormat(void 0, { weekday: style, timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, day + 1))), most = extra.weekdays.indexOf(Math.max(...extra.weekdays));
      chart("Days of the week", `Mostly on ${weekday(most, "long")}`, extra.weekdays.map((count, day) => [day, count]), (day) => weekday(day, "long"), "lb-chart-purple", null, (day) => weekday(day, "short"));
    }
    const details = panel.createEl("section", { cls: "lb-facts-panel" });
    details.createDiv({ text: "Runtime", cls: "lb-section-title" });
    const facts = details.createDiv({ cls: "lb-facts" });
    for (const [value, label] of [[`${Math.round(summary.hours).toLocaleString()} h`, "Total"], [`${summary.averageRuntime === null ? "\u2014" : Math.round(summary.averageRuntime)} min`, "Average"]]) {
      const item = facts.createDiv();
      item.createSpan({ text: String(value), cls: "lb-fact-value" });
      item.createSpan({ text: label, cls: "lb-stat-label" });
    }
    const highlight = (parent, label, film, value) => {
      if (!film) return;
      const item = parent.createDiv({ cls: "lb-highlight" });
      const src = this.plugin.settings.showPosters && smallPoster(this.plugin.posterOf(film));
      if (src) {
        const image = item.createEl("img", { attr: { src, alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" } });
        image.addEventListener("error", () => image.remove(), { once: true });
      }
      const caption = item.createDiv();
      caption.createSpan({ text: label, cls: "lb-highlight-label" });
      const url = filmUrl(film);
      if (url) caption.createEl("a", { text: film.title, href: url, attr: { target: "_blank", rel: "noopener noreferrer" } });
      else caption.createSpan({ text: film.title });
      item.createSpan({ text: value, cls: "lb-highlight-value" });
    };
    highlight(details, "Longest", summary.longest, `${summary.longest?.runtime} min`);
    highlight(details, "Shortest", summary.shortest, `${summary.shortest?.runtime} min`);
    highlight(details, "Most watched", extra.mostWatched, `${extra.mostWatched?.watched.length} times`);
    const collection = panel.createEl("section", { cls: "lb-facts-panel" });
    collection.createDiv({ text: `Collection \xB7 ${summary.total} films`, cls: "lb-section-title" });
    const split = collection.createDiv({ cls: "lb-format-bar", attr: { "aria-label": `${summary.movies} movies, ${summary.shorts} shorts, ${summary.unknown} unclassified` } });
    for (const [key, count] of [["movie", summary.movies], ["short", summary.shorts], ["unknown", summary.unknown]]) if (count) split.createSpan({ cls: `lb-format-${key}` }).style.width = `${count / summary.total * 100}%`;
    const legend = collection.createDiv({ cls: "lb-format-legend" });
    for (const [key, label, count] of [["movie", "Movies", summary.movies], ["short", "Shorts", summary.shorts], ...summary.unknown ? [["unknown", "Unclassified", summary.unknown]] : []]) {
      const row = legend.createDiv();
      row.createSpan({ cls: `lb-dot lb-format-${key}` });
      row.createSpan({ text: label });
      row.createSpan({ text: `${count} \xB7 ${Math.round(count / summary.total * 100)}%`, cls: "lb-legend-count" });
    }
    highlight(collection, "Oldest", summary.oldest, releaseLabel(summary.oldest));
    highlight(collection, "Newest", summary.newest, releaseLabel(summary.newest));
    if (summary.partialReleaseDates) collection.createDiv({ text: `${summary.partialReleaseDates} films have year-only release dates.`, cls: "lb-updated" });
    const ratingFacts = panel.createEl("section", { cls: "lb-rating-facts" });
    for (const [value, label] of [...extra.bestDecade ? [[`${extra.bestDecade.decade}s`, `Best rated decade \xB7 ${extra.bestDecade.average.toFixed(2)} \u2605`]] : [], [summary.fourPlus, "Rated 4+"], [summary.total - summary.rated, "Unrated"], [summary.median === null ? "\u2014" : `${summary.median} \u2605`, "Median rating"]]) {
      const item = ratingFacts.createDiv();
      item.createSpan({ text: String(value), cls: "lb-fact-value" });
      item.createSpan({ text: label, cls: "lb-stat-label" });
    }
    const factGrid = (parent, entries) => {
      const grid = parent.createDiv({ cls: "lb-facts" });
      for (const [value, label] of entries) {
        const item = grid.createDiv();
        item.createSpan({ text: String(value), cls: "lb-fact-value" });
        item.createSpan({ text: label, cls: "lb-stat-label" });
      }
    };
    const c = summary.comparison;
    if (c) {
      const versus = panel.createEl("section", { cls: "lb-facts-panel" });
      versus.createDiv({ text: "You vs Letterboxd", cls: "lb-section-title" });
      const difference = c.yours - c.theirs;
      versus.createDiv({ text: Math.abs(difference) < 5e-3 ? `You rate exactly like Letterboxd across ${c.count} films.` : `On average you rate ${Math.abs(difference).toFixed(2)} \u2605 ${difference > 0 ? "higher" : "lower"} than Letterboxd, across ${c.count} films.`, cls: "lb-chart-subtitle" });
      factGrid(versus, [[`${c.yours.toFixed(2)} \u2605`, "Your average"], [`${c.theirs.toFixed(2)} \u2605`, "Letterboxd average"]]);
      const take = (film) => `${film.rating} \u2605 vs ${film.average.toFixed(2)}`;
      highlight(versus, "Kindest take", c.kindest, c.kindest ? take(c.kindest) : "");
      highlight(versus, "Harshest take", c.harshest, c.harshest ? take(c.harshest) : "");
    }
    if (summary.loggedYears.length > 1) chart("Logged by year", `${summary.loggedYears.reduce((sum, [, count]) => sum + count, 0)} films with a log date`, summary.loggedYears, (key) => String(key), "lb-chart-purple", (key) => this.showInLibrary(`logged:${key}`));
    if (extra.months.filter(([, count]) => count).length > 1) {
      const month = (key, style) => new Intl.DateTimeFormat(void 0, { ...style, timeZone: "UTC" }).format(/* @__PURE__ */ new Date(`${key}-01T00:00:00Z`));
      chart("Last 12 months", `${extra.months.reduce((sum, [, count]) => sum + count, 0)} films logged`, extra.months, (key) => month(key, { month: "long", year: "numeric" }), "lb-chart-purple", (key) => this.showInLibrary(`logged:${key}`), (key) => month(key, { month: "narrow" }));
    }
    if (extra.words) {
      const writing = panel.createEl("section", { cls: "lb-facts-panel" });
      writing.createDiv({ text: "Reviews", cls: "lb-section-title" });
      factGrid(writing, [[extra.reviewed, "Films reviewed"], [extra.words.toLocaleString(), "Words written"]]);
      highlight(writing, "Longest review", extra.longest, `${extra.longestWords} words`);
    }
    const watchlist = this.plugin.activeWatchlist();
    if (watchlist.length && this.plugin.settings.showWatchlist) {
      const section = panel.createEl("section", { cls: "lb-facts-panel" });
      section.createDiv({ text: `Watchlist \xB7 ${watchlist.length} films`, cls: "lb-section-title" });
      const minutes = watchlist.reduce((sum, f) => sum + (Number.isInteger(f.runtime) && f.runtime >= 0 ? f.runtime : 0), 0);
      const timed2 = watchlist.filter((f) => Number.isInteger(f.runtime) && f.runtime > 0);
      factGrid(section, [[`${Math.round(minutes / 60).toLocaleString()} h`, "To watch"], [`${watchlist.filter((f) => kind(f) === "short").length}`, "Shorts"]]);
      const best = watchlist.filter((f) => Number.isFinite(f.average)).reduce((top, f) => !top || f.average > top.average ? f : top, null);
      const quickest = timed2.reduce((top, f) => !top || f.runtime < top.runtime ? f : top, null);
      highlight(section, "Best rated", best, best ? `${best.average.toFixed(2)} \u2605` : "");
      highlight(section, "Quickest", quickest, quickest ? `${quickest.runtime} min` : "");
      if (this.embed) return;
      const pick = section.createEl("button", { cls: "mod-cta lb-pick-button", attr: { "aria-label": "Pick a random film from the watchlist" } });
      setIcon(pick.createSpan({ cls: "lb-pick-icon" }), "shuffle");
      pick.createSpan({ text: "Pick a movie" });
      pick.addEventListener("click", () => {
        this.watchPick = watchlist[Math.floor(Math.random() * watchlist.length)].path;
        this.watchType = "all";
        this.watchQuery = "";
        this.tab = "watchlist";
        this.page = 0;
        this.render();
      });
    }
  }
  renderLibrary(root, films) {
    const p = this.plugin;
    const tools = root.createDiv({ cls: "lb-tools" });
    const search = tools.createEl("input", { type: "search", placeholder: "Search films", attr: { "aria-label": "Search films", title: "Try: lynch, 4 stars 90s, unrated shorts, under 90 min, logged 2025" } });
    search.value = this.query;
    const filters = root.createDiv({ cls: "lb-filters" });
    const filter = filters.createEl("select", { attr: { "aria-label": "Film type" } });
    for (const [value, label] of [["all", "All films"], ["movie", "Movies"], ["short", "Shorts"], ...films.some((f) => kind(f) === "unknown") ? [["unknown", "Unclassified"]] : []]) filter.createEl("option", { value, text: label });
    filter.value = this.filter;
    const sort = tools.createEl("select", { attr: { "aria-label": "Sort films" } });
    for (const [value, label] of [["logged", "Date logged"], ["watched", "Date watched"], ["title", "Title"], ["year", "Release date"], ["runtime", "Runtime"], ["rating", "Your rating"], ["average", "Letterboxd rating"]]) sort.createEl("option", { value, text: label });
    sort.value = this.sort;
    const direction = tools.createEl("select", { attr: { "aria-label": "Sort direction" } });
    direction.createEl("option", { value: "asc", text: "Ascending" });
    direction.createEl("option", { value: "desc", text: "Descending" });
    direction.value = this.direction;
    const copy = tools.createEl("button", { text: p.copying ? "Copying\u2026" : "Copy", cls: "lb-copy", attr: { title: "Copy titles and years", "aria-label": "Copy titles and years" } });
    copy.disabled = Boolean(p.copying || p.syncing && !p.refreshPromise);
    copy.addEventListener("click", (event) => {
      const menu = new Menu();
      for (const [group, label] of [["all", "Both"], ["movie", "Movies"], ["short", "Shorts"]]) menu.addItem((item) => item.setTitle(label).onClick(() => p.copyFilms(group)));
      menu.showAtMouseEvent(event);
    });
    const rated = filters.createEl("select", { attr: { "aria-label": "Rating filter" } });
    for (const [value, label] of [["all", "All ratings"], ["rated", "Rated"], ["unrated", "Unrated"], ["fourPlus", "4 stars or more"], ...Array.from({ length: 10 }, (_, i) => [`rating:${(i + 1) / 2}`, `${(i + 1) / 2} stars`])]) rated.createEl("option", { value, text: label });
    rated.value = this.ratingFilter;
    const decade = filters.createEl("select", { attr: { "aria-label": "Release decade" } });
    decade.createEl("option", { value: "all", text: "All decades" });
    for (const year of [...new Set(select(films).filter((f) => f.year != null).map((f) => Math.floor(f.year / 10) * 10))].sort((a, b) => a - b)) decade.createEl("option", { value: String(year), text: `${year}s` });
    decade.value = this.decade;
    const clear = filters.createEl("button", { text: "Reset", cls: "lb-reset", attr: { "aria-label": "Reset filters" } });
    clear.addEventListener("click", () => {
      this.filter = "all";
      this.ratingFilter = "all";
      this.decade = "all";
      this.query = "";
      this.sort = "logged";
      this.direction = "desc";
      this.page = 0;
      this.render();
    });
    const resultCount = filters.createSpan({ cls: "lb-result-count", attr: { role: "status", "aria-live": "polite" } });
    this.layoutButtons(filters);
    const grid = this.layout !== "list", gridClass = this.layout === "wall" ? "lb-grid lb-wall" : "lb-grid";
    const heading = this.columnHeading(root);
    heading.hidden = grid;
    const list = root.createDiv({ cls: grid ? gridClass : "lb-list" });
    const pagination = root.createEl("nav", { cls: "lb-pagination", attr: { "aria-label": "Film pages" } });
    const pageOptions = pagination.createDiv({ cls: "lb-page-options" });
    const range = pageOptions.createSpan({ cls: "lb-page-range", attr: { role: "status", "aria-live": "polite" } });
    const sizeLabel = pageOptions.createEl("label", { text: "Per page" });
    const sizeSelect = sizeLabel.createEl("select", { attr: { "aria-label": "Films per page" } });
    for (const size of PAGE_SIZES) sizeSelect.createEl("option", { value: String(size), text: size ? String(size) : "All" });
    sizeSelect.value = String(pageSize(p.settings.pageSize));
    const navigation = pagination.createDiv({ cls: "lb-page-navigation" });
    const previous = navigation.createEl("button", { text: "Previous", attr: { "aria-label": "Previous page" } });
    const pageLabel = navigation.createEl("label", { text: "Page" });
    const pageSelect = pageLabel.createEl("select", { attr: { "aria-label": "Go to page" } });
    const totalLabel = pageLabel.createSpan();
    const next = navigation.createEl("button", { text: "Next", attr: { "aria-label": "Next page" } });
    const draw = (keep) => {
      list.empty();
      this.diarySections = [];
      this.noteMarks = [];
      let note = "";
      const found = filterFilms(films, { report: (found2) => {
        note = this.searchNote(found2);
      }, category: this.filter, query: this.query, ratingFilter: this.ratingFilter, decade: this.decade, sort: this.sort, direction: this.direction }), filtered = this.embed?.limit ? found.slice(0, this.embed.limit) : found;
      resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "film" : "films"}${note}`;
      if (!filtered.length) list.createDiv({ text: "No films found.", cls: "lb-empty" });
      const size = pageSize(p.settings.pageSize), pages = size ? Math.max(1, Math.ceil(filtered.length / size)) : 1;
      this.page = Math.max(0, Math.min(this.page, pages - 1));
      const start = size ? this.page * size : 0, visible = size ? filtered.slice(start, start + size) : filtered;
      pagination.hidden = filtered.length <= 25;
      navigation.hidden = pages === 1;
      range.textContent = filtered.length ? `${start + 1}\u2013${start + visible.length} of ${filtered.length}` : "0 films";
      previous.disabled = this.page === 0;
      next.disabled = this.page === pages - 1;
      if (pageSelect.options.length !== pages) {
        pageSelect.empty();
        for (let i = 0; i < pages; i++) pageSelect.createEl("option", { value: String(i), text: String(i + 1) });
      }
      pageSelect.value = String(this.page);
      totalLabel.textContent = `of ${pages}`;
      this.fillList(list, this.layout === "wall" ? this.packFilms(list, visible, this.plugin.settings.wallSize === "average" ? (film) => film.average : wallRating(films), () => draw(true)) : visible, (film) => grid ? this.filmCard(list, film, true) : this.filmRow(list, film, true), keep);
    };
    const changePage = (value) => {
      this.page = value;
      draw();
      (grid ? filters : heading).scrollIntoView?.({ block: "start" });
    };
    previous.addEventListener("click", () => changePage(this.page - 1));
    next.addEventListener("click", () => changePage(this.page + 1));
    pageSelect.addEventListener("change", () => changePage(Number(pageSelect.value)));
    sizeSelect.addEventListener("change", async () => {
      this.page = 0;
      await p.saveSettings({ pageSize: pageSize(Number(sizeSelect.value)) });
    });
    this.onSearch(search, films, () => {
      this.query = search.value;
      this.page = 0;
    }, draw);
    filter.addEventListener("change", () => {
      this.filter = filter.value;
      this.page = 0;
      draw();
    });
    sort.addEventListener("change", () => {
      this.sort = sort.value;
      this.page = 0;
      draw();
    });
    direction.addEventListener("change", () => {
      this.direction = direction.value;
      this.page = 0;
      draw();
    });
    rated.addEventListener("change", () => {
      this.ratingFilter = rated.value;
      this.page = 0;
      draw();
    });
    decade.addEventListener("change", () => {
      this.decade = decade.value;
      this.page = 0;
      draw();
    });
    draw(true);
  }
  columnHeading(root) {
    const heading = root.createDiv({ cls: "lb-columns" });
    heading.createSpan({ text: "Film" });
    heading.createSpan({ text: "You", attr: { title: "Your rating out of 5" } });
    const average = heading.createSpan({ cls: "lb-average-heading", attr: { title: "Letterboxd average out of 5" } });
    average.createSpan({ text: "Avg" });
    return heading;
  }
  // One poster in the grid. Your films open their rating, review and diary; watchlist films link to Letterboxd.
  filmCard(list, film, own) {
    const grid = own ? list : list.createDiv({ cls: "lb-card-wrap" });
    const p = this.plugin, url = filmUrl(film), rating = own ? film.rating : film.average;
    const label = `${LINE(film)}${rating == null ? "" : own ? `, your rating: ${rating} out of 5` : `, Letterboxd average: ${rating.toFixed(2)} out of 5`}`;
    const card = own ? grid.createEl("button", { cls: "lb-card", attr: { "aria-label": label } }) : url ? grid.createEl("a", { cls: "lb-card", href: url, attr: { target: "_blank", rel: "noopener noreferrer", "aria-label": label } }) : grid.createDiv({ cls: "lb-card" });
    if (own) card.addEventListener("click", () => this.openFilm(film));
    card.addEventListener("contextmenu", (event) => this.filmMenu(event, film));
    const poster = card.createDiv({ cls: "lb-card-poster" });
    poster.createSpan({ text: film.title });
    const tile = list.classList.contains("lb-wall") && this.tiles.get(film), [size, sharp] = tile?.width >= 24 ? [[230, 345], [460, 690]] : [[150, 225], [230, 345]];
    if (tile) {
      const cell = own ? card : grid;
      cell.style.gridArea = `${tile.y + 1} / ${tile.x + 1} / span ${tile.height} / span ${tile.width}`;
      if (tile.width < 16) cell.classList.add("lb-card-small");
      if (tile.behind) cell.classList.add("lb-card-behind");
    }
    const src = p.settings.showPosters && smallPoster(p.posterOf(film), ...size);
    if (src) {
      const image = poster.createEl("img", { attr: { src, srcset: `${src} 1x, ${smallPoster(p.posterOf(film), ...sharp)} 2x`, alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" } });
      image.addEventListener("error", () => image.remove(), { once: true });
    }
    card.createDiv({ text: film.title, cls: "lb-card-title", attr: { title: film.title } });
    const meta = card.createDiv({ cls: "lb-card-meta" });
    if (film.year != null) meta.createSpan({ text: String(film.year) });
    if (own && film.reviews?.length) setIcon(meta.createSpan({ cls: "lb-card-icon", attr: { title: "Reviewed" } }), "message-square-text");
    if (own && p.settings.privateDiary) {
      const lock = meta.createSpan({ cls: "lb-card-icon", attr: { title: "In your private diary" } });
      setIcon(lock, "lock");
      const draw = () => {
        lock.hidden = !p.diaryEntries(film).length;
      };
      this.diarySections.push(draw);
      draw();
    }
    const written = meta.createSpan({ cls: "lb-card-icon", attr: { title: "Has a note" } });
    setIcon(written, "file-text");
    const mark = () => {
      written.hidden = !p.filmNote(film);
      const facts = [!written.hidden && "has a note", own && film.reviews?.length && "reviewed", own && p.settings.privateDiary && p.diaryEntries(film).length && "in your private diary"].filter(Boolean);
      card.setAttribute("aria-label", [label, ...facts].join(", "));
    };
    if (own) this.diarySections.push(mark);
    this.noteMarks.push({ el: written, draw: mark });
    mark();
    if (rating != null) meta.createSpan({ text: own ? `${rating} \u2605` : rating.toFixed(2), cls: "lb-card-rating" });
    if (!own) renderNoteButton(grid, this, film);
  }
  filmMenu(event, film) {
    event.preventDefault();
    const p = this.plugin, menu = new Menu(), url = filmUrl(film);
    menu.addItem((item) => item.setTitle(p.filmNote(film) ? "Open note" : "Create note").onClick(() => p.openFilmNote(film)));
    if (url) menu.addItem((item) => item.setTitle("Open on Letterboxd").onClick(() => window.open(url, "_blank", "noopener")));
    menu.showAtMouseEvent(event);
  }
  openFilm(film) {
    const modal = new Modal(this.plugin.app);
    modal.titleEl.setText(LINE(film));
    modal.modalEl?.classList.add("lb-film-modal");
    const content = modal.contentEl.createDiv({ cls: "letterboxd-library" });
    const view = Object.assign(Object.create(this), { diarySections: [], noteMarks: [], browse: (query) => {
      modal.close();
      this.showInLibrary(query);
    } });
    this.windows.add(view);
    modal.onClose = () => this.windows.delete(view);
    view.filmWindow(content, film, () => modal.close());
    modal.open();
  }
  // Your film on its own: the backdrop, poster, ratings and details, then your review and private diary. `close` shuts the window when its note opens.
  filmWindow(content, film, close) {
    const p = this.plugin, url = filmUrl(film), pictures = p.settings.showPosters, own = p.posterOf(film);
    const link = (parent, { attr, ...options }) => parent.createEl("a", { ...options, href: url, attr: { target: "_blank", rel: "noopener noreferrer", ...attr } });
    const picture = (parent, src, more) => {
      const image = parent.createEl("img", { attr: { src, alt: "", decoding: "async", referrerpolicy: "no-referrer", ...more } });
      image.addEventListener("error", () => image.remove(), { once: true });
      return image;
    };
    const backdrop = pictures && p.settings.showBackdrops;
    if (backdrop) {
      const scene = content.createDiv({ cls: "lb-backdrop", attr: { "aria-hidden": "true" } }), blurred = smallPoster(own, 230, 345);
      if (blurred) picture(scene, blurred, { class: "lb-backdrop-blur" });
      p.backdrop(film).then((src) => {
        if (!src) return;
        const image = picture(scene, src);
        image.addEventListener("load", () => image.classList.add("lb-loaded"), { once: true });
      });
    }
    const hero = content.createDiv({ cls: `lb-hero${backdrop ? "" : " lb-hero-plain"}` });
    if (pictures) {
      const poster = url ? link(hero, { cls: "lb-hero-poster", attr: { "aria-hidden": "true", tabindex: "-1" } }) : hero.createDiv({ cls: "lb-hero-poster" }), src = smallPoster(own, 230, 345);
      poster.createSpan({ text: film.title });
      if (src) picture(poster, src, { srcset: `${src} 1x, ${smallPoster(own, 460, 690)} 2x` });
    }
    const about = hero.createDiv({ cls: "lb-hero-about" });
    const title = about.createEl("h2", { cls: "lb-hero-title" });
    if (url) link(title, { text: film.title, attr: { "aria-label": `${film.title} on Letterboxd` } });
    else title.setText(film.title);
    const facts = [film.year, Number.isInteger(film.runtime) && film.runtime > 0 ? `${film.runtime} min` : null].filter((value) => value != null);
    if (facts.length) about.createDiv({ text: facts.join(" \xB7 "), cls: "lb-film-meta" });
    const names = (parent, label, field, list, separator) => list.forEach((name, i) => {
      parent.append(i ? separator : label);
      parent.createEl("a", { text: name, href: "#", cls: "lb-link", attr: { "aria-label": `Show your films: ${name}` } }).addEventListener("click", (event) => {
        event.preventDefault();
        this.browse(`${field}:"${name}"`);
      });
    });
    if (film.directors?.length) names(about.createDiv({ cls: "lb-film-meta" }), "Directed by ", "director", film.directors, ", ");
    const body = content.createDiv({ cls: "lb-window-body" }), scores = body.createDiv({ cls: "lb-scores" });
    const score = (value, label, spoken, linked) => {
      const box = linked ? link(scores, { cls: "lb-score-link", attr: { "aria-label": `${spoken}. Open on Letterboxd` } }) : scores.createDiv({ attr: { role: "img", "aria-label": spoken } });
      box.createSpan({ text: value, cls: "lb-score" });
      box.createSpan({ text: label, cls: "lb-stat-label" });
    };
    score(film.rating == null ? "\u2014" : `${film.rating} \u2605`, "Your rating", film.rating == null ? "Not rated by you" : `Your rating: ${film.rating} out of 5`);
    score(film.average == null ? "\u2014" : `${film.average.toFixed(2)} \u2605`, "Letterboxd", film.average == null ? "Letterboxd average unavailable" : `Letterboxd average: ${film.average.toFixed(2)} out of 5`, Boolean(url));
    if (film.watched?.length) score(film.watched.length > 1 ? `${film.watched.length} times` : dayLabel(film.watched[0]), film.watched.length > 1 ? "Watched" : "Watched on", `Watched ${film.watched.map(dayLabel).join(", ")}`);
    else if (film.loggedDate) score(loggedLabel(film).replace(/^Logged /, ""), "Logged on", loggedLabel(film));
    if (film.watched?.length > 1) body.createDiv({ text: `Watched ${film.watched.map(dayLabel).join(", ")}`, cls: "lb-film-meta" });
    if (film.actors?.length) names(body.createDiv({ cls: "lb-film-meta lb-cast" }), "With ", "actor", film.actors.slice(0, 6), ", ");
    if (film.genres?.length) names(body.createDiv({ cls: "lb-genres" }), "", "genre", film.genres, "");
    const actions = body.createDiv({ cls: "lb-window-actions" });
    renderNoteButton(actions, this, film, { full: true, onOpen: close });
    if (url) {
      const outside = link(actions, { cls: "lb-outside" });
      outside.createSpan({ text: "View on Letterboxd" });
      setIcon(outside.createSpan({ cls: "lb-outside-icon", attr: { "aria-hidden": "true" } }), "external-link");
    }
    this.filmSections(body, film, true);
  }
  // One film row. `own` adds your rating, reviews and private diary; watchlist rows have none of them.
  filmRow(list, film, own) {
    const row = list.createDiv({ cls: "lb-film" });
    row.addEventListener("contextmenu", (event) => {
      if (!event.target.closest("textarea,input,.lb-review-text")) this.filmMenu(event, film);
    });
    const info = row.createDiv({ cls: "lb-film-info" });
    if (this.plugin.settings.showPosters) {
      const poster = info.createDiv({ cls: "lb-poster" });
      const src = smallPoster(this.plugin.posterOf(film));
      if (src) {
        const image = poster.createEl("img", { attr: { src, alt: "", width: "32", height: "48", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" } });
        image.addEventListener("error", () => image.remove(), { once: true });
      }
    }
    const caption = info.createDiv({ cls: "lb-film-caption" });
    const url = filmUrl(film);
    if (own) caption.createEl("button", { text: film.title, cls: "lb-film-title" }).addEventListener("click", () => this.openFilm(film));
    else if (url) caption.createEl("a", { text: film.title, href: url, cls: "lb-film-title", attr: { target: "_blank", rel: "noopener noreferrer" } });
    else caption.createSpan({ text: film.title });
    const dates = own && film.watched?.length && this.sort === "watched" ? `Watched ${film.watched.map(dayLabel).join(", ")}` : null;
    const details = [film.year, Number.isInteger(film.runtime) ? `${film.runtime} min` : null, dates].filter((value) => value != null);
    if (details.length) caption.createDiv({ text: details.join(" \xB7 "), cls: "lb-film-meta" });
    renderNoteButton(info, this, film);
    if (own) row.createSpan({ text: film.rating == null ? "\u2014" : `${film.rating} \u2605`, cls: "lb-rating", attr: { "aria-label": film.rating == null ? "Not rated by you" : `Your rating: ${film.rating} out of 5` } });
    row.createSpan({ text: film.average == null ? "\u2014" : film.average.toFixed(2), cls: "lb-rating lb-community", attr: { "aria-label": film.average == null ? "Letterboxd average unavailable" : `Letterboxd average: ${film.average.toFixed(2)} out of 5` } });
    if (own) this.filmSections(row, film);
  }
  // Your reviews and private diary, folded in a row and `open` in the film's own window.
  filmSections(row, film, open = false) {
    const reviews = film.reviews?.length ? mergeReviews([], film.reviews) : [];
    const diary = this.plugin.settings.privateDiary;
    if (!reviews.length && !diary) return;
    const sections = row.createDiv({ cls: "lb-film-sections" });
    if (reviews.length) {
      const details = sections.createEl("details", { cls: "lb-reviews lb-film-details" });
      details.open = open;
      details.createEl("summary", { text: reviews.length === 1 ? "Review" : `Reviews (${reviews.length})` });
      if (film.loggedDate && !open) details.createDiv({ text: loggedLabel(film), cls: "lb-film-logged" });
      let lastWatchedDate = null;
      for (const review of reviews) {
        const entry = details.createDiv({ cls: "lb-review" });
        if (review.watchedDate && review.watchedDate !== lastWatchedDate) entry.createDiv({ text: `Watched ${review.watchedDate}`, cls: "lb-review-meta" });
        lastWatchedDate = review.watchedDate;
        entry.createDiv({ text: review.text, cls: "lb-review-text" });
      }
    }
    if (diary) renderDiary(sections, this, film, { open, note: !open && !reviews.length && film.loggedDate ? loggedLabel(film) : "" });
  }
  renderWatchlist(root, films) {
    const p = this.plugin, wrap = root.createDiv({ cls: "lb-watchlist" });
    if (p.watchlistError) wrap.createDiv({ text: p.watchlistError, cls: `lb-status${films.length ? "" : " lb-error"}`, attr: { role: "status" } });
    if (!films.length) {
      const empty = wrap.createDiv({ cls: "lb-empty" });
      empty.createEl("p", { text: p.settings.username ? "Refresh to load the public watchlist, or import watchlist.csv from your Letterboxd export." : "Set your Letterboxd username to load a watchlist." });
      const importButton = empty.createEl("button", { text: "Import watchlist" });
      importButton.disabled = p.syncing || !p.settings.username;
      importButton.addEventListener("click", () => p.chooseImport());
      return;
    }
    const tools = wrap.createDiv({ cls: "lb-tools" });
    const search = tools.createEl("input", { type: "search", placeholder: "Search watchlist", attr: { "aria-label": "Search watchlist" } });
    search.value = this.watchQuery || "";
    const sort = tools.createEl("select", { attr: { "aria-label": "Sort watchlist" } });
    for (const [value, label] of [["added", "Date added"], ["title", "Title"], ["year", "Release date"], ["runtime", "Runtime"], ["average", "Letterboxd rating"]]) sort.createEl("option", { value, text: label });
    sort.value = this.watchSort || "added";
    const direction = tools.createEl("select", { attr: { "aria-label": "Watchlist sort direction" } });
    direction.createEl("option", { value: "asc", text: "Ascending" });
    direction.createEl("option", { value: "desc", text: "Descending" });
    direction.value = this.watchDirection || "desc";
    const filters = wrap.createDiv({ cls: "lb-filters" });
    const type = filters.createEl("select", { attr: { "aria-label": "Watchlist film type" } });
    for (const [value, label] of [["all", "All films"], ["movie", "Movies"], ["short", "Shorts"]]) type.createEl("option", { value, text: label });
    type.value = this.watchType || "all";
    const pickButton = filters.createEl("button", { cls: "mod-cta lb-pick-button", attr: { "aria-label": "Pick a random film from the watchlist" } });
    setIcon(pickButton.createSpan({ cls: "lb-pick-icon" }), "shuffle");
    pickButton.createSpan({ text: "Pick a movie" });
    const copy = filters.createEl("button", { text: p.copying ? "Copying\u2026" : "Copy", cls: "lb-copy", attr: { title: "Copy watchlist titles and years", "aria-label": "Copy watchlist titles and years" } });
    copy.disabled = Boolean(p.copying || p.syncing && !p.refreshPromise);
    copy.addEventListener("click", () => p.copyWatchlist());
    this.layoutButtons(filters);
    const grid = this.layout !== "list", gridClass = this.layout === "wall" ? "lb-grid lb-wall" : "lb-grid";
    const pickArea = wrap.createDiv({ cls: "lb-pick-area" });
    const heading = wrap.createDiv({ cls: "lb-columns" });
    const count = heading.createSpan({ attr: { role: "status", "aria-live": "polite" } });
    if (!grid) heading.createSpan({ text: "Avg", attr: { title: "Letterboxd average out of 5" } });
    const list = wrap.createDiv({ cls: grid ? gridClass : "lb-list" });
    const navigation = wrap.createDiv({ cls: "lb-page-navigation" });
    const previous = navigation.createEl("button", { text: "Previous", attr: { "aria-label": "Previous watchlist page" } });
    const position = navigation.createSpan();
    const next = navigation.createEl("button", { text: "Next", attr: { "aria-label": "Next watchlist page" } });
    let note = "";
    const current = () => filterFilms(films, { rating: (film) => film.average, report: (found) => {
      note = this.searchNote(found);
    }, category: type.value, query: this.watchQuery || "", sort: sort.value, direction: direction.value });
    const drawPick = () => {
      pickArea.empty();
      const film = films.find((f) => f.path === this.watchPick);
      if (!film) return;
      const card = pickArea.createDiv({ cls: "lb-pick", attr: { role: "status", "aria-live": "polite" } });
      const top = card.createDiv({ cls: "lb-pick-top" });
      top.createSpan({ text: "Tonight\u2019s pick", cls: "lb-pick-label" });
      const again = top.createEl("button", { text: "Pick again", attr: { "aria-label": "Pick another film" } });
      again.addEventListener("click", pick);
      const close = top.createEl("button", { cls: "clickable-icon", attr: { "aria-label": "Clear pick" } });
      setIcon(close, "x");
      close.addEventListener("click", () => {
        this.watchPick = null;
        drawPick();
      });
      this.filmRow(card.createDiv({ cls: "lb-list" }), film, false);
    };
    const pick = () => {
      const shown = current(), choices = shown.length > 1 ? shown.filter((f) => f.path !== this.watchPick) : shown;
      if (!choices.length) {
        new Notice("No films match the current filters.");
        return;
      }
      this.watchPick = choices[Math.floor(Math.random() * choices.length)].path;
      drawPick();
    };
    pickButton.addEventListener("click", pick);
    drawPick();
    const draw = (keep) => {
      list.empty();
      const found = current(), filtered = this.embed?.limit ? found.slice(0, this.embed.limit) : found;
      const size = pageSize(p.settings.pageSize), pages = size ? Math.max(1, Math.ceil(filtered.length / size)) : 1;
      this.page = Math.max(0, Math.min(this.page, pages - 1));
      const start = size ? this.page * size : 0, visible = size ? filtered.slice(start, start + size) : filtered;
      count.textContent = `${filtered.length} ${filtered.length === 1 ? "film" : "films"} to watch${note}`;
      this.noteMarks = this.noteMarks.filter((mark) => pickArea.contains(mark.el));
      if (!filtered.length) list.createDiv({ text: "No films found.", cls: "lb-empty" });
      this.fillList(list, this.layout === "wall" ? this.packFilms(list, visible, (film) => film.average, () => draw(true)) : visible, (film) => grid ? this.filmCard(list, film, false) : this.filmRow(list, film, false), keep);
      navigation.hidden = pages === 1;
      previous.disabled = this.page === 0;
      next.disabled = this.page === pages - 1;
      position.textContent = `Page ${this.page + 1} of ${pages}`;
    };
    const changePage = (value) => {
      this.page = value;
      draw();
      heading.scrollIntoView?.({ block: "start" });
    };
    previous.addEventListener("click", () => changePage(this.page - 1));
    next.addEventListener("click", () => changePage(this.page + 1));
    this.onSearch(search, films, () => {
      this.watchQuery = search.value;
      this.page = 0;
    }, draw);
    sort.addEventListener("change", () => {
      this.watchSort = sort.value;
      this.page = 0;
      draw();
    });
    direction.addEventListener("change", () => {
      this.watchDirection = direction.value;
      this.page = 0;
      draw();
    });
    type.addEventListener("change", () => {
      this.watchType = type.value;
      this.page = 0;
      draw();
    });
    draw(true);
  }
};
var LibraryView = class extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
  }
  getViewType() {
    return LIBRARY_VIEW;
  }
  getDisplayText() {
    return "Letterboxd Library";
  }
  getIcon() {
    return "clapperboard";
  }
  async onOpen() {
    this.contentEl.empty();
    this.contentEl.addClass("lb-side-panel");
    this.block = new LibraryBlock(this.contentEl.createDiv(), this.plugin);
    this.addChild(this.block);
  }
  async onClose() {
    if (this.block) {
      this.removeChild(this.block);
      this.block = null;
    }
    this.contentEl.empty();
  }
};
var LibrarySettings = class extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    renderSettings(this.containerEl, this.plugin, () => this.app.setting?.close?.());
  }
};
function renderSettings(el, p, close) {
  el.empty();
  let draft = p.settings.username;
  const account = new Setting(el).setName("Letterboxd username").setDesc("Your public Letterboxd profile. No password needed.");
  account.addText((input) => input.setPlaceholder("Username").setValue(draft).onChange((value) => {
    draft = value;
  }));
  account.addButton((button) => button.setButtonText("Save").onClick(async () => {
    if (p.syncing) {
      new Notice("Wait for the current import or refresh.");
      return;
    }
    try {
      const username = validUsername(draft), changed = username !== p.settings.username;
      await p.saveSettings({ username });
      if (!username || !changed) {
        new Notice("Username saved");
        return;
      }
      new Notice("Username saved. Loading your films\u2026");
      await p.refresh();
    } catch (error) {
      new Notice(error.message);
    }
  }));
  new Setting(el).setName("Import export").setDesc("Letterboxd export ZIP for everything, or watched.csv, watchlist.csv or diary.csv on its own.").addButton((button) => button.setButtonText("Choose file").setDisabled(p.syncing).onClick(() => p.chooseImport()));
  const noteSetting = (name, desc, key, save) => new Setting(el).setName(name).setDesc(desc).addText((input) => {
    input.setPlaceholder("Folder/Note.md").setValue(p.settings[key]);
    const commit = async () => {
      try {
        await save(validNotePath(input.inputEl.value));
      } catch (error) {
        new Notice(error.message);
      }
      input.inputEl.value = p.settings[key];
    };
    input.inputEl.addEventListener("change", commit);
    new NoteSuggest(p.app, input.inputEl, () => p.settings[key], (path) => {
      input.inputEl.value = path;
      commit();
    });
  });
  noteSetting("Library note", "The note that shows your library. Pick one or type a new path.", "notePath", (notePath) => p.saveSettings({ notePath }));
  new Setting(el).setName("Refresh before copying").setDesc("Try refreshing first. Use the saved list if Letterboxd is unavailable.").addToggle((toggle) => toggle.setValue(p.settings.refreshBeforeCopy).onChange((value) => p.saveSettings({ refreshBeforeCopy: value })));
  const choice = (name, desc, key, options) => new Setting(el).setName(name).setDesc(desc).addDropdown((dropdown) => {
    for (const [value, text2] of options) dropdown.addOption(value, text2);
    dropdown.setValue(p.settings[key]).onChange((value) => p.saveSettings({ [key]: value }));
  });
  choice("View", "How films are shown. The buttons above your films change this too.", "layout", [["list", "List"], ["grid", "Poster grid"], ["wall", "Poster wall"]]);
  choice("Poster wall sizes", "What makes a poster bigger in your library. The watchlist always uses the Letterboxd average.", "wallSize", [["own", "Your rating"], ["average", "Letterboxd average"]]);
  new Setting(el).setName("Films per page").setDesc("Default page size for the library. Copy, export and stats always use the complete list.").addDropdown((dropdown) => {
    for (const size of PAGE_SIZES) dropdown.addOption(String(size), size ? String(size) : "All");
    dropdown.setValue(String(pageSize(p.settings.pageSize))).onChange((value) => p.saveSettings({ pageSize: pageSize(Number(value)) }));
  });
  for (const [, label, setting] of OPTIONAL_TABS) new Setting(el).setName(`${label} tab`).addToggle((toggle) => toggle.setValue(p.settings[setting]).onChange((value) => p.saveSettings({ [setting]: value })));
  new Setting(el).setName("Show posters").addToggle((toggle) => toggle.setValue(p.settings.showPosters).onChange((value) => p.saveSettings({ showPosters: value })));
  new Setting(el).setName("Use the posters you chose").setDesc("Shows the posters you picked on Letterboxd, after a refresh. Off shows the usual ones.").addToggle((toggle) => toggle.setValue(p.settings.ownPosters).onChange((value) => p.saveSettings({ ownPosters: value })));
  new Setting(el).setName("Show backdrops").setDesc("A wide picture from the film at the top of its window.").addToggle((toggle) => toggle.setValue(p.settings.showBackdrops).onChange((value) => p.saveSettings({ showBackdrops: value })));
  new Setting(el).setName("Film notes folder").setDesc("Where Create note saves a film\u2019s own note. You can move or rename notes later.").addText((input) => {
    input.setPlaceholder("Film notes").setValue(p.settings.filmNotesFolder);
    const commit = async () => {
      try {
        await p.saveSettings({ filmNotesFolder: validFolder(input.inputEl.value) });
      } catch (error) {
        new Notice(error.message);
      }
      input.inputEl.value = p.settings.filmNotesFolder;
    };
    input.inputEl.addEventListener("change", commit);
  });
  if (requireApiVersion(BASES_VERSION)) new Setting(el).setName("Film shelf").setDesc("A wall of posters for all your film notes, which you can sort and filter.").addButton((button) => button.setButtonText("Open shelf").onClick(() => {
    close();
    p.openShelf();
  }));
  new Setting(el).setName("Link people in film notes").setDesc("New notes link directors and cast, so each name can have its own page.").addToggle((toggle) => toggle.setValue(p.settings.linkPeople).onChange((value) => p.saveSettings({ linkPeople: value })));
  new Setting(el).setName("Save posters with film notes").setDesc("New notes keep their poster in your vault, so it shows offline.").addToggle((toggle) => toggle.setValue(p.settings.savePosters).onChange((value) => p.saveSettings({ savePosters: value })));
  new Setting(el).setName("Private diary").setDesc("Optional. Short dated entries, all kept in one note and never sent to Letterboxd. For a full note per film, use Create note.").addToggle((toggle) => toggle.setValue(p.settings.privateDiary).onChange(async (value) => {
    await p.saveSettings({ privateDiary: value });
    renderSettings(el, p, close);
  }));
  if (p.settings.privateDiary) noteSetting("Private diary note", "The note your diary is saved in. Pick one or type a new path to move it.", "diaryPath", (path) => p.setDiaryPath(path)).addButton((button) => button.setButtonText("Open diary").onClick(() => {
    close();
    p.openDiary();
  }));
  new Setting(el).setName("Export library").setDesc("Save the complete saved list as a CSV file in your vault.").addButton((button) => button.setButtonText("Export CSV").setDisabled(!p.activeFilms().length).onClick(() => p.showExportOptions()));
  new Setting(el).setName("List history").setDesc("Restore a saved copy of your watched films and watchlist.").addButton((button) => button.setButtonText("View history").onClick(() => p.openListHistory()));
  new Setting(el).setName("Library").addButton((button) => button.setButtonText(Platform.isMobile ? "Open library" : "Open side panel").onClick(() => {
    close();
    p.openView();
  })).addButton((button) => button.setButtonText("Open library note").onClick(() => {
    close();
    p.openNote();
  }));
}
var BLOCK_START = /^\s*(`{3,}|~{3,})\s*letterboxd-library\s*$/;
var BLOCK_END = /^\s*(`{3,}|~{3,})\s*$/;
function isParked(doc, position) {
  const line = doc.lineAt(position);
  if (line.text.trim() || line.number < 3 || !BLOCK_END.test(doc.line(line.number - 1).text)) return false;
  let n = line.number - 2;
  while (n > 1 && !/^\s*(`{3,}|~{3,})/.test(doc.line(n).text)) n--;
  return BLOCK_START.test(doc.line(n).text);
}
function blockAtCursor(editor) {
  const { line } = editor.getCursor(), lines = editor.getValue().split("\n");
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (start < 0) {
      if (BLOCK_START.test(lines[i])) start = i;
      continue;
    }
    if (!BLOCK_END.test(lines[i])) continue;
    if (line >= start && line <= i) return { start, end: i, lines };
    start = -1;
  }
  return null;
}
module.exports = class LetterboxdLibrary extends Plugin {
  async onload() {
    this.unloaded = false;
    this.blocks = /* @__PURE__ */ new Set();
    this.besties = new Besties(this, { pool, image: smallPoster });
    this.openFiles = /* @__PURE__ */ new WeakMap();
    this.filmNotes = new FilmNotes(this.app);
    this.diary = parseDiary("");
    this.diaryDrafts = /* @__PURE__ */ new Map();
    this.syncing = false;
    this.error = "";
    this.progress = "";
    const saved = await this.loadData().catch(() => {
      new Notice("Letterboxd Library data could not be read. Open List history to restore a backup.");
      return null;
    }) || {};
    this.useSaved(saved);
    if (!await this.app.vault.adapter?.exists(this.listHistoryPath)) await this.backUpLists(this.data).catch(() => new Notice("Letterboxd list history could not be saved."));
    this.addSettingTab(new LibrarySettings(this.app, this));
    this.registerView(LIBRARY_VIEW, (leaf) => new LibraryView(leaf, this));
    this.registerMarkdownCodeBlockProcessor("letterboxd-library", (source, el, ctx) => ctx.addChild(new LibraryBlock(el, this, source)));
    this.addCommand({ id: "open-library", name: "Open library", callback: () => this.openView() });
    this.addCommand({ id: "open-library-note", name: "Open library note", callback: () => this.openNote() });
    this.addCommand({ id: "open-private-diary", name: "Open private diary", checkCallback: (checking) => {
      if (!this.settings.privateDiary) return false;
      if (!checking) this.openDiary();
      return true;
    } });
    if (requireApiVersion(BASES_VERSION)) this.addCommand({ id: "open-film-shelf", name: "Open film shelf", callback: () => this.openShelf() });
    this.addCommand({ id: "refresh-library", name: "Refresh library", callback: () => this.refresh() });
    this.addCommand({ id: "export-library", name: "Export library as CSV", callback: () => this.showExportOptions() });
    this.addCommand({ id: "import-library", name: "Import export", callback: () => this.chooseImport() });
    this.addRibbonIcon("clapperboard", "Open Letterboxd library", () => this.openView());
    this.registerEditorExtension(EditorView.updateListener.of((update) => {
      if (update.view === this.editing?.cm && (update.selectionSet || update.docChanged)) this.stopEditing(update.state);
    }));
    this.registerEditorExtension(EditorView.scrollHandler.of((view, range) => view === this.leaving || isParked(view.state.doc, range.head)));
    const watchEditing = (doc) => {
      this.registerDomEvent(doc, "pointerdown", (event) => {
        if (event.target?.closest?.(".edit-block-button, .cm-line")) this.editingAt = Date.now();
      }, { capture: true });
      this.registerDomEvent(doc, "click", (event) => {
        const block = event.target?.closest?.(".edit-block-button")?.closest(".cm-lang-letterboxd-library");
        const view = block && this.app.workspace.getLeavesOfType("markdown").map((leaf) => leaf.view).find((view2) => view2.containerEl.contains(block));
        if (!view) return;
        this.editingAt = Date.now();
        window.setTimeout(() => this.startEditing(view.editor), 0);
      }, { capture: true });
    };
    this.app.workspace.onLayoutReady(() => watchEditing(window.document));
    this.registerEvent(this.app.workspace.on("window-open", (_leaf, win) => watchEditing(win.document)));
    const keep = () => {
      this.settleOpened();
      window.setTimeout(() => this.keepLibraryRendered(this.app.workspace.getMostRecentLeaf?.()), 50);
    };
    this.registerEvent(this.app.workspace.on("file-open", keep));
    this.registerEvent(this.app.workspace.on("active-leaf-change", keep));
    this.registerEvent(this.app.workspace.on("layout-change", () => this.settleOpened()));
    const vault = this.app.vault;
    for (const name of ["create", "modify", "delete"]) this.registerEvent(vault.on(name, (file) => {
      if (file.path === this.settings.diaryPath) this.loadDiary();
    }));
    this.registerEvent(vault.on("rename", (file, oldPath) => {
      if (oldPath === this.settings.diaryPath) this.saveSettings({ diaryPath: file.path });
      if (oldPath === this.settings.notePath) this.saveSettings({ notePath: file.path });
      if (oldPath === this.settings.shelfPath) this.saveSettings({ shelfPath: file.path });
    }));
    const notesChanged = (path, frontmatter) => {
      if (this.filmNotes.changed(path, frontmatter)) for (const block of this.blocks) block.updateNotes();
    };
    this.registerEvent(this.app.metadataCache.on("changed", (file, _text, cache) => notesChanged(file.path, cache?.frontmatter)));
    this.registerEvent(vault.on("delete", (file) => notesChanged(file.path)));
    this.registerEvent(vault.on("rename", (_file, oldPath) => notesChanged(oldPath)));
    let read = false;
    this.registerEvent(this.app.metadataCache.on("resolved", () => {
      if (read) return;
      read = true;
      this.filmNotes.index = null;
      for (const block of this.blocks) block.updateNotes();
    }));
    this.app.workspace.onLayoutReady(() => this.loadDiary());
  }
  onunload() {
    this.unloaded = true;
    this.importInput?.remove();
  }
  useSaved(saved) {
    this.settings = { ...DEFAULT_SETTINGS, ...saved.settings };
    this.settings.pageSize = pageSize(this.settings.pageSize);
    this.data = { lastSync: null, username: "", ...saved, films: Array.isArray(saved.films) ? saved.films : [] };
  }
  // Obsidian calls this when sync replaces the data file. Without it, the next save here would undo the other device's changes.
  onExternalSettingsChange() {
    return this.enqueueSave(async () => {
      const saved = await this.loadData().catch(() => null);
      if (!saved || this.unloaded) return;
      const lists = () => JSON.stringify([this.settings.username, this.data.username, this.data.films, this.data.watchlist]), before = this.syncing && lists();
      this.useSaved(saved);
      if (before && before !== lists()) this.outdated = true;
      await this.loadDiary();
      this.redraw();
    });
  }
  // Until the library is drawn its note is only a few lines, so the editor counts it as scrolled to the bottom and can stay there as the page grows.
  // A note that is new to its tab is therefore held at the top for a moment, unless it is scrolled, clicked or typed in first.
  settleOpened() {
    for (const leaf of this.app.workspace.getLeavesOfType?.("markdown") || []) {
      const { view } = leaf, path = view.file?.path, cm = view.editor?.cm;
      if (!path || !cm || !cm.state.doc.length || this.openFiles.get(leaf) === path) continue;
      this.openFiles.set(leaf, path);
      const used = new AbortController();
      for (const name of ["wheel", "touchstart", "pointerdown", "keydown"]) cm.scrollDOM.addEventListener(name, () => used.abort(), { signal: used.signal, passive: true });
      for (const delay of [60, 200, 400]) window.setTimeout(() => {
        if (!used.signal.aborted && view.file?.path === path && isParked(cm.state.doc, cm.state.selection.main.head)) cm.scrollDOM.scrollTop = 0;
        if (delay === 400) used.abort();
      }, delay);
    }
  }
  // A note that starts with the library block opens with the cursor inside it, and Live Preview then shows the raw code.
  // When a note opens or is focused, a cursor sitting inside the block is moved to the line below so the library stays rendered.
  keepLibraryRendered(leaf) {
    if (Date.now() - (this.editingAt || 0) < 1e3) return;
    const view = leaf?.view, editor = view?.editor;
    if (view?.getViewType?.() !== "markdown" || view.getMode?.() !== "source" || !editor) return;
    const block = blockAtCursor(editor);
    if (!block) return;
    if (block.end + 1 >= block.lines.length) editor.replaceRange("\n", { line: block.end, ch: block.lines[block.end].length });
    editor.setCursor({ line: block.end + 1, ch: 0 });
  }
  // When the cursor leaves the block the library is drawn again above it. The page stays where it was instead of following the cursor down.
  stopEditing({ doc, selection }) {
    const { cm, top } = this.editing;
    if (blockAtCursor({ getCursor: () => ({ line: doc.lineAt(selection.main.head).number - 1 }), getValue: () => doc.toString() })) return;
    this.editing = null;
    this.leaving = cm;
    const used = new AbortController();
    for (const name of ["wheel", "touchmove", "keydown"]) cm.scrollDOM.addEventListener(name, () => used.abort(), { signal: used.signal, passive: true });
    for (const delay of [0, 60, 200, 400]) window.setTimeout(() => {
      if (!used.signal.aborted) cm.scrollDOM.scrollTop = top;
      if (delay < 400) return;
      used.abort();
      if (this.leaving === cm) this.leaving = null;
    }, delay);
  }
  // Obsidian leaves the cursor on the closing line, where typing breaks the block, and the page wherever the library was scrolled to.
  startEditing(editor) {
    const block = blockAtCursor(editor);
    if (!block) return;
    const { start, end, lines } = block, empty = end === start + 1;
    if (empty) editor.replaceRange("\n", { line: start, ch: lines[start].length });
    editor.setCursor(empty ? { line: start + 1, ch: 0 } : { line: end - 1, ch: lines[end - 1].length });
    const cm = editor.cm;
    if (cm) {
      const editing = this.editing = { cm, top: cm.scrollDOM.scrollTop };
      const follow = () => {
        if (this.editing === editing) editing.top = cm.scrollDOM.scrollTop;
        else cm.scrollDOM.removeEventListener("scroll", follow);
      };
      cm.scrollDOM.addEventListener("scroll", follow, { passive: true });
    }
    cm?.dispatch({ effects: EditorView.scrollIntoView(cm.state.doc.line(start + 1).from, { y: "nearest", yMargin: 48 }) });
  }
  activeFilms() {
    return this.data.username === this.settings.username ? this.data.films : [];
  }
  activeWatchlist() {
    const list = this.data.watchlist;
    return list && list.username === this.settings.username && Array.isArray(list.films) ? list.films : [];
  }
  diaryEntries(film) {
    return findFilm(this.diary, film, filmUrl(film))?.entries || [];
  }
  async loadDiary() {
    const file = this.settings.privateDiary ? this.app.vault.getAbstractFileByPath(this.settings.diaryPath) : null;
    const diary = parseDiary(file ? await this.app.vault.read(file) : "");
    if (this.unloaded) return;
    this.diary = diary;
    for (const block of this.blocks) block.updateDiary();
  }
  // Adds an entry (no previous), replaces one, or removes one (no next).
  async saveDiaryEntry(film, previous, next) {
    const path = validNotePath(this.settings.diaryPath), file = this.app.vault.getAbstractFileByPath(path);
    const change = (markdown) => changeDiary(markdown, film, filmUrl(film), previous, next);
    if (file) await this.app.vault.process(file, change);
    else if (next) {
      await this.createNote(path, change(""));
      new Notice(`Private diary saved in ${path}`);
    }
    await this.loadDiary();
  }
  // A new path moves the diary there. An existing note is used as it is.
  async setDiaryPath(path) {
    const vault = this.app.vault, old = this.settings.diaryPath, file = vault.getAbstractFileByPath(old);
    if (path === old) return;
    if (path === this.settings.notePath) throw new Error("Choose a different note. That one shows your library.");
    if (file && !vault.getAbstractFileByPath(path)) {
      await this.createFolders(path);
      await this.app.fileManager.renameFile(file, path);
      new Notice(`Private diary moved to ${path}`);
    } else if (file) new Notice(`New entries will be saved in ${path}. Earlier ones are still in ${old}.`);
    await this.saveSettings({ diaryPath: path });
  }
  filmNote(film) {
    return this.filmNotes.find(film, filmUrl(film));
  }
  // Opens the film's note in a new tab, making it first if there is none. Returns whether it opened.
  async openFilmNote(film) {
    if (this.openingNote) return false;
    this.openingNote = true;
    try {
      const existing = this.filmNote(film), file = existing || await this.createFilmNote(film);
      const leaf = this.app.workspace.getLeaf("tab");
      await leaf.openFile(file, existing ? void 0 : { state: { mode: "source" } });
      const editor = !existing && leaf.view?.editor;
      if (editor) {
        const line = editor.getValue().split("\n").indexOf("## Notes");
        if (line >= 0) {
          editor.setCursor({ line: line + 2, ch: 0 });
          editor.focus();
        }
      }
      return true;
    } catch {
      new Notice(`Could not open a note for ${film.title}.`);
      return false;
    } finally {
      this.openingNote = false;
    }
  }
  async createFilmNote(film) {
    const { vault } = this.app, url = filmUrl(film), folder = await this.createFolders(`${validFolder(this.settings.filmNotesFolder)}/`.replace(/^\/$/, ""));
    const base = `${folder ? `${folder}/` : ""}${noteName(film)}`;
    let path = `${base}.md`, suffix = 2;
    while (vault.getAbstractFileByPath(path) || await vault.adapter.exists(path)) {
      const file = vault.getAbstractFileByPath(path);
      if (file && url && (await vault.read(file)).split(/\r?\n/).includes(`letterboxd: ${JSON.stringify(url)}`)) return file;
      path = `${base} ${suffix++}.md`;
    }
    const poster = this.settings.showPosters ? smallPoster(this.posterOf(film), 600, 900) : null;
    const image = poster && this.settings.savePosters ? await this.savePoster(poster, path) : null;
    return this.createNote(path, filmNote(film, { url, poster, image, linkPeople: this.settings.linkPeople, reviews: film.reviews?.length ? mergeReviews([], film.reviews) : [] }));
  }
  // Saves a poster under the name of its note. Returns nothing when it cannot, and the note then uses the online poster.
  async savePoster(url, notePath) {
    try {
      const { vault } = this.app, image = notePath.replace(/([^/]+)\.md$/, "Posters/$1.jpg");
      if (await vault.adapter.exists(image)) return image;
      const response = await request({ url, throw: false });
      if (response.status !== 200) return null;
      await this.createFolders(image);
      await vault.createBinary(image, response.arrayBuffer);
      return image;
    } catch {
      return null;
    }
  }
  // Opens the shelf, making it the first time. Changes made to it are kept.
  async openShelf() {
    try {
      const path = `${validFolder(this.settings.filmNotesFolder)}/Film shelf.base`.replace(/^\//, "");
      const known = this.settings.shelfPath && this.app.vault.getAbstractFileByPath(this.settings.shelfPath) || this.app.vault.getAbstractFileByPath(path);
      const file = known || await this.createNote(path, SHELF);
      if (!known) await this.saveSettings({ shelfPath: file.path });
      await this.app.workspace.getLeaf("tab").openFile(file);
    } catch {
      new Notice("Could not open the film shelf.");
    }
  }
  async openDiary() {
    const path = validNotePath(this.settings.diaryPath);
    const file = this.app.vault.getAbstractFileByPath(path) || await this.createNote(path, `${INTRO}
`);
    await this.app.workspace.getLeaf(false).openFile(file);
  }
  redraw() {
    for (const block of this.blocks) block.redraw();
  }
  // Progress, syncing and copying only change the status line and buttons, so the film list is left in place (and keeps its scroll).
  updateStatus() {
    for (const block of this.blocks) block.updateStatus();
  }
  enqueueSave(task) {
    const pending = (this.saveQueue || Promise.resolve()).catch(() => {
    }).then(task);
    this.saveQueue = pending;
    return pending;
  }
  get listHistoryPath() {
    return `${this.app.vault.configDir}/letterboxd-library-history.json`;
  }
  // `before` backs up the lists about to be replaced. They are usually in the history already, and keep the date they were saved on.
  async backUpLists(data, before = false) {
    if (data === this.backedUpData || !data.films.length && !data.lastSync && !data.watchlist?.lastSync) return;
    const { adapter } = this.app.vault;
    const path = this.listHistoryPath;
    const { films, username, lastSync, watchlist } = data;
    const snapshot = { films, username, lastSync, watchlist, account: data.settings?.username ?? username, savedAt: (/* @__PURE__ */ new Date()).toISOString() };
    if (await adapter.exists(path)) {
      let damaged = null;
      await adapter.process(path, (raw) => {
        let history;
        try {
          history = parseListHistory(raw);
        } catch {
          damaged = raw;
          history = [];
        }
        if (history.length && listMembership(history[0]) === listMembership(snapshot)) {
          if (before && history[0].lastSync === snapshot.lastSync) return raw;
          history.shift();
        }
        return JSON.stringify([snapshot, ...history].slice(0, HISTORY_LIMIT));
      });
      if (damaged !== null) await adapter.write(path.replace(/\.json$/, "-damaged.json"), damaged);
    } else await adapter.write(path, JSON.stringify([snapshot]));
    this.backedUpData = data;
  }
  async saveLists(data) {
    try {
      await this.backUpLists(this.data, true);
    } catch {
      throw new Error("Could not back up your current lists. Your saved lists were kept.");
    }
    if (this.unloaded) return false;
    data = { besties: this.data.besties, ...data };
    await this.saveData(data);
    this.data = data;
    this.settings = data.settings;
    await this.backUpLists(data).catch(() => new Notice("Lists saved. The latest history backup could not be written."));
    return true;
  }
  async openListHistory() {
    try {
      const { adapter } = this.app.vault;
      const path = this.listHistoryPath;
      const history = await adapter.exists(path) ? parseListHistory(await adapter.read(path)) : [];
      const modal = new Modal(this.app);
      modal.titleEl.setText("Letterboxd list history");
      if (!history.length) modal.contentEl.createEl("p", { text: "No list backups yet." });
      else modal.contentEl.createEl("p", { text: "Restoring a backup replaces both cached lists and selects its Letterboxd account." });
      for (const snapshot of history) {
        const { account, savedAt, films, watchlist } = snapshot;
        new Setting(modal.contentEl).setName(`${account || "Imported library"} \xB7 ${new Date(savedAt).toLocaleString()}`).setDesc(`${films.length} watched \xB7 ${watchlist?.films.length || 0} on watchlist`).addButton((button) => button.setButtonText("Restore").onClick(async () => {
          if (this.syncing) {
            new Notice("Wait for the current import or refresh.");
            return;
          }
          this.syncing = true;
          this.updateStatus();
          try {
            const { username, lastSync } = snapshot;
            const restored = await this.enqueueSave(() => this.saveLists({ films, watchlist, username, lastSync, settings: { ...this.settings, username: account } }));
            if (restored) {
              this.error = "";
              this.watchlistError = "";
              modal.close();
              new Notice("Restored Letterboxd lists from history.");
            }
          } catch (error) {
            new Notice(error.message || "Could not restore your lists.");
          } finally {
            this.syncing = false;
            this.redraw();
          }
        }));
      }
      modal.open();
    } catch {
      new Notice("Letterboxd list history could not be read.");
    }
  }
  saveSettings(patch) {
    return this.enqueueSave(async () => {
      const settings = { ...this.settings, ...patch };
      const changed = Object.keys(patch).filter((key) => settings[key] !== this.settings[key]);
      if (!changed.length) return;
      await this.saveData({ ...this.data, settings });
      if (settings.pageSize !== this.settings.pageSize) for (const block of this.blocks) block.page = 0;
      this.settings = settings;
      if (changed.some((key) => ["privateDiary", "diaryPath"].includes(key))) await this.loadDiary();
      if (changed.some((key) => ["username", "showPosters", "pageSize", "layout", "wallSize", "ownPosters", "privateDiary", ...OPTIONAL_TABS.map(([, , setting]) => setting)].includes(key))) this.redraw();
    });
  }
  checkOutdated() {
    if (this.outdated) throw new Error("Your library changed on another device. Those changes were kept. Try again.");
  }
  commitLibrary(next) {
    return this.enqueueSave(async () => {
      if (this.unloaded) return false;
      this.checkOutdated();
      const settings = { ...this.settings, username: next.username };
      const data = { watchlist: this.data.watchlist, ...next, settings };
      return this.saveLists(data);
    });
  }
  openSettings() {
    const modal = new Modal(this.app);
    modal.titleEl.setText("Letterboxd Library");
    renderSettings(modal.contentEl, this, () => modal.close());
    modal.open();
  }
  showExportOptions() {
    if (!this.activeFilms().length) {
      new Notice("No films to export.");
      return;
    }
    const modal = new Modal(this.app);
    modal.titleEl.setText("Export library");
    const options = { includeRatings: true, includeReviews: false };
    new Setting(modal.contentEl).setName("Include ratings").setDesc("Your ratings, Letterboxd averages and review ratings.").addToggle((toggle) => toggle.setValue(true).onChange((value) => {
      options.includeRatings = value;
    }));
    new Setting(modal.contentEl).setName("Include text reviews").setDesc("All stored text reviews, including earlier watches.").addToggle((toggle) => toggle.setValue(false).onChange((value) => {
      options.includeReviews = value;
    }));
    new Setting(modal.contentEl).addButton((button) => button.setButtonText("Export CSV").onClick(async () => {
      button.setDisabled(true);
      const exported = await this.exportLibrary(options);
      if (exported) modal.close();
      else button.setDisabled(false);
    }));
    modal.open();
  }
  async exportLibrary(options = {}) {
    if (this.exporting) return null;
    const films = this.activeFilms();
    if (!films.length) {
      new Notice("No films to export.");
      return null;
    }
    this.exporting = true;
    try {
      const base = `Letterboxd ${this.settings.username || "library"} ${today()}`;
      let path = `${base}.csv`, suffix = 2;
      while (this.app.vault.getAbstractFileByPath(path)) path = `${base} (${suffix++}).csv`;
      await this.app.vault.create(path, libraryCsv(films, options));
      new Notice(`Exported ${select(films).length} films to ${path}`);
      return path;
    } catch (error) {
      new Notice("Could not export the library.");
      return null;
    } finally {
      this.exporting = false;
    }
  }
  chooseImport() {
    if (this.syncing) return;
    this.importInput?.remove();
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".zip,.csv,application/zip,application/x-zip-compressed,application/octet-stream,text/csv,text/comma-separated-values,application/vnd.ms-excel,text/plain";
    input.hidden = true;
    this.importInput = input;
    document.body.append(input);
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      input.remove();
      if (file) this.importFile(file);
    }, { once: true });
    input.addEventListener("cancel", () => input.remove(), { once: true });
    input.click();
  }
  async openView() {
    if (Platform.isMobile) {
      const workspace = this.app.workspace;
      const leaf = workspace.getLeavesOfType(LIBRARY_VIEW)[0] || workspace.getLeaf(true);
      await leaf.setViewState({ type: LIBRARY_VIEW, active: true });
      await workspace.revealLeaf(leaf);
    } else await this.app.workspace.ensureSideLeaf(LIBRARY_VIEW, "right", { active: true, reveal: true });
  }
  // Opens the full library on a search.
  async showInLibrary(query) {
    await this.openView();
    this.app.workspace.getLeavesOfType(LIBRARY_VIEW)[0]?.view.block?.showInLibrary(query);
  }
  async openNote() {
    const path = validNotePath(this.settings.notePath);
    let file = this.app.vault.getAbstractFileByPath(path);
    if (!file) file = await this.createNote(path, "```letterboxd-library\n```\n");
    await this.app.workspace.getLeaf(false).openFile(file, { state: { mode: "preview" } });
  }
  async createNote(path, content) {
    const folder = await this.createFolders(path);
    return this.app.vault.create(`${folder ? `${folder}/` : ""}${path.split("/").at(-1)}`, content);
  }
  // Makes the folders of a path and returns the folder as the vault spells it. "Film notes" and "Film Notes" are one folder on most computers.
  async createFolders(path) {
    const { vault } = this.app, parts = path.split("/");
    parts.pop();
    let folder = "";
    for (const part of parts) {
      folder = folder ? `${folder}/${part}` : part;
      if (vault.getAbstractFileByPath(folder)) continue;
      if (!await vault.adapter.exists(folder)) {
        await vault.createFolder(folder);
        continue;
      }
      folder = vault.getAllLoadedFiles().find((file) => file.path.toLowerCase() === folder.toLowerCase())?.path || folder;
    }
    return folder;
  }
  saveBesties(besties) {
    return this.enqueueSave(async () => {
      if (this.unloaded || besties.username !== this.settings.username) return;
      await this.saveData({ ...this.data, settings: this.settings, besties });
      this.data.besties = besties;
    });
  }
  // Reads your public profile, film fans and Letterboxd's member search, only for the Besties tab.
  async fetchPublic(path) {
    if (!/^\/[a-z0-9_]{1,40}\/$/.test(path) && !/^\/film\/[a-z0-9][a-z0-9:_-]*\/fans\/$/.test(path) && !/^\/s\/search\/members\/fan:[a-z0-9:_-]+(?:\+fan:[a-z0-9:_-]+){1,3}\/$/.test(path)) throw new Error("Unexpected Letterboxd URL.");
    const response = await request({ url: `https://letterboxd.com${path}`, throw: false });
    if (response.status !== 200) throw new Error(`Letterboxd returned HTTP ${response.status}. Try again later.`);
    return response.text;
  }
  async fetchPage(path) {
    const username = validUsername(this.settings.username);
    const listPath = new RegExp(`^/${username}/(?:films/(?:by/date/)?|watchlist/)(?:page/\\d+/)?$`);
    if (!FILM_PATH.test(path) && (!username || !listPath.test(path) && path !== `/${username}/rss/`)) throw new Error("Unexpected Letterboxd URL.");
    const response = await request({ url: `https://letterboxd.com${path}`, throw: false });
    if (response.status === 403) throw Object.assign(new Error(`Letterboxd blocked this refresh (HTTP 403). ${Platform.isMobile ? "This happens on some phones. Import your Letterboxd export ZIP here, or refresh on a computer and sync your vault." : "Import your Letterboxd export or try again later."}`), { blocked: true });
    if (response.status === 404 && path.includes("/films/")) throw new Error(`No Letterboxd profile found for @${username}. Check the username in settings.`);
    if (response.status !== 200) throw new Error(`Letterboxd returned HTTP ${response.status}. Import an export or try again later.`);
    return response.text;
  }
  // Reads every page of a public Letterboxd poster list (watched films or watchlist).
  // With `saved`, the same films in the same order, only the first page is read when nothing was added or removed.
  async listFilms(first, saved = null) {
    const found = /* @__PURE__ */ new Map(), loaded = /* @__PURE__ */ new Map();
    let skipped = 0;
    const label = first.endsWith("/watchlist/") ? "watchlist" : "watched list";
    const add = (parsed) => {
      if (!parsed.films.length && (expected !== 0 || parsed.next)) throw new Error(`Could not read the ${label}. Your saved list was kept.`);
      for (const film of parsed.films) found.set(film.path, film);
      skipped += parsed.skipped;
      if (skipped > UNREADABLE_LIMIT) throw new Error("Letterboxd returned an unfamiliar film format. Your saved list was kept.");
    };
    const finished = () => {
      found.skipped = skipped;
      return found.size + skipped === expected;
    };
    const page1 = parseList(await this.fetchPage(first)), expected = page1.count;
    const incomplete = `The ${label} is incomplete. Your saved list was kept.`;
    if (expected === null) throw new Error(incomplete);
    add(page1);
    if (saved?.length === expected && !page1.skipped && page1.films.every((film, i) => film.path === saved[i].path)) {
      for (const { title, year, path: path2 } of saved.slice(page1.films.length)) found.set(path2, { title, year, path: path2 });
      found.unchanged = true;
      return found;
    }
    const pages = page1.next === `${first}page/2/` ? Math.ceil(expected / (page1.films.length + page1.skipped)) : 1;
    if (pages > 1 && pages <= 1e3) {
      const numbers = Array.from({ length: pages - 1 }, (_, i) => i + 2);
      const results = await pool(numbers, REQUEST_CONCURRENCY, (n) => this.fetchPage(`${first}page/${n}/`).then(parseList).catch(() => null));
      if (results.includes(null)) results.forEach((page, i) => {
        if (page?.films.length) loaded.set(`${first}page/${numbers[i]}/`, page);
      });
      if (results.every((page) => page?.films.length) && !results.at(-1).next) {
        for (const parsed of results) add(parsed);
        if (finished()) return found;
      }
    }
    found.clear();
    skipped = 0;
    add(page1);
    const seen = /* @__PURE__ */ new Set([first]);
    let path = page1.next;
    while (path) {
      if (seen.has(path) || seen.size >= 1e3) throw new Error(incomplete);
      seen.add(path);
      const parsed = loaded.get(path) || parseList(await this.fetchPage(path));
      add(parsed);
      path = parsed.next;
    }
    if (!finished()) throw new Error(incomplete);
    return found;
  }
  // The saved library with recently logged films first, in the shape listFilms returns.
  addRecent(recent) {
    const saved = filterFilms(this.activeFilms(), { sort: "logged", direction: "desc" }), logged = /* @__PURE__ */ new Map();
    for (const { path, title, year, rating } of recent) if (title && !logged.has(path)) logged.set(path, { title, year, path, runtime: null, ...rating ? { rating } : {} });
    const imported = matchByTitle([...logged.values()], saved.filter((film) => film.path.startsWith("https://boxd.it/")));
    const replaced = new Set([...logged.values()].map(imported));
    for (const film of saved) if (!logged.has(film.path) && !replaced.has(film)) logged.set(film.path, { ...film });
    return logged;
  }
  // When Letterboxd asks for fewer requests, details and posters wait for a later refresh.
  heedLimit({ status, headers = {} }) {
    if (status !== 429 && status !== 503) return;
    const seconds = Number(headers["retry-after"] ?? headers["Retry-After"]);
    this.quietUntil = Date.now() + 1e3 * Math.min(3600, seconds > 0 ? seconds : 60);
  }
  async metadata(film) {
    const url = filmUrl(film);
    if (!url) throw new Error("Invalid film URL.");
    const response = await request({ url, throw: false });
    this.heedLimit(response);
    if (response.status !== 200) throw new Error(`Letterboxd returned HTTP ${response.status}.`);
    return parseMetadata(response.text);
  }
  // Loads details into the given films. Returns how many still have none; the next refresh tries those again.
  // `save` runs every so often along the way.
  async loadDetails(films, label, save) {
    let done = 0, failedInRow = 0;
    await pool(films, REQUEST_CONCURRENCY, async (film) => {
      if (this.unloaded || failedInRow >= DETAIL_FAILURE_LIMIT || Date.now() < this.quietUntil) return;
      try {
        Object.assign(film, await this.metadata(film));
        if (film.year == null && film.releaseDate) film.year = Number(film.releaseDate.slice(0, 4));
        failedInRow = 0;
      } catch {
        failedInRow++;
      }
      done++;
      if (label && done % 10 === 0) {
        this.progress = `${label} ${done}/${films.length}`;
        this.updateStatus();
      }
      if (save && done % DETAILS_PER_SAVE === 0 && done < films.length) await save().catch(() => {
      });
    });
    return films.filter((film) => !film.metadataAt).length;
  }
  // The poster you chose on Letterboxd, or else the film's usual one.
  posterOf(film) {
    return this.settings.ownPosters && film.ownPoster?.id === film.posterId && film.ownPoster?.url || film.poster;
  }
  // Finds the posters you chose on Letterboxd. What it refuses now is asked for again at the next refresh, and the usual poster shows until then.
  async loadPosters(films) {
    const wanted = films.filter(wantsPoster);
    let done = 0, failedInRow = 0;
    await pool(wanted, REQUEST_CONCURRENCY, async (film) => {
      if (this.unloaded || failedInRow >= DETAIL_FAILURE_LIMIT || Date.now() < this.quietUntil) return;
      try {
        const response = await request({ url: `https://letterboxd.com${film.path}poster/std/${film.posterId}/230/`, throw: false });
        this.heedLimit(response);
        const url = response.status === 200 && smallPoster(JSON.parse(response.text).url);
        if (!url) throw new Error("No poster.");
        film.ownPoster = { id: film.posterId, url };
        failedInRow = 0;
      } catch {
        failedInRow++;
      }
      done++;
      if (wanted.length > EARLY_SAVE_SIZE && done % 10 === 0) {
        this.progress = `Loading your posters\u2026 ${done}/${wanted.length}`;
        this.updateStatus();
      }
    });
  }
  // The film's backdrop. Libraries loaded before backdrops were kept ask for it once, when the film is opened.
  async backdrop(film) {
    if (film.backdrop !== void 0 || !filmUrl(film)) return film.backdrop || null;
    try {
      const { backdrop } = await this.metadata(film);
      film.backdrop = backdrop;
      const saved = this.activeFilms().find((one) => one.path === film.path);
      if (saved) {
        saved.backdrop = backdrop;
        await this.enqueueSave(() => this.unloaded ? null : this.saveData({ ...this.data, settings: this.settings }));
      }
    } catch {
    }
    return film.backdrop || null;
  }
  // Saves and shows the details loaded so far. The lists themselves are the same, so their history stays as it is.
  saveDetails(films, watchlist) {
    return this.enqueueSave(async () => {
      if (this.unloaded || this.outdated) return;
      const copy = (films2) => films2.map((film) => ({ ...film })), data = { ...this.data, films: copy(films), ...watchlist ? { watchlist: { ...watchlist, films: copy(watchlist.films) } } : {}, settings: this.settings };
      const waiting = [...this.data.films, ...this.activeWatchlist()].some((film) => !film.metadataAt);
      await this.saveData(data);
      this.data = data;
      if (waiting) this.redraw();
    });
  }
  // Saves and shows copies of the lists, because the originals are still being filled in.
  async commitEarly(next) {
    const copy = (films) => films.map((film) => ({ ...film }));
    const saved = await this.commitLibrary({ ...next, films: copy(next.films), ...next.watchlist ? { watchlist: { ...next.watchlist, films: copy(next.watchlist.films) } } : {} });
    if (saved) this.redraw();
    return saved;
  }
  async importFile(file) {
    if (this.syncing) return;
    this.syncing = true;
    this.outdated = false;
    this.error = "";
    this.progress = "Importing\u2026";
    this.updateStatus();
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error("Export must be smaller than 20 MB.");
      const name = file.name.toLowerCase();
      const zip = name.endsWith(".csv") ? null : await file.arrayBuffer(), signature = zip && new Uint8Array(zip.slice ? zip.slice(0, 2) : zip);
      const isZip = name.endsWith(".zip") || Boolean(signature && signature[0] === 80 && signature[1] === 75);
      const csv = isZip ? "" : zip ? new TextDecoder().decode(zip) : await file.text();
      const unread = (count) => count ? ` \xB7 ${count} ${count === 1 ? "row" : "rows"} could not be read` : "";
      if (!isZip && isDiaryCsv(csv)) return await this.importDiary(csv);
      if (!isZip && !name.endsWith(".csv")) throw new Error("Your device hid the name of this file. Import the full Letterboxd export ZIP instead.");
      if (!isZip && name.includes("watchlist")) {
        if (!this.settings.username) throw new Error("Set a username in settings before importing a watchlist.");
        const rows = parseCsv(csv), items = watchlistItems(rows);
        const missing2 = await this.watchlistDetails(items, this.activeFilms());
        if (this.unloaded || !await this.commitWatchlist({ username: this.settings.username, films: items, lastSync: (/* @__PURE__ */ new Date()).toISOString(), imported: true })) return false;
        new Notice(`Imported ${items.length} watchlist films${missing2 ? ` \xB7 ${missing2} without film details` : ""}${unread(rows.skipped)}`);
        return true;
      }
      const imported = isZip ? exportData(zip) : { films: parseCsv(csv), username: this.settings.username };
      if (!imported.films.length) throw new Error("The watched list is empty.");
      const username = imported.username || this.settings.username;
      if (!username) throw new Error("Set a username in settings or import the full export ZIP.");
      const sameAccount = this.data.username === username;
      const savedFilms = sameAccount ? this.data.films : [];
      const cache = new Map(savedFilms.map((f) => [filmUrl(f), f])), sameFilm = matchByTitle(imported.films, savedFilms);
      const newest = imported.films.flatMap((f) => f.watched || []).sort().at(-1) || "";
      const films = imported.films.map((f) => {
        const previous = cache.get(filmUrl(f)) || sameFilm(f);
        if (!previous) return f;
        return {
          ...previous,
          ...f,
          path: previous.path,
          runtime: previous.runtime ?? f.runtime,
          loggedOrder: previous.loggedOrder ?? null,
          loggedDate: laterDate(previous.loggedDate, f.loggedDate),
          year: f.year ?? previous.year,
          watched: newest ? latestFirst([...f.watched || [], ...(previous.watched || []).filter((date) => date > newest)]) : previous.watched,
          reviews: mergeReviews(previous.reviews || [], f.reviews || [])
        };
      });
      let watchlist;
      if (imported.watchlist) {
        this.useKnownDetails(imported.watchlist, films);
        watchlist = { username, films: imported.watchlist, lastSync: (/* @__PURE__ */ new Date()).toISOString(), imported: true };
      }
      const library = () => ({ films: select(films), username, lastSync: (/* @__PURE__ */ new Date()).toISOString(), ...watchlist ? { watchlist } : {} });
      const queue = films.filter((film) => !film.metadataAt || !film.releaseDate);
      if (queue.length > EARLY_SAVE_SIZE && !await this.commitEarly(library())) return false;
      await this.loadDetails(queue, "Loading film details\u2026");
      if (this.unloaded) return false;
      let missing = films.filter((film) => !film.metadataAt).length;
      if (watchlist) missing += await this.watchlistDetails(watchlist.films, films);
      const next = { ...library(), films: select([...films]) };
      if (this.unloaded) return false;
      if (!await this.commitLibrary(next)) return false;
      new Notice(`Imported ${next.films.length} films${watchlist ? ` \xB7 ${watchlist.films.length} on watchlist` : ""}${missing ? ` \xB7 ${missing} without film details` : ""}${unread(imported.skipped ?? imported.films.skipped)}`);
    } catch (error) {
      this.error = error.message || "Import failed.";
      new Notice(this.error);
    } finally {
      this.syncing = false;
      this.progress = "";
      this.redraw();
    }
  }
  // Adds log and watched dates from diary.csv to films already in the library.
  async importDiary(csv) {
    const saved = this.activeFilms();
    if (!saved.length) throw new Error("Refresh or import your films first, then import diary.csv to add the dates.");
    const diary = parseDiaryCsv(csv), newest = newestWatch(diary), films = saved.map((film) => ({ ...film }));
    const titles = uniqueByTitle(films, (film) => film.title), undated = (film) => titles.get(film.title) ? diary.get(filmKey({ title: film.title, year: null })) : void 0;
    const updated = films.filter((film) => addDiary(film, diary, newest, diary.get(filmKey(film)) || undated(film))).length;
    if (!updated) throw new Error("No films in this diary match your library.");
    if (!await this.commitLibrary({ films, username: this.settings.username, lastSync: this.data.lastSync })) return false;
    new Notice(`Added diary dates to ${updated} films${diary.size > updated ? ` \xB7 ${diary.size - updated} not in your library` : ""}`);
    return true;
  }
  async copyFilms(group) {
    if (this.copying) return false;
    if (this.syncing && !this.refreshPromise) {
      new Notice("Wait for the current import.");
      return false;
    }
    this.copying = true;
    this.updateStatus();
    try {
      let refreshed = true;
      const refreshFirst = this.settings.refreshBeforeCopy !== false && Boolean(this.settings.username);
      if (refreshFirst) refreshed = await this.refresh();
      if (this.unloaded) return false;
      const films = this.activeFilms();
      await navigator.clipboard.writeText(text(films, group));
      new Notice(`Copied ${select(films, group).length} titles${refreshFirst && !refreshed ? " \xB7 Saved list used" : ""}`);
      return true;
    } catch (error) {
      new Notice("Could not copy titles.");
      return false;
    } finally {
      this.copying = false;
      this.updateStatus();
    }
  }
  useKnownDetails(items, library) {
    const known = /* @__PURE__ */ new Map();
    for (const f of [...this.activeWatchlist(), ...library]) if (f.metadataAt) {
      known.set(f.path, f);
      known.set(filmKey(f), f);
    }
    for (const item of items) {
      const found = known.get(item.path) || known.get(filmKey(item));
      if (found) Object.assign(item, detailFields(found));
    }
  }
  // Fills watchlist rows from known library or watchlist details, fetching only the rest. Returns how many could not be loaded.
  watchlistDetails(items, library) {
    this.useKnownDetails(items, library);
    return this.loadDetails(items.filter((item) => !item.metadataAt), "Loading watchlist details\u2026");
  }
  commitWatchlist(watchlist) {
    return this.enqueueSave(async () => {
      if (this.unloaded) return false;
      this.checkOutdated();
      const saved = await this.saveLists({ ...this.data, watchlist, settings: this.settings });
      if (saved) this.watchlistError = "";
      return saved;
    });
  }
  async copyWatchlist() {
    if (this.copying) return false;
    if (this.syncing && !this.refreshPromise) {
      new Notice("Wait for the current import.");
      return false;
    }
    this.copying = true;
    this.updateStatus();
    try {
      const refreshFirst = this.settings.refreshBeforeCopy !== false && Boolean(this.settings.username);
      const previous = this.data.watchlist;
      if (refreshFirst) await this.refresh();
      if (this.unloaded) return false;
      const films = filterFilms(this.activeWatchlist(), { sort: "added", direction: "desc" });
      if (!films.length) {
        new Notice("The watchlist is empty.");
        return false;
      }
      await navigator.clipboard.writeText(films.map(LINE).join("\n"));
      new Notice(`Copied ${films.length} watchlist titles${refreshFirst && this.data.watchlist === previous ? " \xB7 Saved list used" : ""}`);
      return true;
    } catch {
      new Notice("Could not copy titles.");
      return false;
    } finally {
      this.copying = false;
      this.updateStatus();
    }
  }
  refresh() {
    if (this.refreshPromise) return this.refreshPromise;
    if (this.syncing) return Promise.resolve(false);
    const pending = this.refreshLibrary();
    this.refreshPromise = pending;
    const clear = () => {
      if (this.refreshPromise === pending) this.refreshPromise = null;
    };
    pending.then(clear, clear);
    return pending;
  }
  async refreshLibrary() {
    if (this.syncing) return;
    if (!this.settings.username) {
      this.openSettings();
      return false;
    }
    this.syncing = true;
    this.outdated = false;
    this.error = "";
    this.progress = "Refreshing\u2026";
    this.updateStatus();
    try {
      const username = validUsername(this.settings.username);
      const rss = this.fetchPage(`/${username}/rss/`).then(parseRecentLogs).catch(() => []);
      const savedWatchlist = this.data.watchlist, fullSync = savedWatchlist?.username === this.settings.username && !savedWatchlist.imported && Date.now() - Date.parse(savedWatchlist.fullSync || "") < WATCHLIST_FULL_AGE ? savedWatchlist.fullSync : null;
      const watchlistPages = this.listFilms(`/${username}/watchlist/`, fullSync && savedWatchlist.films).catch((error) => error);
      let watchedError;
      let found = await this.listFilms(`/${username}/films/by/date/`).catch((error) => {
        watchedError = error;
        return null;
      });
      const recent = await rss;
      const recentOnly = Boolean(watchedError?.blocked && this.activeFilms().length && recent.some((entry) => entry.title));
      if (recentOnly) {
        found = this.addRecent(recent);
        watchedError = null;
      }
      const recentByFilm = /* @__PURE__ */ new Map(), recentReviews = /* @__PURE__ */ new Map();
      for (const entry of recent) {
        if (!recentByFilm.has(entry.path)) recentByFilm.set(entry.path, entry);
        if (entry.review) recentReviews.set(entry.path, mergeReviews(recentReviews.get(entry.path) || [], [entry.review]));
      }
      const liveOrder = found ? [...found.keys()] : [];
      const ordered = [...recentByFilm.keys()].filter((path) => found?.has(path)).concat(liveOrder.filter((path) => !recentByFilm.has(path)));
      const ranks = new Map(ordered.map((path, index) => [path, index]));
      for (const film of found?.values() || []) {
        film.loggedOrder = ranks.get(film.path);
        const entry = recentByFilm.get(film.path);
        if (entry) film.loggedDate = entry.loggedDate;
      }
      const cache = new Map(this.activeFilms().map((f) => [filmUrl(f), f]));
      const sameFilm = matchByTitle([...found?.values() || []], this.activeFilms().filter((f) => f.path.startsWith("https://boxd.it/")));
      const matched = /* @__PURE__ */ new Set(), watches = /* @__PURE__ */ new Map();
      for (const { path, watchedDate } of recent) if (watchedDate) watches.set(path, [...watches.get(path) || [], watchedDate]);
      const films = found ? [...found.values()].map((f) => {
        const old = cache.get(filmUrl(f)) || sameFilm(f);
        matched.add(old);
        const { posterId, ownPoster, ...saved } = old || {};
        return { ...recentOnly ? old : ownPoster && ownPoster.id === f.posterId ? { ...saved, ownPoster } : saved, ...f, ...old?.watched || watches.has(f.path) ? { watched: latestFirst([...old?.watched || [], ...watches.get(f.path) || []]) } : {}, year: f.year ?? old?.year ?? null, runtime: old?.runtime ?? f.runtime, reviews: mergeReviews(old?.reviews || [], recentReviews.get(f.path) || []) };
      }) : this.activeFilms();
      const unmatched = found?.skipped ? this.activeFilms().filter((film) => !matched.has(film)) : [];
      if (unmatched.length <= found?.skipped) films.push(...unmatched);
      const age = (film) => Date.now() - (Date.parse(film.metadataAt || "") || 0);
      if (found) {
        const planned = new Map(this.activeWatchlist().filter((film) => film.metadataAt).map((film) => [film.path, film]));
        for (const film of films) if (!film.metadataAt && planned.has(film.path)) {
          Object.assign(film, detailFields(planned.get(film.path)));
          film.year ?? (film.year = planned.get(film.path).year);
        }
      }
      const missing = found ? films.filter((film) => !film.metadataAt) : [];
      const stale = found && !this.copying ? films.filter((film) => film.metadataAt && age(film) > METADATA_MAX_AGE).sort((a, b) => age(b) - age(a)).slice(0, STALE_PER_REFRESH) : [];
      const watchlistFound = await watchlistPages;
      let watchlist = this.data.watchlist?.username === this.settings.username ? this.data.watchlist : null;
      this.watchlistError = "";
      const libraryByPath = new Map(films.map((f) => [f.path, f]));
      if (watchlistFound instanceof Map) {
        const previous = new Map((watchlist?.films || []).flatMap((f) => [[f.path, f], [filmKey(f), f]]));
        const items = [...watchlistFound.values()].map((f, index) => {
          const old = previous.get(f.path) || previous.get(filmKey(f)) || libraryByPath.get(f.path);
          return { ...old ? detailFields(old) : {}, title: f.title, year: f.year ?? old?.year ?? null, path: f.path, addedOrder: index };
        });
        missing.push(...items.filter((item) => !item.metadataAt && (!found || !libraryByPath.has(item.path))));
        watchlist = { username: this.settings.username, films: items, lastSync: (/* @__PURE__ */ new Date()).toISOString(), fullSync: watchlistFound.unchanged ? fullSync : (/* @__PURE__ */ new Date()).toISOString() };
      } else this.watchlistError = watchlist?.imported ? "Showing your imported watchlist. The live watchlist is private or unavailable." : `Watchlist unavailable.${/unfamiliar|incomplete/.test(watchlistFound?.message || "") ? "" : " It may be private."}${watchlistFound?.message ? " " + watchlistFound.message : ""}`;
      const backfill = found && !this.copying ? films.filter((film) => film.metadataAt && (!film.directors || this.settings.showBackdrops && film.backdrop === void 0) && !stale.includes(film)).slice(0, BACKFILL_PER_REFRESH) : [];
      const library = () => ({ films, username: this.settings.username, lastSync: (/* @__PURE__ */ new Date()).toISOString(), watchlist });
      if (found && missing.length + stale.length + backfill.length + (this.copying || !this.settings.ownPosters ? 0 : films.filter(wantsPoster).length) > EARLY_SAVE_SIZE && !await this.commitEarly(library())) return false;
      const failed = await this.loadDetails([...missing, ...stale, ...backfill], missing.length || backfill.length ? "Loading film details\u2026" : "", found && (() => this.saveDetails(films, watchlist)));
      if (found && !this.copying && this.settings.ownPosters) await this.loadPosters(films);
      if (watchlistFound instanceof Map) for (const item of watchlist.films) {
        const watched = libraryByPath.get(item.path);
        if (watched?.metadataAt) {
          Object.assign(item, detailFields(watched));
          item.year ?? (item.year = watched.year);
        }
      }
      if (watchedError) {
        if (watchlistFound instanceof Map && await this.commitWatchlist(watchlist)) new Notice(`Updated ${watchlist.films.length} watchlist titles`);
        throw watchedError;
      }
      if (this.unloaded || !await this.commitLibrary(library())) return false;
      if (recentOnly) new Notice("Letterboxd blocked your full film list, so only recently logged films were updated.");
      new Notice(`Updated ${films.length} films${watchlist ? ` \xB7 ${watchlist.films.length} on watchlist` : ""}${failed ? ` \xB7 ${failed} without film details` : ""}${found.skipped ? ` \xB7 ${found.skipped} could not be read` : ""}`);
      return true;
    } catch (error) {
      this.error = error.message || "Refresh failed.";
      new Notice(this.error);
      return false;
    } finally {
      this.syncing = false;
      this.progress = "";
      this.redraw();
    }
  }
};
module.exports.core = { select, text, kind, parseList, parseRuntime, parseCsv, watchedFromZip, zipEntry, exportData, parseMetadata, smallPoster, stats, filterFilms, validUsername, filmUrl, releaseDate, releaseLabel, libraryCsv, parseRecentLogs, LibraryBlock, validNotePath, loggedLabel, validReviewUrl, mergeReviews, reviewHtmlText, LibraryView, parseDiary, changeDiary, searchFilms, insights, topNames, parseFavorites, parsePeople, combinations, parseDiaryCsv, blockOptions, filmNote, noteName, validFolder, isParked };
