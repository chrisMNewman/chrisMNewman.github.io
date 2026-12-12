# Chris Newman — Portfolio Site

A lightweight, Markdown-driven **Jekyll** portfolio hosted on GitHub Pages (`www.newman-chris.com`). GitHub Pages builds the site automatically whenever you push to `main`—no Node build pipeline or manual deploy steps needed.

---

## Folder Overview

| Path | Purpose |
| --- | --- |
| `_config.yml` | Site title, navigation, social links, and exclusions |
| `index.md` | Home page headline, intro copy, and recent work previews |
| `engineering.md` | Engineering digital resume & projects page |
| `games.md` | Games section intro |
| `music.md` | Music jukebox page |
| `about.md` | About Me page |
| `_data/resume.yml` | Digital resume content (summary, experience, skills, education, PDF path) |
| `_engineering/` | Markdown write-ups for each engineering project |
| `_games/` | Markdown files for each game |
| `_data/tracks.yml` | Tracklist for the Music Jukebox |
| `assets/audio/` | Audio files (`.mp3`, `.m4a`, `.ogg`) for the Music Jukebox |
| `assets/files/` | Static files such as your downloadable `resume.pdf` |
| `_layouts/` & `_includes/` | Shared HTML page templates and reusable cards |
| `assets/css/` & `assets/js/` | Stylesheets (`style.css`, `engineering.css`, `jukebox.css`) and client scripts |
| `campfire/` | Existing campfire app (currently excluded from the published site) |

---

## Adding New Content

### Engineering Digital Resume
1. Edit `_data/resume.yml` to update your career summary, profile links, experience timeline, skills, education, or certifications.
2. Place your resume PDF at `assets/files/resume.pdf` and uncomment `pdf: /assets/files/resume.pdf` in `_data/resume.yml` to activate the **View Resume (PDF)** button.

### Engineering Projects & Games
To add a new item to **Engineering** or **Games**, drop a new `.md` file into `_engineering/` or `_games/`. It will automatically appear on that section's page (and in the latest items on the Home page), sorted newest-first by `date`.

#### Example `_engineering/my-project.md`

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

### Music (Jukebox)
1. Place your `.mp3`, `.m4a`, or `.ogg` audio file inside `assets/audio/` (create the folder if it doesn't exist yet).
2. Add a new entry to `_data/tracks.yml` (slot codes `A1`, `A2`, `A3`… are assigned automatically in file order):

```yaml
- id: paper-lanterns
  title: "Paper Lanterns"
  year: 2026
  duration: "3:24"
  album: "Late Night Sketches"
  summary: "Warm electric piano and muted drums."
  tags:
    - Original
    - Instrumental
  audio: /assets/audio/paper-lanterns.mp3
  # image: /assets/images/paper-lanterns.jpg
  link: "https://..."
  link_label: "Bandcamp"
  notes: "Optional liner notes displayed below the jukebox."
```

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
