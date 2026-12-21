# DiscountBridge — Deployment Guide

## Target Infrastructure

| Component | Platform | Tier | Notes |
|-----------|----------|------|-------|
| Frontend | Vercel | Free | CDN, global edge |
| Backend | Render | Free | Spins down after 15min inactivity on free tier |
| Database | Neon | Free | 0.5 GB, serverless PostgreSQL |

---

## Local Development Setup

This is the starting point. Complete this before attempting cloud deployment.

### Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 18 or later | https://nodejs.org |
| Java | 21 or 22 | https://adoptium.net |
| Maven | 3.9.x | https://maven.apache.org/download.cgi |
| PostgreSQL | 14 or later | https://www.postgresql.org/download OR use Neon |
| Git | Any recent | https://git-scm.com |

### Step 1: Clone

```bash
git clone https://github.com/MedaAbhinav/DiscountBridge.git
cd DiscountBridge
```

### Step 2: Configure environment

```bash
# Root .env — read as environment variables by the backend
cp .env.example .env

# Frontend .env
cp frontend/.env.example frontend/.env
```

Fill in your `D:\DiscountBridge\.env`:
```
DB_URL=jdbc:postgresql://localhost:5432/discountbridge
DB_USERNAME=discountbridge_user
DB_PASSWORD=your_password_here
JWT_SECRET=SomeLongRandomStringAtLeast64CharsNoSpacesReplaceThis!!
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Fill in `frontend/.env`:
```
VITE_API_BASE_URL=http://localhost:8080/api
VITE_WS_URL=ws://localhost:8080/ws
```

### Step 3: Set up PostgreSQL

**Local option:**
```sql
-- Run in psql as postgres superuser:
CREATE DATABASE discountbridge;
CREATE USER discountbridge_user WITH PASSWORD 'your_password_here';
GRANT ALL PRIVILEGES ON DATABASE discountbridge TO discountbridge_user;
```

**Neon option (no local install):**
1. Create account at https://neon.tech (free)
2. New project → database `discountbridge`
3. Copy connection string → update DB_URL in .env

### Step 4: Start backend

```powershell
cd backend

# Load environment variables from root .env manually, or use a tool like direnv
# PowerShell example:
$env:DB_URL = "jdbc:postgresql://localhost:5432/discountbridge"
$env:DB_USERNAME = "discountbridge_user"
$env:DB_PASSWORD = "your_password_here"
$env:JWT_SECRET = "YourSecretAtLeast64CharsLong..."
$env:CORS_ALLOWED_ORIGINS = "http://localhost:5173"

mvn spring-boot:run
```

Flyway runs migrations V1–V4 automatically on first start. Expect log lines like:
```
Flyway Community Edition ... by Redgate
Database: jdbc:postgresql://localhost:5432/discountbridge
Successfully applied 4 migrations to schema "public"
```

**Verify:** `GET http://localhost:8080/api/health`

### Step 5: Start frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## Production Deployment

### Phase 7 (not yet started). Follow these steps when ready.

### Step 1: Set up Neon (if not already done)

1. https://neon.tech → free account → new project → database `discountbridge`
2. Note the connection string.
3. JDBC URL format: `jdbc:postgresql://ep-xxx.us-east-2.aws.neon.tech/discountbridge?sslmode=require`

### Step 2: Deploy backend to Render

1. Push code to GitHub (the repository must have commits).
2. https://render.com → New → Web Service → connect GitHub repo.
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `mvn package -DskipTests`
   - **Start Command:** `java -jar target/backend-0.1.0-SNAPSHOT.jar`
   - **Runtime:** Java
4. Environment variables on Render:
   ```
   DB_URL=jdbc:postgresql://ep-xxx.neon.tech/discountbridge?sslmode=require
   DB_USERNAME=<neon_user>
   DB_PASSWORD=<neon_password>
   JWT_SECRET=<very_long_random_string>
   JWT_EXPIRATION_MS=86400000
   JWT_REFRESH_EXPIRATION_MS=604800000
   GOOGLE_CLIENT_ID=<your_google_client_id>
   RAZORPAY_KEY_ID=rzp_test_xxx
   RAZORPAY_KEY_SECRET=<secret>
   RAZORPAY_WEBHOOK_SECRET=<webhook_secret>
   CORS_ALLOWED_ORIGINS=https://discountbridge.vercel.app
   SPRING_PROFILES_ACTIVE=production
   SERVER_PORT=8080
   ```
5. Note the Render URL, e.g. `https://discountbridge-api.onrender.com`.
6. Set health check path: `/api/health`.

### Step 3: Deploy frontend to Vercel

1. https://vercel.com → New Project → import from GitHub.
2. Settings:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Environment variables on Vercel:
   ```
   VITE_API_BASE_URL=https://discountbridge-api.onrender.com/api
   VITE_WS_URL=wss://discountbridge-api.onrender.com/ws
   VITE_GOOGLE_CLIENT_ID=<your_google_client_id>
   VITE_RAZORPAY_KEY_ID=rzp_test_xxx
   VITE_APP_ENV=production
   ```
4. `frontend/vercel.json` already contains SPA rewrite rules — no extra config needed.

### Step 4: Configure Google OAuth

1. Google Cloud Console → Credentials → OAuth 2.0 Client ID → Web Application.
2. Authorized JavaScript Origins: `https://discountbridge.vercel.app`, `http://localhost:5173`.
3. Authorized Redirect URIs: same two URLs.
4. Copy Client ID → update `GOOGLE_CLIENT_ID` on Render and Vercel.

### Step 5: Configure Razorpay Webhooks

1. Razorpay Dashboard → Settings → Webhooks → Add Endpoint.
2. URL: `https://discountbridge-api.onrender.com/api/payments/webhook`
3. Events: `payment.captured`, `payment.failed`, `refund.processed`.
4. Copy Webhook Secret → update `RAZORPAY_WEBHOOK_SECRET` on Render.

### Step 6: Post-deployment verification

```
GET https://discountbridge-api.onrender.com/api/health
→ { "status": "UP" }

POST https://discountbridge-api.onrender.com/api/auth/register  (Postman)
→ 201 + tokens

Browser: https://discountbridge.vercel.app
→ Landing page loads
→ Register, complete onboarding, see dashboard
```

---

## Render Free Tier Limitations

The free tier spins down web services after 15 minutes of inactivity. The first request after spin-down takes approximately 30 seconds. For a demonstration or exam, wake the backend before starting. For production, upgrade to the Starter tier (~$7/month).

---

## Security Checklist for Production

Before going live, verify:

- [ ] `JWT_SECRET` is a truly random, unique string of at least 64 characters
- [ ] `DB_PASSWORD` is unique and strong
- [ ] No `.env` file is committed to git
- [ ] `CORS_ALLOWED_ORIGINS` is exactly the Vercel URL (not `*`)
- [ ] `RAZORPAY_WEBHOOK_SECRET` is configured and webhook verification is active
- [ ] `GOOGLE_CLIENT_ID` matches the deployed frontend URL in Google Cloud Console
- [ ] `spring.jpa.show-sql=false` and `logging.level.com.discountbridge=WARN` in production
- [ ] HTTPS enforced on both Vercel and Render (both provide this automatically)
- [ ] Sensitive user data is not logged (check `AuthService` — password hashes and tokens must not appear in logs)
