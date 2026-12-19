+# Progress

## Working on now
- Rental requests work with the real database and emails. Still to do:
  1. Accept a real request, then check the email arrives and its days are disabled in the calendar
  2. Before going live, add every setting from `.env.local` to the host, and allow the host in Atlas

## Version 1 features
- [x] Page shell: header, footer, navigation
- [x] Browse dresses (home page `/`, the "Rent" page)
- [x] Quick view modal (replaces the single dress page): photos, details, measurements
- [x] Request dates: calendar, details form, and an email saying it was received
- [x] Availability: days taken by accepted requests are disabled in the calendar
- [x] Admin dashboard (`/admin`): accept or decline requests, which emails the customer
- [x] About page (`/about`): location banner, contact details, map
- [x] Support page (`/support`): the form emails the inbox, and Reply goes to the customer.
  Before going live, add the three settings from `.env.local` to the host
- [x] Terms page (`/terms`): all 16 sections are in, but the late return fee, business
  email and website must be filled in before going live

## To decide
- Minimum rental length. One day is allowed now. The maximum is 7 days (`MAX_RENTAL_DAYS`).
- Whether to add an email to us for each new request, and a way to cancel an accepted one.
- Whether to restyle the support form's thank-you message to match Figma's "Response" screen.
- Whether the support form needs a rate limit. The hidden field only stops simple bots.

## Still placeholders (fill in by hand)
- `sizes` in `src/data/dresses.js`: list only the size we own. Customers aren't asked for a size.
- Prices: cards, the modal and the calendar button show `[PRICE] / [UNIT]`. Need real prices and whether it's per day.
- V-Neck Bodycon Dress - Black in `src/data/dresses.js`: material, fit and stretch.
  The modal hides them until they're filled in.
- Social links in `src/data/siteLinks.js`: `[INSTAGRAM_URL]`, `[WHATSAPP_URL]`.
- About page in `src/components/AboutInfo/AboutInfo.js`: `[PHONE]` and `[EMAIL]`.
- Terms in `src/data/terms.js`: late return fee and how often it's charged (section 7),
  business email and website (section 16).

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
- Support messages are emailed through Resend and checked on the server with Zod. They are
  plain text, so nothing a customer types can become HTML. Reply goes to the customer.
- The support form has a hidden field that only bots fill in. Those messages are dropped,
  but the bot still sees the thank-you message.
- The thank-you message clears when you leave the page, because `cacheComponents` would
  otherwise keep it. Unsent drafts are kept.

- MongoDB Atlas M0 holds requests. It has no automatic backups.
- There is one of each dress, so an accepted request blocks the whole dress. Pending ones don't.
- Dates are stored as `YYYY-MM-DD` text, so time zones can't move them to another day.
- Emails to customers never include text they typed, so the form can't send spam to strangers.
- The accepted email says "accepted", not "confirmed", because the terms want payment first.
- Emails are sent from `patternpromotion.co.nz` through Resend. Its DNS is managed in Rocketspark.
  Google handles incoming email, so never remove the Google records there.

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
- Terms and conditions page: 16 numbered sections. The text is in `src/data/terms.js`,
  and the numbers come from the order there
- Support form sending: field errors, a "Sending" state, a thank-you message, and typed
  text kept if sending fails
- Rental requests: details form, saved in MongoDB, admin dashboard at `/admin`, and customer
  emails when a request is received, accepted or declined
- Verified `patternpromotion.co.nz` in Resend, and tested the request and decline emails
