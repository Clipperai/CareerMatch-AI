# CareerMatch AI

**Know your match. Before you apply.**

Upload your resume PDF, add a job description, and get a match score with matched skills, missing skills, gaps, and next steps — before you hit apply.

- **Live (latest):** https://clipperai.github.io/CareerMatch-AI/
- **Live (Netlify):** https://verdant-chimera-e729f1.netlify.app

## Features

- **Resume PDF upload** — drop or click; text is extracted in your browser (pdf.js)
- **Job description** — paste the text, or fetch it from a live job link
- **Gemini analysis** — match score, matched and missing skills, gaps, recommendations
- **Local fallback** — skill matching still works if Gemini is unavailable
- **Report tabs** — All / Matched / Missing / Gaps / Next steps
- **Try sample** — one tap loads a sample resume + job to see a real report first
- **Your key, your browser** — Gemini key lives in `localStorage` only

## How it works

1. **Drop both** — upload your resume PDF, then paste the job description or fetch it from its live link.
2. **Get your score** — Gemini (or the local matcher) compares skills and requirements.
3. **Close the gaps** — see what is missing and what to fix before applying.

## Tech

- `web/index.html` + `web/styles.css` + `web/script.js` — no build step
- `web/netlify/functions/gemini.js` — Gemini analysis; key from the user (per-request), never stored or logged
- `web/netlify/functions/fetch.js` — job-link fetcher with SSRF guards
- pdf.js for in-browser resume text extraction

> Note: GitHub Pages serves the static front-end; the Gemini and job-fetch functions run on Netlify.

## Run locally

Open `web/index.html`, or serve the `web/` folder with any static server. For full Gemini + job-link fetch, deploy `web/` to Netlify.

## Privacy

Your resume, job text, and API key stay in your browser — never stored on our backend.

---

© 2026 CareerMatch AI. All rights reserved.
