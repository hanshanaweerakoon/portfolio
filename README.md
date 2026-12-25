# Hanshana Weerakoon — Portfolio

## Folder layout

```
index.html                 all the text and sections
css/style.css              design (colours are at the top, in :root)
js/main.js                 animations, film scrubbing, carousel
fonts/                     Inter Tight + JetBrains Mono (stored locally)
frames/                    240 frames of your video, used in the "film" section
assets/img/                hero + experience portraits, link-preview image, favicon
assets/projects/           YOUR project photos go here
cv/                        YOUR CV PDF goes here
```

## 1. Add your project photos

Put images in `assets/projects/` with these exact names:

| File | Project | Size |
|---|---|---|
| `mig.jpg` | Mesh Interworking Gateway | 1600×1000 |
| `network-monitoring.jpg` | Network Monitoring System | 1600×1000 |
| `fiber-gis.jpg` | Backbone Fibre Route Feasibility | 1600×1000 |
| `bladerf.jpg` | Media Transceiver on BladeRF | 1600×1000 |
| `ecc-ml.jpg`, `rebotnet.jpg`, `led-wristband.jpg`, `voice-over.jpg`, `stepper.jpg`, `library.jpg` | "All projects" list | 1280×720 |

- Featured photos sit inside a red tile frame, like a screenshot on a stand, and the **top** of the photo is what shows. Dashboards, maps and GUIs look best.
- Using `.png` or `.webp`? Change the extension in the matching `src="..."` in `index.html`.
- Keep each photo under ~300 KB (export as WebP or JPG quality 80).
- Blur anything confidential in Dialog screenshots (IPs, site names, customer data).

## 2. Add your CV

Save it as `cv/Hanshana_Weerakoon_CV.pdf`. The "Download CV" button already points there.

## 3. Common edits (all in `index.html`)

- **Headline / intro**: search for `<h1>`.
- **"Open to full-time roles · 2027"** badge: search for `hero-eyebrow`.
- **Add a project**: copy one `<article class="card ...">` block (featured) or `<article class="mini">` (more projects) and change the text, link and photo name.
- **Film captions**: search for `film-cap`. The three lines are yours to rewrite. `data-from` / `data-to` set when each one shows (0 = start, 1 = end).
- **Results cards**: search for `class="ach"`. The card with `class="ach hi"` is the light, raised one.
- **Colours**: `css/style.css`, top of the file (`--red`, `--bg`, ...).

## 4. Preview on your laptop

```
cd hanshana-portfolio
python3 -m http.server 8000
```
Open http://localhost:8000. (VS Code's "Live Server" extension works too.)

## 5. Publish free on GitHub Pages

1. Create a repo named **`hanshanaweerakoon.github.io`** on GitHub.
2. Upload everything in this folder to it (keep the folders as they are).
3. Repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / root → Save.
4. After a minute the site is live at **https://hanshanaweerakoon.github.io**.
5. In `index.html`, change `og:image` to the full URL:
   `https://hanshanaweerakoon.github.io/assets/img/og-image.jpg`
   so LinkedIn shows a proper preview card.

Then put the link on your CV, LinkedIn and GitHub profile.
