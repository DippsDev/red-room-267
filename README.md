# Red Room

Website for Red Room, a restaurant in Botswana. Visitors can see the menu, opening hours and location, and request a table by WhatsApp.

Built with [Next.js](https://nextjs.org), React and Tailwind CSS.

> **Work in progress.** The menu, prices, hours, contact details, images and most of the text are still placeholders.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site for development |
| `npm run build` | Build the site for production |
| `npm start` | Serve the production build |
| `npm test` | Test the reservation logic |

## How reservations work

The form checks the details, then opens WhatsApp with a message ready to send. The site does not store anything. A table is booked only when the restaurant replies to confirm it.

## Before launch

- **WhatsApp number, largest party and seating times:** `lib/reservation.js`. The form stays disabled until the number is real: digits only, starting with `267`.
- **Menu, opening hours and contact details:** `app/page.jsx`
- **Press, careers, gift cards and legal pages:** `app/[slug]/page.jsx`
- **Images, video and logo:** replace the grey boxes from `components/Placeholder.jsx`
- **Lorem ipsum:** replace each `lorem(...)` call, then delete `lib/lorem.js`

## Folders

- `app/`: pages, fonts and global styles
- `components/`: header, footer, reservation form and other page parts
- `lib/`: reservation logic, its tests and shared data
