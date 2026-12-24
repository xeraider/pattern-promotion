# CLAUDE.md

@AGENTS.md

Website for Pattern Promotion, a personally run clothing rental business.
Customers rent an item, wear it, and send it back. Currently dresses only,
for weddings and parties. Other clothing may come later.

## Commands

```sh
npm run dev       # dev server, http://localhost:3000
npm run build     # production build to .next/ (gitignored)
npm run start     # serve the production build
npm run lint      # ESLint (config: eslint.config.mjs)
```

There is no test runner configured.

## Stack

- Next.js 16 (App Router) + React 19, plain JavaScript (`.js` files, including components). No TypeScript or Tailwind.
- CSS Modules for component styles, `src/app/globals.css` for shared ones.
- The `@/*` import alias maps to `src/*`. Use it instead of long `../../` paths.
- `next.config.mjs` turns on three features that affect how code is written:
    - `reactCompiler`: memoises automatically, so don't add `useMemo`, `useCallback` or `memo` by default.
    - `cacheComponents`: data loaded at request time needs a `<Suspense>` boundary or `"use cache"`.
    - `partialPrefetching`: changes how links preload pages.
- Map: `react-leaflet` + `leaflet` with OpenStreetMap tiles. Leaflet needs `window`, so load it with `dynamic(..., { ssr: false })`.
- Date picker: `react-day-picker` inside a `@radix-ui/react-popover`, styled with CSS Modules. Don't use the popover's `Portal` inside a `<dialog>`: the content can't be clicked.
- Support form: a Server Action (`sendSupportMessage.js`, beside `SupportForm.js`) validates with `zod` and emails through `resend`. It needs `RESEND_API_KEY`, `SUPPORT_EMAIL_TO` and `SUPPORT_EMAIL_FROM` in `.env.local`, and on the host when deployed.
- Database: MongoDB Atlas M0 through the official `mongodb` driver. Needs `MONGODB_URI`.
- Stock: dresses, copies and uploaded photos are in MongoDB (`src/lib/dresses.js`, `src/lib/photos.js`). The public list is cached, so call `updateTag("dresses")` in any action that changes it.
- Rental requests: `sendRentalRequest.js` (beside `RequestForm.js`) saves a request and emails the customer. It uses the same Resend settings as the support form.
- Admin: `/admin` has one password and a signed cookie. Needs `ADMIN_PASSWORD_HASH` and `SESSION_SECRET`, made by `node scripts/hashPassword.mjs`.
- Hosting: Render web service (`render.yaml`), Node 24. Every setting above must also be added in the Render dashboard, and Atlas Network Access must allow Render's outbound IPs.

## Structure

```
src/
  app/                    routes only, one folder per page
    layout.js             root layout, fonts and page metadata
    page.js               home page
    admin/                private dashboard: stock/, bookings/ and login/
    api/availability/     taken days for one dress and size, read by the calendar
    api/photos/           dress photos uploaded in admin
    globals.css           colours, fonts and spacing as CSS variables, base styles
  components/<Name>/      <Name>.js + <Name>.module.css, plus its Server Action if it has one
  hooks/                  useSomething.js, reusable React logic
  lib/                    server-only code: database, dresses, photos, requests, admin session, rate limits, emails
  utils/                  plain functions with no React, e.g. dates
  data/                   dress options (sizes), rental settings, site links, location, terms, privacy and refund policy text
public/images/products/<slug>/    photos of the first 10 dresses
public/images/            logo.svg, logo-mark.svg (phones) and their -dark versions, favicon-light.png and favicon-dark.png (tab icons, linked in layout.js), icons/ (menu, social, map pin, admin)
public/favicon.ico        fallback tab icon. Don't put one in src/app/: Next.js would link it for light and dark
scripts/hashPassword.mjs  makes the admin login settings
docs/progress.md          what's done, what's next, decisions
render.yaml               Render hosting settings (Blueprint). Secrets go in the Render dashboard
```

- Keep files in `src/app/` thin and build pages from components.
- Never create `src/pages/`: Next.js treats files there as routes.

## Code rules

- Keep markup, styling and logic separate: no inline styles, and no component styles in `globals.css`.
- Only make a hook when the logic uses React state or effects and is reused or cluttering a component. Otherwise use `src/utils/`.
- Components are Server Components by default. Add `'use client'` only where state, effects or event handlers are needed, on the smallest component possible.

## Dresses and photos

- Each dress has a `slug` (kebab-case, for folders and URLs) and a `name` (display name). Never derive display text from the slug.
- Dresses are added and edited in `/admin/stock`, not in code. A dress stores its photos as full URLs: `/images/products/<slug>/<file>`, or `/api/photos/<id>` for uploads.

## Who does what

I write this project myself. You do only the parts I ask you to do.

- Don't write or change code unless I ask for that specific thing. A question gets an answer, not an edit.
- If you notice something else, don't fix it. The exception is a bug, security problem or data loss risk: mention it in one line.
- When I do ask, finish the whole request, then stop. Don't add extras.
- If a request is unclear, ask one short question first.
- Re-read files before changing them. I edit by hand, so never undo or restyle my code without asking.
- Ask before adding a dependency, changing the structure or deleting a file.
- Run lint and build when you finish, then say which files changed and how to check it.
- If a Next.js upgrade reminder appears, tell me in one line. Don't upgrade unless I ask.
- Never commit or push. I do all git commits.
- I'm comfortable with JavaScript. Explain only what's specific to Next.js or not obvious.

## Rental rules

- Customers see availability and request dates. A request is not a confirmed booking: I confirm it by hand, and payment happens outside the site.
- Wording must say "request", never "booked" or "confirmed", until I confirm.
- Two confirmed rentals of the same physical dress must never overlap. Check this on the server, not only in the browser.
- Each physical dress is one document in `copies`, with a size. `bookedDays` has one document per copy and day, and its unique `_id` (`<copyId>:<day>`) is what prevents overlaps. Only change it inside a transaction, through `src/lib/requests.js` (`retireCopy` in `src/lib/dresses.js` calls its `deleteCopyDays`).
- Call `requireAdmin()` in every admin action and every read of customer data.

## Site rules

- Never invent prices, sizes, deposits, delivery times, policies or reviews. Use a placeholder such as `[PRICE]` and tell me.
- Design for phones first. Give photos alt text and forms visible labels.
- Keep secrets in `.env.local`, never in code or in this file.

## Session routine

- At the start, read `docs/progress.md` and say in 2-3 lines where we are.
- When I say "wrap up", update `docs/progress.md`, and this file if the stack, commands or structure changed.