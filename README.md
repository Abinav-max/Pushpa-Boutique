# Pushpa-Boutique

Full-stack prototype storefront for **PUSHPA — The Design Studio** (*"Clothing That Speaks You"*), a bespoke ethnicwear & boutique design studio in Electronic City Phase 1, Bangalore.

## Features
- **Dual Visual Theme (`Studio Lavender` & `Reference Classic`)** inspired by the Pushpa poster palette (`#D8C8EC`, `#2B194E`, antique gold `#B88B58`, `#FAF8FC`).
- **Modular Multi-Page Storefront:**
  - `index.html` — Hero slideshow carousel, Bestsellers, Brand Philosophy lookbook, Trending Now, Category cards, Bangalore Studio showcase, Client Reviews, and Trust Bar.
  - `collection.html` — Editorial category grid with interactive **Price**, **Size**, and **Color** dropdown facets, availability toggle, sorting, and live counts.
  - `product.html` — Product detail gallery, variant size selector, quantity stepper, wishlist toggle, add-to-bag notification, and fabric/care accordions.
  - `account.html` — Split Atelier authentication (`Sign In`, `Create Account`, `Track Guest Order`) and client dashboard (`My Profile`, `Saved Addresses`, `My Orders & Tracking` 4-step stepper + Reorder, `My Wishlist`, `Bespoke Measurements`).
  - `contact.html` — Consultation inquiry form, poster-framed Studio address plaque, and interactive double-gold **Studio Wayfinding Map** (`Studio Map` routes + `Live Map` view).
  - `cart.html`, `about.html`, `policies.html`, `search.html` — Full bag/checkout drawer & page, studio story, store policies, and predictive + page search.
- **Zero-Dependency Node.js Backend (`server.js`):**
  - Serves static storefront pages & assets plus REST APIs (`/api/products`, `/api/cart*`, `/api/orders`, `/api/auth/*`, `/api/account*`, `/api/wishlist/toggle`, `/api/contact`, `/api/newsletter`) with `HttpOnly` sessions and `scryptSync` password hashing.
  - Auto-seeds `data/db.json` from `data/db.seed.json` on first launch (never committing runtime user data or session tokens), with seamless `localStorage` fallback when running statically.

## Quick Start

```bash
# Requires Node.js >= 18 (zero npm install needed)
node server.js
```

Then open **http://127.0.0.1:3000** in your browser.
