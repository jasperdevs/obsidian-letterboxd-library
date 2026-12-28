// The poster wall: every half star has its own poster size, and the posters fill the wall without gaps.
// Each poster may be slightly wider, narrower, taller or shorter than usual to fit its spot, but never reaches the size of the next half star.
const known = value => typeof value === 'number' && Number.isFinite(value);
// Poster widths from half a star to five stars, in columns. A usual poster is as many rows high, and rows are half again as tall as columns are wide.
const WIDTHS = [6, 8, 10, 12, 14, 16, 20, 24, 28, 34], UNRATED = 4;
const COLUMN = 5.5, FEWEST = 68, AHEAD = 16, SECTION = 20;
// How far a poster's shape may differ from 2:3, as a logarithm: hardly noticeable, and only when nothing else fits.
const SLIGHT = .18, MOST = .42;

const stepOf = rating => known(rating) ? Math.max(0, Math.min(9, Math.round(rating*2)-1)) : UNRATED;
// Your rating decides. The Letterboxd average only does in a library without a single rating.
function wallRating(films) { return films.some(film => known(film.rating)) ? film => film.rating : film => film.average; }

// Every width and height each step may have, with how much that costs.
const SHAPES = WIDTHS.map((usual, step) => {
  const least = step ? WIDTHS[step-1]*usual : usual*usual*.8, most = step < 9 ? WIDTHS[step+1]*usual : usual*usual*1.35, shapes = [];
  for(let width=3;width<60;width++) {
    const heights = [];
    for(let height=3;height<60;height++) {
      const bend = Math.abs(Math.log(width/height)), area = width*height;
      if(area > least && area < most && bend <= MOST)heights.push({ height, bend, cost: bend*14+(bend > SLIGHT ? (bend-SLIGHT)*60+6 : 0)+Math.abs(Math.log(area/usual/usual))*4 });
    }
    // The cheapest first, so the search can stop at the first one that cannot win any more.
    if(heights.length)shapes.push({ width, heights: heights.sort((a, b) => a.cost-b.cost) });
  }
  return { shapes, narrowest: shapes[0].width };
});
// The same films always give the same wall.
const seeded = seed => () => (seed = seed*16807%2147483647)/2147483647;

// Places up to `count` films from the queue on top of `skyline`, each in the lowest free spot. `chance` varies the choices between attempts.
function attempt(skyline, queue, count, chance) {
  const tops = skyline.slice(), columns = tops.length, left = queue.slice(), tiles = [], holes = [];
  let bent = 0;
  while(left.length && tiles.length < count) {
    let from = 0;
    for(let i=1;i<columns;i++)if(tops[i] < tops[from])from = i;
    let to = from+1;
    while(to < columns && tops[to] === tops[from])to++;
    const room = to-from, y = tops[from], before = from ? tops[from-1]-y : Infinity, after = to < columns ? tops[to]-y : Infinity;
    const near = Math.min(AHEAD, left.length);
    // A film passed over too often goes next, so films stay close to their order.
    const choices = left[0].passed > AHEAD*2 ? 1 : near;
    let pick = null, lowest = Infinity, tried = 0;
    for(let i=0;i<choices;i++) {
      // Films of the same size fit the same spots, so only the first of each is tried.
      const { step } = left[i];
      if(tried & 1 << step)continue;
      tried |= 1 << step;
      // Space beside the poster has to fit another film.
      let other = left.length === 1 ? 0 : Infinity;
      for(let j=0;j<near;j++)if(j !== i)other = Math.min(other, SHAPES[left[j].step].narrowest);
      for(const { width, heights } of SHAPES[step].shapes) {
        if(width > room)break;
        const rest = room-width;
        if(rest && rest < other)continue;
        // The most the bonuses below can take off.
        const bonus = rest ? 3 : 13;
        for(const { height, bend, cost } of heights) {
          if(cost+i*.35-bonus >= lowest)break;
          const evenBefore = height === before, evenAfter = height === after;
          let total = cost+i*.35+chance()*4;
          if(!rest)total -= 6;
          if(evenBefore || evenAfter)total -= 3;
          if(!rest && evenBefore && evenAfter)total -= 4;
          if(!evenBefore && Math.abs(height-before) < 4)total += 2;
          if(!rest && !evenAfter && Math.abs(height-after) < 4)total += 2;
          if(rest && rest < 12)total += 3;
          if(total < lowest) { lowest = total; pick = { i, width, height, bend }; }
        }
      }
    }
    if(!pick) {
      const height = Math.min(before, after);
      holes.push({ x: from, y, width: room, height });
      tops.fill(y+height, from, to);
      continue;
    }
    const [film] = left.splice(pick.i, 1);
    for(let i=0;i<pick.i;i++)left[i] = { ...left[i], passed: left[i].passed+1 };
    // Next to the taller neighbour, so the free space stays in one piece. At the right edge the free space is kept there, where the wall may end.
    const x = to === columns || before >= after ? from : to-pick.width;
    tiles.push({ index: film.index, x, y, width: pick.width, height: pick.height });
    bent += pick.bend+(pick.bend > SLIGHT ? pick.bend*3 : 0);
    tops.fill(y+pick.height, x, x+pick.width);
  }
  const empty = holes.reduce((sum, hole) => sum+hole.width*hole.height, 0);
  return { tops, left, tiles, holes, empty, bent, score: empty*3+bent*8+(Math.max(...tops)-Math.min(...tops))*(left.length ? .5 : 4) };
}
// Fills the wall section by section and keeps the best of several attempts at each.
function* sections(steps, columns, attempts) {
  const random = seeded(7);
  let queue = steps.map((step, index) => ({ step, index, passed: 0 })), tops = Array(columns).fill(0);
  while(queue.length) {
    let best = null;
    for(let i=0;i<attempts;i++) {
      const next = attempt(tops, queue, SECTION, i ? random : () => 0);
      if(!best || next.score < best.score)best = next;
      if(i >= 5 && !best.empty && best.bent < best.tiles.length*.05)break;
    }
    queue = best.left; tops = best.tops;
    yield best;
  }
}
// The rare spot nothing fits is covered by the neighbour that has to grow least. It lies behind the others, so only the spot shows more of it.
function coverHoles(tiles, holes) {
  for(const hole of holes) {
    let best = null, least = Infinity;
    for(const tile of tiles) {
      const x = Math.min(tile.x, hole.x), y = Math.min(tile.y, hole.y), width = Math.max(tile.x+tile.width, hole.x+hole.width)-x, height = Math.max(tile.y+tile.height, hole.y+hole.height)-y;
      const more = width*height-tile.width*tile.height;
      if(more < least) { least = more; best = { tile, x, y, width, height }; }
    }
    if(best)Object.assign(best.tile, { x: best.x, y: best.y, width: best.width, height: best.height, behind: true });
  }
}
// Only as much of the wall is worked out as is asked for, so a library of thousands opens as fast as a small one.
// The last section stays open until the next one is placed, because its posters may still have to cover a spot there.
function growing(columns, parts) {
  const tiles = [];
  let open = [], complete = false;
  const grow = () => {
    const { value: part, done } = parts.next();
    if(part)coverHoles([...open, ...part.tiles], part.holes);
    tiles.push(...open);
    open = part ? part.tiles : []; complete = done;
  };
  return {
    columns,
    tile(i) { while(!complete && tiles.length <= i)grow(); return tiles[i]; },
    get tiles() { while(!complete)grow(); return tiles; }
  };
}
const recent = new Map();
// Returns the number of columns and the tiles in the order they are placed, one by one with `tile` or all with `tiles`. Close to the usual column width, the count that fits these films best is used.
function packWall(films, rating, width = 0) {
  const steps = films.map(film => stepOf(rating(film))), usual = Math.max(FEWEST, Math.round((width || 700)/COLUMN)), key = `${usual}:${steps.join('')}`;
  if(recent.has(key))return recent.get(key);
  const sample = steps.slice(0, 50);
  let columns = usual, lowest = Infinity;
  for(let i=0;i<13;i++) {
    const count = Math.round(usual*(1+Math.ceil(i/2)*(i%2 ? 1 : -1)*.02)), tried = [...sections(sample, count, 4)], empty = tried.reduce((sum, part) => sum+part.empty, 0), bent = tried.reduce((sum, part) => sum+part.bent, 0), score = empty/count*10+bent/(sample.length || 1)*30+i*.05;
    if(score < lowest) { lowest = score; columns = count; }
    if(!empty && bent < sample.length*.04)break;
  }
  const wall = growing(columns, sections(steps, columns, 32));
  if(recent.size > 7)recent.delete(recent.keys().next().value);
  recent.set(key, wall);
  return wall;
}
module.exports = { packWall, wallRating, WIDTHS };
