# FORMA — website & e-commerce starter

A responsive React storefront and Node.js API based on the supplied project notes. The storefront uses a warm artisan art direction: paper-cream surfaces, forest-green structure, clay and honey accents, editorial serif typography, handwritten details, scalloped section cues, rounded category filters and arch-framed interactive 3D product visuals. The design takes cues from the uploaded Khushi Ceramics HTML reference but uses a distinct palette, type system, layout and original FORMA page composition. FORMA is a placeholder brand name; replace it with the real business identity.

## What is included

- React + Vite storefront styled with Tailwind CSS 4 (`tailwindcss` and `@tailwindcss/vite` are declared in `client/package.json`; the Vite plugin is enabled in `client/vite.config.js`, and the stylesheet imports `tailwindcss`).
- Interactive GLB hero and product-detail viewers using Google’s `model-viewer` web component, with auto-rotation, touch drag controls and fast poster-first reveal. Includes original lightweight sample cup, mug and teapot GLBs (roughly 35–57 KB each).
- Node.js + Express API for products, image uploads, JWT-protected admin access and editable website settings.
- Product categories: All products, Cups, Mugs and Teaware.
- Product quick view with description, material and dimensions.
- Favourites / wishlist, stored in the visitor's browser.
- Product enquiries sent directly to WhatsApp from each product detail view; no product pricing or shopping bag UI is displayed.
- Meeting scheduler that saves requests to the server, generates a unique tracking code and lets visitors check the latest meeting status without WhatsApp.
- Our Story section with a placeholder for the office/studio video.
- JWT-protected admin sign-in (HS256, eight-hour expiry) with dedicated Overview / Products / Meetings / Website settings navigation, meeting search and status management, product create/edit/delete, fixed-ratio (4:4.65) image crop/upload, optional sample GLB assignment, editable homepage/brand/contact settings and hidden SEO metadata editor.
- Admin changes sync into the storefront immediately in the current tab and are re-fetched by open storefront tabs every 10 seconds (plus on tab focus). API responses disable caching to avoid stale catalogue/settings data.
- Separate routed pages for Home (`/`), Collection (`/shop`), Our Story (`/our-story`), Book a Meeting (`/book-meeting`), Favourites (`/favorites`) and Privacy Policy (`/privacy-policy`). Each public navigation item opens its own page rather than scrolling to a section.
- Separate admin routes for Overview (`/admin`), Products (`/admin/products`), Meetings (`/admin/meetings`) and Website Settings (`/admin/settings`), each with an independent page component and active navigation state.
- Responsive phone navigation, product loading skeletons, a branded 404 route and a starter privacy policy.
- Lazy/async product image loading, poster-first 3D models, preloaded hero poster/GLB, and compressed 720 × 837 WebP product uploads (JPEG fallback when WebP encoding is unavailable).
- A chatbot interface with demo knowledge replies. A genuine AI model is **not connected yet**; add an AI provider and API key on the server to enable that part.

## Requirements

Use Node.js 20.19+ or 22.12+ for current Vite compatibility. Tailwind CSS 4 is configured through the Vite plugin. Check your installed version:

```bash
node -v
npm -v
```

## Run locally

From the project root:

```bash
npm install
```

Copy `server/.env.example` to `server/.env` and set both a unique admin password and a long random JWT signing secret:

```env
ADMIN_PASSWORD=your-long-unique-password
JWT_SECRET=paste-a-long-random-secret-here
PORT=4000
```

Generate the JWT secret in a terminal with `node -p "require('crypto').randomBytes(64).toString('hex')"`, then paste the printed value into `JWT_SECRET`. Do not share or commit your `server/.env` file.

Start the client and server together:

```bash
npm run dev
```

Open the Vite address shown in the terminal (usually `http://localhost:5173`). The API runs at `http://localhost:4000` and is proxied by Vite.

The demo admin login password is `local-demo-password` only when you have not configured `server/.env`. In local development, if `JWT_SECRET` is missing the server creates a temporary random key; existing admin tokens will stop working after a server restart. Always set a persistent random `JWT_SECRET` and a strong `ADMIN_PASSWORD` before sharing or deploying the site.

If you only need to confirm the Tailwind setup: `client/package.json` contains `tailwindcss` and `@tailwindcss/vite`, `client/vite.config.js` registers the Tailwind Vite plugin, and `client/src/index.css` starts with `@import "tailwindcss";`.

## Configure the real business details

1. **Brand name:** set it in Admin → Website settings.
2. **WhatsApp:** set the number in Admin → Website settings. Use the international number with country code and digits only, without `+`, spaces or dashes. The starter leaves this blank and prompts you to configure it before any WhatsApp action can open.
3. **Currency:** set `CURRENCY` and `CURRENCY_LOCALE` in `client/src/config.js`.
4. **Products:** sign in through the Admin button and replace the sample products. The six supplied products are illustrative only.
5. **Product images:** upload images through the admin editor. Images are cropped and compressed to 720 × 837 pixels (4:4.65), preferring WebP with JPEG fallback, before they are sent to the server.
6. **3D hero models:** this starter already includes lightweight sample files at `client/public/models/cup.glb`, `mug.glb` and `teapot.glb`. Replace them with your optimized GLB product models when ready. Update the `model` paths in the `slides` array in `client/src/App.jsx` if your filenames differ. Product 3D models can also be assigned from Admin → Products. You can use the same GLB for more than one slide.
7. **Studio/office video:** add an MP4 file at `client/public/videos/office-tour.mp4`. Create the `videos` folder if it does not exist.
8. **Contact details:** edit the contact email in Admin → Website settings.
9. **SEO:** edit the page title and meta description in Admin → Website settings. They are stored in `server/data/settings.json` and are not shown as visible page text.

## Admin area

Open `/admin` directly or use **Admin access** in the storefront footer. The admin panel has its own Overview, Products, Meetings and Website settings navigation. Meeting requests are written to `server/data/meetings.json`; product changes are written to `server/data/products.json`; brand, WhatsApp, homepage copy and SEO settings are written to `server/data/settings.json`; uploaded images are stored in `server/uploads/`. Each meeting receives an `MC-` tracking code and starts as `Pending`. Admins can change its status to `Confirmed`, `Rescheduled`, `Completed` or `Cancelled` from Admin → Meetings. Visitors can enter their code in the Track your meeting section of the booking page; an open result refreshes every 10 seconds. Saved changes update the current storefront state immediately, while other open storefront tabs refresh from the API every 10 seconds and when they regain focus. Admin login issues a signed HS256 JWT that expires after eight hours. The browser stores it in session storage and sends it in the Authorization Bearer header. Logout revokes the token in the running server process. In development, a temporary JWT secret is generated when none is configured, so restarting the server invalidates outstanding tokens. For production, use a persistent secret and consider persistent token revocation if immediate revocation across restarts is required.

## Build and run as one Node app

```bash
npm run build
npm start
```

The Express server serves the compiled React site and API on port 4000.

## Before production

This is a starter/MVP, not a complete production commerce backend. Before launch:

- Change the demo brand, WhatsApp number, contact email, text and sample products.
- Add a real database (for example PostgreSQL or MongoDB) instead of the JSON data files if you expect multiple administrators, concurrent meeting requests or production-scale traffic. Ensure the server data directory is on persistent storage so meeting requests survive deployments and restarts.
- Add multiple administrator accounts, login rate limiting and password hashing (the starter currently uses a single environment-configured admin password).
- Review the starter Privacy Policy against the real business data flows and applicable privacy laws before public launch.
- Add a real AI provider integration on the server. Keep all AI API keys server-side; never put a private key in React/browser code.
- Decide whether orders should remain WhatsApp-confirmed or be stored in an order system with payment integration.
- Add shipping, returns, privacy and terms pages, analytics, sitemap and robots.txt.
- Use HTTPS and configure secure hosting/backups for uploaded product images and data.

## Project structure

```text
client/                 React + Vite storefront
  public/images/        Local sample product artwork
  public/models/        Optimized sample GLB models (cup, mug, teapot)
  public/videos/        Put your office video here
  src/pages/             Home, Shop, Our Story, Meeting, Favourites and Privacy pages
  src/pages/admin/       Separate admin Overview, Products, Meetings and Settings pages
  src/components/        Shared product cards, product details, navigation and chat
  src/components/admin/  Admin layout, login and image cropper
  src/App.jsx            Route configuration, shared store data and sync
server/                 Express API
  data/products.json     Demo product data
  data/meetings.json     Website meeting requests and tracking statuses
  data/settings.json     Hidden SEO metadata
  uploads/               Admin-uploaded product images
```
