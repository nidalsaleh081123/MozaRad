# MozaRad Landing Page

A lightweight, responsive, static landing page introducing MozaRad as an AI-powered radiology initiative by MozaicAI.

## Included
- Responsive single-page layout (desktop, tablet, mobile)
- Project overview and technical direction
- Chest X-ray, 15-category multi-label classification, and Grad-CAM explainability sections
- MozaicAI relationship section
- Mobile navigation and scroll-reveal animations
- Medical-use disclaimer
- No backend, database, build step, or API key required

## Run locally
You can open `index.html` directly in a browser. For a local web server, run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy free with Cloudflare Pages
1. Create a GitHub repository and upload the contents of this folder.
2. In Cloudflare, open **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository.
4. Framework preset: **None**.
5. Build command: leave empty.
6. Build output directory: `/` (or `.` if the dashboard requests a relative directory).
7. Deploy.

You can also use GitHub Pages: publish the repository's root folder from the repository's Pages settings.

## Before publishing
- Replace the text-only MozaRad / MozaicAI wordmarks with official logo assets if available.
- Add the official MozaicAI website/social link if the team wants one. No external URL has been invented.
- Confirm the final approved public wording for the relationship between MozaRad and MozaicAI.
- Confirm that the 15-category setup and Grad-CAM are still the approved technical scope.
- Add a real project contact address only if the team wants public enquiries.

## Accuracy and medical disclaimer
The copy deliberately describes the project's technical direction and goals. It does not claim clinical validation, diagnostic accuracy, regulatory approval, or production readiness. Update it only when those claims are supported and approved by the project team.


## Official brand assets
- `assets-mozarad-logo.webp` — official MozaRad logo.
- `assets-mozaicai-logo.webp` — official MozaicAI wordmark.
- `brand-overrides.css` — official palette and brand styling.

Palette applied from the supplied MozaicAI brand guide:
`#0EB5EF`, `#4E85DD`, `#6E6DD4`, `#8F54CB`, `#AF3CC2`, `#FF00AC`, and `#FFFFFF`.
The main gradient follows the supplied 135-degree cyan-to-pink direction.

## Version 2: engagement, bilingual, and motion
- `animations.css` adds the motion layer, language switching, RTL styles and the assistant widget.
- `script.js` adds EN/AR switching (remembers the choice), scrambled headline, particles that assemble into the lung outline, a heat spotlight on the scan, magnetic buttons, 3D tilt cards, a scroll progress line, and a rule-based assistant.
- The assistant is local only: no API key, no backend, and no diagnosis. Its answers are limited to project information. To connect a real language model later, route `ask()` in `script.js` through a server-side endpoint. Never call an AI API from the browser with a key.
- `prefers-reduced-motion` turns off the decorative motion.
