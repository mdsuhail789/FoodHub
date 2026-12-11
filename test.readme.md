# FoodHub — Complete Technical & Testing Guide

FoodHub is a full-stack food ordering, restaurant management, and analytics platform built with **Node.js, Express 5, MongoDB (Mongoose), React 18, Vite, and Tailwind CSS v4**, benchmarked against a realistic **~34 million document** dataset.

---

## All UI Functionalities (Line by Line)

### Navigation Bar
1. Brand logo (`FoodHub`) navigates to the home landing page.
2. `Menu` link opens the Explore Dishes page (`/foods`).
3. `Kitchens` link opens the restaurant discovery home page (`/`).
4. `My Orders` link (visible for logged-in `customer` accounts) opens customer order history (`/orders`).
5. `Owner Studio` link (visible for logged-in `owner` accounts) opens the owner dashboard (`/owner`).
6. `Insights` link (visible for all logged-in users) opens Platform Insights (`/platform-analytics`).
7. `Cart` pill button with live item-count badge (visible for guests and customers) opens the slide-out Cart Drawer.
8. `Log in` and `Sign up` buttons (for guests) navigate to authentication pages.
9. Logged-in user pill displays user name + role badge and opens Change Password (`/change-password`) on click.
10. `Logout` button revokes the refresh token session and logs the user out.

### Landing Page (`/`)
11. Hero section with `"Order Now"` button (scrolls to kitchens) and `"View Menu"` button (navigates to `/foods`).
12. `Browse by category` cards (`North Indian`, `Pizza`, `Biryani`, `Desserts`, `South Indian`) filter kitchens by selected cuisine.
13. `Popular right now` dish cards display live dish names, INR prices, and `Add to Cart` buttons that add items directly to the cart and open the Cart Drawer.
14. `Explore kitchens near you` live search input (debounced) searches kitchens by name.
15. City dropdown filters kitchens across 8 Indian cities (`Bhopal`, `Indore`, `Delhi`, `Mumbai`, `Bengaluru`, `Pune`, `Hyderabad`, `Jaipur`).
16. Cuisine dropdown and dynamic cuisine facet chips (with counts) filter matching kitchens.
17. `Near Me` geolocation button fetches browser GPS coordinates, calls `$geoNear` within 5 km, and shows exact distance badges (`m away` / `km away`) on restaurant cards; `Clear Nearby` resets location filtering.
18. Kitchen cards show city, open/closed status badge, area, and cuisines, and link to each restaurant's detail page.
19. Pagination (`Prev` / `Next`) navigates through kitchen result pages.
20. Bottom CTA banner (`Start Ordering`) routes guests to registration or logged-in users to `/foods`.

### Explore Dishes Page (`/foods`)
21. Dish name search bar (debounced) searches across menu items.
22. Category filter dropdown (`Starters`, `Main Course`, `Biryani`, `Pizza`, `Dosa`, etc.).
23. Sort dropdown (`Newest`, `Price: Low to High`, `Price: High to Low`, `Top Rated`).
24. Minimum (`Min ₹`) and Maximum (`Max ₹`) price range filter inputs.
25. Diet filter (`All Diet`, `Veg`, `Non-Veg`) and stock availability filter (`In Stock`, `All Stock`, `Sold Out`).
26. Dish cards display veg/non-veg indicator, category, INR price, sold-out badge, and link to the dish's restaurant page.
27. Pagination (`Prev` / `Next`) navigates across matching dish pages.

### Restaurant Detail Page (`/restaurants/:id`)
28. Displays restaurant name, open/closed status badge, area, city, and cuisine tags.
29. Floating `View Cart (count) · Total` button opens the Cart Drawer when items are in the cart.
30. Menu category dropdown and `All / Veg / Non-Veg` toggle filter the restaurant's menu items.
31. Menu item cards show dish image thumbnail (or fallback icon), veg/non-veg indicator, dish name, category, description, INR price, and `Sold out` badge if unavailable.
32. `Add +` button and `- / +` quantity stepper (up to 20 per item) add and update items in the single-restaurant cart.
33. Customer Reviews section displays total review count, star ratings, review comments, IST timestamps, and review pagination.

### Cart & Checkout (`CartDrawer` & `CheckoutModal`)
34. Slide-out Cart Drawer lists the active restaurant, all selected items, quantity `- / +` controls, per-item subtotals, `Clear` cart button, and total payable amount.
35. Enforces single-restaurant cart rule (prompts confirmation before replacing items from a different restaurant).
36. Redirects unauthenticated users to `/login` when clicking `Log in to Place Order`.
37. Checkout modal allows choosing payment method: `UPI`, `Credit / Debit Card`, or `Cash on Delivery`.
38. `Place COD Order` creates the order immediately and navigates to `/orders`.
39. `Place Order & Pay` (`UPI` / `Card`) creates the order, calls Razorpay order creation, opens the Razorpay Checkout modal, and verifies payment signature before redirecting to `/orders`.

### Customer Orders & Reviews (`/orders`)
40. Lists customer's orders newest-first with restaurant name, location, IST date/time, itemized breakdown, payment method, payment status badge (`Pending`, `Paid`, `Failed`, `Refunded`), and order status badge (`Placed`, `Preparing`, `Delivered`, `Cancelled`).
41. `Pay Now` button on unpaid/failed online orders lets customers launch or retry Razorpay payment directly from order history.
42. `Rate & Review` button (shown on `Delivered` orders) opens a 1–5 star rating and comment modal to submit one review per order.
43. Pagination (`Prev` / `Next`) navigates through order history.

### Authentication & Account Security (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/change-password`)
44. Sign-in page (`/login`) supports email/password login, show/hide password toggle, error alerts, and `Forgot password?` link.
45. Sign-up page (`/register`) provides `Customer` vs `Restaurant` role selector cards, full name, city dropdown, email, password with show/hide toggle, live password strength bar (`Weak` / `Good` / `Strong`), and confirm password validation.
46. Forgot Password page (`/forgot-password`) sends a 15-minute password reset link via email (with dev preview link when SMTP is not configured).
47. Reset Password page (`/reset-password?token=...`) sets a new password with confirm-password matching and redirects to `/login`.
48. Account Security page (`/change-password`) lets logged-in users verify their current password and update to a new password.
49. Automatic silent session restoration and transparent `401` access-token refresh via `httpOnly` cookie.

### Owner Studio (`/owner/*`)
50. Owner Restaurant Bar lets owners switch between all owned restaurants or link a restaurant by MongoDB `_id`.
51. **Analytics Dashboard (`/owner`)**: date range filter (`from` / `to`) and 6 live visualizations:
    - Daily Revenue line chart
    - Top Selling Dishes bar chart
    - Peak Order Hours (0–23 IST) bar chart
    - Order Status Breakdown donut chart
    - Top Customers table (name, email, order count, total spent)
    - Ratings Summary card (average rating, 1★–5★ distribution bars, latest reviews)
52. **My Restaurants (`/owner/restaurants`)**: view owned restaurants, create a new restaurant (with city auto-coordinates, cuisines, open/closed toggle), edit details, or delete a restaurant and its menu.
53. **Menu Manager (`/owner/menu`)**: view menu table with dish thumbnails and descriptions, add new dish with image upload (`JPEG/JPG/PNG/WEBP`, max `5 MB`, live preview), edit dish details or replace image, toggle `Available` / `Sold Out` inline, or delete a dish (removes DB record and ImageKit image).
54. **Live Orders (`/owner/orders`)**: filter restaurant orders by status (`Placed`, `Preparing`, `Delivered`, `Cancelled`), inspect payment method & payment status, and advance order status (`Mark Preparing`, `Mark Delivered`, `Mark Cancelled`).

### Platform Insights (`/platform-analytics`)
55. `Revenue per City` bar chart showing delivered order revenue across all FoodHub cities.
56. `Monthly Platform Revenue` line chart showing the last 12 months of delivered order revenue.

---

## 1. Technologies Used

### Frontend (`client/`)
- **React 18** (`react`, `react-dom`) — UI components, Context API (`AuthContext`, `CartContext`), and custom hooks
- **Vite 6** (`vite`, `@vitejs/plugin-react`) — fast dev server, production bundler, and `/api` proxy to `http://localhost:3000`
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`) — utility-first styling
- **React Router v7** (`react-router-dom`) — client-side routing and role-based `ProtectedRoute`
- **Axios** (`axios`) — HTTP client with `withCredentials: true`, in-memory `Bearer` token attachment, and automatic `401` refresh-token queue/retry interceptor
- **Recharts** (`recharts`) — Line, Bar, and Donut analytics charts
- **Lucide React** (`lucide-react`) — SVG icon set

### Backend (`server/`)
- **Node.js & Express 5** (`express`) — REST API server
- **MongoDB & Mongoose** (`mongoose`) — schema modeling, compound/text/`2dsphere`/sparse indexes, and aggregation pipelines
- **Authentication, Email & Security**:
  - `jsonwebtoken` — `HS256`-pinned short-lived access tokens (`15m`) + rotating refresh tokens (`7d`, unique `jti`)
  - `bcryptjs` — password hashing (cost `10`) and SHA-256 + bcrypt refresh token hashing
  - `nodemailer` — SMTP password reset emails with SHA-256 hashed 15-minute single-use tokens
  - `cookie-parser` — `httpOnly`, `sameSite: "strict"`, `path: "/api/auth"` refresh cookies
  - `helmet` — HTTP security headers (`x-powered-by` disabled)
  - `express-rate-limit` — tiered rate limiting (`authLimiter`, `refreshLimiter`, `apiLimiter`)
- **File Uploads**: `multer` (`memoryStorage`, 5 MB limit) + `imagekit` (cloud storage, replacement, deletion, magic-byte validation)
- **Payment Gateway**: `razorpay` (server-side INR order creation, HMAC-SHA256 verification, raw-body webhook)
- **Utilities & Tooling**: `dotenv`, `morgan`, `@faker-js/faker`, `nodemon`

---

## 2. Project Folder Structure

```text
foodhub/
├── test.readme.md               # This technical & testing guide
├── server/                      # Express 5 + MongoDB Backend (Layered MVC + Services)
│   └── src/
│       ├── app.js               # Middleware, security headers, rawBody webhook hook, routes
│       ├── server.js            # Entry point (DB connect + listen)
│       ├── config/              # env.js, db.js, imagekit.js, razorpay.js
│       ├── routes/              # auth, restaurant, food, order, payment, review, analytics
│       ├── middlewares/         # auth, rateLimit, upload (Multer), validate, errorHandler
│       ├── validations/         # Plain JS req.body/params/query validators
│       ├── controllers/         # HTTP request/response handlers
│       ├── services/            # food.service.js, imagekit.service.js, payment.service.js, email.service.js
│       ├── models/              # User, Restaurant, MenuItem, Order, Review, Payment, PlatformStat
│       ├── utils/               # token.js, pagination.js, ownership.js
│       ├── scripts/             # syncIndexes.js (npm run indexes)
│       └── seed/                # seed.js & data.js (~34M docs generator)
└── client/                      # React + Vite Frontend (Feature-based)
    ├── public/images/           # Hero & dish showcase images
    └── src/
        ├── api/                 # axios.js + domain API modules
        ├── app/                 # providers.jsx, router.jsx, ProtectedRoute.jsx
        ├── components/          # ui/, layout/, charts/
        ├── features/            # auth/, restaurants/, foods/, cart/, orders/, owner/
        ├── hooks/               # useDebounce, useGeolocation, usePagination
        ├── utils/               # formatCurrency, formatDate, orderStatus, loadRazorpay
        └── constants/           # cities, cuisines, orderStatus, paymentMethods
```

---

## 3. Database Indexes & Measured Performance (~34M Documents)

Indexes defined in Mongoose models and synced via `npm run indexes`:
- **Users (`1,000,000` docs)**: `{ email: 1 }` (unique), `{ resetPasswordToken: 1 }` (sparse)
- **Restaurants (`1,000,000` docs)**: `{ owner: 1 }`, `{ name: 1, _id: 1 }`, `{ city: 1, name: 1, _id: 1 }`, `{ city: 1, cuisines: 1, name: 1, _id: 1 }`, `{ name: "text" }`, `{ location: "2dsphere" }`
- **MenuItems (`19,995,989` docs)**: `{ restaurant: 1, category: 1, name: 1 }`, `{ name: "text" }`, `{ isAvailable: 1, _id: -1 }`, `{ category: 1, price: 1, _id: 1 }`, `{ price: 1, _id: 1 }`
- **Orders (`10,000,000` docs)**: `{ restaurant: 1, createdAt: -1 }`, `{ restaurant: 1, status: 1, createdAt: -1 }`, `{ customer: 1, createdAt: -1 }`, `{ status: 1, createdAt: 1, totalAmount: 1 }`, `{ status: 1, restaurant: 1, totalAmount: 1 }`
- **Reviews (`2,000,000` docs)**: `{ restaurant: 1, createdAt: -1 }`, `{ order: 1 }` (unique)
- **Payments & PlatformStats**: `{ order: 1 }`, `{ customer: 1, createdAt: -1 }`, `{ razorpayOrderId: 1 }` (unique), `{ key: 1 }` (unique)

### Measured Latency Improvements
| Endpoint | Before | After Optimization |
| --- | --- | --- |
| `GET /api/foods?isAvailable=true&sort=newest` | 22,940 ms | **12 ms** |
| `GET /api/foods?search=biryani&isAvailable=true` | 81,210 ms | **78 ms** |
| `GET /api/foods?category=Biryani&sort=price_asc` | — | **26 ms** |
| `GET /api/restaurants/nearby` | — | **30 ms** |
| `GET /api/restaurants/:id/menu` | — | **13 ms** |
| `GET /api/analytics/platform/city-revenue` | 109,052 ms | **4.8 ms** (cached) |
| `GET /api/analytics/platform/monthly-trend` | 20,778 ms | **2.8 ms** (cached) |

---

## 4. Setup & Running Locally

### Prerequisites
- Node.js 20+
- Local MongoDB running on `mongodb://localhost:27017/foodhub`

### Environment Variables (`server/.env`)
Copy `server/.env.example` to `server/.env` and add your **ImageKit**, **Razorpay**, and **SMTP** keys:
```env
IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id

RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=xxxxxxxxxxxxxxxxxxxx

CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=FoodHub <no-reply@foodhub.com>
```

### Commands
```bash
# Terminal 1 — Backend (http://localhost:3000)
cd server
npm install
npm run indexes   # Only needed after a fresh seed
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm install
npm run dev
```

---

## 5. Complete API Reference

### Auth (`/api/auth`)
- `POST /api/auth/register` — `{ name, email, password, role?, city? }`
- `POST /api/auth/login` — `{ email, password }`
- `POST /api/auth/forgot-password` — `{ email }`
- `POST /api/auth/reset-password` — `{ token, password }`
- `POST /api/auth/change-password` — `{ currentPassword, newPassword }` (authenticated user)
- `POST /api/auth/refresh` — rotates `httpOnly` `refreshToken` cookie
- `POST /api/auth/logout` — clears cookie & revokes DB refresh token
- `GET /api/auth/me` — Bearer token required

### Restaurants, Menu & Foods
- `GET /api/restaurants?page=&limit=&city=`
- `GET /api/restaurants/search?q=&city=&cuisine=&page=`
- `GET /api/restaurants/nearby?lng=&lat=&radius=`
- `GET /api/restaurants/my` (owner)
- `GET /api/restaurants/:id`
- `POST / PATCH / DELETE /api/restaurants/:id` (owner)
- `GET /api/restaurants/:id/menu?category=&isVeg=`
- `POST / PATCH /api/restaurants/:id/menu` (`form-data` with optional `image` file) (owner)
- `DELETE /api/restaurants/:id/menu/:itemId` (owner)
- `GET /api/foods?page=&limit=&search=&category=&restaurant=&minPrice=&maxPrice=&isAvailable=&isVeg=&sort=&fields=`

### Orders, Payments & Reviews
- `POST /api/orders` (customer) — `{ restaurantId, items: [{ menuItemId, quantity }], paymentMethod }`
- `GET /api/orders/my?page=&limit=` (customer)
- `GET /api/restaurants/:id/orders?page=&limit=&status=` (owner)
- `PATCH /api/orders/:id/status` (owner) — `{ status: "preparing" | "delivered" | "cancelled" }`
- `GET /api/payments/config`
- `POST /api/payments/create-order` (customer) — `{ orderId }`
- `POST /api/payments/verify` (customer) — `{ orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature }`
- `POST /api/payments/webhook` — Razorpay `x-razorpay-signature`
- `GET /api/payments/order/:orderId` (customer / owner)
- `POST /api/reviews` (customer) — `{ orderId, rating, comment? }`
- `GET /api/restaurants/:id/reviews?page=&limit=`

### Analytics (`/api/analytics`)
- `GET /api/analytics/restaurants/:id/revenue?from=&to=` (owner)
- `GET /api/analytics/restaurants/:id/top-dishes?limit=` (owner)
- `GET /api/analytics/restaurants/:id/peak-hours` (owner)
- `GET /api/analytics/restaurants/:id/status-breakdown` (owner)
- `GET /api/analytics/restaurants/:id/top-customers` (owner)
- `GET /api/analytics/restaurants/:id/ratings` (owner)
- `GET /api/analytics/platform/city-revenue` (authenticated user)
- `GET /api/analytics/platform/monthly-trend` (authenticated user)
