# Chris Newman — Portfolio Site

A lightweight, Markdown-driven **Jekyll** portfolio hosted on GitHub Pages (`www.newman-chris.com`). GitHub Pages builds the site automatically whenever you push to `main`—no Node build pipeline or manual deploy steps needed.

---

## Folder Overview

| Path | Purpose |
| --- | --- |
| `_config.yml` | Site title, navigation, social links, and exclusions |
| `index.md` | Home page headline, intro copy, and recent work previews |
| `engineering.md` | Engineering section intro |
| `games.md` | Games section intro |
| `music.md` | Music section intro |
| `about.md` | About Me page |
| `_engineering/` | Markdown files for each engineering project |
| `_games/` | Markdown files for each game |
| `_music/` | Markdown files for each music track or release |
| `_layouts/` & `_includes/` | Shared HTML page templates and reusable cards |
| `assets/css/style.css` | Site styles and color/font variables |
| `campfire/` | Existing campfire app (currently excluded from the published site) |

---

## Adding New Content

To add a new item to **Engineering**, **Games**, or **Music**, drop a new `.md` file into `_engineering/`, `_games/`, or `_music/`. It will automatically appear on that section's page (and in the latest items on the Home page), sorted newest-first by `date`.

### Example `_engineering/my-project.md`

```markdown
---
title: "Distributed Task Queue"
date: 2026-05-01
year: 2026
role: "Backend Engineer"
summary: "A short 1-2 sentence summary shown on the card."
tags:
  - Go
  - PostgreSQL
link: "https://github.com/chrisMNewman/..."
link_label: "View on GitHub"
# image: /assets/images/task-queue.png
---

Full write-up in plain Markdown goes here.
```

* For **Games** (`_games/`), you can also use `platform: "Web / Windows"` and `embed: "https://..."` for an iframe embed.
* For **Music** (`_music/`), you can also use `duration: "3:42"`, `audio: /assets/audio/track.mp3` (for a built-in HTML audio player), or `embed: "https://..."` (for a Bandcamp/SoundCloud/YouTube iframe).

---

## Editing Home & About Pages

* **Home page:** Edit `index.md` to update the headline, tagline, and welcome paragraph.
* **About Me:** Edit `about.md` directly in Markdown.
* **Footer links & title:** Edit `_config.yml`.

---

## Re-enabling the Campfire App Later

The original campfire app lives untouched inside `campfire/` (`campfire/index.html`, `campfire/style.css`, `campfire/app.js`) and is currently listed under `exclude:` in `_config.yml` so it is not published.

When you want it accessible at `/campfire/` again, open `_config.yml` and remove `- campfire` from the `exclude:` list.

---

## Previewing Locally (Optional)

If you have Ruby and Jekyll installed locally:

```bash
jekyll serve
```

Then open `http://localhost:4000/`.
