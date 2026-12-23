# DiscountBridge

> **Share Your Benefits, Save Together**

DiscountBridge connects customers who want to use bank-specific credit card discounts on Amazon, Flipkart, and Myntra with cardholders who are willing to share those benefits in exchange for a commission.

**B.Tech CSE Final Year Project** — JNTUA College of Engineering, Pulivendula  
**Team:** M. Abhinav · S. Saiteja · Zishan Md · Y. Naga Jyothi · S. Ruksana  
**GitHub:** https://github.com/MedaAbhinav/DiscountBridge

---

## Current Status

**Phase 1 (Foundation & Auth)**, **Phase 2 (Card Management & Discovery)**, and **Phase 3 (Requests, Smart Matching, Atomic Allocation & Notifications)** are code-complete and verified with automated H2/MockMvc integration tests (15/15 passing, including concurrent accept race testing) and a passing frontend production build (`tsc` + `vite build`).  
**Live PostgreSQL runtime has not been tested yet** because `.env` / PostgreSQL credentials have not been configured on this machine. Configure `.env` and verify Flyway `V1`–`V7` + live startup before production deployment.

See [HANDOVER.md](HANDOVER.md) for the exact current state and what to do next.  
See [NEXT_DEVELOPER_PROMPT.md](NEXT_DEVELOPER_PROMPT.md) for a copy-paste continuation prompt for any AI coding tool.

---

## Quick Start

### Prerequisites

| Tool | Required version |
|------|-----------------|
| Node.js | 18 or later |
| Java | 21, 22, or 24 |
| Maven | 3.9.x (or use the portable `mvnw` / `mvnw.cmd`) |
| PostgreSQL | 14 or later (local or Neon) |

### 1. Clone

```bash
git clone https://github.com/MedaAbhinav/DiscountBridge.git
cd DiscountBridge
```

### 2. Configure environment

```bash
# Root .env — read by backend via environment variables
cp .env.example .env

# Frontend .env
cp frontend/.env.example frontend/.env
```

Minimum values required in root `.env`:
```
DB_URL=jdbc:postgresql://localhost:5432/discountbridge
DB_USERNAME=discountbridge_user
DB_PASSWORD=your_password
JWT_SECRET=at_least_64_characters_of_random_text_here
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

### 3. Create the PostgreSQL database

```sql
CREATE DATABASE discountbridge;
CREATE USER discountbridge_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE discountbridge TO discountbridge_user;
```

Alternatively, create a free [Neon](https://neon.tech) project and use its connection string.

### 4. Start the backend

```powershell
cd backend

# Set environment variables (PowerShell)
$env:DB_URL = "jdbc:postgresql://localhost:5432/discountbridge"
$env:DB_USERNAME = "discountbridge_user"
$env:DB_PASSWORD = "your_password"
$env:JWT_SECRET = "YourSecretAtLeast64CharsLong..."
$env:CORS_ALLOWED_ORIGINS = "http://localhost:5173"

# If Maven is on your PATH:
mvn spring-boot:run

# If Maven is not on PATH, fix mvnw.cmd first (see HANDOVER.md), then:
.\mvnw.cmd spring-boot:run
```

Flyway will automatically create all tables on first startup.

**Verify:** `GET http://localhost:8080/api/health` → `{ "status": "UP" }`

### 5. Start the frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## Project Structure

```
DiscountBridge/
├── frontend/              React 18 + TypeScript + Vite + Tailwind CSS
├── backend/               Java 22 + Spring Boot 3.3 + Spring Security + JPA
├── database/              Reserved for standalone SQL scripts and seed data
├── docs/                  Reserved for architecture diagrams
├── .kiro/specs/           Kiro AI specification files (requirements, design, tasks)
├── .env.example           Root environment variable template
├── .gitignore
├── README.md
├── PROJECT_REQUIREMENTS.md
├── PROGRESS.md            Current implementation status
├── HANDOVER.md            State + next developer instructions
├── NEXT_DEVELOPER_PROMPT.md  Copy-paste prompt for the next AI coding session
├── DATABASE.md            Schema documentation
├── API.md                 REST API reference
├── TESTING.md             Test plan and results
└── DEPLOYMENT.md          Deployment guide (Vercel + Render + Neon)
```

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite 5, Tailwind CSS 3, React Router 6, Axios, Lucide React |
| Backend | Java 22, Spring Boot 3.3.6, Spring Security 6, Spring Data JPA, Spring WebSocket |
| Database | PostgreSQL 14+, Flyway migrations |
| Authentication | JWT (JJWT 0.12.5), Google OAuth 2.0 |
| Payments | Razorpay Test Mode (Phase 4) |
| Deployment | Vercel (frontend), Render (backend), Neon (database) |

---

## Known Issues Before Starting

1. `npm audit` reports 10 vulnerabilities (8 moderate, 1 high, 1 critical) in dependencies requiring major-version upgrades (`--force`, deferred to Phase 6 hardening). See [HANDOVER.md](HANDOVER.md) for assessment.
2. PostgreSQL/Neon has not yet been configured; live Flyway `V1`–`V7` migration execution and PostgreSQL startup are unverified (all Phase 1–3 endpoints are verified against H2 via `AuthIntegrationTest`, `CardIntegrationTest`, and `RequestAndMatchingIntegrationTest`).
3. Google OAuth (`GoogleIdTokenVerifier` + `@react-oauth/google`) and SMTP (`EmailService`) are wired in code and fall back gracefully in dev until `GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID` / `MAIL_*` are configured.

---

## License

Educational project. Not for commercial use.
