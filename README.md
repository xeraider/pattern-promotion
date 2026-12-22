# Pattern Promotion

Website for Pattern Promotion, a personally run clothing rental business in New Zealand.
Customers browse dresses for weddings and parties, check which dates are free, and send a rental
request. Each request is accepted or declined by hand, and payment happens outside the site.

Live site: https://pattern-promotion.onrender.com

## Features

**For customers**

- Dress grid with photo carousels, and a quick view with details and measurements
- Calendar for each dress and size, with taken days disabled
- Rental request form, with emails when a request is received, accepted, declined or cancelled
- Support form, About page with a map, and terms, privacy and refund pages
- Dark mode

**For the owner (`/admin`)**

- Accept, decline or cancel requests, add bookings, and mark dresses returned
- Add, edit and hide dresses, and upload photos
- Track each physical copy by size, including copies in care

Two accepted rentals of the same physical dress can't overlap. The database enforces this.

## Built with

- [Next.js 16](https://nextjs.org) (App Router) and React 19, in plain JavaScript
- CSS Modules
- MongoDB Atlas
- Resend for emails, Zod for validation
- React DayPicker, Radix Popover and React Leaflet
- Hosted on Render

## Getting started

You need Node.js 24, a MongoDB Atlas database and a [Resend](https://resend.com) account.

1. Install the dependencies:

   ```sh
   npm install
   ```

2. Create `.env.local` in the project root with the settings below. Never commit this file.

   | Setting | What it is |
   | --- | --- |
   | `MONGODB_URI` | MongoDB connection string |
   | `RESEND_API_KEY` | Resend API key |
   | `SUPPORT_EMAIL_TO` | Inbox for support messages and new request alerts |
   | `SUPPORT_EMAIL_FROM` | Sender address, on a domain verified in Resend |
   | `ADMIN_PASSWORD_HASH` | Hash of the admin password |
   | `SESSION_SECRET` | Signs the admin login cookie |

   To make the last two, run this and copy its output:

   ```sh
   node scripts/hashPassword.mjs
   ```

3. Start the site, then open http://localhost:3000:

   ```sh
   npm run dev
   ```

A new database has no dresses. Log in at `/admin` and add them under Stock. A dress appears on the
site once it has at least one copy.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server |
| `npm run build` | Makes a production build |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint |

## Project structure

```
src/app/          routes, one folder per page
src/components/   components, each with its styles and Server Action
src/hooks/        reusable React logic
src/lib/          server-only code: database, requests, emails, admin session
src/utils/        plain functions, such as dates
src/data/         rental settings, dress options, links and policy text
public/images/    logos, icons and the first dress photos
scripts/          makes the admin login settings
docs/progress.md  what's done, what's next, and why things are the way they are
```

## Deployment

Render deploys the `master` branch after each push, using `render.yaml`. Add the settings from
`.env.local` in the Render dashboard, and allow Render's outbound IPs in Atlas under Network Access.
