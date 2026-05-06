# SaaS Pro - Production-Ready SaaS Boilerplate

A secure, scalable, multi-tenant SaaS boilerplate built with Next.js 14, TypeScript, Prisma, and NextAuth.

## 🚀 Features

### Security (OWASP Top 10 Compliant)
- ✅ Secure authentication with bcrypt password hashing
- ✅ JWT with refresh token rotation
- ✅ HTTP-only cookies
- ✅ CSRF protection
- ✅ Rate limiting (Upstash Redis)
- ✅ Input validation (Zod)
- ✅ Role-based access control (RBAC)
- ✅ SQL injection prevention (Prisma)
- ✅ XSS protection
- ✅ CSP headers
- ✅ Secure headers (HSTS, X-Frame-Options, etc.)
- ✅ Audit logging

### Multi-Tenant Architecture
- ✅ Organization/tenant management
- ✅ Tenant isolation at database level
- ✅ Per-tenant settings and customization
- ✅ Subscription-ready structure

### Core Features
- ✅ User authentication (register, login, logout)
- ✅ Password reset flow
- ✅ User management (CRUD)
- ✅ Product/service management
- ✅ API key management
- ✅ Audit logs
- ✅ Admin dashboard
- ✅ User dashboard
- ✅ Dark mode support
- ✅ Responsive design

## 📁 Project Structure

```
src/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   │   ├── auth/             # Authentication endpoints
│   │   ├── products/         # Product endpoints
│   │   └── users/            # User endpoints
│   ├── auth/                 # Auth pages
│   │   ├── login/
│   │   ├── register/
│   │   └── error/
│   ├── dashboard/            # Protected dashboard pages
│   └── layout.tsx            # Root layout
├── components/               # React components
│   ├── ui/                   # Base UI components
│   ├── dashboard-nav.tsx
│   └── dashboard-header.tsx
├── lib/                      # Core utilities
│   ├── prisma.ts             # Prisma client
│   ├── auth.ts               # NextAuth config
│   ├── validations.ts        # Zod schemas
│   ├── rate-limit.ts         # Rate limiting
│   ├── api-response.ts       # API response helpers
│   └── utils.ts              # General utilities
├── services/                 # Business logic
│   ├── auth.service.ts
│   ├── user.service.ts
│   ├── product.service.ts
│   ├── audit-log.service.ts
│   └── api-key.service.ts
├── middlewares/              # Middleware functions
│   ├── auth.ts
│   └── rate-limit.ts
└── utils/                    # Helper utilities
    └── auth-helpers.ts

prisma/
├── schema.prisma             # Database schema
└── seed.ts                   # Database seeding
```

## 🛠️ Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Styling:** Tailwind CSS, ShadCN UI components
- **Backend:** Next.js API Routes, Server Actions
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** NextAuth.js with JWT
- **Caching/Rate Limiting:** Upstash Redis
- **Deployment:** Vercel

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL database (Neon, Supabase, or self-hosted)
- Upstash Redis account (free tier available)
- Vercel account (for deployment)

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <your-repo>
cd saas-boilerplate-pro
npm install
```

### 2. Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Generate NextAuth secret
openssl rand -base64 32
# Add to .env as NEXTAUTH_SECRET
```

### 3. Database Setup

```bash
# Set your DATABASE_URL in .env
# Example (Neon):
# DATABASE_URL="postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/dbname"

# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed database (optional)
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

### 5. Demo Credentials

After seeding:
- **Admin:** admin@example.com / Demo123!
- **User:** user@example.com / Demo123!

## 📖 API Documentation

### Authentication

#### POST /api/auth/register
Register a new user with tenant.

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "tenantName": "Acme Inc",
  "slug": "acme-inc"
}
```

#### POST /api/auth/signin
Sign in with credentials.

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

### Products

#### GET /api/products
List all products for tenant.

Query params: `page`, `limit`, `sortBy`, `sortOrder`

#### POST /api/products
Create a new product.

```json
{
  "name": "Pro Plan",
  "description": "Premium features",
  "price": 29.99,
  "currency": "USD",
  "status": "ACTIVE"
}
```

#### GET /api/products/:id
Get product by ID.

#### PUT /api/products/:id
Update product.

#### DELETE /api/products/:id
Soft delete product.

### Users

#### GET /api/users
List all users in tenant.

#### POST /api/users
Create new user.

```json
{
  "email": "newuser@example.com",
  "password": "SecurePass123!",
  "firstName": "Jane",
  "role": "USER"
}
```

## 🔐 Security Features

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

### Rate Limiting
- Auth endpoints: 5 requests/minute
- API endpoints: 100 requests/minute
- Password reset: 3 requests/hour

### Headers
All responses include security headers:
- Strict-Transport-Security
- X-Frame-Options
- X-Content-Type-Options
- Content-Security-Policy
- Referrer-Policy

## 🗄️ Database Schema

### Core Models

**Tenant** - Organization/entity
- id, name, slug, status, plan, settings

**User** - User account
- id, email, passwordHash, role, status, tenantId

**Product** - Sellable product/service
- id, name, description, price, tenantId

**Subscription** - Tenant subscription
- id, tenantId, status, plan, stripeCustomerId

**ApiKey** - API access tokens
- id, name, key, permissions, tenantId

**AuditLog** - Activity tracking
- id, action, entity, userId, tenantId

## 🌐 Deployment (Vercel)

### 1. Connect Repository

1. Push code to GitHub
2. Import project in Vercel
3. Configure build settings (auto-detected)

### 2. Environment Variables

Set in Vercel dashboard:
```
DATABASE_URL=your-postgresql-url
NEXTAUTH_SECRET=your-secret
NEXTAUTH_URL=https://your-domain.com
UPSTASH_REDIS_REST_URL=your-redis-url
UPSTASH_REDIS_REST_TOKEN=your-redis-token
```

### 3. Deploy

```bash
vercel deploy --prod
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run with UI
npm run test:ui

# Type check
npm run typecheck

# Lint
npm run lint
```

## 📄 License

MIT License - See LICENSE file for details.

## 💼 Commercial Use

This boilerplate is designed for commercial use. You can:
- Sell the source code to clients
- Use it as a base for SaaS products
- Customize and resell as a service

## 🤝 Support

For issues and feature requests, please open an issue on GitHub.

## 📧 Contact

For commercial inquiries: contact@saaspro.com
