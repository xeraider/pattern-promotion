# Progress

## Working on now
- Version 1 is built. Requests, emails, admin stock and bookings work with the real database and
  emails, and all dresses are in `/admin/stock`.
- Hosting: deployed on Render (Free plan) at https://pattern-promotion.onrender.com, with the
  custom domain `patternpromotion.co.nz` in `render.yaml`, and Atlas
  allowing Render. If the database stops connecting with "SSL alert number 80", Render's IP
  isn't on Atlas's Network Access list.
- Next:
  1. Test function-day requests with a real one: both emails, the booking page, accepting it, and
     its days then being disabled. Also save a different extra day fee on a dress in `/admin/stock`.
     Send one pickup and one delivery request, and try both in the admin add-booking form
  2. Check each dress's saved price is right for a whole rental, because it used to be per day
  3. Fill in the placeholders listed below
  4. Try the photo zoom in the modal on a real phone, because touch was only simulated
  5. Optional: replace the small photos (300-430px wide) with larger originals in `/admin/stock`,
     because they look soft when zoomed
  6. Optional: delete copies still marked `isRetired: true` in `copies` in Atlas. They were
     retired before retiring deleted copies
  7. Check the new colours in `/admin` and on the thank-you message, in light and dark mode. Also check
     the tab icon in a real browser, with the device in light and then dark mode
  8. Send a delivery request and accept it, to check the delivery fee wording in the emails
- Before going live:
  1. Have someone qualified check the privacy and refund policies
  2. Check Render sets `x-forwarded-for` itself so visitors can't fake the first address. Render's
     docs don't say. The login, request and support limits rely on it (`src/lib/rateLimit.js`)
  3. Upgrade Render from Free to Starter (`plan: starter` in `render.yaml`, or in the dashboard),
     so customers don't wait about a minute while the site wakes up

## Version 1 features
- [x] Page shell: header, footer, navigation
- [x] Browse dresses (home page `/`, the "Rent" page)
- [x] Quick view modal (replaces the single dress page): photos, details, measurements
- [x] Request dates: function-day calendar with the total price, details form, and an email saying it was received
- [x] Pickup or delivery: customers choose one, and only deliveries ask for an address
- [x] Availability: days taken by accepted requests are disabled in the calendar
- [x] Admin dashboard (`/admin`): accept, decline or cancel requests, which emails the customer
- [x] Admin stock: copies of each size, In care, adding and editing dresses, photo uploads
- [x] Admin bookings: search, filters, adding a booking yourself, marking a dress returned
- [x] About page (`/about`): location banner, contact details, map
- [x] Support page (`/support`): the form emails the inbox, and Reply goes to the customer.
  Before going live, add the three settings from `.env.local` to the host
- [x] Terms page (`/terms`): all 16 sections are in, but the late return fee must be filled in
  before going live
- [x] Privacy Policy (`/privacy`) and Cancellation and Refund Policy (`/refunds`), linked in the footer

## To decide
- How to delete old requests. The Privacy Policy says declined ones are generally kept for up to
  12 months, but nothing deletes them, so it must be done by hand in Atlas or automated.
- What time a rental starts. The refund policy has a 72-hour limit but doesn't say what it's
  counted from.
- Whether the refund policy's days "before rental" should count from the first rental day, which is
  now the day before the function.
- How a picked-up dress is returned. The terms only say we'll give return instructions.
- Whether to add "if you chose delivery" to the line in section 8 of the terms that tells customers to
  check their delivery address.

- Whether to write the phone numbers on `/about` as `+64`. They start with `+0064`, which isn't a valid
  prefix, so customers who dial it as shown may not get through.

## Still placeholders (fill in by hand)
- Prices: a dress shows `[PRICE] / rental` until it has a rental price in `/admin/stock`.
- V-Neck Bodycon Dress - Black in `/admin/stock`: material, fit and stretch.
  The modal hides them until they're filled in.
- Social links in `src/data/siteLinks.js`: Instagram and WhatsApp have no `href`, so their icons
  show "<Label> is unavailable for now." Add the real URLs there.
- Terms in `src/data/terms.js`: late return fee and how often it's charged (section 7).

## Decisions (and why)
- Customers request dates and I confirm by hand. No online payment for now.
- CSS Modules beside each component: styling stays separate but easy to find.
- Design comes from the Figma file "PP" (Desktop and Mobile frames). The font (Inter) and spacing
  from it are CSS variables in `globals.css`. The colours no longer come from Figma.
- Colours: cream with terracotta accents in light mode, near-black with gold accents in dark. Cards use
  `--color-card`, and small accent text uses `--color-accent-text`, which is darker in light mode so it's
  readable on cards.
- The logo files have the page background colour inside them, so change them if `--color-background`
  changes.
- The tab icon follows the device's light or dark setting, not the header toggle. `favicon.ico` is in
  `public/`, not `src/app/`, because Next.js would link it for both settings.
- Photo dots are plain 8px circles: the accent colour for the current photo, grey (`--color-dot`) for
  the rest.
- The rent page (dress grid) is the landing page, `/`.
- Clicking a card or its "Request dates" button opens the quick view modal on the same
  page, not a separate dress page.
- The modal is a native `<dialog>`. It closes itself when you change page, because
  `cacheComponents` would otherwise keep it open.
- The modal only offers sizes we own a copy of, and customers choose one before the dates.
- The modal goes side by side at 880px, not 768px, because it is 832px wide.
- On desktop the request form has a fixed height (812px, in `RequestForm.module.css`) that fits it with
  pickup chosen, so the modal doesn't grow for the delivery address. The form scrolls instead. Update
  the height if fields are added or removed.
- The calendar uses the libraries behind shadcn/ui (React DayPicker and Radix Popover)
  with CSS Modules, because shadcn/ui itself needs Tailwind.
- The calendar pop-up must stay inside the `<dialog>` (no Radix `Portal`), or it
  can't be clicked.
- Card button says "Request dates", not "Rent", because a request isn't a booking.
- Each card has a photo carousel (swipe, arrows, dots) built with CSS scroll-snap,
  no carousel library.
- Cards crop photos to a fixed size, but the modal shows the whole photo. Clicking it zooms in place
  (`ZoomPhoto`), not in a full-screen viewer, so the dress details stay visible on desktop.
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
- Both forms show their confirmation with `ThanksMessage`. On the Support page it's a card. In
  the modal it has no border, and "Back to home" closes the modal.
- The confirmation uses the site's colours, not Figma's purple and grey, to match the rest of the site.
- The terms say "we" and "you", defined in the intro. Their section text is 14px throughout.
- The terms, privacy and refund pages share `TermsContent`. Each one's text is in `src/data/`.
- The footer links wrap on narrower desktop widths, because five don't fit on one row.
- MongoDB Atlas M0 holds requests. It has no automatic backups.
- Accepting a request gives it one copy of that size, free for the whole rental and the gap days,
  and blocks that copy's days. Pending requests don't block anything.
- A copy is on rent from its first day until it's marked returned. An overdue copy is flagged in
  admin, but its later dates aren't blocked.
- A copy in care isn't given to new rentals until care is ended. Rentals it already has stay.
- Dresses are hidden, never deleted, so old bookings still make sense.
- A dress with no copies has no card on the site, because it can't be requested. It stays in
  `/admin/stock`. A dress whose copies are all in care or on rent keeps its card.
- Retiring a copy deletes it and its past blocked days. It's refused while the copy has a current
  or upcoming rental. Accepted requests save their copy code (`copyCode`), so old bookings still
  show it.
- Each dress keeps the last copy number used for each size (`copyNumbers`), so a deleted copy's
  number is never reused.
- Social links with no URL are buttons that show a short "unavailable" message under the icons
  for 4 seconds, instead of broken links.
- Uploaded photos are stored in MongoDB, shrunk to under 900 KB. The free plan holds 512 MB.
- Admin uses Figma's layout in the site's colours, and says "Accepted" instead of "Confirmed".
- Customers choose 1 to 5 function days (`MAX_FUNCTION_DAYS`), and the site adds a free day before
  and after (`BUFFER_DAYS`). The 2 gap days still come after that. `from` and `to` on a request are
  the whole rental, and `functionFrom` and `functionTo` are the function.
- Bookings entered in admin still use a first and last day, 2 to 7 days (`MIN_RENTAL_DAYS` and
  `MAX_RENTAL_DAYS`), so exceptions are possible. They have no function days or price saved.
- A dress has a fixed rental price covering one function day, and each extra one adds a fee: $10
  (`DEFAULT_EXTRA_DAY_FEE`) unless the dress has its own. The price is still called `dailyRate` in
  the database, so nothing had to be migrated.
- The server works out the total and saves it on the request (`totalPrice`, in cents), so later price
  changes don't affect it.
- Customers must choose pickup or delivery (`deliveryMethod`), with neither preselected so nobody sends
  the wrong one by accident. Pickup details are arranged by email.
- Deliveries have a fee. The form and emails say it applies, but the site doesn't store an amount: I
  tell the customer after accepting. `totalPrice` doesn't include it.
- A pickup never saves an address. Requests from before this choice have no `deliveryMethod`, so
  admin shows "–" and keeps their address.
- An accepted request can be cancelled only before its first day. After that the customer may
  have the dress, so its days stay taken.
- The new request email to us has only the dress and dates. Customer details stay in `/admin`.
- The support form allows 5 messages an hour per visitor. If the database is down, messages
  still send.
- Dates are stored as `YYYY-MM-DD` text, so time zones can't move them to another day.
- Emails to customers never include text they typed, so the form can't send spam to strangers.
- The accepted email says "accepted", not "confirmed", because the terms want payment first.
- Emails are sent from `patternpromotion.co.nz` through Resend. Its DNS is managed in Rocketspark.
  Google handles incoming email, so never remove the Google records there.
- Hosted on Render, with its settings in `render.yaml`. It's on the Free plan for now, and will be
  upgraded to Starter before going live, because Free sleeps after 15 minutes without visitors.
- Render region is Singapore, the closest to NZ. It can't be changed once the service exists.
- `render.yaml` doesn't set `NODE_ENV`. If it's `production` during the build, `npm ci` skips
  devDependencies, and the build needs `babel-plugin-react-compiler`. `next start` sets it itself.
- Render's health check uses `/terms`, because it doesn't read the database.
- Secrets are entered in the Render dashboard, not in `render.yaml`. Render only asks for them when
  a Blueprint first creates the service, so a new setting has to be added there by hand.
- Dark mode follows the device setting until the visitor uses the header toggle, which is saved in
  localStorage. An inline script in `layout.js` sets `data-theme` before paint, so there's no flash.

## Done
- Project created with Next.js
- Home page from the Figma design: Header (logo, nav with burger menu on phones),
  dress grid of cards, Footer (name, tagline, links, social icons)
- Dress cards show the dresses in the database. The first 10 keep their photos in
  `public/images/products/<slug>/`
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
- Minimum rental length, an email to us for each new request, cancelling accepted requests in
  `/admin`, and a support form rate limit
- Verified `patternpromotion.co.nz` in Resend, and tested the request and decline emails
- Shortened the terms, keeping all 16 sections and their meaning
- Admin dashboard from Figma with stock and bookings, and dresses moved to the database
- Confirmation from Figma after sending a support message or a rental request
- Tested with the real database and emails: accepting and cancelling requests, days disabled in the
  calendar, the one-day range, the support limit, and the admin screens on a phone
- Privacy and refund policy pages, with footer links
- `render.yaml` Blueprint, deployed to Render, and Atlas Network Access set up for Render
- All dresses added in `/admin/stock` (the first 10 by the seed script), and test data deleted
- End-to-end check of the support form and rental request, with their confirmations, on desktop
  and phone
- Retiring a copy deletes it from the database
- Removed the seed data, the seed script and the unused `AdminRequests` component
- "Unavailable for now" message for the social links
- Dresses with no copies are left out of the home page (`getPublicDresses` in `src/lib/dresses.js`).
  Lint and build pass, but not yet checked in the browser
- Dark mode, with a toggle in the header (`ThemeToggle`)
- Requests by function day, with fixed prices and an extra day fee (`src/utils/rental.js`). Lint and
  build pass, and the calendar and totals were checked in a browser with made-up taken dates
- Full photos in the modal, with click to zoom and drag or swipe to look around (`ZoomPhoto`). Lint and
  build pass, and it was checked in a browser at desktop and phone sizes
- Pickup or delivery on the request form, admin bookings and emails. Lint and build pass, and the
  request form was checked in a browser at phone and desktop sizes. The emails, booking page and
  admin form haven't been checked in use
- The modal stays the same size when delivery is picked. Lint and build pass, and it was measured in a
  browser at desktop and phone sizes
- Terms section 10 covers pickup, and is now "Pickup, Shipping and Delivery". Lint and build pass
- About page: separate phone numbers for Auckland, and for Hamilton and other areas, with clearer headings
- Delivery fee wording on the request form and in the emails. Lint and build pass, and the form was
  checked in a browser. The emails haven't been checked
- New colour scheme for light and dark mode, new logo files, and accent-coloured photo dots. Lint and build
  pass, and the public pages were checked in a browser at phone and desktop sizes
- Rounded light and dark tab icons, replacing the default Next.js one. Lint and build pass
