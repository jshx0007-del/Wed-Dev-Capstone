# ShopEasy – E-Commerce Store (MERN)

Customers browse products, manage a cart and place cash-on-delivery orders. Admins manage the catalogue, update order status and view a sales report.

**Stack:** Express, Mongoose, dotenv, bcrypt, jsonwebtoken (backend) · React, react-router-dom, Fetch API, Context API (frontend, built with Vite).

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
| React routing, forms, Context, protected pages | `frontend/src` (`App.jsx`, `context/`, `components/ProtectedRoute.jsx`) |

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
