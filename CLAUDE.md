# Project notes

Bilingual one-page website for the Alhaj Abdul Motaleb Foundation, a family initiative in Bangladesh
that is still being prepared.

## Confirmed facts

- Name: আলহাজ্ব আবদুল মোতালেব ফাউন্ডেশন / Alhaj Abdul Motaleb Foundation. Never vary the spelling.
- He was a marine engineer, a freedom fighter (বীর মুক্তিযোদ্ধা) and an Alhaj. He has died.
- Two main priorities: Islamic education and general education. Library and humanitarian work support them.
- The foundation wants to run its own programmes, not only give money.
- It is family-funded and not registered.

## Integrity rules

- Never invent facts about him: dates, places, vessels, employers, war sector, awards, quotations.
- Never claim registration, charity status, partners, beneficiaries, totals or completed projects.
- Describe activities as planned until the owner says they have happened.
- No donation button, bank or mobile-wallet number until the owner confirms registration and asks for it.
- Family assistance stays clearly separate from public programmes.
- Missing details stay empty in `assets/js/config.js`. Ask the owner; do not fill them in.

## How it works

- Bangla lives in `index.html`. English lives in `assets/js/en.js` under the same `data-i18n` key. Change both.
- `config.js` holds everything the owner supplies later.
- The hero is two layers: `arch*.webp` (transparent opening) over `sea*.webp`. `main.js` scales the arch
  on scroll so the visitor walks through it. Portrait screens use the `-portrait` files.
- The water is one WebGL quad in `water()`. It pauses off screen and falls back to the still image.
- With `prefers-reduced-motion` or no script, the hero is a normal static section.
- Keep paths relative. No framework or build step.

## Design

- Forest `#0f4032`, deep `#0a2b22`, ivory `#f7f1e4`, plaster `#e9dfca`, gold `#d3a552`.
- Headings: Anek Bangla 600. Text: Hind Siliguri. Arabic: Amiri.
- Imagery: warm sunlight falling through an eight-point star lattice. No stock photos of people.
- Check 360, 390, 820, 1440 and 1920 px in both languages after each change.
