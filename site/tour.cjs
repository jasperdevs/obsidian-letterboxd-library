// Plays through the demo by itself until someone uses it.
const wait = (ms, signal) => new Promise((done, fail) => {
  const timer = setTimeout(done, ms);
  signal.addEventListener('abort', () => { clearTimeout(timer); fail(signal.reason); }, { once: true });
});

module.exports = function tour(app, root) {
  const cursor = app.querySelector('.tour-cursor'), toggle = document.getElementById('tour-toggle');
  let wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches, visible = false, run = null, typed = false;
  const label = () => { toggle.textContent = wanted ? 'Pause tour' : 'Play tour'; };

  const button = text => [...root.querySelectorAll('button')].find(el => el.textContent.trim() === text);
  async function press(el, signal) {
    if(!el)return;
    const box = el.getBoundingClientRect(), frame = app.getBoundingClientRect();
    cursor.style.transform = `translate(${box.left-frame.left+box.width/2}px, ${box.top-frame.top+box.height/2}px)`;
    await wait(750, signal);
    cursor.classList.remove('press'); void cursor.offsetWidth; cursor.classList.add('press');
    await wait(120, signal);
    if(el.matches('input'))return;
    el.click();
  }
  async function type(text, signal) {
    const input = root.querySelector('input[type="search"]');
    typed = Boolean(text);
    for(let end=0;end<=text.length;end++) { input.value = text.slice(0, end); input.dispatchEvent(new Event('input')); await wait(text ? 65 : 0, signal); }
  }
  const scroll = top => root.scrollTo({ top, behavior: 'smooth' });

  async function play(signal) {
    cursor.classList.add('on');
    await wait(1200, signal);
    for(;;) {
      await press(button('Library'), signal); await wait(700, signal);
      for(const text of ['director:kurosawa over 2 hours', '5 stars 90s']) {
        await press(root.querySelector('input[type="search"]'), signal);
        await type(text, signal); await wait(2000, signal);
      }
      await type('', signal);
      await press(button('Stats'), signal); await wait(1900, signal);
      scroll(330); await wait(2200, signal); scroll(720); await wait(2200, signal); scroll(0); await wait(700, signal);
      await press(button('Watchlist'), signal); await wait(1000, signal);
      await press(button('Pick a movie'), signal); await wait(1700, signal);
      await press(button('Pick again'), signal); await wait(2000, signal);
      await press(button('Besties'), signal); await wait(1400, signal);
      for(const count of ['3', '2']) { await press(button(count), signal); await wait(1500, signal); }
    }
  }
  function update() {
    label();
    if(wanted && visible && !document.hidden) {
      if(run)return;
      run = new AbortController();
      play(run.signal).catch(error => { if(error?.name !== 'AbortError')console.error(error); });
    } else if(run) { run.abort(); run = null; cursor.classList.remove('on'); tidy(); }
  }
  // Leaves a clean library behind: a half-typed search would hide every film.
  const tidy = () => {
    const input = root.querySelector('input[type="search"]');
    if(typed && input?.value) { input.value = ''; input.dispatchEvent(new Event('input')); }
    typed = false;
  };
  const stop = () => { if(wanted) { wanted = false; update(); } root.classList.add('live'); };
  toggle.addEventListener('click', () => { wanted = !wanted; update(); });
  // Moving onto the demo is enough to take over, so nothing changes under the pointer before a click.
  for(const name of ['pointermove', 'pointerdown', 'keydown'])app.addEventListener(name, event => { if(event.isTrusted && !toggle.contains(event.target))stop(); }, true);
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(entries => { visible = entries.at(-1).intersectionRatio >= .45; update(); }, { threshold: [0, .45, .6] }).observe(app);
  update();
  return { stop };
};
