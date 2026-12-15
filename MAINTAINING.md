# Maintaining the site

How to change the portfolio later without breaking it, and without the tech stack drifting.

## The stack (frozen on purpose)

| Part | Tool | Version |
|---|---|---|
| Runtime for building | Node.js | 22 (pinned in `.nvmrc`; anything ≥ 20 works locally) |
| Build tool | Vite | 8.4.3 |
| UI | React + React DOM | 19.3.1 |
| 3D | three · @react-three/fiber · @react-three/drei | 0.187.0 · 9.8.2 · 10.7.9 |
| Animation | framer-motion | 15.0.2 |
| Orbit edition | plain HTML, CSS and JavaScript | no dependencies |
| Hosting | GitHub Pages via GitHub Actions | free |

Versions are pinned exactly (`package.json` has no `^`, and `.npmrc` keeps it that way), and the deploy uses
`npm ci`, which installs exactly what `package-lock.json` says. So nothing new arrives unless you choose it.

**Rules of thumb**
- Content changes need **no new tools**. Edit the files listed below.
- Don't run `npm update` or `npm install <something>` unless you mean to change the stack. If you ever do,
  upgrade one package at a time, then run the checks below.
- Once in a while, `npm audit` reports security issues in the dependencies. "0 vulnerabilities" means
  nothing to do.

## What you need on a computer

- **Git**, **Node.js 22** (from nodejs.org, the LTS installer) and a code editor (VS Code is fine).
- First time in a fresh copy: `npm install`.

## Where to change things

| To change | Edit |
|---|---|
| Job, projects, skills, education, certifications, leadership, links, email | `src/data.js` (all the main page's words live here) |
| Résumé PDF | replace `public/assets/resume/Krishna_Kumar_Resume.pdf`, **same file name** |
| Photos | replace files in `public/assets/img/`, **same names**, both `.jpg` and `.webp`. Main page: `pro-top`, `pro-grad`. Orbit: `hero`, `about`, `grad`, `face` |
| Main page layout or wording outside `data.js` | `src/App.jsx` |
| Main page styles | `src/styles.css` |
| Orbit text (chapters, stars, skills) | `public/orbit/index.html` |
| Orbit look and motion | `public/assets/css/style.css`, `public/assets/js/main.js` |
| Link preview image and description | `public/assets/img/og.jpg`, and the `<meta>` tags in `index.html` |

**Examples in `src/data.js`**
- *New project*: copy one `{ title, text, tags, href }` line in `projects` and edit it. `badge` is optional.
- *New skill*: add the name to the right list in `skillGroups`. It joins the arc reactor's orbit by itself.
  Add it to the matching ring in `public/orbit/index.html` too, so both sites agree.
- *New job*: edit `job` (title, org, dates, points, tags).

## Checking a change before it goes live

1. `npm run dev`, then open http://localhost:5173. The page reloads as you edit. Check `/orbit/` too.
2. Look at it on a phone-sized window (browser dev tools, device toolbar).
3. `npm run build`. It must finish with "built in …" and no errors.
4. Optional: `npm run preview`, then open http://localhost:4173, to see exactly what will be published.

## Publishing

```
git add .
git commit -m "Describe the change"
git push
```

GitHub builds and publishes in about 2 minutes (repo, **Actions** tab). **If the build fails, nothing is
published and the live site stays as it was**, so a mistake can't take the site down. Fix it and push again.

To undo a published change: `git revert HEAD`, then `git push`.

## Keeping this log

Add a short dated entry at the top of `PROGRESS.md` for each meaningful change: what changed, and where.

## Safety notes

- The repo is **public**: never commit passwords, API keys, `.env` files or a phone number.
- Security headers (Content Security Policy) are added automatically at build time by `vite.config.js`. If a
  new outside service is ever needed (for example a font or an analytics script), its address must be added
  to that policy, or the browser will block it.
- Keep two-factor authentication on for the GitHub account. Whoever controls it controls the site.
