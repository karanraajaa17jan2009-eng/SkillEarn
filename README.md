# SkillEarn

SkillEarn is a MERN marketplace connecting Clients who need focused work with Helpers who can complete it. The application supports task posting, bidding, direct booking, escrow-style payments, real-time Mission Room chat, reviews, reputation levels, referrals, and Admin operations.

## Stack

- React 18, Vite, React Router, Tailwind CSS, Framer Motion, Axios, Recharts
- Node.js, Express, MongoDB Atlas, Mongoose
- JWT access and refresh tokens, bcrypt, Gmail SMTP
- Socket.IO, Cloudinary, Razorpay, Multer, Nodemailer
- node-cron for payout, deadline, and reputation jobs

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- MongoDB Atlas cluster
- Gmail account with a Google app password
- Cloudinary account
- Razorpay account and API keys
- Google OAuth web application credentials

## Local Setup

From the repository root:

```powershell
npm run install:all
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Fill in both `.env` files locally. Never commit them or paste secret values into chat.

Start the development servers:

```powershell
npm run dev
```

- Client: `http://localhost:5173`
- API: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

## MongoDB Atlas

1. Create a cluster in MongoDB Atlas.
2. Create a database user with read/write access.
3. Add your development IP under **Network Access**.
4. Copy the Node.js driver connection string.
5. Replace the placeholders and add the database name:

```env
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/skillearn?retryWrites=true&w=majority
```

URL-encode special characters in the database password, such as `@`, `#`, `/`, and `%`.

## Email, Cloudinary, Payments, and OAuth

### Gmail SMTP

Enable two-step verification in Google, create an App Password, and set:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_SECURE=true
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-google-app-password
EMAIL_FROM=SkillEarn <your-email@gmail.com>
```

### Cloudinary

Copy these values from the Cloudinary dashboard:

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Student Helpers upload ID-card images through the protected upload route. Images are limited to 5 MB and image MIME types.

### Razorpay

Use test keys during development:

```env
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
PLATFORM_COMMISSION_PERCENT=10
PAYOUT_PROVIDER=disabled
RAZORPAY_ROUTE_ENABLED=false
```

Razorpay order creation, INR amount checks, signature verification, milestone escrow, and settlement are handled server-side. COD bookings bypass Razorpay. Withdrawals remain queued unless a licensed payout provider is integrated and `PAYOUT_PROVIDER` is explicitly enabled; the application never marks a simulated transfer as paid.

### Google OAuth

Create a Google OAuth Web application and add this local redirect URI:

```text
http://localhost:5000/api/auth/google/callback
```

Then set:

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

Google-created accounts default to the Client role. Helpers use the role-specific signup flow because it collects portfolio or student verification information.

## Seed Data

The seed command creates task templates and categories only. It does not create demo users or credentials.

```powershell
npm --prefix server run seed
```

## Useful Commands

```powershell
npm run dev
npm run build
npm --prefix client run build
npm --prefix server run seed
node --check server/server.js
```

## Feature Checklist

- [x] Client and Helper authentication
- [x] Email OTP verification and refresh-token cookies
- [x] Password reset with expiring hashed OTPs and session invalidation
- [x] Google OAuth configuration
- [x] Client task creation and urgency pricing
- [x] Helper discovery, filters, profiles, and availability fields
- [x] Photo Editing skill support and Helper portfolio work galleries
- [x] Production OAuth redirect, cross-site refresh cookies, signup ID uploads, and Cloudinary invoice persistence
- [x] Bidding and direct booking
- [x] Booking lifecycle and one free revision
- [x] Milestones and status tracking
- [x] Razorpay order and signature verification
- [x] INR milestone payment verification and escrow settlement
- [x] COD and advance-payment fields
- [x] Escrow ledger, commission, refunds, wallets, and withdrawals
- [x] GST-ready PDF invoices
- [x] Socket.IO Mission Room chat and presence
- [x] Contact-sharing detection and Admin flagged-message queue
- [x] Offline-message notifications and Gmail fallback
- [x] Two-way reviews and demotable Helper levels
- [x] Client trust score
- [x] Disputes with Admin release, refund, and split outcomes
- [x] Referral codes and first-booking rewards
- [x] Deadline, payout, and reputation scheduled jobs
- [x] Client, Helper, and Admin dashboards
- [x] Responsive UI, loading states, empty states, focus states, and reduced-motion support
- [x] Server unit tests for INR conversion and payout fail-closed policy

## Deployment

The site is not deployed by this project workflow. The following steps describe a production deployment.

### 1. MongoDB Atlas

1. Create a production database user.
2. Create a production database named `skillearn`.
3. Allow connections from the server provider. During initial setup, `0.0.0.0/0` can be used temporarily, but restrict access afterward where the provider supports fixed outbound IPs.
4. Copy the production connection string.

### 2. Deploy the API to Render

1. Push the repository to GitHub.
2. Create a **Web Service** on Render.
3. Set the root directory to `server`.
4. Use:

```text
Build Command: npm install
Start Command: npm start
```

5. Add the server environment variables from `server/.env.example`.
6. Set `CLIENT_URL` to the final Vercel URL.
7. Add the MongoDB Atlas connection string and production service credentials.
8. Confirm `https://YOUR-API.onrender.com/api/health` returns a successful response.

### 3. Deploy the client to Vercel

1. Import the same GitHub repository into Vercel.
2. Set the root directory to `client`.
3. Use:

```text
Build Command: npm run build
Output Directory: dist
```

4. Add these environment variables:

```env
VITE_API_BASE_URL=https://YOUR-API.onrender.com/api
VITE_SOCKET_URL=https://YOUR-API.onrender.com
VITE_RAZORPAY_KEY_ID=your-public-razorpay-key
```

5. Redeploy after saving environment variables.

### 4. Update Provider Callbacks

After both services have URLs, update:

- Google OAuth authorized redirect URI to `https://YOUR-API.onrender.com/api/auth/google/callback`
- Google OAuth authorized JavaScript origin to the Vercel URL
- Razorpay webhook/payment settings if webhooks are enabled for your account
- `CLIENT_URL` on Render to the exact Vercel origin, including protocol

### 5. Payout Provider

Razorpay Route transfer creation and status reconciliation are implemented, but every Helper must first have a Razorpay Route linked-account ID stored as `razorpayRouteAccountId`. Complete Razorpay Route account onboarding, beneficiary KYC, linked-account approval, webhook/status monitoring, and provider idempotency verification before setting `PAYOUT_PROVIDER=razorpay_route`. Until then, withdrawals remain unprocessed by design.

### 6. Production Checks

1. Verify `/api/health`.
2. Create and verify a real test account using Gmail SMTP.
3. Test Cloudinary ID-card upload.
4. Test Razorpay in test mode before switching keys.
5. Verify Socket.IO chat from two accounts.
6. Test a milestone payment, approval, commission, and helper wallet settlement in Razorpay test mode.
7. Confirm Atlas network rules are restricted.
8. Review Render logs and MongoDB indexes.
9. Configure a custom domain and HTTPS before public launch.
10. Configure MongoDB Atlas backups and test a restore procedure.
11. Connect structured request logs and payout/payment alerts to your monitoring provider.

## Deliberate v1 Payment Limitation

Wallet withdrawals are tracked and reserved atomically, but no bank transfer is performed by this repository. Real helper payouts require a licensed payout provider or Razorpay Route after the platform completes the required KYC and aggregator agreements.
