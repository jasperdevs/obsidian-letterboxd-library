const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const sandbox={URL,TextDecoder,setTimeout,clearTimeout, module:{exports:{}},require:(name)=>name==='obsidian'?{Platform:{isMobile:false},Plugin:class{},PluginSettingTab:class{},ItemView:class{},AbstractInputSuggest:class{},MarkdownRenderChild:class{},Notice:class{},requestUrl:()=>{},requireApiVersion:()=>true}:name==='@codemirror/view'?{EditorView:{scrollHandler:{of:handler=>handler},updateListener:{of:handler=>handler}}}:require(name)};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'main.js'),'utf8'),sandbox);
const {text,select,kind,parseRuntime,parseCsv,watchedFromZip}=sandbox.module.exports.core;
const films=[{title:'Zulu',year:2000,path:'/film/zulu/',runtime:90},{title:'A short, "yes"',year:1900,path:'/film/a/',runtime:40},{title:'Unknown',year:2026,path:'/film/u/',runtime:null}];
test('short boundary and unknown runtimes',()=>{
 assert.equal(kind({runtime:40}),'short');assert.equal(kind({runtime:41}),'movie');assert.equal(kind({runtime:null}),'unknown');assert.equal(kind({runtime:-1}),'unknown');
});
test('copy groups include rating headings, titles and years; both includes unknowns',()=>{
 assert.equal(text(films,'movie'),'UNRATED:\n\nZulu (2000)');assert.equal(text(films,'short'),'UNRATED:\n\nA short, "yes" (1900)');
 assert.equal(text([...films,films[0]],'all'),'UNRATED:\n\nA short, "yes" (1900)\nUnknown (2026)\nZulu (2000)');
 assert.equal(text([],'all'),'');assert.equal(select(films,'all').length,3);
});
test('copy orders rating groups highest first and films newest logged first without mutating input',()=>{
 const entries=[
  {...films[0],rating:5,loggedDate:'2020-01-01'},
  {...films[1],rating:5,loggedDate:'2025-01-01'},
  {...films[2],rating:.5},
  {title:'Recent four',year:2020,path:'/film/recent/',runtime:90,rating:4.5,loggedOrder:0},
  {title:'Older four',year:2020,path:'/film/older/',runtime:90,rating:4.5,loggedOrder:10},
  {title:'Unrated',year:2020,path:'/film/unrated/',runtime:90,rating:null},
 ];
 const before=JSON.stringify(entries);
 assert.equal(text([...entries,entries[0]],'all'),'5 STAR RATED:\n\nA short, "yes" (1900)\nZulu (2000)\n\n4.5 STAR RATED:\n\nRecent four (2020)\nOlder four (2020)\n\n0.5 STAR RATED:\n\nUnknown (2026)\n\nUNRATED:\n\nUnrated (2020)');
 assert.equal(text(entries,'short'),'5 STAR RATED:\n\nA short, "yes" (1900)');
 assert.equal(JSON.stringify(entries),before);
});
test('runtime parsing accepts hours, minutes, and old markup',()=>{
 assert.equal(parseRuntime('"duration":"PT1H49M"'),109);assert.equal(parseRuntime('"duration":"PT8M"'),8);
 assert.equal(parseRuntime('"duration":"PT2H"'),120);assert.equal(parseRuntime('40&nbsp;mins'),40);assert.equal(parseRuntime('challenge page'),null);
});
test('CSV quoted commas, escaped quotes, BOM and CRLF',()=>{
 const result=parseCsv('\uFEFFDate,Name,Year,Letterboxd URI\r\n2026-10-28,"A short, ""yes""",1900,https://boxd.it/Ab1\r\n');
 assert.equal(result[0].title,'A short, "yes"');assert.equal(result[0].year,1900);
 assert.throws(()=>parseCsv('Name,Year,Letterboxd URI\nx,2020,https://evil.example/'));
 assert.throws(()=>parseCsv('Name,Year,Letterboxd URI\n"bad,2020,https://boxd.it/a'));
 assert.throws(()=>parseCsv('Date,Name,Year,Letterboxd URI,Rating\n2026-10-28,x,2020,https://boxd.it/a,3'));
});
test('malformed ZIP is rejected',()=>assert.throws(()=>watchedFromZip(Buffer.from('not a zip'))));
if(process.env.LETTERBOXD_EXPORT) test('real export ZIP imports every watched row',()=>{
 const parsed=parseCsv(watchedFromZip(fs.readFileSync(process.env.LETTERBOXD_EXPORT)));
 assert.ok(parsed.length>0);assert.equal(new Set(parsed.map(f=>f.path)).size,parsed.length);
});
function pluginFixture() {
 const Plugin=sandbox.module.exports;
 const p=new Plugin();p.settings={username:'tester',notePath:'Letterboxd.md',showPosters:true};p.data={username:'tester',films:films.map(f=>({...f,metadataAt:new Date().toISOString()})),lastSync:'old'};p.blocks=new Set();p.syncing=false;p.redraw=()=>{};p.saveData=async()=>{};
 const files=new Map();
 p.app={vault:{configDir:'.obsidian',adapter:{
  exists:async path=>files.has(path),
  write:async (path,data)=>files.set(path,data),
  process:async (path,update)=>files.set(path,update(files.get(path)))
 }}};
 return p;
}
test('CSV import replaces membership and preserves cached runtimes',async()=>{
 const p=pluginFixture();
 await p.importFile({size:100,name:'watched.csv',text:async()=> 'Date,Name,Year,Letterboxd URI\n2026-10-28,Zulu,2000,https://boxd.it/abc\n'});
 assert.equal(p.data.films.length,1);assert.equal(p.data.films[0].runtime,90);assert.equal(p.data.films[0].path,'/film/zulu/');assert.equal(p.syncing,false);
});
test('invalid imports keep the saved library intact',async()=>{
 const p=pluginFixture(),before=JSON.stringify(p.data);
 await p.importFile({size:100,name:'watched.csv',text:async()=> 'invalid'});
 assert.equal(JSON.stringify(p.data),before);assert.equal(p.syncing,false);assert.match(p.error,/watched.csv/);
});
test('failed save keeps the saved library intact',async()=>{
 const p=pluginFixture(),before=JSON.stringify(p.data);p.saveData=async()=>{throw new Error('disk full');};
 await p.importFile({size:100,name:'watched.csv',text:async()=> 'Name,Year,Letterboxd URI\nZulu,2000,https://boxd.it/abc'});
 assert.equal(JSON.stringify(p.data),before);assert.match(p.error,/disk full/);
});
test('blocked live refresh leaves the cached list usable',async()=>{
 const p=pluginFixture(),before=JSON.stringify(p.data);p.fetchPage=async()=>{throw new Error('HTTP 403');};
 await p.refresh();assert.equal(JSON.stringify(p.data),before);assert.equal(p.syncing,false);assert.equal(text(p.data.films,'movie'),'UNRATED:\n\nZulu (2000)');assert.match(p.error,/403/);
});
const {parseMetadata,smallPoster,stats,validUsername,filmUrl,exportData}=sandbox.module.exports.core;
test('metadata parser reads real Letterboxd structured data and a small poster',()=>{
 const html='<script type="application/ld+json">/* <![CDATA[ */{"@type":"Movie","image":"https://a.ltrbxd.com/resized/film-poster/x-0-600-0-900-crop.jpg","aggregateRating":{"ratingValue":3.74}}/* ]]> */</script>"duration":"PT1H20M"';
 const meta=parseMetadata(html);assert.equal(meta.average,3.74);assert.equal(meta.runtime,80);assert.match(meta.poster,/-0-70-0-105-crop.jpg$/);
 assert.throws(()=>parseMetadata('blocked'));
});
test('external image and film URLs are restricted',()=>{
 assert.equal(smallPoster('javascript:alert(1)'),null);assert.equal(smallPoster('https://evil.example/a.jpg'),null);
 assert.equal(smallPoster('https://a.ltrbxd.com.evil.example/a.jpg'),null);
 assert.equal(filmUrl({path:'javascript:alert(1)'}),null);assert.equal(filmUrl({path:'/film/arrival/'}),'https://letterboxd.com/film/arrival/');
});
test('usernames accept handles and reject paths',()=>{
 assert.equal(validUsername(' @Other_User '),'other_user');assert.equal(validUsername(''),'');
 assert.throws(()=>validUsername('../other'));assert.throws(()=>validUsername('https://letterboxd.com/example/'));
});
test('statistics count unique films and omit unrated films from average',()=>{
 const result=stats([...films,{...films[0],rating:4}, {...films[1],rating:2}]);
 assert.equal(result.total,3);assert.equal(result.movies,1);assert.equal(result.shorts,1);assert.equal(result.unknown,1);
 assert.equal(result.hours,130/60);assert.equal(result.rated,2);assert.equal(result.average,3);
 assert.equal(result.decades.reduce((sum,[,n])=>sum+n,0),3);assert.equal(result.ratings.reduce((sum,[,n])=>sum+n,0),2);
 assert.equal(stats([]).average,null);
});
test('switching username does not display the previous account library',async()=>{
 const p=pluginFixture();assert.equal(p.activeFilms().length,3);await p.saveSettings({username:'other_user'});assert.equal(p.activeFilms().length,0);
 assert.equal(p.data.films.length,3);
});
if(process.env.LETTERBOXD_EXPORT) test('full export includes profile handle and personal ratings',()=>{
 const result=exportData(fs.readFileSync(process.env.LETTERBOXD_EXPORT));assert.ok(result.username);assert.equal(result.films.length,parseCsv(watchedFromZip(fs.readFileSync(process.env.LETTERBOXD_EXPORT))).length);
 assert.ok(result.films.filter(f=>f.rating!=null).every(f=>f.rating>=.5 && f.rating<=5));
});
const {filterFilms}=sandbox.module.exports.core;
const sortable=[{title:'A',year:2020,path:'/film/a/',runtime:100,rating:4,average:3.5},{title:'B',year:1900,path:'/film/b/',runtime:10,rating:2,average:4.2},{title:'C',year:2000,path:'/film/c/',runtime:null,rating:null,average:null}];
test('ascending and descending sorts keep missing values last',()=>{
 for(const [sort,asc,desc] of [['title','ABC','CBA'],['year','BCA','ACB'],['runtime','BAC','ABC'],['rating','BAC','ABC'],['average','ABC','BAC']]) {
  assert.equal(filterFilms(sortable,{sort,direction:'asc'}).map(f=>f.title).join(''),asc);
  assert.equal(filterFilms(sortable,{sort,direction:'desc'}).map(f=>f.title).join(''),desc);
 }
});
test('category, rating, decade and search filters combine',()=>{
 assert.equal(filterFilms(sortable,{category:'movie',ratingFilter:'fourPlus',decade:'2020',query:' a '}).length,1);
 assert.equal(filterFilms(sortable,{ratingFilter:'unrated'})[0].title,'C');
 assert.equal(filterFilms(sortable,{ratingFilter:'rating:2'})[0].title,'B');
 assert.equal(filterFilms(sortable,{category:'short',ratingFilter:'fourPlus'}).length,0);
 assert.equal(filterFilms(sortable,{ratingFilter:'rated'}).length,2);
});
test('extended stats handle missing and empty data without invalid numbers',()=>{
 const result=stats(sortable);assert.equal(result.averageRuntime,55);assert.equal(result.runtimeCount,2);assert.equal(result.longest.title,'A');assert.equal(result.shortest.title,'B');
 assert.equal(result.oldest.title,'B');assert.equal(result.newest.title,'A');assert.equal(result.median,3);assert.equal(result.fourPlus,1);assert.equal(result.fiveStars,0);
 const empty=stats([]);assert.equal(empty.averageRuntime,null);assert.equal(empty.oldest,null);assert.equal(empty.longest,null);assert.equal(empty.median,null);
});
test('fresh installation has no preset username, note location or film data',async()=>{
 const p=new sandbox.module.exports();p.loadData=async()=>null;
 for(const name of ['addSettingTab','registerView','registerMarkdownCodeBlockProcessor','addCommand','addRibbonIcon','registerEvent','registerEditorExtension'])p[name]=()=>{};p.app={workspace:{on:()=>({}),onLayoutReady:()=>{}},vault:{on:()=>({})},metadataCache:{on:()=>({})}};
 await p.onload();assert.equal(p.settings.username,'');assert.equal(p.settings.notePath,'Letterboxd.md');assert.equal(p.activeFilms().length,0);
});
function clipboardFixture() {
 const p=pluginFixture(),copies=[];
 sandbox.navigator={clipboard:{writeText:async value=>copies.push(value)}};
 return {p,copies};
}
test('copy awaits refresh and uses the refreshed library',async()=>{
 const {p,copies}=clipboardFixture();let finish;
 p.refresh=()=>new Promise(resolve=>{finish=()=>{p.data.films=[{title:'Fresh',year:2026,path:'/film/fresh/',runtime:90}];resolve(true);};});
 const pending=p.copyFilms('movie');assert.equal(copies.length,0);assert.equal(p.copying,true);
 finish();assert.equal(await pending,true);assert.equal(copies[0],'UNRATED:\n\nFresh (2026)');assert.equal(p.copying,false);
});
test('copy falls back to saved films when Letterboxd blocks refresh',async()=>{
 const {p,copies}=clipboardFixture();p.fetchPage=async()=>{throw new Error('HTTP 403');};
 assert.equal(await p.copyFilms('short'),true);assert.equal(copies[0],'UNRATED:\n\nA short, "yes" (1900)');assert.match(p.error,/403/);assert.equal(p.copying,false);
});
test('disabled refresh-before-copy copies immediately without requesting refresh',async()=>{
 const {p,copies}=clipboardFixture();p.settings.refreshBeforeCopy=false;p.refresh=()=>{throw new Error('Unexpected refresh');};
 assert.equal(await p.copyFilms('movie'),true);assert.equal(copies[0],'UNRATED:\n\nZulu (2000)');
});
test('copy waits for an existing refresh and does not start another',async()=>{
 const {p,copies}=clipboardFixture();let finish,runs=0;
 p.refreshLibrary=()=>{runs++;p.syncing=true;return new Promise(resolve=>{finish=()=>{p.syncing=false;resolve(true);};});};
 const refresh=p.refresh();const copy=p.copyFilms('all');assert.equal(runs,1);assert.equal(copies.length,0);
 finish();await refresh;await copy;assert.equal(copies.length,1);assert.equal(p.refreshPromise,null);
});
test('copy ignores duplicate clicks and remains available after clipboard failure',async()=>{
 const {p}=clipboardFixture();let finish;
 p.refresh=()=>new Promise(resolve=>{finish=()=>resolve(true);});
 sandbox.navigator.clipboard.writeText=async()=>{throw new Error('Clipboard denied');};
 const pending=p.copyFilms('all');assert.equal(await p.copyFilms('all'),false);finish();
 assert.equal(await pending,false);assert.equal(p.copying,false);
});
test('copy does not race an export import',async()=>{
 const {p,copies}=clipboardFixture();p.syncing=true;
 assert.equal(await p.copyFilms('all'),false);assert.equal(copies.length,0);
});
const {releaseDate,releaseLabel,libraryCsv}=sandbox.module.exports.core;
const dated=[{...sortable[0],title:'Early',releaseDate:'2020-01-31'},{...sortable[1],title:'Late',year:2020,releaseDate:'2020-12-01'}];
test('oldest and newest compare months and days within the same year',()=>{
 const result=stats(dated);assert.equal(result.oldest.title,'Early');assert.equal(result.newest.title,'Late');
 assert.equal(filterFilms(dated,{sort:'year',direction:'desc'})[0].title,'Late');
 assert.equal(filterFilms(dated,{sort:'year',direction:'asc'})[0].title,'Early');
 assert.match(releaseLabel(dated[0]),/2020/);assert.notEqual(releaseLabel(dated[0]),'2020');
});
test('partial and impossible dates do not become invented full dates',()=>{
 assert.equal(releaseDate('2020'),null);assert.equal(releaseDate('2020-03'),null);assert.equal(releaseDate('2020-02-30'),null);
 assert.equal(releaseDate('2020-02-29'),'2020-02-29');assert.equal(releaseLabel({year:2020}),'2020');
 assert.equal(stats(sortable).partialReleaseDates,3);
});
test('CSV export includes every unique film with ratings, links and properly escaped text',()=>{
 const csv=libraryCsv([...films,films[0]]);
 assert.equal(csv.split('\r\n').filter(Boolean).length,4);assert.match(csv,/"A short, ""yes"""/);assert.match(csv,/https:\/\/letterboxd.com\/film\/zulu\//);
 assert.match(libraryCsv([{title:'=FORMULA()',year:2020,path:'/film/x/',runtime:1}]),/"'=FORMULA\(\)"/);
 assert.match(libraryCsv([{...dated[0],rating:4,average:3.5}]),/"2020-01-31"/);
});
test('export saves the whole cached list while sync is running and avoids overwriting files',async()=>{
 const p=pluginFixture();p.syncing=true;const saved=[];
 p.app={vault:{getAbstractFileByPath:path=>!path.includes('(2)'),create:async(path,content)=>saved.push({path,content})}};
 const file=await p.exportLibrary();assert.match(file,/\(2\)\.csv$/);assert.equal(saved.length,1);assert.equal(saved[0].content.split('\r\n').filter(Boolean).length,4);assert.equal(p.exporting,false);
});
test('failed export clears its busy state and preserves the library',async()=>{
 const p=pluginFixture(),before=JSON.stringify(p.data);p.app={vault:{getAbstractFileByPath:()=>null,create:async()=>{throw new Error('disk full');}}};
 assert.equal(await p.exportLibrary(),null);assert.equal(p.exporting,false);assert.equal(JSON.stringify(p.data),before);
});
test('logged row labels show real dates and explicitly identify missing dates',()=>{
 const {loggedLabel}=sandbox.module.exports.core;
 assert.match(loggedLabel({loggedDate:'2026-10-28'}),/^Logged .*2026/);
 assert.equal(loggedLabel({}), 'Logged date unavailable');
 assert.equal(loggedLabel({loggedDate:'invalid'}),'Logged date unavailable');
 assert.match(loggedLabel({loggedDate:'2026-10-28T12:00:00Z'}),/^Logged .*2026/);
});
test('logged-date sorting uses complete recorded dates before partial public-page ranks',()=>{
 const data=[{title:'New',year:2020,path:'/film/new/',loggedDate:'2026-10-28',loggedOrder:20},{title:'Old',year:2020,path:'/film/old/',loggedDate:'2025-01-01',loggedOrder:0},{title:'Unknown',year:2020,path:'/film/unknown/',loggedOrder:1}];
 assert.equal(filterFilms(data,{sort:'logged',direction:'desc'}).map(f=>f.title).join(','),'New,Old,Unknown');
 assert.equal(filterFilms(data,{sort:'logged',direction:'asc'}).map(f=>f.title).join(','),'Old,New,Unknown');
});
const {searchFilms,insights,topNames,combinations}=sandbox.module.exports.core;
const catalog=[
 {title:'Amélie',year:2001,path:'/film/amelie/',runtime:122,rating:4,directors:['Jean-Pierre Jeunet'],genres:['Romance'],loggedDate:'2025-03-01'},
 {title:'Lost Highway',year:1997,path:'/film/lost-highway/',runtime:134,rating:4.5,directors:['David Lynch'],genres:['Horror'],loggedDate:'2026-10-02T10:00:00.000Z',reviews:[{text:'one two three'}]},
 {title:'Rabbits',year:2002,path:'/film/rabbits/',runtime:42,rating:null,directors:['David Lynch'],genres:['Horror']},
 {title:'Six Men Getting Sick',year:1967,path:'/film/six-men/',runtime:4,rating:null,directors:['David Lynch'],genres:['Animation']},
 {title:'5 Star Day',year:2010,path:'/film/five/',runtime:97,rating:2},
 {title:'1917',year:2019,path:'/film/1917/',runtime:119,rating:3.5},
];
const found=(query,options)=>searchFilms(catalog,query,options).films.map(f=>f.title).join('|');
test('search understands ratings, decades, types, runtimes, dates and names together',()=>{
 for(const [query,expected] of [['amelie','Amélie'],['highway lost','Lost Highway'],['4+ stars 90s','Lost Highway'],['4 stars or more','Amélie|Lost Highway'],['4 stars','Amélie'],['over 4 stars','Lost Highway'],
  ['unrated shorts','Six Men Getting Sick'],['lynch under 2 hours','Rabbits|Six Men Getting Sick'],['genre:horror 2000s','Rabbits'],['director:"David Lynch" rated','Lost Highway'],['logged 2025','Amélie'],['logged:2026-10','Lost Highway'],
  ['before 1990','Six Men Getting Sick'],['1990-2001','Amélie|Lost Highway'],['reviewed','Lost Highway'],['★★★★½','Lost Highway'],['films from the 90s','Lost Highway'],['1917','1917'],['  ','Amélie|Lost Highway|Rabbits|Six Men Getting Sick|5 Star Day|1917']])assert.equal(found(query),expected,query);
 assert.equal(found('5 star'),'5 Star Day','a title that contains the search is never hidden by a filter');
 assert.equal(found('logged this year',{now:new Date(2026,11,1)}),'Lost Highway');
 assert.equal(Array.from(searchFilms(catalog,'4+ stars 90s').labels).join(),'4 stars or more,1990s');
});
test('search forgives typos only when nothing matches exactly',()=>{
 const typo=searchFilms(catalog,'lost higway');assert.equal(typo.close,true);assert.equal(typo.films[0].title,'Lost Highway');
 assert.equal(found('amleie'),'Amélie');assert.equal(searchFilms(catalog,'lost').close,false);assert.equal(found('zzzzzz'),'');assert.equal(found('(((' ),'');
});
test('insights find streaks, the busiest day, weekdays, lengths and top films, and a day can be searched',()=>{
 const film=(title,more)=>({title,year:2020,...more}),list=[film('A',{watched:['2026-02-28','2026-03-02'],runtime:59,rating:5}),film('B',{watched:['2026-03-01'],runtime:60,rating:4}),film('C',{loggedDate:'2026-03-01',runtime:180,rating:5}),film('D',{loggedDate:new Date(2026,2,1,23,30).toISOString(),runtime:0,rating:null}),film('E',{loggedDate:'not a date'}),film('F',{})];
 const data=insights(list,new Date(2026,2,3));assert.equal(data.streak,3,'a run continues across a month');assert.deepEqual({...data.busiest},{day:'2026-03-01',count:3});
 assert.deepEqual([...data.weekdays],[1,0,0,0,0,1,3]);assert.deepEqual([...data.lengths].map(entry=>entry.count),[1,1,0,0,0,1]);assert.deepEqual([...data.top].map(entry=>entry.title),['A','C','B']);
 assert.deepEqual([...searchFilms(list,'watched:2026-03-01').films].map(entry=>entry.title).sort(),['B','C','D']);
 for(const entry of data.lengths)assert.equal(searchFilms(list.filter(one=>one.runtime),entry.query).films.length,entry.count,entry.query);
 const none=insights([]);assert.equal(none.streak,0);assert.equal(none.busiest,null);assert.equal(none.top.length,0);
});
test('insights count activity, reviews and the names you watch most',()=>{
 const data=insights(catalog,new Date(2026,11,1));
 assert.equal(data.months.length,12);assert.equal(data.months[0][0],'2026-01');assert.equal(data.months[9][1],1);assert.equal(data.thisYear,1);assert.equal(data.words,3);assert.equal(data.longest.title,'Lost Highway');assert.equal(data.detailed,4);
 assert.equal(topNames([...data.groups.directors],'count')[0].name,'David Lynch');assert.equal(topNames([...data.groups.directors],'rating').length,0,'one rating is not enough to rank a name');
 assert.equal(insights([]).bestDecade,null);
});
test('besties look up every combination of favorites, all four first',()=>{
 const groups=combinations([1,2,3,4]);assert.equal(groups.length,11);assert.equal(groups[0].length,4);assert.equal(groups.at(-1).length,2);assert.equal(combinations([]).length,0);
});
test('diary headings with and without the old empty year belong to the same film', () => {
  const { films } = sandbox.module.exports.core.parseDiary('## [Solo (null)](https://letterboxd.com/film/solo/)\n\n#### 2026-01-01\n\nOne\n\n## [Solo ()](https://letterboxd.com/film/solo/)\n\n#### 2026-01-02\n\nTwo\n');
  assert.equal(films.length, 1); assert.equal(films[0].entries.length, 2);
});
test('every half star has its own poster size on the wall, and no spot is left empty', () => {
  const { packWall, wallRating, WIDTHS } = require('./src/wall.cjs');
  // Your ratings decide, even when only one film is rated. The average is for libraries without any.
  assert.equal(wallRating([{ rating: 2, average: 4 }, { average: 4.5 }])({ average: 4.5 }), undefined);
  assert.equal(wallRating([{ rating: null, average: 4 }])({ rating: null, average: 4 }), 4);
  let seed = 7; const random = () => (seed = seed*16807%2147483647)/2147483647;
  const mixed = Array.from({ length: 200 }, () => ({ rating: random() < .15 ? null : Math.ceil(random()*10)/2 }));
  const lists = { mixed, sorted: [...mixed].sort((a, b) => (b.rating || 0)-(a.rating || 0)), same: Array(50).fill(0).map(() => ({ rating: 5 })), low: Array(50).fill(0).map(() => ({ rating: .5 })), unrated: Array(30).fill(0).map(() => ({})), odd: [{ rating: 9 }, { rating: 0 }, { rating: NaN }], one: [{ rating: 3 }], none: [] };
  for(let count=2;count<16;count++)lists[`few ${count}`] = mixed.slice(count*9, count*10);
  for(const [name, films] of Object.entries(lists))for(const width of [0, 150, 343, 820, 1600]) {
    const { columns, tiles } = packWall(films, film => film.rating, width), wall = new Set(), bottoms = Array(columns).fill(0);
    assert.deepEqual(tiles.map(tile => tile.index).sort((a, b) => a-b), films.map((_, i) => i), `${name} shows every film once`);
    for(const tile of tiles) {
      assert.ok(tile.x >= 0 && tile.y >= 0 && tile.x+tile.width <= columns, `${name} stays inside at ${width}`);
      for(let y=tile.y;y<tile.y+tile.height;y++)for(let x=tile.x;x<tile.x+tile.width;x++) { const spot = y*1000+x; if(!tile.behind)assert.ok(!wall.has(-spot-1), `${name} overlaps at ${width}`); if(!tile.behind)wall.add(-spot-1); wall.add(spot); bottoms[x] = Math.max(bottoms[x], y+1); }
      const step = Math.round(films[tile.index].rating*2)-1, area = tile.width*tile.height;
      if(tile.behind || !(step >= 0 && step < 10))continue;
      if(step)assert.ok(area > WIDTHS[step]*WIDTHS[step-1], `${name}: ${(step+1)/2} stars stays bigger than half a star less`);
      if(step < 9)assert.ok(area < WIDTHS[step]*WIDTHS[step+1], `${name}: ${(step+1)/2} stars stays smaller than half a star more`);
    }
    // Between two posters in a column there is always a poster. Only a last row can end before the right edge.
    for(let x=0;x<columns;x++)for(let y=0;y<bottoms[x];y++)assert.ok(wall.has(y*1000+x), `${name} has a gap at ${x},${y} when ${width} wide`);
    // A few films start at the left and end where they run out, without a hole between them.
    const end = bottoms.findLastIndex(bottom => bottom > 0);
    assert.ok(bottoms.slice(0, end+1).every(bottom => bottom > 0), `${name} has no hole in its first row at ${width}`);
    if(films.length)assert.ok(tiles.every((tile, i) => Math.abs(tile.index-i) < 60), `${name} keeps close to its order`);
  }
});
