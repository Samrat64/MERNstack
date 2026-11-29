# Aura & Craft — MERN Stack E-Commerce Storefront

Full-stack e-commerce storefront built with **MongoDB**, **Express**, **React (Vite)**, and **Node.js**.

## Features

- **Product Catalog**: Search, category filtering, in-stock filter, sorting (`Newest`, `Price`, `Top Rated`), and pagination.
- **Shopping Cart & Slide-Over Drawer**: Persistent cart in `localStorage`, free-shipping progress bar ($100+ threshold), quantity controls, and full `/cart` page.
- **JWT User Authentication**: Registration, login, persistent sessions, profile updates, and protected routes (`/checkout`, `/orders`, `/profile`, `/admin`).
- **Checkout & Order History**: Server-side price verification, stock validation/decrementing, order receipts, and customer order tracking.
- **Admin Dashboard**: Create/delete products and update order statuses (`/admin`).
- **Dark / Light Mode**: Theme toggle persisted in `localStorage` with system-preference detection.

## Project Structure

- `server/` — Express API, Mongoose models (`User`, `Product`, `Order`), JWT middleware, and database seed script
- `client/` — React + Vite storefront, Context providers (`ThemeContext`, `AuthContext`, `CartContext`), and responsive CSS theme

## Getting Started

### 1. Configure MongoDB

Edit `server/.env` and set `MONGO_URI` to your local MongoDB instance or MongoDB Atlas connection string:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/mern_storefront
JWT_SECRET=replace_with_a_long_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Seed Sample Products & Accounts

```bash
npm run seed
```

Seeded accounts:
- **Customer**: `demo@auracraft.dev` / `password123`
- **Admin**: `admin@auracraft.dev` / `password123`

### 4. Run in Development

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
