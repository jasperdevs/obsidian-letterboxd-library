<div align="center">

<img src="assets/logo-small.png" width="72" height="72" alt="Letterboxd Library logo">

# Letterboxd Library

Your Letterboxd films, watchlist and stats, inside Obsidian.

**[Website](https://jasperdevs.github.io/obsidian-letterboxd-library/)** • **[Install in Obsidian](https://obsidian.md/plugins?id=letterboxd-library)** • **[Latest release](https://github.com/jasperdevs/obsidian-letterboxd-library/releases/latest)**

![Obsidian Downloads](https://img.shields.io/badge/dynamic/json?logo=obsidian&color=%2316a34a&label=Downloads&query=%24%5B%22letterboxd-library%22%5D.downloads&url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json) [![Latest release](https://img.shields.io/github/v/release/jasperdevs/obsidian-letterboxd-library?color=16a34a&label=Release)](https://github.com/jasperdevs/obsidian-letterboxd-library/releases/latest) [![License](https://img.shields.io/github/license/jasperdevs/obsidian-letterboxd-library?color=16a34a)](LICENSE)

![Letterboxd Library](assets/library-feature.png)

<img src="assets/watchlist-feature.png" width="49%" alt="Watchlist with Pick a movie"> <img src="assets/stats-feature.png" width="49%" alt="Stats tab">
<img src="assets/besties-feature.png" width="49%" alt="Besties tab"> <img src="assets/mobile-feature.png" width="49%" alt="The library and Besties on phones">

Posters and reviews • List, poster grid, or a wall where every half star makes a poster bigger • Watchlist with Pick a movie • Smart search • Besties • Film notes • Private diary • Clickable stats • One-click copy by rating • CSV export • Mobile ready

## Install

**Settings → Community plugins → Browse**, search **Letterboxd Library**, install and enable.<br>
Works on desktop, iOS and Android with Obsidian 1.7.2+.

## Use

Enter your Letterboxd username in the plugin settings, or import your Letterboxd export ZIP for full history, watched dates and reviews. `diary.csv` can also be imported on its own to add watched dates.<br>
Open it from the film icon in the ribbon, or put a `letterboxd-library` code block in any note.

Search understands phrases such as `4 stars 90s`, `unrated shorts`, `lynch under 2 hours`, `logged 2025`, `rewatched` and `genre:horror`, and forgives small typos.

**Create note** on any film makes a full note for it, with the poster, your review and details such as director, cast and runtime as properties. Click a poster to find the button, use the note icon in the list view, or right-click any poster, including ones on your watchlist. The plugin never changes a note after making it, and finds it again even if you rename or move it.

Put a `letterboxd-library` code block in any note for the full library, or add options to show one thing on its own:

````md
```letterboxd-library
search: 4 stars or more 2025
limit: 6
```
````

`tab` is `library`, `watchlist` or `stats`, `search` takes anything the search box does, `limit` is how many films to show, and `layout` is `list`, `grid` or `wall` (posters sized by your rating). All are optional.

**Film shelf** in the settings opens a wall of posters for your film notes, made with Obsidian Bases (Obsidian 1.9.10 or newer). New notes can also link directors and cast, and keep their poster in your vault for offline use. Both are off by default.

**Private diary** (off by default) is for short dated entries under each film, all saved together in one note.

**Besties** finds people who share 1, 2, 3 or all 4 of your favorite films. Tabs you do not use, backdrops and the posters you chose on Letterboxd can be turned off in the settings.

Use the **List history** button to restore an earlier copy of your watched films and watchlist. The plugin keeps up to five snapshots in a separate file in your vault's Obsidian configuration folder, so you can recover a list even if the plugin's data file is lost.

## Privacy

No password, API key, telemetry or background polling. Everything stays in your vault, including the optional private diary.<br>
It only contacts letterboxd.com (and its poster CDN) when you refresh, show posters, open a film or open Besties.

## Contributing

[Open an issue](https://github.com/jasperdevs/obsidian-letterboxd-library/issues) • `npm ci` then `npm run check`

[MIT](LICENSE) • Not affiliated with Letterboxd • Posters belong to their rights holders ([notices](THIRD_PARTY_NOTICES.md))

</div>
