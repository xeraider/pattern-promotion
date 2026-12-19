+# Progress

## Working on now
- Sending date requests. Customers can pick dates in the quick view modal, but
  "Send request" in `RequestDates` is disabled because there is nowhere to send them.

## Version 1 features
- [x] Page shell: header, footer, navigation
- [x] Browse dresses (home page `/`, the "Rent" page)
- [x] Quick view modal (replaces the single dress page): photos, details, measurements
- [ ] Request dates: the calendar works, but requests can't be sent yet
- [ ] Availability: the calendar can't show taken days until there is booking data
- [x] About page (`/about`): location banner, contact details, map
- [ ] Support page (`/support`): layout done, but the form can't send yet (Submit is disabled)
- [ ] Terms page (`/terms`): linked in the footer, doesn't exist yet (404)

## To decide
- Where date requests go, and which database holds bookings.
- How customers choose a size, and what contact details a request needs.
- Minimum and maximum rental length. There is no limit now, and one day is allowed.
- Where support messages go (e.g. email through a service). Then enable Submit and
  build the "Response" screen from Figma that shows after sending.
- Postcode in `src/data/location.js`: Figma says 3210, OpenStreetMap says 3214.

## Still placeholders (fill in by hand)
- Prices: cards, the modal and the calendar button show `[PRICE] / [UNIT]`. Need real prices and whether it's per day.
- V-Neck Bodycon Dress - Black in `src/data/dresses.js`: material, fit and stretch.
  The modal hides them until they're filled in.
- Social links in `src/data/siteLinks.js`: `[INSTAGRAM_URL]`, `[WHATSAPP_URL]`.
- About page in `src/components/AboutInfo/AboutInfo.js`: `[PHONE]` and `[EMAIL]`.

## Decisions (and why)
- Customers request dates and I confirm by hand. No online payment for now.
- CSS Modules beside each component: styling stays separate but easy to find.
- Design comes from the Figma file "PP" (Desktop and Mobile frames). Colours,
  font (Inter) and spacing from it are CSS variables in `globals.css`.
- The rent page (dress grid) is the landing page, `/`.
- Clicking a card or its "Request dates" button opens the quick view modal on the same
  page, not a separate dress page.
- The modal is a native `<dialog>`. It closes itself when you change page, because
  `cacheComponents` would otherwise keep it open.
- The modal lists only the sizes a dress is made in, labelled "Made in sizes" because
  the data doesn't say what is in stock.
- The modal goes side by side at 880px, not 768px, because it is 832px wide.
- The calendar uses the libraries behind shadcn/ui (React DayPicker and Radix Popover)
  with CSS Modules, because shadcn/ui itself needs Tailwind.
- The calendar pop-up must stay inside the `<dialog>` (no Radix `Portal`), or it
  can't be clicked.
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
- Footer: WhatsApp replaced LinkedIn and X, and the links are centred on desktop
- Quick view modal from Figma, with each dress's details and a measurements table
- Pop-up calendar in the modal for choosing the first and last day
