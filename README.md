<div align="center">

# Headless WooCommerce Storefront

**A fast, app-like storefront in React 19 + TypeScript, powered by the WooCommerce Store API.**

WordPress and WooCommerce run the catalogue, cart and orders. The storefront is a separate front end you can host anywhere: GitHub Pages, Vercel, Netlify or a CDN.

[**▶ Open the live storefront**](https://zebicninoslav.github.io/headless-storefront/) · [Author](https://zebicninoslav.github.io/)

![Storefront preview](docs/preview.png)

</div>

## Features

- **Catalogue:** category filters, sorting, debounced search, skeleton loading states
- **Product pages:** sale pricing, quantity, related products, rich descriptions from WooCommerce
- **Cart drawer:** optimistic quantity updates, focus-trapped dialog, free shipping progress bar
- **Checkout:** client-side validation with accessible error messages, order summary, order confirmation
- **Accessible:** skip link, labelled controls, `aria-live` updates, keyboard support everywhere
- **Fast:** one ~70 kB (gzipped) bundle, self-hosted fonts, no UI framework, hash routing that works on any static host

## Architecture

```
┌────────────────────────────┐        HTTPS + Cart-Token        ┌──────────────────────────┐
│  Storefront (this repo)    │  ───────────────────────────────▶ │  WordPress + WooCommerce │
│  React 19 · TypeScript     │   /wp-json/wc/store/v1/products   │  Store API               │
│  GitHub Pages / Vercel     │   /cart, /cart/add-item, /checkout│  + Headless Bridge plugin│
└────────────────────────────┘ ◀───────────────────────────────  └──────────────────────────┘
```

- **One interface, two backends.** `StoreClient` is implemented by `StoreApiClient` (real WooCommerce) and `MockClient` (demo data with the exact same response shapes). The UI never knows which one it is talking to.
- **Headless carts with `Cart-Token`.** No cookies across domains: WooCommerce returns a cart token, the storefront sends it back on every request.
- **Headless Bridge plugin** (`wp-plugin/headless-bridge`): adds CORS headers for allowed origins only, exposes `Cart-Token`, and skips the cookie nonce check for token-based carts from those origins.

## Demo vs live mode

The public demo runs in **demo mode** (sample products, nothing is charged). To connect a real store:

1. Install **WooCommerce** and the **Headless Bridge** plugin (`wp-plugin/headless-bridge`) on your WordPress site.
2. In *Settings → Headless Bridge*, allow your storefront's origin (e.g. `https://zebicninoslav.github.io`).
3. In `index.html`, set `window.STORE_URL = 'https://your-store.com';` and deploy.

## Development

```bash
npm install
npm run dev     # http://localhost:5173 with live rebuild
npm run build   # → dist/
```

Pushing to `main` builds and deploys to GitHub Pages automatically (`.github/workflows/deploy.yml`).

## Project structure

```
src/
├── api/            # types.ts (Store API shapes), storeApi.ts, mock.ts, index.ts
├── state/cart.tsx  # Cart context: optimistic updates, toasts, drawer state
├── components/     # Header, ProductCard, CartDrawer, FreeShipping, Price
├── pages/          # Home, ProductPage, Checkout + OrderReceived
├── router.ts       # Hash router for static hosting
└── styles.css
wp-plugin/headless-bridge/   # CORS + Cart-Token bridge for WordPress
```

## License

GPLv2 or later.

---

Made by [Ninoslav Zebic](https://zebicninoslav.github.io/), a WordPress developer from Serbia.
