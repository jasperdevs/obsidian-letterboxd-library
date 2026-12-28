// Chooses which posters are shown big on the wall: your highest rated films.
// Without enough good ratings of your own, films you rewatched and then the Letterboxd average decide.
const SHARE = .12;
const known = value => typeof value === 'number' && Number.isFinite(value);

// `all` is the whole list, `shown` the films on this page in order. Both views draw `size` films at a time.
// Returns a set of the films in `shown` that are big.
function standouts(all, shown, { rating = film => film.rating, usual = all, size = 25 } = {}) {
  const rated = usual.map(rating).filter(known).sort((a, b) => a-b), median = rated[Math.floor(rated.length/2)] ?? 0;
  // A film rated low is never big, but the best films of a strict rater are.
  const good = film => known(rating(film)) && (rating(film) >= 4 || rating(film) > median);
  const seen = film => Math.min(film.watched?.length || 0, 99);
  const better = (a, b) => (rating(b) ?? -1)-(rating(a) ?? -1) || seen(b)-seen(a) || (b.average || 0)-(a.average || 0);
  const wanted = Math.max(1, Math.floor(all.length*SHARE)), best = all.filter(good).sort(better), picked = new Set();
  // Films with the same rating are big together, so the size keeps its meaning.
  for(let i=0;i<best.length;) {
    let end = i;
    while(end < best.length && rating(best[end]) === rating(best[i]))end++;
    if(i && end > wanted)break;
    for(;i<end;i++)picked.add(best[i]);
  }
  if(best.length < wanted) {
    const rest = all.filter(film => !known(rating(film)) && (seen(film) > 1 || known(film.average)));
    for(const film of rest.sort((a, b) => (seen(b) > 1)-(seen(a) > 1) || better(a, b)).slice(0, wanted-picked.size))picked.add(film);
  }
  // Never more than a third of any stretch, or a list sorted by rating would start with only big posters.
  const big = new Set();
  for(let i=0;i<shown.length;i+=size) {
    const part = shown.slice(i, i+size);
    for(const film of part.filter(film => picked.has(film)).sort(better).slice(0, Math.floor(part.length/3)))big.add(film);
  }
  return big;
}
module.exports = { standouts };
