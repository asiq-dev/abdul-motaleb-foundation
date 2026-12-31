# আলহাজ্ব আবদুল মোতালেব ফাউন্ডেশন

Website of the Alhaj Abdul Motaleb Foundation, in Bangla and English.

**Live:** https://asiq-dev.github.io/abdul-motaleb-foundation/

Plain HTML, CSS and JavaScript. No framework, no build step, no tracking.

## Structure

```text
index.html                 page structure and all Bangla text
assets/js/config.js        contact details, photo, biography, registration  <- edit this
assets/js/en.js            English text
assets/js/main.js          language switch, menu, scroll and water effects
assets/css/style.css       design tokens and styles
assets/images/             original 3D renders made for this site
assets/fonts/              Anek Bangla, Hind Siliguri, Amiri (SIL Open Font License)
```

## Everyday changes

| To change | Edit |
| --- | --- |
| Email, phone, Facebook, address | `contact` in `assets/js/config.js` |
| His photo | Put it in `assets/images/founder/`, then set `memory.photo` in `config.js` |
| Biography, dates, career, war service | `memory` in `config.js` |
| Registration number | `registration` in `config.js` |
| Bangla text | `index.html` |
| English text | the same key in `assets/js/en.js` |

Anything empty in `config.js` stays hidden on the site.

## Run it locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. Add `?lang=en` for English.

## Hosting on GitHub Pages

1. Open **Settings > Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**, then **Save**.
4. Wait a minute or two. The address appears at the top of the same page.
5. If the address shows a 404 and the **Actions** tab is empty, push any small change to `main` to start the first build.

Each push to `main` updates the site. All paths are relative, so the site also works on a custom domain.
If the address changes, update the `canonical` and `og:` links in `index.html`.

## Before publishing more

- This repository is public. Keep ID numbers, certificates, home addresses and bank details out of it.
- Get the family's agreement before adding photos or personal stories.
- Do not ask for donations here until the foundation is registered.
