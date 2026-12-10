// Theme toggle: remembers the visitor's choice.
document.getElementById('theme-toggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
});

// Live GitHub star count. The pill simply shows no number if GitHub is unreachable.
fetch('https://api.github.com/repos/jasperdevs/obsidian-letterboxd-library')
  .then(response => response.ok ? response.json() : null)
  .then(repo => {
    const badge = document.querySelector('[data-stars]');
    if (!repo || !Number.isFinite(repo.stargazers_count) || !badge) return;
    badge.textContent = repo.stargazers_count >= 1000 ? `${(repo.stargazers_count / 1000).toFixed(1)}k` : String(repo.stargazers_count);
    badge.hidden = false;
  })
  .catch(() => {});
