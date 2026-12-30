# Knit and Thread E-Commerce

A responsive MERN e-commerce application for the Knit and Thread clothing brand. The project includes a React and Vite storefront, an Express API, MongoDB persistence, Redux Toolkit state, JWT authentication, shopping carts, checkout, order tracking, admin product tools, and catalog-based recommendations.

## Features

### Storefront and product discovery

- Responsive storefront with shared navigation, footer, shopping bag drawer, and mobile navigation.
- Home page collection and featured products, with a signed-in **Picked for you** section.
- Shop page search by product text, category filtering, minimum and maximum price, sorting by newest, price, or name, and pagination.
- Product cards show category, price, product image, stock or made-to-order status, and dispatch estimate.
- Product detail pages show description, images, available size and color options, stock, quantity controls, and fabric, care, shipping, and tailoring information.
- Product cards and detail pages include multi-image carousels with touch swiping, previous/next controls, keyboard navigation, and image position indicators.
- Custom Fit / Concierge requests collect contact details, optional garment measurements, a preferred color, and fit notes for a selected product.
- Signed-in customers can submit concierge requests. Requests are linked to their account, stored in MongoDB, and visible from the profile's **Custom fit requests** page. A profile badge counts requests in the **new** state and clears when admins move a request to contacted, completed, or closed. Admins also see a badge for all new requests and can review or update each status.
- Catalog-based recommendations use categories from the user's recent orders; when there is no order history, featured in-stock products are used, with a general in-stock fallback.

### Accounts and access control

- User registration and login with password hashing and JWT authentication.
- Session restoration after reload and sign out.
- Protected checkout, order history, and order detail routes.
- Admin-only product management and order status updates.
- The backend also exposes protected profile read/update/delete and admin user list/update/delete operations.

### Shopping bag and checkout

- Add product variants to the bag with size, color, and quantity.
- Change quantities or remove items from the cart and see the subtotal.
- Inventory is checked when saving the account cart and again when an order is placed.
- Signed-in users' carts are stored on their MongoDB account and restored when they log in on another session or device.
- Guest cart items live in memory and merge into the account cart at login. Guest carts do not survive a browser refresh.
- Checkout collects a shipping address and supports cash on delivery.
- Successful checkout creates an order and reserves stock. Admin cancellation restores the reserved stock.
- Order history and order detail show status, items, totals, and shipping information.

### Admin tools

- Admins can create product entries with name, description, category, price, stock, sizes, colors, images, and featured status.
- Admins can open the Concierge requests page to review customer contact and fit details and update request status.
- The admin product form supports multiple product entries in one workflow, up to 100 products.
- Product image upload supports up to 10 images per product, each 5 MB or smaller, through Cloudinary configuration.
- Product update and delete API routes are available to admins.
- Admin order status transitions are validated: pending to confirmed or cancelled, confirmed to shipped or cancelled, shipped to delivered.

### Contact and informational pages

- Contact page checks name, email, subject, and message fields in the browser.
- Our Story page currently uses a placeholder page.
- Contact form submission is a local validation demonstration; no message is sent or stored.

## Technology

- **Frontend:** React, Vite, React Router, Redux Toolkit, Axios, Tailwind CSS, React Icons
- **Backend:** Node.js, Express, Mongoose, MongoDB, JWT, bcryptjs
- **Optional image storage:** Cloudinary
- **Tests:** Node.js built-in test runner

## Requirements

- Node.js and npm
- MongoDB local instance or MongoDB Atlas database
- Optional Cloudinary account for product image uploads

## Local setup

Install dependencies in both application directories:

```sh
cd ecommerce-backend
npm install
```

```sh
cd ecommerce-frontend
npm install
```

Create `ecommerce-backend/.env` from `ecommerce-backend/.env.example` and configure the required values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/knit-and-thread
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Set `MONGO_URI` to your MongoDB connection string. Use a private, randomly generated `JWT_SECRET`. Cloudinary values are optional unless uploading product images. Do not commit `.env` files or share their secrets.

Create `ecommerce-frontend/.env` from `ecommerce-frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

Run the backend and frontend in separate terminals:

```sh
cd ecommerce-backend
npm run dev
```

```sh
cd ecommerce-frontend
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`. Check the backend at `http://localhost:5000/api/status`.

## API routes

All routes use the `/api` prefix. Protected routes require an `Authorization: Bearer <token>` header. Product and order management routes require an admin token as marked below.

| Area | Method and route | Access |
|---|---|---|
| Status | `GET /status` | Public |
| Authentication | `POST /auth/register`, `POST /auth/login` | Public |
| Current profile | `GET /profile/me`, `PUT /profile/me`, `DELETE /profile/me` | Signed in |
| Current user's cart | `GET /profile/me/cart`, `PUT /profile/me/cart` | Signed in |
| User administration | `GET /profile`, `PUT /profile/:id`, `DELETE /profile/:id` | Admin |
| Product catalog | `GET /products`, `GET /products/:id` | Public |
| Product management | `POST /products`, `POST /products/bulk`, `PUT /products/:id`, `DELETE /products/:id` | Admin |
| Orders | `POST /orders`, `GET /orders`, `GET /orders/:id` | Signed in; admins can view all orders |
| Order status | `PATCH /orders/:id/status` | Admin |
| Recommendations | `GET /analytics/recommendations?limit=8` | Signed in |
| Custom fit request | `POST /concierge`, `GET /concierge/mine` | Signed in |
| Concierge request management | `GET /concierge`, `PATCH /concierge/:id/status` | Admin |

Public registration creates a regular user. For local admin development, register an account, change its `role` to `admin` in MongoDB, then sign in again.

## Development commands

Run frontend commands from `ecommerce-frontend`:

```sh
npm run dev
npm test
npm run lint
npm run build
```

Run backend commands from `ecommerce-backend`:

```sh
npm run dev
npm test
npm start
```

## Project layout

```text
ecommerce-backend/
  config/       MongoDB connection
  controllers/  Authentication, profiles, products, orders, analytics
  middleware/   Authentication, authorization, upload, error handling
  models/       User, product, and order schemas
  routes/       Express API routes
  test/         Backend API/controller tests
ecommerce-frontend/
  src/api/      Axios client
  src/components/ Shared layout, navigation, and product components
  src/pages/    Storefront, cart, checkout, account, and admin pages
  src/redux/    Store, slices, and API thunks
  test/         Frontend state tests
```

## Current limitations

- Checkout supports cash on delivery only; online payment processing is not connected.
- Guest carts are not persisted across browser refreshes. Sign in to save the cart to the account.
- The contact form does not send or store messages.
- The Our Story route is a placeholder.
