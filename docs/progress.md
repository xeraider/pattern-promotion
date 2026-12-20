# Progress

## Working on now
- Admin stock and bookings are built and not committed yet. They were tested with a temporary
  database and a fake email server, not the real ones. To start using them:
  1. Delete the test documents in `requests` and `bookedDays` in Atlas
  2. Run `node --env-file=.env.local scripts/seedStock.mjs`
  3. In `/admin/stock`, add the copies you own and the daily rates. Until then, no dress can
     be requested
  4. Add a dress with photos from a phone, and look through each admin screen on a phone
  5. Decide whether to delete `src/components/AdminRequests/`. Nothing uses it now.
     `src/data/dresses.js` is only used by the seed script, so it can go after step 2
- Rental requests work with the real database and emails, and are merged. Still to do:
  1. Accept a real request, then check the email arrives. With one copy of that size, its days
     are disabled in the calendar
  2. Try these by hand with the real database and emails:
     - The calendar won't finish a one-day range
     - A new request also emails us
     - Cancelling an accepted request frees its days and emails the customer
     - The sixth support message in an hour shows the limit message and keeps the text
     - Send a support message and a rental request, and check each
       confirmation and its "Back to home" button. On a phone, check the tick is in view
       in the modal
  3. Before going live, add every setting from `.env.local` to the host, and allow the host in Atlas
  4. Check the host sets `x-forwarded-for` itself. The login, request and support limits rely on it

## Version 1 features
- [x] Page shell: header, footer, navigation
- [x] Browse dresses (home page `/`, the "Rent" page)
- [x] Quick view modal (replaces the single dress page): photos, details, measurements
- [x] Request dates: calendar, details form, and an email saying it was received
- [x] Availability: days taken by accepted requests are disabled in the calendar
- [x] Admin dashboard (`/admin`): accept, decline or cancel requests, which emails the customer
- [x] Admin stock: copies of each size, In care, adding and editing dresses, photo uploads
- [x] Admin bookings: search, filters, adding a booking yourself, marking a dress returned
- [x] About page (`/about`): location banner, contact details, map
- [x] Support page (`/support`): the form emails the inbox, and Reply goes to the customer.
  Before going live, add the three settings from `.env.local` to the host
- [x] Terms page (`/terms`): all 16 sections are in, but the late return fee and
  website must be filled in before going live

## To decide
- A Privacy Policy, needed before going live. The terms mention one, and we now store addresses
  and phone numbers. It must also say how long we keep customer details.
- A cancellation and refund policy. Section 9 of the terms says customers can see one before a
  booking is completed, but we don't have one.

## Still placeholders (fill in by hand)
- Prices: each dress shows `[PRICE] / [UNIT]` until it has a daily rate in `/admin/stock`.
- V-Neck Bodycon Dress - Black in `/admin/stock`: material, fit and stretch.
  The modal hides them until they're filled in.
- Social links in `src/data/siteLinks.js`: `[INSTAGRAM_URL]`, `[WHATSAPP_URL]`.
- About page in `src/components/AboutInfo/AboutInfo.js`: `[PHONE]` and `[EMAIL]`.
- Terms in `src/data/terms.js`: late return fee and how often it's charged (section 7),
  website (section 16).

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
- The modal only offers sizes we own a copy of, and customers choose one before the dates.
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
- Both forms show their confirmation with `ThanksMessage`. On the Support page it's a card. In
  the modal it has no border, and "Back to home" closes the modal.
- The confirmation uses the site's blue on a white page, not Figma's purple and grey, to match
  the rest of the site.
- The terms say "we" and "you", defined in the intro. Their section text is 14px throughout.

- MongoDB Atlas M0 holds requests. It has no automatic backups.
- Accepting a request gives it one copy of that size, free for the whole rental and the gap days,
  and blocks that copy's days. Pending requests don't block anything.
- A copy is on rent from its first day until it's marked returned. An overdue copy is flagged in
  admin, but its later dates aren't blocked.
- A copy in care isn't given to new rentals until care is ended. Rentals it already has stay.
- Dresses are hidden and copies are retired, never deleted, so old bookings still make sense.
- Uploaded photos are stored in MongoDB, shrunk to under 900 KB. The free plan holds 512 MB.
- Admin uses Figma's layout in the site's blue, and says "Accepted" instead of "Confirmed".
- Requests are for 2 to 7 days (`MIN_RENTAL_DAYS` and `MAX_RENTAL_DAYS`).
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
  `/admin`, and a support form rate limit. Not yet tested with the real database and emails
- Verified `patternpromotion.co.nz` in Resend, and tested the request and decline emails
- Shortened the terms, keeping all 16 sections and their meaning
- Admin dashboard from Figma with stock and bookings, and dresses moved to the database
- Confirmation from Figma after sending a support message or a rental request
