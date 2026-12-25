# REI SOLUTIONS — Official Website

**ENGINEERING THE FUTURE.**

Static company website for REI SOLUTIONS, an independent (solo-founder) technology
company specialising in software development, AI & automation, cloud &
infrastructure, and digital products. Strategy: **Service First, Product Next.**

Built with plain HTML, CSS, and JavaScript — no frameworks, no build step, no
analytics, no trackers, no API keys — for zero-cost hosting on **GitHub Pages**.

> **Status:** source code prepared locally. Nothing has been deployed, and no
> GitHub repository has been created yet. See the founder-confirm TODO list
> below before publishing.

## Provisional URL — TO CONFIRM

All canonical URLs, Open Graph tags, `robots.txt`, and `sitemap.xml` currently
use the provisional base:

```
https://rei-solutions.github.io/
```

This assumes a GitHub account/organisation named `rei-solutions` with a
repository named `rei-solutions.github.io`. **Confirm the final GitHub
username/organisation first**, then find-and-replace `rei-solutions.github.io`
across the HTML files, `robots.txt`, and `sitemap.xml` if it differs (and
again later if a custom domain is adopted).

## Structure

```
website/                      ← this folder becomes the repository root
├── index.html                ← Home
├── about.html                ← Vision, mission, values, founder advantage
├── services.html             ← 4 divisions + indicative pricing (IDR) + FAQ
├── portfolio.html            ← 3 clearly labelled demonstration projects
├── contact.html              ← Enquiry form (mailto composer, no backend)
├── 404.html                  ← Custom not-found page (GitHub Pages serves it)
├── robots.txt
├── sitemap.xml
├── .nojekyll                 ← Serve files as-is, skip Jekyll processing
└── assets/
    ├── css/styles.css        ← Brand system + all layout/components
    ├── js/main.js            ← Mobile nav, active state, scroll reveal,
    │                           FAQ accordion, contact mailto composer, year
    └── img/
        ├── logo-primary.svg  ← Navy on white (Concept B geometric wordmark)
        ├── logo-reversed.svg ← White on Midnight Navy
        ├── logo-mono.svg     ← Monochrome
        ├── logo-symbol.svg   ← Symbol only (app icons / social avatars)
        └── favicon.svg       ← Browser favicon
```

The header/footer logos are inline SVG (same Concept B construction: geometric
REI wordmark, Electric Blue accent in the R leg, blue circular accent,
SOLUTIONS as secondary typography). Portfolio visuals are pure CSS mock UIs —
there are no external images.

## Brand

| Token | Value |
|---|---|
| Midnight Navy | `#101820` |
| Titanium | `#C0C7CE` |
| Electric Blue | `#2878FF` |
| Cloud White | `#F7F9FC` |

Usage ratio ≈ 70% Cloud White / 20% Midnight Navy / 10% Electric Blue +
Titanium. Typography: **Inter** (primary), **Space Grotesk** (display),
**JetBrains Mono** (technical labels), loaded from Google Fonts with system
font fallbacks.

## Local preview

No build step. From this folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000/
```

Any static server works (`npx serve .`, VS Code Live Server, etc.). Opening
the HTML files directly also works, but a local server matches GitHub Pages
behaviour more closely (including `404.html` handling differences).

## GitHub Pages deployment (when the founder approves)

GitHub Pages serves **static files only** — no Node.js/PHP backend, no
database. That is why the contact form composes a `mailto:` in the visitor's
email app instead of submitting to a server.

1. **Confirm the GitHub identity.** Decide the account/organisation name
   (provisional assumption: `rei-solutions`). For a root site at
   `https://<name>.github.io/`, the repository must be named exactly
   `<name>.github.io`. Any other repo name publishes under
   `https://<name>.github.io/<repo>/` instead.
2. **Create the repository** on GitHub (public, no README/.gitignore — this
   folder already contains everything).
3. **Push this folder's contents** as the repository root:

   ```bash
   cd website
   git init
   git add .
   git commit -m "REI SOLUTIONS website — initial version"
   git branch -M main
   git remote add origin https://github.com/<name>/<name>.github.io.git
   git push -u origin main
   ```

4. **Enable Pages:** repository **Settings → Pages → Build and deployment →
   Source: Deploy from a branch → Branch: `main` / `(root)` → Save.**
5. Wait for the deployment (usually 1–2 minutes), then open
   `https://<name>.github.io/` and check every page, the contact form's
   mailto behaviour, and the 404 page (visit a non-existent path).
6. **After publishing:** submit `sitemap.xml` in Google Search Console, and
   update canonical/OG URLs if the final base URL differs from the
   provisional one above.
7. **Custom domain (later, only with founder approval):** purchase within the
   Rp250,000/year budget cap, add a `CNAME` file containing the domain, set
   the DNS records GitHub specifies, and enable **Enforce HTTPS** in
   Settings → Pages. Then update all absolute URLs.

## Content rules honoured in this build

- No invented clients, testimonials, logos, statistics, certifications, or
  company history.
- Portfolio projects are labelled **Demonstration project / In development**
  and are never claimed as production-ready or client work.
- Pricing on `services.html` is the indicative starting range from the
  founder brief, labelled as such; final quotes are by scope.
- No phone/WhatsApp number is published anywhere.
- Contact email currently shown: `reyhan.business21@gmail.com` — **must be
  founder-confirmed before public deploy** (see TODO).

## TODO — founder-confirm items before public deploy

- [ ] **GitHub identity:** confirm account/organisation name (provisional:
      `rei-solutions`) and repository name (`rei-solutions.github.io`).
      Update provisional URLs everywhere if different.
- [ ] **Contact email:** confirm `reyhan.business21@gmail.com` is the public
      business email, or replace it in `contact.html`, all footers,
      `assets/js/main.js`, and the JSON-LD block in `index.html`.
- [ ] **Logo approval:** review Concept B SVG construction
      (`assets/img/logo-*.svg`) at large size; approve or request refinements
      before using it on proposals/invoices.
- [ ] **Pricing:** confirm the indicative IDR ranges on `services.html` are
      still the intended starting hypothesis.
- [ ] **Copy review:** read About/Services/Portfolio wording; confirm the
      founder-advantage framing and education/multi-branch niche emphasis.
- [ ] **Social profiles:** add LinkedIn/Instagram company links to the footer
      once those accounts exist (none are linked yet — deliberately).
- [ ] **Domain:** no purchase yet (zero-cost strategy). Revisit when revenue
      or credibility needs justify it, within the Rp250,000/year cap.
- [ ] **Analytics:** none installed (deliberately). Decide later whether to
      add a privacy-respecting option; never add trackers silently.
