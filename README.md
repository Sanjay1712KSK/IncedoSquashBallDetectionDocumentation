# Squash Ball Tracking: Documentation

**Live site:** https://sanjay1712ksk.github.io/IncedoSquashBallDetectionDocumentation/

The documentation website for a computer-vision system that finds and follows a 40 mm squash ball, frame by frame, in match video.
New documentation is being prepared
Prepared for **Incedo** by **Sanjay Kumar** and **Amudhan Manimaran**.

> This repository holds **only the documentation website**: pages, styles, measured results and rendered demonstration videos.
> **No source code, no trained model weights and no training data** are included. Those stay in a private repository.

---

## About the project

The starting point was a TrackNetV1 ball-tracking model that worked well on the one match it was trained on, but found nothing on a white court and kept mistaking lights for the ball on a glass court.
We rebuilt how it learns over six versions (Original → v2 → v3 → v4a → v4b → **v5**):

- **Better data:** more courts, rebuilt video sequences and carefully mixed photos.
- **A smarter way of choosing the ball:** tracking the path across frames instead of trusting single guesses.
- **Court awareness:** a second small model (CourtNet) finds the court lines, so the detector stops guessing "ball" on empty lines.

The final model finds the ball on courts it has never seen, at the same speed as before (about 16 ms per frame on a laptop GPU).
The work then goes on into **3D**: automatic camera calibration and a physics solver turn flat video into the ball's path through a real-size court.

Every number on the site is generated from the project's result files and measured on footage the model was **not** trained on.

## What's on the site

| Section | What you'll find |
|---|---|
| **Overview** | The short version, key results and an 84-second highlight reel |
| **Explained** | Seven animated scenes that show, without any jargon, what the videos and charts mean (start here) |
| **The problem** | Why a tiny, blurred, often hidden ball is hard to track |
| **How it works** | Three frames in, a heat map out, then the path is followed, explained in plain words |
| **Results** | Original vs v5 on eight test and validation sets, and the six-version timeline |
| **Videos** | 50 rendered videos: highlights, comparisons against human-marked balls, 26 labelled clips, 20 match videos, extra footage |
| **3D view** | Camera calibration, depth recovery and interactive 3D trajectories for broadcast videos |
| **Technical** | Pipeline, datasets, latency, per-version tables and frame-level evaluation |
| **About** | The team, ownership, repository access and credits |

## Repository structure

```
.
├── index.html          # the whole site (single page, hash-routed: #/overview, #/results, ...)
├── assets/
│   ├── style.css       # layout, components and colour tokens (light + dark)
│   ├── motion.css      # scroll reveals, card interactions, hero animation
│   ├── theme.css       # gold gradient accents, GitHub links, next-chapter cards, section rail
│   ├── explain.css     # "Explained" tab: animated scenes
│   ├── about.css       # About page: hero, bento highlights, team cards, connect panel
│   ├── app.js          # routing, tabs, charts, galleries, tables, lightbox
│   ├── explain.js      # the seven explainer animations (SVG, step-by-step with subtitles)
│   ├── motion.js       # animation layer (reveals, count-ups, tilt, parallax, theme wipe)
│   └── data.js         # all measured results (window.SITE)
├── media/              # rendered videos, posters, 3D trajectories, figures, team photos
└── .nojekyll           # serve files as-is on GitHub Pages
```

The site is plain HTML, CSS and JavaScript: **no build step, no framework, no dependencies**.

## Run it locally

Open `index.html` in a browser, or serve the folder (recommended, so the videos and 3D views load the same way they do online):

```bash
python -m http.server 8000
# then open http://localhost:8000
```

## Publish with GitHub Pages

1. **Settings → Pages → Build and deployment → Source:** *Deploy from a branch*
2. **Branch:** `main`, folder `/ (root)` → **Save**
3. Make sure **Settings → Actions → General** allows Actions (Pages uses it to deploy).
4. Wait for the *pages build and deployment* run in the **Actions** tab to finish. The site appears at the link above.

## Team

| | Role | Links |
|---|---|---|
| **Sanjay Kumar** (RA2311026010321) | Ball detection model (TrackNetV1 v3 → v5), data, training and evaluation; ported the 3D pipeline from TrackNetV2 to TrackNetV1 and extended it (automatic calibration, v2 engine); this documentation | [GitHub](https://github.com/Sanjay1712KSK) · [Portfolio](https://sanjay1712ksk.github.io/) · [LinkedIn](https://www.linkedin.com/in/sanjaykumarksk) · [Medium](https://medium.com/@sanjayksk1712) |
| **Amudhan Manimaran** | Original 3D trajectory pipeline (camera calibration, physics solver, 3D court and overlay) and the TrackNetV2 work | [GitHub](https://github.com/AmudhanManimaran) · [Portfolio](https://amudhanmanimaran.github.io/Portfolio/) · [LinkedIn](https://www.linkedin.com/in/amudhan-manimaran-3621bb32a) |

## Temporary public access

This repository is public only for a short period, so our mentor can review the documentation.
It will be made private again afterwards. Any future public release will be decided only after formal communication from Incedo.

## Ownership

The documentation, results and rendered videos of our models are the original work of Sanjay Kumar and Amudhan Manimaran, prepared for Incedo. **All rights reserved.**
They may not be copied, reused or redistributed without permission.

Third-party material remains the property of its owners and is shown only for research and demonstration under its licence:

- **TrackNet:** the original method for tracking tiny, fast balls in sports video (Huang et al., 2019)
- **Roboflow Universe:** open-source squash ball and court-keypoint image sets
- **CVBASE'06:** an overhead squash recording from the University of Ljubljana, used only as a stress test
- **Broadcast footage:** PSA World Tour and other match videos, used for research evaluation only
