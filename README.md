# Ondo — electronics, sharpened

Angular 22 + Tailwind CSS 4 storefront built from the Ondo design system.

## Run it
```bash
npm install
npm start          # http://localhost:4200
npm run build      # static site in dist/ondo/browser
```
The build is a plain static site (hash routing), so it can go on any host: Vercel, Netlify, GitHub Pages, S3.

## What's inside
- `src/styles.css` — design tokens (colours, fonts, radii), buttons, fields, chips and all motion.
- `src/app/data/catalog.ts` — products, categories, promo codes. Edit here to change what the store sells.
- `src/app/data/store.ts` — cart, saved items, orders, account, toast and the simulated network (all signals, saved in localStorage).
- `src/app/ui/` — header with search, footer, phone tab bar, toast, product card, add-to-cart button.
- `src/app/pages/` — home, category, product, cart, checkout, order placed, search, saved, account, help, 404.

## Demo-only parts
There is no backend yet: payments, sign-in and the newsletter are simulated. The "Network" switch in the footer sets how long fake requests take (fast / normal / slow). Promo code: `ONDO10`.
