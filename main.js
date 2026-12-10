var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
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

// src/plugin.cjs
var { Plugin, PluginSettingTab, Setting, Menu, Modal, ItemView, MarkdownRenderChild, Notice, Platform, requestUrl, setIcon } = require("obsidian");
var { inflateSync: inflateSync2 } = (init_inflate(), __toCommonJS(inflate_exports));
var PAGE_SIZES = [25, 50, 100, 0];
var pageSize = (value) => PAGE_SIZES.includes(value) ? value : 50;
var LIBRARY_VIEW = "letterboxd-library-view";
var DEFAULT_SETTINGS = { username: "", notePath: "Letterboxd.md", showPosters: true, refreshBeforeCopy: true, pageSize: 50 };
var LOGO = "data:image/png;base64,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";
var REQUEST_CONCURRENCY = 6;
var METADATA_MAX_AGE = 30 * 864e5;
var STALE_PER_REFRESH = 30;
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
var TITLE_ORDER = new Intl.Collator("en", { sensitivity: "base", numeric: true });
var LOCALE_ORDER = new Intl.Collator();
var codeOrder = (a, b) => a < b ? -1 : a > b ? 1 : 0;
var LINE = (f) => `${f.title} (${f.year})`;
var filmKey = (f) => `${f.title}\0${f.year}`;
var detailFields = ({ runtime, releaseDate: releaseDate2, poster, average, metadataAt }) => ({ runtime, releaseDate: releaseDate2, poster, average, metadataAt });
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
  const films = [...doc.querySelectorAll('[data-component-class="LazyPoster"][data-item-link]')].map((el) => {
    const path = el.getAttribute("data-item-link");
    const match = /^(.*) \((\d{4})\)$/.exec(el.getAttribute("data-item-name") || "");
    if (!match || !/^\/film\/[a-z0-9-]+\/$/.test(path)) throw new Error("Letterboxd returned an unfamiliar film format. Your saved list was kept.");
    const ratingClass = el.closest("li")?.querySelector(".rating")?.className || "";
    const rated = /\brated-(\d+)\b/.exec(ratingClass);
    const rating = rated && Number(rated[1]) >= 1 && Number(rated[1]) <= 10 ? Number(rated[1]) / 2 : null;
    return { title: match[1], year: Number(match[2]), path, runtime: null, rating };
  });
  const next = doc.querySelector(".paginate-nextprev a.next")?.getAttribute("href");
  const countText = doc.querySelector(".section-heading .tooltip[title]")?.getAttribute("title") || doc.querySelector(".js-watchlist-count")?.textContent || "";
  const countMatch = /([\d,\s\u00a0]+)\s+(?:films?|titles?)/.exec(countText);
  return { films, next, count: countMatch ? Number(countMatch[1].replace(/\D/g, "")) : null };
}
function parseRuntime(html) {
  const duration = /"duration"\s*:\s*"PT(?:(\d+)H)?(?:(\d+)M)?"/.exec(html);
  if (duration && (duration[1] || duration[2])) return Number(duration[1] || 0) * 60 + Number(duration[2] || 0);
  const mins = /(\d+)(?:&nbsp;|\s)*mins/.exec(html);
  return mins ? Number(mins[1]) : null;
}
function parseCsv(csv) {
  const rows = csvRows(csv.replace(/^\uFEFF/, ""));
  const headers = rows.shift() || [];
  const title = headers.indexOf("Name"), year = headers.indexOf("Year"), uri = headers.indexOf("Letterboxd URI");
  if (title < 0 || year < 0 || uri < 0 || headers.includes("Rating")) throw new Error("Choose watched.csv or the original Letterboxd export ZIP.");
  return rows.map((r) => {
    if (!r[title] || !/^\d{4}$/.test(r[year]) || !/^https:\/\/(?:boxd\.it\/[A-Za-z0-9]+|letterboxd\.com\/film\/[a-z0-9-]+\/?)$/.test(r[uri])) throw new Error("Invalid watched.csv row. Your saved list was kept.");
    return { title: r[title], year: Number(r[year]), path: r[uri], runtime: null, loggedDate: releaseDate(r[headers.indexOf("Date")]), loggedOrder: null };
  });
}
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
    if (name === filename) {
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
function filmUrl(film) {
  const value = film.path || "";
  if (/^\/film\/[a-z0-9-]+\/$/.test(value)) return `https://letterboxd.com${value}`;
  if (/^https:\/\/(?:boxd\.it\/[A-Za-z0-9]+|letterboxd\.com\/film\/[a-z0-9-]+\/?)$/.test(value)) return value;
  return null;
}
function smallPoster(url) {
  if (typeof url !== "string") return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port || !["a.ltrbxd.com", "s.ltrbxd.com"].includes(parsed.hostname)) return null;
    return url.replace(/-0-\d+-0-\d+-crop\./, "-0-70-0-105-crop.");
  } catch {
    return null;
  }
}
function releaseDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const year = Number(value.slice(0, 4)), month = Number(value.slice(5, 7)), day = Number(value.slice(8, 10));
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return month >= 1 && month <= 12 && day >= 1 && day <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ? value : null;
}
function releaseKey(film) {
  return releaseDate(film.releaseDate) || `${film.year}-00-00`;
}
function releaseLabel(film) {
  const date = releaseDate(film?.releaseDate);
  return date ? new Intl.DateTimeFormat(void 0, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(/* @__PURE__ */ new Date(`${date}T00:00:00Z`)) : String(film?.year ?? "\u2014");
}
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
  return /^https:\/\/(?:boxd\.it\/[A-Za-z0-9]+|letterboxd\.com\/[a-z0-9_]+\/film\/[a-z0-9-]+\/(?:[0-9]+\/)?)$/.test(value) ? value : null;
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
  const header = ["Title", "Year", "Release date", "Type", "Runtime (minutes)", "Logged date"];
  if (includeRatings) header.push("Your rating", "Letterboxd average");
  header.push("Letterboxd URL");
  if (includeReviews) header.push("Review count", "Reviews", "Review links");
  const rows = [header];
  for (const f of select(films)) {
    const row = [f.title, f.year, releaseDate(f.releaseDate), kind(f), f.runtime, f.loggedDate];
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
  return {
    runtime: parseRuntime(html),
    releaseDate: releaseDate(movie?.dateCreated) || releaseDate(movie?.datePublished),
    poster: smallPoster(typeof movie?.image === "object" ? movie.image.url : movie?.image),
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
  for (const f of unique) {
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
    partialReleaseDates: unique.filter((f) => !releaseDate(f.releaseDate)).length,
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
function filterFilms(films, options = {}) {
  const { category = "all", query = "", ratingFilter = "all", decade = "all", sort = "title", direction = "asc" } = options;
  const needle = query.trim().toLocaleLowerCase(), keys = sort === "year" ? new Map(films.map((f) => [f, releaseKey(f)])) : null;
  const logged = sort === "logged" ? new Map(films.map((f) => [f, Date.parse(f.loggedDate || "")])) : null;
  const result = select(films, category).filter((f) => {
    if (needle && !LINE(f).toLocaleLowerCase().includes(needle)) return false;
    const rated = Number.isFinite(f.rating) && f.rating >= 0.5 && f.rating <= 5;
    if (ratingFilter === "rated" && !rated || ratingFilter === "unrated" && rated) return false;
    if (ratingFilter === "fourPlus" && (!rated || f.rating < 4)) return false;
    if (ratingFilter.startsWith("rating:") && (!rated || f.rating !== Number(ratingFilter.slice(7)))) return false;
    return decade === "all" || Math.floor(f.year / 10) * 10 === Number(decade);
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
    if (sort === "year") return sign * codeOrder(keys.get(a), keys.get(b)) || LOCALE_ORDER.compare(a.title, b.title);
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
    const match = /^https:\/\/letterboxd\.com\/[a-z0-9_]+\/film\/([a-z0-9-]+)\//.exec(link);
    const date = new Date(item.getElementsByTagName("pubDate")[0]?.textContent || "");
    if (match && Number.isFinite(date.getTime())) {
      const guid = item.getElementsByTagName("guid")[0]?.textContent || "";
      const text2 = guid && !guid.startsWith("letterboxd-review-") ? "" : reviewHtmlText(item.getElementsByTagName("description")[0]?.textContent || "");
      const ratingText = item.getElementsByTagName("letterboxd:memberRating")[0]?.textContent;
      const rating = ratingText ? Number(ratingText) : null;
      const url = validReviewUrl(link);
      const review = text2 && url ? { id: url, url, date: date.toISOString(), watchedDate: releaseDate(item.getElementsByTagName("letterboxd:watchedDate")[0]?.textContent), rating: Number.isFinite(rating) && rating >= 0.5 && rating <= 5 ? rating : null, text: text2, source: "rss" } : null;
      entries.push({ path: `/film/${match[1]}/`, loggedDate: date.toISOString(), review });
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
    const ratings = new Map(rows.map((row) => [`${row[name]}\0${row[year]}`, Number(row[rating])]));
    for (const film of films) {
      const value = ratings.get(`${film.title}\0${film.year}`);
      film.rating = Number.isFinite(value) && value >= 0.5 && value <= 5 && value * 2 % 1 === 0 ? value : null;
    }
  }
  const diaryCsv = zipEntry(bytes, "diary.csv");
  if (diaryCsv) {
    const [headers, ...entries] = csvRows(diaryCsv);
    const dates = /* @__PURE__ */ new Map();
    for (const row of entries) {
      const date = releaseDate(row[headers.indexOf("Date")]);
      const key = `${row[headers.indexOf("Name")]}\0${row[headers.indexOf("Year")]}`;
      if (date && (!dates.has(key) || date > dates.get(key))) dates.set(key, date);
    }
    for (const film of films) {
      const date = dates.get(`${film.title}\0${film.year}`);
      if (date && (!film.loggedDate || date > film.loggedDate)) film.loggedDate = date;
    }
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
      if (!url) throw new Error("Invalid review link in export.");
      const key = `${row[headers.indexOf("Name")]}\0${row[headers.indexOf("Year")]}`;
      const value = row[headers.indexOf("Rating")], rating = value ? Number(value) : null;
      const review = { id: url, url, date: releaseDate(row[headers.indexOf("Date")]), watchedDate: releaseDate(row[headers.indexOf("Watched Date")]), rating: Number.isFinite(rating) && rating >= 0.5 && rating <= 5 ? rating : null, text: text2, source: "export" };
      byFilm.set(key, mergeReviews(byFilm.get(key) || [], [review]));
    }
    for (const film of films) film.reviews = byFilm.get(`${film.title}\0${film.year}`) || [];
  }
  let username = "";
  const profile = zipEntry(bytes, "profile.csv");
  if (profile) {
    const [headers, row] = csvRows(profile);
    username = validUsername(row?.[headers.indexOf("Username")]);
  }
  const watchlistCsv = zipEntry(bytes, "watchlist.csv");
  return { films, username, watchlist: watchlistCsv === null ? null : watchlistItems(parseCsv(watchlistCsv)) };
}
function watchlistItems(rows) {
  return rows.map((row, index) => ({ row, index })).sort((a, b) => codeOrder(b.row.loggedDate || "", a.row.loggedDate || "") || a.index - b.index).map(({ row }, addedOrder) => ({ title: row.title, year: row.year, path: row.path, addedOrder }));
}
var LibraryBlock = class extends MarkdownRenderChild {
  constructor(el, plugin) {
    super(el);
    this.plugin = plugin;
    this.page = 0;
    this.filter = "all";
    this.query = "";
    this.tab = "library";
    this.sort = "logged";
    this.direction = "desc";
    this.ratingFilter = "all";
    this.decade = "all";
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
  render() {
    const p = this.plugin, root = this.containerEl;
    root.empty();
    root.addClass("letterboxd-library");
    const films = p.activeFilms();
    const header = root.createDiv({ cls: "lb-header" });
    const profile = header.createEl("a", { cls: "lb-profile", href: p.settings.username ? `https://letterboxd.com/${p.settings.username}/` : "https://letterboxd.com/", attr: { target: "_blank", rel: "noopener noreferrer" } });
    profile.createEl("img", { cls: "lb-logo", attr: { src: LOGO, alt: "Letterboxd Library", width: "24", height: "24" } });
    profile.createSpan({ text: p.settings.username ? `@${p.settings.username}` : "Letterboxd" });
    const actions = header.createDiv({ cls: "lb-header-actions" });
    this.iconButton(actions, "refresh-cw", "Refresh library", () => p.refresh()).disabled = p.syncing || !p.settings.username;
    this.iconButton(actions, "settings", "Letterboxd Library settings", () => p.openSettings());
    if (p.error || p.progress) root.createDiv({ text: p.error || p.progress, cls: `lb-status${p.error ? " lb-error" : ""}`, attr: { role: "status", "aria-live": "polite" } });
    if (!films.length) {
      const empty = root.createDiv({ cls: "lb-empty" });
      empty.createEl("p", { text: p.settings.username ? "Import an export or refresh to load watched films." : "Set your Letterboxd username or import an export." });
      const settingsButton = empty.createEl("button", { text: "Open settings" });
      settingsButton.addEventListener("click", () => p.openSettings());
      return;
    }
    const nav = root.createDiv({ cls: "lb-nav", attr: { "aria-label": "Library views" } });
    for (const [tab, label] of [["library", "Library"], ["watchlist", "Watchlist"], ["stats", "Stats"]]) {
      const button = nav.createEl("button", { text: label, attr: { "aria-pressed": String(this.tab === tab) } });
      button.addEventListener("click", () => {
        this.tab = tab;
        this.page = 0;
        this.render();
      });
    }
    if (this.tab === "stats") this.renderStats(root, stats(films));
    else if (this.tab === "watchlist") this.renderWatchlist(root, p.activeWatchlist());
    else this.renderLibrary(root, films);
    if (p.data.lastSync) root.createDiv({ text: `Updated ${new Date(p.data.lastSync).toLocaleDateString()}`, cls: "lb-updated" });
  }
  renderStats(root, summary) {
    const panel = root.createDiv({ cls: "lb-stats-grid" });
    const chart = (title, subtitle, entries, format, color, onClick) => {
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
        column.createSpan({ text: String(key), cls: "lb-hist-label" });
        if (onClick) column.addEventListener("click", () => {
          onClick(key);
          this.page = 0;
          this.tab = "library";
          this.render();
        });
      }
    };
    chart("Ratings", `${summary.average === null ? "\u2014" : summary.average.toFixed(2)} average \xB7 ${summary.rated} rated`, summary.ratings, (key) => `${key} stars`, "lb-chart-green", (key) => {
      this.ratingFilter = `rating:${key}`;
      this.filter = "all";
      this.decade = "all";
      this.query = "";
    });
    chart("Release decades", `${summary.oldest?.year ?? "\u2014"}\u2013${summary.newest?.year ?? "\u2014"}`, summary.decades, (key) => `${key}s`, "lb-chart-blue", (key) => {
      this.decade = String(key);
      this.filter = "all";
      this.ratingFilter = "all";
      this.query = "";
    });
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
      const caption = item.createDiv();
      caption.createSpan({ text: label, cls: "lb-highlight-label" });
      const url = filmUrl(film);
      if (url) caption.createEl("a", { text: film.title, href: url, attr: { target: "_blank", rel: "noopener noreferrer" } });
      else caption.createSpan({ text: film.title });
      item.createSpan({ text: value, cls: "lb-highlight-value" });
    };
    highlight(details, "Longest", summary.longest, `${summary.longest?.runtime} min`);
    highlight(details, "Shortest", summary.shortest, `${summary.shortest?.runtime} min`);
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
    for (const [value, label] of [[summary.fourPlus, "Rated 4+"], [summary.total - summary.rated, "Unrated"], [summary.median === null ? "\u2014" : `${summary.median} \u2605`, "Median rating"]]) {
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
    if (summary.loggedYears.length > 1) chart("Logged by year", `${summary.loggedYears.reduce((sum, [, count]) => sum + count, 0)} films with a log date`, summary.loggedYears, (key) => String(key), "lb-chart-purple", null);
    const watchlist = this.plugin.activeWatchlist();
    if (watchlist.length) {
      const section = panel.createEl("section", { cls: "lb-facts-panel" });
      section.createDiv({ text: `Watchlist \xB7 ${watchlist.length} films`, cls: "lb-section-title" });
      const minutes = watchlist.reduce((sum, f) => sum + (Number.isInteger(f.runtime) && f.runtime >= 0 ? f.runtime : 0), 0);
      const timed = watchlist.filter((f) => Number.isInteger(f.runtime) && f.runtime > 0);
      factGrid(section, [[`${Math.round(minutes / 60).toLocaleString()} h`, "To watch"], [`${watchlist.filter((f) => kind(f) === "short").length}`, "Shorts"]]);
      const best = watchlist.filter((f) => Number.isFinite(f.average)).reduce((top, f) => !top || f.average > top.average ? f : top, null);
      const quickest = timed.reduce((top, f) => !top || f.runtime < top.runtime ? f : top, null);
      highlight(section, "Best rated", best, best ? `${best.average.toFixed(2)} \u2605` : "");
      highlight(section, "Quickest", quickest, quickest ? `${quickest.runtime} min` : "");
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
    const search = tools.createEl("input", { type: "search", placeholder: "Search films", attr: { "aria-label": "Search films" } });
    search.value = this.query;
    const filters = root.createDiv({ cls: "lb-filters" });
    const filter = filters.createEl("select", { attr: { "aria-label": "Film type" } });
    for (const [value, label] of [["all", "All films"], ["movie", "Movies"], ["short", "Shorts"], ...films.some((f) => kind(f) === "unknown") ? [["unknown", "Unclassified"]] : []]) filter.createEl("option", { value, text: label });
    filter.value = this.filter;
    const sort = tools.createEl("select", { attr: { "aria-label": "Sort films" } });
    for (const [value, label] of [["logged", "Date logged"], ["title", "Title"], ["year", "Release date"], ["runtime", "Runtime"], ["rating", "Your rating"], ["average", "Letterboxd rating"]]) sort.createEl("option", { value, text: label });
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
    for (const year of [...new Set(select(films).map((f) => Math.floor(f.year / 10) * 10))].sort((a, b) => a - b)) decade.createEl("option", { value: String(year), text: `${year}s` });
    decade.value = this.decade;
    const clear = filters.createEl("button", { text: "Reset", cls: "lb-reset" });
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
    const heading = root.createDiv({ cls: "lb-columns" });
    heading.createSpan({ text: "Film" });
    heading.createSpan({ text: "You", attr: { title: "Your rating out of 5" } });
    const average = heading.createSpan({ cls: "lb-average-heading", attr: { title: "Letterboxd average out of 5" } });
    average.createSpan({ text: "Avg" });
    const list = root.createDiv({ cls: "lb-list" });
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
    const draw = () => {
      list.empty();
      const filtered = filterFilms(films, { category: this.filter, query: this.query, ratingFilter: this.ratingFilter, decade: this.decade, sort: this.sort, direction: this.direction });
      resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "film" : "films"}`;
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
      for (const film of visible) this.filmRow(list, film, true);
    };
    const changePage = (value) => {
      this.page = value;
      draw();
      heading.scrollIntoView?.({ block: "start" });
    };
    previous.addEventListener("click", () => changePage(this.page - 1));
    next.addEventListener("click", () => changePage(this.page + 1));
    pageSelect.addEventListener("change", () => changePage(Number(pageSelect.value)));
    sizeSelect.addEventListener("change", async () => {
      this.page = 0;
      await p.saveSettings({ pageSize: pageSize(Number(sizeSelect.value)) });
    });
    search.addEventListener("input", () => {
      this.query = search.value;
      this.page = 0;
      draw();
    });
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
    draw();
  }
  // One film row. `own` adds your rating and review details; watchlist rows have neither.
  filmRow(list, film, own) {
    const row = list.createDiv({ cls: "lb-film" });
    const info = row.createDiv({ cls: "lb-film-info" });
    if (this.plugin.settings.showPosters) {
      const poster = info.createDiv({ cls: "lb-poster" });
      const src = smallPoster(film.poster);
      if (src) {
        const image = poster.createEl("img", { attr: { src, alt: "", width: "32", height: "48", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" } });
        image.addEventListener("error", () => image.remove(), { once: true });
      }
    }
    const caption = info.createDiv({ cls: "lb-film-caption" });
    const url = filmUrl(film);
    if (url) caption.createEl("a", { text: film.title, href: url, cls: "lb-film-title", attr: { target: "_blank", rel: "noopener noreferrer" } });
    else caption.createSpan({ text: film.title });
    caption.createDiv({ text: `${film.year}${Number.isInteger(film.runtime) ? ` \xB7 ${film.runtime} min` : ""}`, cls: "lb-film-meta" });
    if (own) row.createSpan({ text: film.rating == null ? "\u2014" : `${film.rating} \u2605`, cls: "lb-rating", attr: { "aria-label": film.rating == null ? "Not rated by you" : `Your rating: ${film.rating} out of 5` } });
    row.createSpan({ text: film.average == null ? "\u2014" : film.average.toFixed(2), cls: "lb-rating lb-community", attr: { "aria-label": film.average == null ? "Letterboxd average unavailable" : `Letterboxd average: ${film.average.toFixed(2)} out of 5` } });
    if (!own) return;
    const reviews = film.reviews?.length ? mergeReviews([], film.reviews) : [];
    if (reviews.length || film.loggedDate) {
      const details = row.createEl("details", { cls: "lb-reviews lb-film-details" });
      details.createEl("summary", { text: reviews.length === 1 ? "Review" : reviews.length ? `Reviews (${reviews.length})` : "Details" });
      if (film.loggedDate) details.createDiv({ text: loggedLabel(film), cls: "lb-film-logged" });
      let lastWatchedDate = null;
      for (const review of reviews) {
        const entry = details.createDiv({ cls: "lb-review" });
        if (review.watchedDate && review.watchedDate !== lastWatchedDate) entry.createDiv({ text: `Watched ${review.watchedDate}`, cls: "lb-review-meta" });
        lastWatchedDate = review.watchedDate;
        entry.createDiv({ text: review.text, cls: "lb-review-text" });
      }
    }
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
    const pickArea = wrap.createDiv({ cls: "lb-pick-area" });
    const heading = wrap.createDiv({ cls: "lb-columns" });
    const count = heading.createSpan({ attr: { role: "status", "aria-live": "polite" } });
    heading.createSpan({ text: "Avg", attr: { title: "Letterboxd average out of 5" } });
    const list = wrap.createDiv({ cls: "lb-list" });
    const navigation = wrap.createDiv({ cls: "lb-page-navigation" });
    const previous = navigation.createEl("button", { text: "Previous", attr: { "aria-label": "Previous watchlist page" } });
    const position = navigation.createSpan();
    const next = navigation.createEl("button", { text: "Next", attr: { "aria-label": "Next watchlist page" } });
    const current = () => filterFilms(films, { category: type.value, query: this.watchQuery || "", sort: sort.value, direction: direction.value });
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
    const draw = () => {
      list.empty();
      const filtered = current();
      const size = pageSize(p.settings.pageSize), pages = size ? Math.max(1, Math.ceil(filtered.length / size)) : 1;
      this.page = Math.max(0, Math.min(this.page, pages - 1));
      const start = size ? this.page * size : 0, visible = size ? filtered.slice(start, start + size) : filtered;
      count.textContent = `${filtered.length} ${filtered.length === 1 ? "film" : "films"} to watch`;
      if (!filtered.length) list.createDiv({ text: "No films found.", cls: "lb-empty" });
      for (const film of visible) this.filmRow(list, film, false);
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
    search.addEventListener("input", () => {
      this.watchQuery = search.value;
      this.page = 0;
      draw();
    });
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
    draw();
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
    renderSettings(this.containerEl, this.plugin);
  }
};
function renderSettings(el, p) {
  el.empty();
  let draft = p.settings.username;
  const account = new Setting(el).setName("Letterboxd username").setDesc("Public profile used for refresh.");
  account.addText((input) => input.setPlaceholder("Username").setValue(draft).onChange((value) => {
    draft = value;
  }));
  account.addButton((button) => button.setButtonText("Save").onClick(async () => {
    if (p.syncing) {
      new Notice("Wait for the current import or refresh.");
      return;
    }
    try {
      const username = validUsername(draft);
      await p.saveSettings({ username });
      new Notice("Username saved");
    } catch (error) {
      new Notice(error.message);
    }
  }));
  new Setting(el).setName("Note location").setDesc("Vault-relative Markdown path.").addText((input) => {
    input.setValue(p.settings.notePath);
    input.inputEl.addEventListener("change", async () => {
      try {
        const notePath = validNotePath(input.inputEl.value);
        await p.saveSettings({ notePath });
      } catch {
        new Notice("Enter a vault-relative Markdown path.");
        input.inputEl.value = p.settings.notePath;
      }
    });
  });
  new Setting(el).setName("Refresh before copying").setDesc("Try refreshing first. Use the saved list if Letterboxd is unavailable.").addToggle((toggle) => toggle.setValue(p.settings.refreshBeforeCopy).onChange((value) => p.saveSettings({ refreshBeforeCopy: value })));
  new Setting(el).setName("Films per page").setDesc("Default page size for the library. Copy, export and stats always use the complete list.").addDropdown((dropdown) => {
    for (const size of PAGE_SIZES) dropdown.addOption(String(size), size ? String(size) : "All");
    dropdown.setValue(String(pageSize(p.settings.pageSize))).onChange((value) => p.saveSettings({ pageSize: pageSize(Number(value)) }));
  });
  new Setting(el).setName("Show posters").addToggle((toggle) => toggle.setValue(p.settings.showPosters).onChange((value) => p.saveSettings({ showPosters: value })));
  new Setting(el).setName("Import export").setDesc("Letterboxd export ZIP (library and watchlist), watched.csv, or watchlist.csv on its own.").addButton((button) => button.setButtonText("Choose file").setDisabled(p.syncing).onClick(() => p.chooseImport()));
  new Setting(el).setName("Export library").setDesc("Save the complete saved list as a CSV file in your vault.").addButton((button) => button.setButtonText("Export CSV").setDisabled(!p.activeFilms().length).onClick(() => p.showExportOptions()));
  new Setting(el).setName("Library").addButton((button) => button.setButtonText(Platform.isMobile ? "Open library" : "Open side panel").onClick(() => p.openView())).addButton((button) => button.setButtonText("Open note").onClick(() => p.openNote()));
}
module.exports = class LetterboxdLibrary extends Plugin {
  async onload() {
    this.unloaded = false;
    this.blocks = /* @__PURE__ */ new Set();
    this.syncing = false;
    this.error = "";
    this.progress = "";
    const saved = await this.loadData() || {};
    this.settings = { ...DEFAULT_SETTINGS, ...saved.settings };
    this.settings.pageSize = pageSize(this.settings.pageSize);
    this.data = { films: [], lastSync: null, username: "", ...saved };
    this.addSettingTab(new LibrarySettings(this.app, this));
    this.registerView(LIBRARY_VIEW, (leaf) => new LibraryView(leaf, this));
    this.registerMarkdownCodeBlockProcessor("letterboxd-library", (_source, el, ctx) => ctx.addChild(new LibraryBlock(el, this)));
    this.addCommand({ id: "open-library", name: "Open library", callback: () => this.openView() });
    this.addCommand({ id: "open-library-note", name: "Open library note", callback: () => this.openNote() });
    this.addCommand({ id: "refresh-library", name: "Refresh library", callback: () => this.refresh() });
    this.addCommand({ id: "export-library", name: "Export library as CSV", callback: () => this.showExportOptions() });
    this.addCommand({ id: "import-library", name: "Import export", callback: () => this.chooseImport() });
    this.addRibbonIcon("clapperboard", "Open Letterboxd library", () => this.openView());
    const keep = () => window.setTimeout(() => this.keepLibraryRendered(this.app.workspace.getMostRecentLeaf?.()), 50);
    this.registerEvent(this.app.workspace.on("file-open", keep));
    this.registerEvent(this.app.workspace.on("active-leaf-change", keep));
  }
  onunload() {
    this.unloaded = true;
    this.importInput?.remove();
  }
  // A note that starts with the library block opens with the cursor inside it, and Live Preview then shows the raw code.
  // When a note opens or is focused, a cursor sitting inside the block is moved to the line below so the library stays rendered.
  keepLibraryRendered(leaf) {
    const view = leaf?.view, editor = view?.editor;
    if (view?.getViewType?.() !== "markdown" || view.getMode?.() !== "source" || !editor) return;
    const cursor = editor.getCursor(), lines = editor.getValue().split("\n");
    let start = -1;
    for (let i = 0; i < lines.length; i++) {
      if (start < 0) {
        if (/^\s*(`{3,}|~{3,})\s*letterboxd-library\s*$/.test(lines[i])) start = i;
        continue;
      }
      if (!/^\s*(`{3,}|~{3,})\s*$/.test(lines[i])) continue;
      if (cursor.line >= start && cursor.line <= i) {
        if (i + 1 >= lines.length) editor.replaceRange("\n", { line: i, ch: lines[i].length });
        editor.setCursor({ line: i + 1, ch: 0 });
        return;
      }
      start = -1;
    }
  }
  activeFilms() {
    return this.data.username === this.settings.username ? this.data.films : [];
  }
  activeWatchlist() {
    const list = this.data.watchlist;
    return list && list.username === this.settings.username && Array.isArray(list.films) ? list.films : [];
  }
  redraw() {
    for (const block of this.blocks) block.render();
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
  saveSettings(patch) {
    return this.enqueueSave(async () => {
      const settings = { ...this.settings, ...patch };
      const changed = Object.keys(patch).filter((key) => settings[key] !== this.settings[key]);
      if (!changed.length) return;
      await this.saveData({ ...this.data, settings });
      if (settings.pageSize !== this.settings.pageSize) for (const block of this.blocks) block.page = 0;
      this.settings = settings;
      if (changed.some((key) => ["username", "showPosters", "pageSize"].includes(key))) this.redraw();
    });
  }
  commitLibrary(next) {
    return this.enqueueSave(async () => {
      if (this.unloaded) return false;
      const settings = { ...this.settings, username: next.username };
      const data = { watchlist: this.data.watchlist, ...next, settings };
      await this.saveData(data);
      this.data = data;
      this.settings = settings;
      return true;
    });
  }
  openSettings() {
    const modal = new Modal(this.app);
    modal.titleEl.setText("Letterboxd Library");
    renderSettings(modal.contentEl, this);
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
      const now = /* @__PURE__ */ new Date();
      const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const base = `Letterboxd ${this.settings.username || "library"} ${day}`;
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
    input.accept = ".zip,.csv,application/zip,application/x-zip-compressed,text/csv";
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
  async openNote() {
    const path = validNotePath(this.settings.notePath);
    let file = this.app.vault.getAbstractFileByPath(path);
    if (!file) {
      const parts = path.split("/");
      parts.pop();
      let folder = "";
      for (const part of parts) {
        folder = folder ? `${folder}/${part}` : part;
        if (!this.app.vault.getAbstractFileByPath(folder)) await this.app.vault.createFolder(folder);
      }
      file = await this.app.vault.create(path, "```letterboxd-library\n```\n");
    }
    await this.app.workspace.getLeaf(false).openFile(file, { state: { mode: "preview" } });
  }
  async fetchPage(path) {
    const username = validUsername(this.settings.username);
    const listPath = new RegExp(`^/${username}/(?:films/(?:by/date/)?|watchlist/)(?:page/\\d+/)?$`);
    if (!/^\/film\/[a-z0-9-]+\/$/.test(path) && (!username || !listPath.test(path) && path !== `/${username}/rss/`)) throw new Error("Unexpected Letterboxd URL.");
    const response = await requestUrl({ url: `https://letterboxd.com${path}`, throw: false });
    if (response.status !== 200) throw new Error(`Letterboxd returned HTTP ${response.status}. Import an export or try again later.`);
    return response.text;
  }
  // Reads every page of a public Letterboxd poster list (watched films or watchlist).
  async listFilms(first) {
    const found = /* @__PURE__ */ new Map();
    const add = (parsed) => {
      if (!parsed.films.length && expected !== 0) throw new Error("Could not read the watched list.");
      for (const film of parsed.films) found.set(film.path, film);
    };
    const page1 = parseList(await this.fetchPage(first)), expected = page1.count;
    if (expected === null) throw new Error("The watched list is incomplete. Try importing an export.");
    add(page1);
    const pages = page1.next === `${first}page/2/` ? Math.ceil(expected / page1.films.length) : 1;
    if (pages > 1 && pages <= 1e3) {
      const numbers = Array.from({ length: pages - 1 }, (_, i) => i + 2);
      const results = await pool(numbers, REQUEST_CONCURRENCY, (n) => this.fetchPage(`${first}page/${n}/`).then(parseList).catch(() => null));
      for (const parsed of results) if (parsed) for (const film of parsed.films) found.set(film.path, film);
    }
    if (found.size === expected) return found;
    const seen = /* @__PURE__ */ new Set([first]);
    let path = page1.next;
    while (path) {
      if (seen.has(path) || seen.size >= 1e3) throw new Error("Could not read all watched pages.");
      seen.add(path);
      const parsed = parseList(await this.fetchPage(path));
      add(parsed);
      path = parsed.next;
    }
    if (found.size !== expected) throw new Error("The watched list is incomplete. Try importing an export.");
    return found;
  }
  async metadata(film) {
    const url = filmUrl(film);
    if (!url) throw new Error("Invalid film URL.");
    const response = await requestUrl({ url, throw: false });
    if (response.status !== 200) throw new Error(`Letterboxd returned HTTP ${response.status}.`);
    return parseMetadata(response.text);
  }
  async importFile(file) {
    if (this.syncing) return;
    this.syncing = true;
    this.error = "";
    this.progress = "Importing\u2026";
    this.updateStatus();
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error("Export must be smaller than 20 MB.");
      const name = file.name.toLowerCase();
      if (name.endsWith(".csv") && name.includes("watchlist")) {
        if (!this.settings.username) throw new Error("Set a username in settings before importing a watchlist.");
        const items = watchlistItems(parseCsv(await file.text()));
        const missing2 = await this.watchlistDetails(items, this.activeFilms());
        if (this.unloaded || !await this.commitWatchlist({ username: this.settings.username, films: items, lastSync: (/* @__PURE__ */ new Date()).toISOString(), imported: true })) return false;
        new Notice(`Imported ${items.length} watchlist films${missing2 ? ` \xB7 ${missing2} without film details` : ""}`);
        return true;
      }
      const imported = name.endsWith(".zip") ? exportData(await file.arrayBuffer()) : { films: parseCsv(await file.text()), username: this.settings.username };
      if (!imported.films.length) throw new Error("The watched list is empty.");
      const username = imported.username || this.settings.username;
      if (!username) throw new Error("Set a username in settings or import the full export ZIP.");
      const sameAccount = this.data.username === username;
      const cache = new Map((sameAccount ? this.data.films : []).map((f) => [`${f.title}\0${f.year}`, f]));
      const films = imported.films.map((f) => {
        const previous = cache.get(`${f.title}\0${f.year}`);
        return { ...previous, ...f, path: previous?.path || f.path, runtime: previous?.runtime ?? f.runtime };
      });
      let missing = 0, done = 0;
      const queue = films.filter((film) => !film.metadataAt || !film.releaseDate);
      await pool(queue, REQUEST_CONCURRENCY, async (film) => {
        if (this.unloaded) return;
        try {
          Object.assign(film, await this.metadata(film));
        } catch {
          missing++;
        }
        done++;
        if (done % 10 === 0) {
          this.progress = `Loading film details\u2026 ${done}/${queue.length}`;
          this.updateStatus();
        }
      });
      if (this.unloaded) return false;
      let watchlist;
      if (imported.watchlist) {
        missing += await this.watchlistDetails(imported.watchlist, films);
        watchlist = { username, films: imported.watchlist, lastSync: (/* @__PURE__ */ new Date()).toISOString(), imported: true };
      }
      const settings = { ...this.settings, username };
      const next = { films: select(films), username, settings, lastSync: (/* @__PURE__ */ new Date()).toISOString(), ...watchlist ? { watchlist } : {} };
      if (this.unloaded) return false;
      if (!await this.commitLibrary(next)) return false;
      new Notice(`Imported ${next.films.length} films${watchlist ? ` \xB7 ${watchlist.films.length} on watchlist` : ""}${missing ? ` \xB7 ${missing} without film details` : ""}`);
    } catch (error) {
      this.error = error.message || "Import failed.";
      new Notice(this.error);
    } finally {
      this.syncing = false;
      this.progress = "";
      this.redraw();
    }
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
  // Fills watchlist rows from known library or watchlist details, fetching only the rest. Returns how many could not be loaded.
  async watchlistDetails(items, library) {
    const known = /* @__PURE__ */ new Map();
    for (const f of [...this.activeWatchlist(), ...library]) if (f.metadataAt) {
      known.set(f.path, f);
      known.set(filmKey(f), f);
    }
    const queue = [];
    for (const item of items) {
      const found = known.get(item.path) || known.get(filmKey(item));
      if (found) Object.assign(item, detailFields(found));
      else queue.push(item);
    }
    let missing = 0, done = 0;
    await pool(queue, REQUEST_CONCURRENCY, async (item) => {
      if (this.unloaded) return;
      try {
        Object.assign(item, await this.metadata(item));
      } catch {
        missing++;
      }
      done++;
      if (done % 10 === 0) {
        this.progress = `Loading watchlist details\u2026 ${done}/${queue.length}`;
        this.updateStatus();
      }
    });
    return missing;
  }
  commitWatchlist(watchlist) {
    return this.enqueueSave(async () => {
      if (this.unloaded) return false;
      const data = { ...this.data, watchlist };
      await this.saveData(data);
      this.data = data;
      this.watchlistError = "";
      return true;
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
      const refreshed = refreshFirst ? await this.refresh() : true;
      if (this.unloaded) return false;
      const films = filterFilms(this.activeWatchlist(), { sort: "added", direction: "desc" });
      if (!films.length) {
        new Notice("The watchlist is empty.");
        return false;
      }
      await navigator.clipboard.writeText(films.map(LINE).join("\n"));
      new Notice(`Copied ${films.length} watchlist titles${refreshFirst && !refreshed ? " \xB7 Saved list used" : ""}`);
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
    this.error = "";
    this.progress = "Refreshing\u2026";
    this.updateStatus();
    try {
      const username = validUsername(this.settings.username);
      const rss = this.fetchPage(`/${username}/rss/`).then(parseRecentLogs).catch(() => []);
      const watchlistPages = this.listFilms(`/${username}/watchlist/`).catch((error) => error);
      const found = await this.listFilms(`/${username}/films/by/date/`);
      const recent = await rss;
      const recentByFilm = /* @__PURE__ */ new Map(), recentReviews = /* @__PURE__ */ new Map();
      for (const entry of recent) {
        if (!recentByFilm.has(entry.path)) recentByFilm.set(entry.path, entry);
        if (entry.review) recentReviews.set(entry.path, mergeReviews(recentReviews.get(entry.path) || [], [entry.review]));
      }
      const liveOrder = [...found.keys()];
      const ordered = [...recentByFilm.keys()].filter((path) => found.has(path)).concat(liveOrder.filter((path) => !recentByFilm.has(path)));
      const ranks = new Map(ordered.map((path, index) => [path, index]));
      for (const film of found.values()) {
        film.loggedOrder = ranks.get(film.path);
        const entry = recentByFilm.get(film.path);
        if (entry) film.loggedDate = entry.loggedDate;
      }
      const cache = new Map(this.activeFilms().map((f) => [f.path, f]));
      const films = [...found.values()].map((f) => ({ ...cache.get(f.path), ...f, runtime: cache.get(f.path)?.runtime ?? f.runtime, reviews: mergeReviews(cache.get(f.path)?.reviews || [], recentReviews.get(f.path) || []) }));
      const age = (film) => Date.now() - (Date.parse(film.metadataAt || "") || 0);
      const missing = films.filter((film) => !film.metadataAt);
      const stale = films.filter((film) => film.metadataAt && age(film) > METADATA_MAX_AGE).sort((a, b) => age(b) - age(a)).slice(0, STALE_PER_REFRESH);
      const watchlistFound = await watchlistPages;
      let watchlist = this.data.watchlist?.username === this.settings.username ? this.data.watchlist : null;
      this.watchlistError = "";
      const libraryByPath = new Map(films.map((f) => [f.path, f]));
      if (watchlistFound instanceof Map) {
        const previous = new Map((watchlist?.films || []).flatMap((f) => f.metadataAt ? [[f.path, f], [filmKey(f), f]] : []));
        const items = [...watchlistFound.values()].map((f, index) => {
          const old = previous.get(f.path) || previous.get(filmKey(f));
          return { ...old ? detailFields(old) : {}, title: f.title, year: f.year, path: f.path, addedOrder: index };
        });
        missing.push(...items.filter((item) => !item.metadataAt && !libraryByPath.has(item.path)));
        watchlist = { username: this.settings.username, films: items, lastSync: (/* @__PURE__ */ new Date()).toISOString() };
      } else this.watchlistError = watchlist?.imported ? "Showing your imported watchlist. The live watchlist is private or unavailable." : "Watchlist unavailable. It may be private. You can import watchlist.csv from your Letterboxd export.";
      const queue = [...missing, ...stale];
      let done = 0, failed = 0;
      await pool(queue, REQUEST_CONCURRENCY, async (film) => {
        if (this.unloaded) return;
        try {
          Object.assign(film, await this.metadata(film));
        } catch {
          if (!film.metadataAt) failed++;
        }
        done++;
        if (done % 10 === 0 && missing.length) {
          this.progress = `Loading film details\u2026 ${done}/${queue.length}`;
          this.updateStatus();
        }
      });
      if (watchlistFound instanceof Map) {
        for (const item of watchlist.films) if (libraryByPath.has(item.path)) Object.assign(item, detailFields(libraryByPath.get(item.path)));
      }
      const next = { films, username: this.settings.username, settings: this.settings, lastSync: (/* @__PURE__ */ new Date()).toISOString(), watchlist };
      if (this.unloaded) return false;
      if (!await this.commitLibrary(next)) return false;
      new Notice(`Updated ${films.length} films${watchlist ? ` \xB7 ${watchlist.films.length} on watchlist` : ""}${failed ? ` \xB7 ${failed} without film details` : ""}`);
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
module.exports.core = { select, text, kind, parseList, parseRuntime, parseCsv, watchedFromZip, zipEntry, exportData, parseMetadata, smallPoster, stats, filterFilms, validUsername, filmUrl, releaseDate, releaseLabel, libraryCsv, parseRecentLogs, LibraryBlock, validNotePath, loggedLabel, validReviewUrl, mergeReviews, reviewHtmlText, LibraryView };
