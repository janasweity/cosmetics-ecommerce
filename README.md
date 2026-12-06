# GLAMOUR — Cosmetics E-Commerce Store

A full-stack cosmetics online store built with Next.js, Prisma and PostgreSQL: browse products, manage a cart and wishlist, check out, leave reviews, and run the shop from a role-based admin panel.

> **Graduation project.** The user interface is in **Turkish** and prices are shown in **Turkish Lira (₺)**.

---

## Features

### Storefront
- Home page with a hero section, *Shop by Category*, a **Best Sellers** slider (Swiper), *New Arrivals* and customer testimonials
- Product listing with **category filter**, **text search** (name / description / category) and **sorting** (featured, newest, price low → high, price high → low)
- Product detail pages with description, stock info, rating and related products
- Six categories: skincare, makeup, haircare, fragrance, beauty tools and body care
- **Discounts**: products can have an active percentage discount; the original price is struck through and the discounted price is used everywhere
- Prices formatted as Turkish Lira with `Intl.NumberFormat("tr-TR")`, e.g. `1.299,99 ₺`
- **Image fallback**: any product with a missing or broken image shows a local placeholder instead of a broken icon

### Cart & Checkout
- Cart saved in `localStorage`, so it survives page reloads and logging in
- **Stock check on the server**: adding to the cart or raising a quantity is validated against real stock (`/api/cart`)
- Checkout **requires sign-in**: guests are sent to `/login?returnTo=/checkout` and returned to checkout afterwards
- Card payment form with client-side validation (card number, expiry date, CVV). This is a **demo payment step**: no real payment is processed
- Order confirmation page (`/order-success/[id]`) showing the saved order

### User Account
- Sign up and log in, with passwords hashed using **bcrypt**
- Profile page: edit name, phone and address
- **Order history** with order status
- **Wishlist**: add or remove products with the heart button; saved in `localStorage`

### Reviews
- Star rating, optional title and comment on each product page
- Average rating and review count calculated from real reviews
- A logged-in user can review each product **once** (enforced by a database unique constraint); guests can also post reviews

### Admin Panel (`/admin`)
- Only visible to users with the `admin` role; everyone else is redirected
- **Dashboard**: revenue from completed orders, total orders, products and users, plus recent orders
- **Products**: create, edit and delete products, set stock, and turn a percentage discount (0–100, validated on the server) on or off
- **CSV product upload** (parsed with PapaParse). Expected columns: `Product Name`, `Price`, `Category`, `Image URL`, `Description`, `Stock Quantity`, `Tags`
- **Orders**: change status (Pending, Processing, Shipped, Completed, Cancelled)
- **Users**: promote a user to admin or demote them, and delete users

### Testing
- End-to-end tests with **Playwright** covering:
  - page smoke tests
  - sign-up, login and logout
  - the checkout sign-in gate
  - wishlist and placing an order end-to-end
  - editing the profile

---

## Tech Stack

| Area | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router) | 15.5 |
| UI library | React | 19.2 |
| Language | TypeScript | 5.9 |
| Styling | Tailwind CSS | 4.2 |
| ORM | Prisma (`@prisma/client` + `@prisma/adapter-pg`) | 7.8 |
| Database | PostgreSQL (`pg` driver) | 8.20 (driver) |
| Password hashing | bcrypt | 6.0 |
| Slider | Swiper | 12.1 |
| Icons | lucide-react | 1.14 |
| CSV parsing | PapaParse (admin upload), csv-parser (seed) | 5.5 / 3.2 |
| E2E testing | Playwright | 1.60 |
| Script runner | tsx | 4.21 |

---

## Project Structure

```
.
├── app/                  # Next.js App Router pages
│   ├── api/              # REST API route handlers
│   ├── admin/            # Admin panel
│   ├── products/         # Product listing + product detail ([id])
│   ├── cart/ checkout/   # Cart and checkout flow
│   ├── order-success/    # Order confirmation page
│   ├── orders/ profile/  # Order history and user profile
│   ├── wishlist/         # Saved products
│   └── login/ signup/    # Authentication pages
├── components/           # Shared UI (Navbar, ProductCard, ProductSlider, ProductImage, ui/*)
├── lib/                  # Prisma client, auth/cart/wishlist contexts, discount and currency helpers
├── prisma/               # Database schema, migrations and seed scripts
├── public/               # Static files (incl. product image placeholder)
├── tests/e2e/            # Playwright end-to-end tests
├── types/                # Shared TypeScript types
└── products.csv          # Product data used by the seed script
```

---

## Database

Defined in [`prisma/schema.prisma`](prisma/schema.prisma) (PostgreSQL):

| Model | Purpose | Relations |
|---|---|---|
| `Category` | Product category (unique name) | has many `Product` |
| `Product` | Name, price, image, description, brand, stock, rating, featured / best-seller / new-arrival flags, discount fields | belongs to `Category`; has many `Review` |
| `users` | Email (unique), bcrypt password hash, `role` (`user` / `admin`), name, phone, address | has many `Review` |
| `Review` | Rating, title, comment, author name, date | belongs to `Product`; optionally belongs to `users`; unique on (`userId`, `productId`) |
| `Order` | Customer name and email, total amount, status, ordered items stored as JSON | standalone (linked to the customer by email) |

---

## API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/auth/signup` | POST | Create an account (password hashed with bcrypt) |
| `/api/auth/login` | POST | Check email and password; returns the user and their role |
| `/api/auth/profile` | POST | Update name, phone and address |
| `/api/products` | GET | List products with category and review stats (supports `page`, `limit`, `isBestSeller`) |
| `/api/products` | POST | Create a product (admin) |
| `/api/products/[id]` | GET | Get a single product |
| `/api/products/[id]` | PUT | Update a product, including stock and discount (admin) |
| `/api/products/[id]` | DELETE | Delete a product (admin) |
| `/api/categories` | GET | List categories |
| `/api/cart` | POST | Check a cart add or quantity change against available stock |
| `/api/orders` | POST | Create an order |
| `/api/orders` | GET | List orders (all, or one customer's with `?email=`) |
| `/api/orders/[id]` | PUT | Update an order's status (admin) |
| `/api/reviews` | POST | Add a product review |
| `/api/users` | GET | List users (admin) |
| `/api/users/[id]` | PUT | Change a user's role (admin) |
| `/api/users/[id]` | DELETE | Delete a user (admin) |
| `/api/wishlist` | POST | Acknowledge a wishlist add (the wishlist itself is stored in the browser) |

---

## Getting Started

### Prerequisites
- Node.js 20+
- A running PostgreSQL database

### 1. Install dependencies

```bash
git clone https://github.com/janasweity/cosmetics-ecommerce.git
cd cosmetics-ecommerce
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your own database connection string:

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE_NAME"
```

### 3. Set up the database

```bash
npx prisma db push        # create the tables from prisma/schema.prisma
npx prisma generate       # generate the Prisma client
npx prisma db seed        # load products and categories from products.csv
npx tsx prisma/seed-reviews.ts   # optional: demo reviewers and product reviews
```

> `db push` is used instead of `migrate deploy` because the schema has grown beyond the checked-in migrations.

**Create an admin account:** sign up in the app, then open `npx prisma studio` and change that user's `role` from `user` to `admin`.

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Running Tests

Install the Playwright browser once:

```bash
npx playwright install chromium
```

Then run the tests:

```bash
npm run test:e2e           # run all E2E tests headless
npm run test:e2e:ui        # interactive Playwright UI mode
npm run test:e2e:report    # open the HTML report from the last run
```

The Playwright config starts `npm run dev` automatically if nothing is running on port 3000. The database must be set up and seeded first. See [`tests/e2e/README.md`](tests/e2e/README.md) for details.

---

## Roadmap

- **Planned:** server-side session authentication and role checks on admin API routes (the admin check is currently done in the browser)
- **Planned:** reduce product stock automatically when an order is placed
- **Planned:** connect a real payment provider in place of the demo card form
- **Planned:** store the wishlist in the database so it syncs across devices
- **Planned:** link orders to user accounts by ID instead of by email
- **Planned:** a clean Prisma migration history that matches the current schema

---

## Author

**Jana Sweity**: [github.com/janasweity](https://github.com/janasweity)
