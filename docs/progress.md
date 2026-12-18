# Progress

## Working on now
- Request dates modal (I'm building this myself). The "Request dates" button in
  `DressCard` has no click handler yet. The button plus the modal's open state
  go in a small `'use client'` component.

## Version 1 features
- [x] Page shell: header, footer, navigation
- [x] Browse dresses (home page `/`, the "Rent" page)
- [ ] Request dates modal (replaces the single dress page)

## Still placeholders (fill in by hand)
- Prices: cards show `[PRICE] / [UNIT]`. Need real prices and whether it's per day.
- Social links in `src/data/siteLinks.js`: `[INSTAGRAM_URL]`, `[LINKEDIN_URL]`, `[X_URL]`.
- Pages linked from the nav and footer don't exist yet (they 404):
  `/contact`, `/location`, `/about`, `/terms`.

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
