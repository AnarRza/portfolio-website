# Portfolio Website

Full-stack portfolio website built with Next.js 14 App Router, TypeScript, Tailwind CSS, PostgreSQL (Prisma), and iron-session auth.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Framer Motion
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: iron-session (encrypted cookie sessions)
- **Email**: Resend
- **File Storage**: Supabase Storage
- **i18n**: next-intl (az / en / ru)

---

## Quick Start

### 1. Clone & install

```bash
git clone <repo-url>
cd portfolio-website
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your values (see [Environment Variables](#environment-variables) below).

### 3. Database setup

```bash
# Start PostgreSQL (or use docker-compose — see below)
npx prisma migrate deploy
npm run seed
```

### 4. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Admin panel: [http://localhost:3000/az/admin](http://localhost:3000/az/admin)

---

## Docker Compose

```bash
# Copy and edit env
cp .env.example .env

# Build and start
docker-compose up -d

# First-time DB seed (after containers start)
docker-compose exec app npm run seed
```

Stop: `docker-compose down`  
Stop and remove volumes: `docker-compose down -v`

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run seed` | Seed database with demo data |
| `npx prisma migrate dev` | Create & apply a new migration |
| `npx prisma migrate deploy` | Apply migrations (production) |
| `npx prisma studio` | Open Prisma Studio (DB GUI) |
| `npx tsc --noEmit` | Type-check without emitting |

---

## Environment Variables

Create a `.env` file in the project root. All variables marked **required** must be set before the app starts.

### Required

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/portfolio_db` |
| `SESSION_SECRET` | iron-session encryption key — min 32 chars | `openssl rand -hex 32` |
| `ADMIN_USERNAME` | Admin panel login username | `admin` |
| `ADMIN_PASSWORD` | Admin panel login password (hashed by seed) | `supersecret123` |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (no trailing slash) | `https://yourdomain.com` |
| `REVALIDATE_SECRET` | On-demand ISR revalidation secret — min 32 chars | `openssl rand -hex 32` |

### Email (Resend)

| Variable | Description |
|----------|-------------|
| `RESEND_API_KEY` | Resend API key (`re_...`) |
| `RESEND_FROM_EMAIL` | From address (must be verified in Resend) |
| `CONTACT_NOTIFY_EMAIL` | Where contact form emails are sent |
| `TESTIMONIAL_NOTIFY_EMAIL` | Where new testimonial notifications are sent |
| `NEWSLETTER_FROM_EMAIL` | Newsletter from address |
| `RESEND_WEBHOOK_SECRET` | Resend webhook signing secret (`whsec_...`) |
| `NEWSLETTER_CONFIRM_EXPIRES_HOURS` | Opt-in token lifetime in hours (default: 24) |

### File Storage (Supabase)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |

### reCAPTCHA (optional)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | reCAPTCHA v3 site key |
| `RECAPTCHA_SECRET_KEY` | reCAPTCHA v3 secret key |

---

## Project Structure

```
app/
  [locale]/           # Localised public pages (az, en, ru)
    admin/            # Admin dashboard (auth-gated)
  api/
    admin/            # Admin API routes (auth-gated)
    contact/          # Public contact form
    newsletter/       # Public newsletter endpoints
components/
  admin/              # Admin-specific components
  layout/             # Header, Footer, AdminLayout
  seo/                # JSON-LD, meta tags
  ui/                 # Reusable UI components
lib/
  audit/              # Audit log helpers
  auth/               # iron-session, middleware, rate limits
  db/                 # Prisma client singleton
  email/              # Resend client + email templates
  repositories/       # Prisma repository layer
  services/           # Business logic layer
  utils/              # Shared utilities (html-escape, etc.)
  validations/        # Zod schemas
prisma/
  schema.prisma       # Database schema
  migrations/         # Versioned migrations
  seed.ts             # Demo data seed
```

---

## Security

- **Admin routes** protected by iron-session middleware — no client-side-only guard
- **Login lockout**: 5 failed attempts → 15-minute block (per IP, in-memory)
- **Contact rate limit**: max 3 submissions/IP/hour
- **Security headers**: CSP, HSTS, X-Frame-Options, X-Content-Type-Options
- **XSS**: all email templates use `escHtml`/`escAttr` from `lib/utils/html-escape`
- **Input validation**: Zod schemas on all API endpoints
- **Honeypot + timing check** on contact form

---

## Admin Panel Routes

| Path | Description |
|------|-------------|
| `/[locale]/admin` | Dashboard |
| `/[locale]/admin/hero` | Hero section editor |
| `/[locale]/admin/about` | About page editor |
| `/[locale]/admin/experience` | Work experience CRUD |
| `/[locale]/admin/education` | Education CRUD |
| `/[locale]/admin/skills` | Skills manager |
| `/[locale]/admin/case-studies` | Projects manager |
| `/[locale]/admin/blog` | Blog post editor |
| `/[locale]/admin/testimonials` | Testimonials manager |
| `/[locale]/admin/leads` | Contact messages inbox |
| `/[locale]/admin/newsletter` | Newsletter subscribers & campaigns |
| `/[locale]/admin/media` | Media library |
| `/[locale]/admin/seo` | SEO meta manager |
| `/[locale]/admin/navbar` | Navigation editor |
| `/[locale]/admin/settings` | Site settings |
| `/[locale]/admin/audit-log` | Admin action audit log |
