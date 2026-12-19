+# Progress

## Working on now
- Request dates modal (I'm building this myself). The "Request dates" button in
  `DressCard` has no click handler yet. The button plus the modal's open state
  go in a small `'use client'` component.

## Version 1 features
- [x] Page shell: header, footer, navigation
- [x] Browse dresses (home page `/`, the "Rent" page)
- [ ] Request dates modal (replaces the single dress page)
- [x] About page (`/about`): location banner, contact details, map
- [ ] Support page (`/support`): layout done, but the form can't send yet (Submit is disabled)
- [ ] Terms page (`/terms`): linked in the footer, doesn't exist yet (404)

## To decide
- Where support messages go (e.g. email through a service). Then enable Submit and
  build the "Response" screen from Figma that shows after sending.
- Postcode in `src/data/location.js`: Figma says 3210, OpenStreetMap says 3214.

## Still placeholders (fill in by hand)
- Prices: cards show `[PRICE] / [UNIT]`. Need real prices and whether it's per day.
- Social links in `src/data/siteLinks.js`: `[INSTAGRAM_URL]`, `[LINKEDIN_URL]`, `[X_URL]`.
- About page in `src/components/AboutInfo/AboutInfo.js`: `[PHONE]` and `[EMAIL]`.

## Decisions (and why)
- Customers request dates and I confirm by hand. No online payment for now.
- CSS Modules beside each component: styling stays separate but easy to find.
- Design comes from the Figma file "PP" (Desktop and Mobile frames). Colours,
  font (Inter) and spacing from it are CSS variables in `globals.css`.
- The rent page (dress grid) is the landing page, `/`.
- "Request dates" opens a modal on the same page, not a separate dress page.
- Card button says "Request dates", not "Rent", because a request isn't a booking.
- Each card has a photo carousel (swipe, arrows, dots) built with CSS scroll-snap,
  no carousel library.
- Header and footer live in the root layout so every future page gets them.
- Phones and desktop switch at 768px.
- About and Location are one page, `/about`. Contact Us became Support, `/support`,
  with no redirect from `/contact`.
- Where Figma's sizes were uneven, pages use one centred column and even spacing.
- The map uses React Leaflet with free OpenStreetMap tiles (no API key). The credit on
  the map is required. Mouse-wheel zoom is off so the page keeps scrolling.
- `LocationMap` gives the map a new `key` each time the page is hidden. `cacheComponents`
  hides pages instead of removing them, and Leaflet crashes if its old map is reused.
- The header is sticky. `body` uses `overflow-x: clip` because `hidden` stops it sticking.
  `--header-height` in `globals.css` must match the header, so update it with the logo size.

## Done
- Project created with Next.js
- Home page from the Figma design: Header (logo, nav with burger menu on phones),
  dress grid of cards, Footer (name, tagline, links, social icons)
- Dress cards read `src/data/dresses.js`; photos come from
  `public/images/products/<slug>/` via `dressImageUrl()`
- Photo carousel on each card showing all of that dress's photos
- 20px gap between the header, dress grid and footer
- Logo and icons downloaded from Figma into `public/images/`
- Removed the unused starter SVGs from `public/`
- About page with an interactive map (pin and address label from Figma)
- Support page with a name, email and message form, on a white background
- Menus: Rent, About, Support in the header; About, Support, Terms in the footer
- Lines under the header and above the footer at every screen size
