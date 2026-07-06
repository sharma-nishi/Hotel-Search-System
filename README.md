# Hotel Search — Live API Explorer

A responsive, interactive front-end that consumes the **Hotel Search API**
(`https://demohotelsapi.pythonanywhere.com/hotels/`) and lets users search,
filter, sort, and browse hotel listings in real time.

## Live API used

- Docs: https://demohotelsapi.pythonanywhere.com/
- Endpoint: https://demohotelsapi.pythonanywhere.com/hotels/

## Features

- **Live data** — hotels are fetched directly from the API on page load (no mock/hardcoded data).
- **Search** — filter by hotel name or city as you type.
- **Price range filter** — min/max price inputs.
- **Rating filter** — minimum star rating dropdown.
- **Sorting** — by price (asc/desc), rating, or name.
- **City quick-filter chips** — generated dynamically from whatever cities are actually present in the live API response.
- **Hotel detail modal** — click any card to see its full photo gallery and description.
- **Resilient connection** — if a direct browser request to the API is blocked by CORS, the app automatically retries through a public CORS proxy, with a visible status message and a Retry button if all attempts fail.
- **Fully responsive** — works on mobile, tablet, and desktop.

## Why filtering is done client-side

The API documents server-side query parameters (`?location=`, `?price=`,
`?min_price=`, `?rating=`, `?search=`, `?order_by=`, etc.), but testing shows
these parameters do not actually filter the response — the endpoint always
returns the full 500-hotel data set regardless of the query string. To make
the app genuinely interactive and correct, all searching, filtering, and
sorting is implemented client-side in `js/app.js`, using the complete data
set fetched once from the API.

## Project structure

```
hotel-search-app/
├── index.html          # page structure/markup
├── css/
│   └── style.css        # all styling (responsive, themed)
├── js/
│   ├── api.js            # API communication layer (fetch + CORS fallback)
│   └── app.js             # UI logic: rendering, filters, search, modal
└── README.md
```

Keeping HTML, CSS, and JS in separate files (rather than one large file)
follows standard front-end project conventions and keeps each concern
independently readable and maintainable.

## Running locally

No build step or dependencies required.

**Option 1 — just open it:**
Double-click `index.html` to open it directly in a browser.

**Option 2 — local server (recommended):**
```bash
# from inside the hotel-search-app folder
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

## Pushing to GitHub

```bash
cd hotel-search-app
git init
git add .
git commit -m "Hotel Search app: live API integration with search, filters, and sorting"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

Replace `<your-username>` and `<your-repo-name>` with your actual GitHub
username and the repository you create for this project.

## Tech stack

- HTML5
- CSS3 (custom properties, flexbox/grid, responsive media queries)
- Vanilla JavaScript (ES6+, no framework)
- Bootstrap 5 (grid utilities, modal, icons) via CDN

## Author

Built as a front-end module assignment integrating a provided REST API.
