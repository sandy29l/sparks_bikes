<<<<<<< HEAD
# MotoRoyale: Motorcycle Showroom and Sales Website

A full-stack motorcycle dealership website.

- **Frontend:** React 18, Vite, React Router, Axios, Context API, Lucide icons, plain CSS with light and dark themes
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt, Multer image uploads, Razorpay (test mode)

## What is included

**Public site:** home page (hero, categories, trending, best sellers, new arrivals, offers, why choose us, testimonials, newsletter), bike collection with filters, sorting and "Load more", bike details with gallery, specs, colours, variants and reviews, compare up to 3 bikes with highlighted differences, wishlist, test ride booking, contact page with map and WhatsApp, search with suggestions, cart, checkout, order confirmation, About, Privacy, Terms.

**Customer account:** register, login, forgot and reset password, profile, change password, test ride bookings (cancel), enquiries and replies, wishlist, order history.

**Admin panel (`/admin`):** dashboard, add/edit/delete motorcycles with multiple image uploads, colours, variants, stock, featured flag, categories, offers, test ride approval/rejection with filters, customers with history, enquiries with replies and status, orders with payment and fulfilment status. Everything is stored in MongoDB and shows on the public site immediately.

**Themes:** sun/moon toggle in the navbar, applied site-wide (and in the admin), saved in `localStorage`, no flash on reload.

## Requirements

- Node.js 18 or newer
- MongoDB running locally, or a free MongoDB Atlas cluster

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then edit .env
npm run seed              # sample categories + bikes + your admin account
npm run dev               # API on http://localhost:5000
```

In `.env` set at least `MONGO_URI`, a long random `JWT_SECRET`, and `ADMIN_EMAIL` / `ADMIN_PASSWORD`. The admin account is created by the seed script from those values. No credentials are stored in the frontend code. Delete `ADMIN_PASSWORD` from `.env` after seeding if you like.

`npm run seed:reset` wipes bikes and categories first, then reloads the sample data.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

In development Vite proxies `/api` and `/uploads` to the backend, so nothing else is needed. For production, run `npm run build`, serve `frontend/dist`, and set `VITE_API_URL` to the public API URL before building (and set `CLIENT_URL` in the backend `.env` to the site URL).

### 3. Sign in to the admin panel

Open `http://localhost:5173/admin/login` and use the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`.

## Razorpay (test mode)

1. Create a Razorpay account and copy the **test** Key ID and Key Secret.
2. Put them in `backend/.env` as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`, then restart the API.
3. At checkout, "Pay online with Razorpay" becomes available. Payments are verified on the server using the signature, and stock is only reserved after verification.

If the keys are blank, the online option is disabled and says so. "Pay at showroom" (reserve now, pay in person) always works. Nothing pretends to take a payment without a configured gateway. Before going live, replace test keys with live keys and check Razorpay's per-transaction limits for vehicle-sized amounts; many dealerships take a token booking amount online instead.

## Things to know before launching

- **Sample data is approximate.** Prices and specs in `backend/utils/seed.js` are placeholder values for testing. Verify against manufacturer data before publishing real listings.
- **Images are stock photos from Unsplash URLs**, shared across bikes. If an image fails to load, the site shows a built-in motorcycle illustration instead. Replace them with your own photos in Admin > Motorcycles (upload files or paste URLs). Uploaded files are stored in `backend/uploads/`; for production hosting consider Cloudinary or S3, since many hosts have non-persistent disks.
- **No email provider is configured.** Password reset links are printed in the API console and, in development only, shown on the "Forgot password" page. Enquiry replies are saved to the customer's account. To email them, add nodemailer (or similar) in `authController.forgotPassword` and `enquiryController.reply`.
- **Newsletter sign-ups** are stored as enquiries with the subject "Newsletter subscription".
- **Showroom details** (names, addresses, phone, WhatsApp number, hours, test ride slots, social links) live in `backend/config/showroom.js`. The addresses and contact details there are fictional; change them. The brand name appears in `frontend/src/utils/constants.js`.
- **Privacy and Terms pages are templates.** Have them reviewed for your business.
- Prices are ex-showroom. There is no GST or on-road price calculator; add one in checkout if you need it.

## API overview

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `/login`, `/admin-login`, `/forgot-password`, `/reset-password/:token`; `GET /api/auth/me`; `PUT /api/auth/profile`, `/password` |
| Bikes | `GET /api/bikes` (filters: `q brand category fuelType minPrice maxPrice minCC maxCC minMileage availability flag sort page limit`), `/suggest`, `/meta`, `/home`, `/by-ids`, `/:idOrSlug` |
| Other public | `GET /api/categories`, `GET /api/bookings/showrooms`, `POST /api/bookings`, `POST /api/enquiries`, `GET /api/reviews/bike/:id` |
| Customer (JWT) | `/api/wishlist`, `/api/bookings/mine`, `/api/enquiries/mine`, `/api/orders`, `POST /api/reviews/bike/:id` |
| Admin (JWT, role admin) | `/api/admin/stats`, `/bikes`, `/categories`, `/bookings`, `/customers`, `/enquiries`, `/orders` |

## Project structure

```
backend/
  config/ controllers/ middleware/ models/ routes/ uploads/ utils/ server.js
frontend/
  src/ components/ pages/ pages/admin/ layouts/ context/ hooks/ services/ assets/ styles/ utils/
```

Models: User, Bike, Category, TestRideBooking, Enquiry, Order, Wishlist, Review.

## Security notes

Passwords are hashed with bcrypt (cost 12). JWTs are sent as Bearer tokens. Admin routes require `role: admin` on the server, and the admin session is stored separately from the customer session. Helmet, CORS allow-listing, rate limiting on auth routes, upload type and size limits, server-side price calculation for orders, and atomic stock reservation are in place. Tokens are kept in `localStorage`, which is simple but exposed to XSS; if that matters for your threat model, move to httpOnly cookies.
=======
# sparks_bikes
>>>>>>> 7eebdf1dcc1cc3efde0e718f25059e0f4b63aa96
