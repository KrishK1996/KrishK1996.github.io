# Progress log

A running record of what has been built and changed, newest first. Add an entry whenever the site changes
(see MAINTAINING.md, "Keeping this log").

Live site: https://krishk1996.github.io · Orbit edition: https://krishk1996.github.io/orbit/
Repo: https://github.com/KrishK1996/KrishK1996.github.io

---

## 2026-12-16 · Wording pass on the deep learning and IoT text

- Intro sentence reworded to "During my B.Tech I built deep learning models for lung CT scans and image
  generation, and a published IoT air-quality monitor." (the paper's models estimate, they don't forecast).
- "At a glance" focus is back to "Retrieval, LLM evaluation, ranking": it describes current work, and deep
  learning is shown elsewhere. Lung cancer project text no longer repeats "CT"; orbit version has one colon.

## 2026-12-16 · IoT skills from the air pollution paper

- New skill group "IoT and embedded" (green, #9be36a): IoT, NodeMCU ESP8266, Arduino IDE, DHT11, MQ-135,
  ThingSpeak, Blynk. "Random forest" added to machine and deep learning. Taken from the IJNRD paper itself.
- The publication entry now says what the system was built with.
- Hero intro now mentions the deep learning and IoT work, so it is visible at the top of the page.
- Main page only (user's choice): the orbit page was left without the IoT additions.

## 2026-12-16 · Deep learning named explicitly

- The deep learning work was on the site but never called that. Now: "At a glance" focus reads "Retrieval,
  LLM evaluation, deep learning"; the skill group is "Machine and deep learning" with a "Deep learning" chip;
  the lung cancer and GAN projects say deep learning in their text and tags. Same on the orbit page.

## 2026-12-16 · Text selection colour

- Selected text is now accretion-disk gold (the existing `--ember` colour) instead of the browser's default
  blue, on both the main page (`src/styles.css`) and the orbit (`public/assets/css/style.css`). Dark theme:
  solid gold with dark text; light theme: a soft gold tint with normal text.

## 2026-12-15 · Hero photo

- Main page top photo is now the white-shirt portrait (replaces the black t-shirt one). Same file names,
  `pro-top.jpg` / `pro-top.webp`, so nothing else changed.

## 2026-12-15 · Wording

- Orbit's last chapter: "A role, a collaboration or a long conversation at 2 a.m.: my inbox is open."
  (no longer limited to retrieval).

## 2026-12-15 · Fix: orbits froze after closing a chapter

- After a chapter closed, focus was handed back to its star, and focus counted as hovering. The site then
  thought that star was still hovered: its orbit stayed highlighted and time slowed almost to a stop for every
  orbit. Now only keyboard focus counts as hovering, and all hover states are cleared when a chapter closes
  (`public/assets/js/main.js`). Verified: stars move about 30px/s after closing again (about 5px/s before).
- The orbit's script and styles are now stamped with a version at build time (`vite.config.js`), so
  visitors get updates immediately instead of a cached copy for up to 10 minutes.

## 2026-12-15 · Polish, phone performance, security, maintenance docs

- **Orbit on phones**: no more stutter when a chapter opens or closes. Phones and tablets no longer run two
  live blurs over the moving black hole; the scene is drawn at low resolution behind an open chapter (looks
  soft, costs little) and redraws less often once the chapter is open. Desktop unchanged.
- **"Enter the orbit" is now a dive**: the page falls away, the portrait swings to the centre and rushes
  forward, the camera flies through the gold dust disk behind it, a warm glow fills the screen and the orbit
  fades in. The orbit page is prefetched so the hand-off is instant. The Back button restores the main page.
- **Way back from the orbit**: a "‹ Main page" button next to the logo, and "The end is the beginning: back
  to the main page" at the end of the last chapter.
- **New verse** on both sites: अन्तः अस्ति प्रारम्भः (antaḥ asti prārambhaḥ, "the end is the beginning"),
  replacing the Iqbal line.
- **Security**: a Content Security Policy is generated on every build (only the site's own scripts run;
  fonts only from Google Fonts; no forms, plugins or outside code) plus a referrer policy. 0 known
  vulnerabilities in dependencies; every outside link opens with `noopener`.
- **Stack frozen**: exact package versions pinned (`save-exact`), Node version pinned in `.nvmrc` and used by
  the deploy build. Added this log and MAINTAINING.md.

## 2026-12-15 · Live on GitHub Pages

- Repo `KrishK1996/KrishK1996.github.io` created (public). Pages source set to **GitHub Actions**: every push
  to `main` builds and publishes automatically (`.github/workflows/deploy.yml`).
- Commit signing (the work GPG key) is switched off for this repo only; personal work stays separate from the
  work Git setup.

## 2026-12-15 · Content and details

- Name on arrival comes back **from the dust** (reverse of the snap): ash gathers into the letters left to
  right, then the solid text fades in (`src/components/DustName.jsx`).
- **Arc reactor burst** now plays over the whole page (no boxed canvas), on first view and on every category
  switch. Phones: taller skill stage, labels kept on screen.
- **Skills validated** against résumés, LinkedIn and the Worksettle code. Three.js removed (not used in own
  work). Orbit's skill rings now match the main page's five categories.
- **Education**: added schooling (Gowtham Model School, CGPA 10.0); Sponsorship Head moved to its own
  Leadership block.
- Layout widened; motion calmed (less parallax, softer tilt and reveals).
- Fixed "Enter the orbit" on the local dev server (it served the main page instead).

## 2026-12-15 · Main page rebuilt in React

- Rebuilt with **React 19 + Vite 8, Three.js via React Three Fiber, Framer Motion**: 3D starfield, gold dust
  ring, sparkles, 3D tilting panels, glass cards.
- **Skills as an arc reactor** (Iron Man) with Gojo nods: category colours (blue, red, Hollow Purple), the
  domain-expansion shockwave, and "Infinity" (skills slide away from the cursor).

## Earlier · The two editions

- Built the **orbit edition** (black hole navigation, Gargantua-style disk, chapters that open from the
  horizon), kept at `/orbit/`.
- Built the simple professional page as the main site, with "Enter the orbit" under the photo; Worksettle and
  the IJNRD paper linked; black-tee photo on top.
