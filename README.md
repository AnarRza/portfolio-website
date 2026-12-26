# portfolio-website

[![CI](https://github.com/AnarRza/portfolio-website/actions/workflows/ci.yml/badge.svg)](https://github.com/AnarRza/portfolio-website/actions/workflows/ci.yml)

My personal site with its own admin panel. Next.js 14 (App Router), PostgreSQL through Prisma, Tailwind. The site is in Azerbaijani, English and Russian.

Most of the public pages (hero, services, projects, case studies, blog, FAQ, pricing, testimonials) are edited from the admin panel, not in code.

## Admin panel

- Blog editor built on TipTap: tables, code blocks, images, YouTube embeds
- Projects, case studies, services, testimonials, client logos
- Leads from the contact form, with a few CRM fields
- Newsletter with email confirmation
- SEO settings
- CV builder with PDF export
- Analytics and an audit log
- Login with TOTP 2FA, password reset and invite links

Emails go through Resend. The contact form is protected with reCAPTCHA.

## Running locally

Needs Node 18+ and a PostgreSQL database.

    npm install
    cp .env.example .env
    npx prisma migrate deploy
    npm run bootstrap:admin
    npm run dev

Fill in `.env` before running the migrations. `docker compose up` starts the app together with Postgres.

## Tests

    npm run test:run

Vitest, Testing Library and MSW.
