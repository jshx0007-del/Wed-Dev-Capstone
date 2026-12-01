# ShopEasy – E-Commerce Store (MERN)

Customers browse products, save them to a wishlist, manage a cart and place cash-on-delivery orders. Admins manage the catalogue, update order status and view a sales report.

**Stack:** Express, Mongoose, dotenv, bcrypt, jsonwebtoken (backend) · React, react-router-dom, Fetch API, Context API, plain CSS, self-hosted Fontsource fonts (frontend, built with Vite).

## Requirement checklist

| Requirement | Where |
|---|---|
| MVC structure | `backend/src/{models,controllers,routes,middleware,config}` |
| `.env`, never committed | `backend/.env.example` committed; `.env` ignored in `.gitignore` |
| bcrypt + JWT access/refresh | `controllers/authController.js`, `utils/tokens.js` (refresh token stored hashed, rotated on use) |
| Protected + RBAC routes | `middleware/auth.js` → `protect`, `authorize('admin')`; used in `routes/*` |
| Mongoose validation + relationships | `models/*` (Product→User, Cart→User/Product, Order→User/Product) |
| Aggregation pipeline | `controllers/adminController.js` → `salesReport` (`$unwind`, `$facet`, `$group`, `$sort`, `$limit`) |
| Indexes | `Product {category, price}`, `Order {user, createdAt}`, unique `User.email`, unique `Cart.user` |
| Central error handling | `middleware/error.js` (400 validation/cast, 401 JWT, 403, 404, 409 duplicate, 500) |
| Postman collection | `postman/ShopEasy.postman_collection.json` |
| React routing, forms, Context, protected pages | `frontend/src` (`App.jsx`, `pages/`, `context/`, `components/ProtectedRoute.jsx`) |

## Frontend

### Pages

| Route | Page | Access |
|---|---|---|
| `/` | Shop: newest-product banner, category buttons, search, price filter, sorting, pagination | public |
| `/products/:id` | Product details | public |
| `/login`, `/register` | Sign in and create account | public |
| `/help`, `/about`, `/contact` | Common questions, introduction, contact | public |
| `/wishlist` | Saved products | logged in |
| `/cart`, `/checkout` | Cart and cash-on-delivery checkout | logged in |
| `/orders` | Order history with a status tracker (placed → shipped → delivered) | logged in |
| `/profile` | Account details, order summary, change password | logged in |
| `/admin/products` | Add, edit and delete products | admin |
| `/admin/orders` | View and filter orders, update status | admin |
| `/admin/report` | Sales report | admin |
| any other address | Page not found | public |

### Interface

- **Theme:** plum and raspberry palette with light and dark modes. Colours are CSS variables at the top of `src/styles.css`.
- **Typography:** Bodoni Moda for headings and Figtree for other text, bundled through Fontsource.
- **Responsive layout:** adapts to desktop and phone screens. On narrow phones, customers log out from the profile page.
- **Shared components:** `components/ui.jsx` holds icons, product images (with a fallback for missing or broken images), stock labels, loading, toast and empty states, and the quantity stepper.
- **Wishlist:** `context/WishlistContext.jsx` stores product IDs in `localStorage`, separately for each account. It is not synced across browsers or devices. The heart button is hidden for admins.

### Setup

From the `frontend` folder:

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # preview the production build
```

Run the backend as well. In development, Vite proxies `/api` to `http://localhost:5000`.

Environment variables go in `frontend/.env` (see `frontend/.env.example`):

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend address without `/api`. If empty in development, the Vite proxy is used. `.env.example` sets `http://localhost:5000`, which calls the backend directly and requires it to allow that origin (CORS). In production, set it to your deployed backend URL. |
| `VITE_SUPPORT_EMAIL` | Address shown on the Contact page. Its form opens the visitor's email app. If empty, the page says contact details are not available yet. |

Vite reads these at build time, so rebuild after changing them. Values prefixed with `VITE_` are visible in the browser, so don't put secrets in them.

## API summary

| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register`, `/login`, `/refresh` | public |
| POST | `/api/auth/logout` · GET `/api/auth/me` | logged in |
| GET | `/api/products` (`search, category, minPrice, maxPrice, sort, page, limit`), `/categories`, `/:id` | public |
| POST/PUT/DELETE | `/api/products[/:id]` | admin |
| GET/POST/PUT/DELETE | `/api/cart[/:productId]` | logged in |
| POST | `/api/orders` · GET `/api/orders/mine`, `/:id` | logged in |
| GET | `/api/admin/orders` · PATCH `/api/admin/orders/:id/status` | admin |
| GET | `/api/admin/reports/sales` | admin |

## Design notes

- **Price snapshot:** orders copy name, price and category from the product at purchase time, so later price edits never change history or reports.
- **Stock validation:** each line is decremented with an atomic `findOneAndUpdate({stock: {$gte: qty}})`; if any line fails, earlier reservations are rolled back and the API returns 409.
- **Token flow:** access token (15m) in `Authorization: Bearer`; the frontend `api.js` transparently calls `/auth/refresh` once on a 401 and retries. Tokens are kept in `localStorage` for simplicity; httpOnly cookies are the more secure production choice.
- **Roles:** public registration can only create customers; the admin is created by the seed script.

## Postman

Import `postman/ShopEasy.postman_collection.json`, run `npm run seed`, then run the collection with the Collection Runner (folders 1 → 5). Tests are included and tokens/ids are stored automatically.
