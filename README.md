# Krishna Kumar — Portfolio

Two sites in one repo:

* **Main page**: built with **React, Vite (Node.js), Three.js (React Three Fiber) and Framer Motion**. 3D tilting panels, a live starfield, sparkle, and an interactive arc-reactor skills scene. Live at `https://krishk1996.github.io`.
* **The orbit** (`public/orbit/`): the black hole experience, plain HTML/CSS/JS. Live at `https://krishk1996.github.io/orbit/`, reached through "Enter the orbit" on the main page.

> **Changing the site later?** Read `MAINTAINING.md` (what to edit, how to check, how to publish). `PROGRESS.md` is the log of what has been built.

## Running it locally

```bash
npm install        # once
npm run dev        # live preview at http://localhost:5173 (reloads as you edit)
npm run build      # production build into dist/
npm run preview    # serve the built dist/ at http://localhost:4173
```

## Where things live

* `src/data.js`: **all the words** on the main page (job, projects, skills, education, links). Edit content here.
* `src/App.jsx`: page layout. `src/styles.css`: styles.
* `src/components/SkillReactor.jsx`: the 3D skills scene. `Background.jsx`: the starfield. `Tilt.jsx`: the 3D tilt effect.
* `public/`: copied to the site untouched: `assets/` (photos, résumé PDF, orbit CSS/JS), `orbit/`, `favicon.svg`, `404.html`.

## The skills scene

Choose a category and the arc reactor at the centre takes its colour, a shockwave expands out of the core, and that category's skills fly out to orbit it. Bring the cursor close to a skill and it slides away before you can touch it. Skills and categories come from `skillGroups` in `src/data.js`; add a skill to a list and it joins the orbit.

## Replacing your résumé

Every résumé link points to **one file**, `public/assets/resume/Krishna_Kumar_Resume.pdf`. To update it, drop a new PDF into that folder with **the same name**, then commit and push.

To edit the current résumé, change `resume-source/resume.html`, open it in Chrome, then choose Print and Save as PDF (A4, headers and footers off).

## Editing the orbit

* **Orbit chapters** are the `<section class="chapter">` blocks in `public/orbit/index.html`.
* **The stars** are the `<button class="star">` elements in `<nav class="orbits">`; `data-chapter` must match a chapter's `id`.
* **Photos:** replace files in `public/assets/img/` and keep their names (each has a `.jpg` and a `.webp`). The main page uses `pro-top` and `pro-grad`; the orbit uses `hero`, `about`, `grad` and `face`.

## Hidden details

* Hover a star and time slows down, the star is pulled toward the hole, and its orbit lights up.
* Falling in turns the starfield into streaks.
* Background stars bend around the hole (gravitational lensing) and drift away from your cursor, never quite touching it.
* Hover the Hindi line at the bottom to see its translation.
* Open the browser console.

Esc, the "Back to orbit" button and the browser's back button all return you to the orbit. Motion is reduced for visitors who ask for it, and without JavaScript the chapters show as a normal page.

## Hosting on GitHub Pages (free)

The site now has a build step, so GitHub builds it for you on every push (`.github/workflows/deploy.yml`).

1. Create a new **public** repo named exactly `KrishK1996.github.io`.
2. Push this folder to it:
   ```bash
   cd C:\Users\krish\portfolio
   git init
   git add .
   git commit -m "Launch portfolio"
   git branch -M main
   git remote add origin https://github.com/KrishK1996/KrishK1996.github.io.git
   git push -u origin main
   ```
3. On GitHub, open Settings, then Pages, and set **Source** to **GitHub Actions**.
4. Every push to `main` rebuilds and publishes the site at **https://krishk1996.github.io** within a couple of minutes.
