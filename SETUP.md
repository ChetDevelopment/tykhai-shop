# Setup Guide - SaaS Pro

Complete step-by-step setup instructions for SaaS Pro boilerplate.

## 📋 Prerequisites

Before starting, ensure you have:

- **Node.js 18+** - [Download](https://nodejs.org)
- **npm** or **yarn** - Package manager
- **PostgreSQL database** - Neon, Supabase, or local
- **Git** - Version control

## 🚀 Quick Start (5 minutes)

### Step 1: Clone Repository

```bash
git clone <your-repository-url>
cd saas-boilerplate-pro
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Set Up Environment Variables

```bash
# Copy the example env file
cp .env.example .env

# Generate NextAuth secret
openssl rand -base64 32
# Add the output to .env as NEXTAUTH_SECRET
```

Edit `.env` with your values:

```bash
# Database (use Neon, Supabase, or local PostgreSQL)
DATABASE_URL="postgresql://user:password@localhost:5432/saas_pro"

# Authentication
NEXTAUTH_SECRET="your-generated-secret-here-min-32-chars"
NEXTAUTH_URL="http://localhost:3000"

# Application
NEXT_PUBLIC_APP_NAME="SaaS Pro"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Upstash Redis (get from upstash.com - free tier available)
UPSTASH_REDIS_REST_URL="https://your-redis.upstash.io"
UPSTASH_REDIS_REST_TOKEN="your-redis-token"
```

### Step 4: Set Up Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed database with demo data
npm run db:seed
```

### Step 5: Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### Step 6: Test Login

Use demo credentials:
- **Email:** admin@example.com
- **Password:** Demo123!

---

## 📁 Project Structure Overview

```
saas-boilerplate-pro/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seeding
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── api/           # API routes
│   │   ├── auth/          # Auth pages
│   │   ├── dashboard/     # Protected pages
│   │   ├── layout.tsx     # Root layout
│   │   └── page.tsx       # Landing page
│   ├── components/        # React components
│   │   ├── ui/            # Base components
│   │   └── ...
│   ├── lib/               # Core utilities
│   │   ├── prisma.ts      # Database client
│   │   ├── auth.ts        # NextAuth config
│   │   └── ...
│   ├── services/          # Business logic
│   ├── middlewares/       # Middleware
│   └── utils/             # Helpers
├── .env.example           # Environment template
├── package.json           # Dependencies
├── tailwind.config.js     # Tailwind config
└── tsconfig.json          # TypeScript config
```

---

## 🗄️ Database Setup Options

### Option 1: Neon (Recommended for Production)

1. Visit [neon.tech](https://neon.tech)
2. Sign up for free account
3. Create new project
4. Copy connection string
5. Add to `.env` as `DATABASE_URL`

### Option 2: Supabase

1. Visit [supabase.com](https://supabase.com)
2. Create new project
3. Go to Settings > Database
4. Copy URI connection string
5. Add to `.env`

### Option 3: Local PostgreSQL

```bash
# Install PostgreSQL (macOS)
brew install postgresql

# Start PostgreSQL
brew services start postgresql

# Create database
createdb saas_pro

# Connection string
DATABASE_URL="postgresql://localhost:5432/saas_pro"
```

### Option 4: Docker

```bash
# Run PostgreSQL with Docker
docker run -d \
  --name saas-pro-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=saas_pro \
  -p 5432:5432 \
  postgres:15

# Connection string
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/saas_pro"
```

---

## 🔑 Upstash Redis Setup

Required for rate limiting:

1. Visit [upstash.com](https://upstash.com)
2. Sign up for free account
3. Create new Redis database
4. Copy REST API URL and Token
5. Add to `.env`:
   ```bash
   UPSTASH_REDIS_REST_URL="https://xxx.upstash.io"
   UPSTASH_REDIS_REST_TOKEN="xxx"
   ```

---

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Run Tests with UI

```bash
npm run test:ui
```

### Type Check

```bash
npm run typecheck
```

### Lint

```bash
npm run lint
```

---

## 🔧 Available Scripts

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to database
npm run db:migrate       # Run migrations
npm run db:studio        # Open Prisma Studio
npm run db:seed          # Seed database

# Quality
npm run lint             # Run ESLint
npm run typecheck        # Type check
npm test                 # Run tests
```

---

## 🌐 Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Set environment variables
4. Deploy

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

### Environment Variables for Production

```bash
DATABASE_URL=your-production-db-url
NEXTAUTH_SECRET=your-production-secret
NEXTAUTH_URL=https://your-domain.com
UPSTASH_REDIS_REST_URL=your-production-redis
UPSTASH_REDIS_REST_TOKEN=your-production-token
```

---

## 🔐 Security Configuration

### Required Security Settings

1. **NEXTAUTH_SECRET** - Generate strong random string (32+ chars)
   ```bash
   openssl rand -base64 32
   ```

2. **HTTPS** - Enforced in production (automatic on Vercel)

3. **Rate Limiting** - Configured via Upstash Redis

4. **Database Security** - Use connection pooling and SSL

### Optional Security Enhancements

1. Enable 2FA/MFA
2. Add CAPTCHA to registration
3. Implement IP allowlisting
4. Set up WAF (Cloudflare)

---

## 🎨 Customization

### Branding

Edit `src/app/layout.tsx`:
```typescript
export const metadata: Metadata = {
  title: "Your App Name",
  description: "Your app description",
};
```

### Theme Colors

Edit `src/app/globals.css`:
```css
:root {
  --primary: 221.2 83.2% 53.3%;  /* Change this */
  /* ... other colors */
}
```

### Add New Features

1. Add database models to `prisma/schema.prisma`
2. Run `npm run db:generate`
3. Create service in `src/services/`
4. Create API routes in `src/app/api/`
5. Create UI components

---

## 📦 Adding Dependencies

```bash
# Add new package
npm install package-name

# Add dev dependency
npm install -D dev-package-name
```

---

## 🐛 Troubleshooting

### Database Connection Error

```bash
# Verify connection string
echo $DATABASE_URL

# Test connection
npx prisma db pull
```

### Module Not Found

```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
```

### Prisma Client Errors

```bash
# Regenerate client
npm run db:generate
```

### Port Already in Use

```bash
# Kill process on port 3000 (macOS)
lsof -ti:3000 | xargs kill

# Or use different port
PORT=3001 npm run dev
```

---

## 📚 Learning Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [NextAuth.js Documentation](https://next-auth.js.org)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [ShadCN UI](https://ui.shadcn.com)
- [Zod Documentation](https://zod.dev)

---

## 🤝 Getting Help

1. Check documentation files (README.md, API.md, SECURITY.md)
2. Review existing issues on GitHub
3. Create a new issue with detailed description

---

## ✅ Setup Checklist

- [ ] Node.js 18+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created from `.env.example`
- [ ] `NEXTAUTH_SECRET` generated
- [ ] Database URL configured
- [ ] Upstash Redis configured
- [ ] Database schema pushed (`npm run db:push`)
- [ ] Database seeded (`npm run db:seed`)
- [ ] Development server running (`npm run dev`)
- [ ] Can login with demo credentials
- [ ] Can access dashboard

---

## 🎯 Next Steps

After setup:

1. **Customize branding** - Logo, colors, name
2. **Configure email** - Set up Resend/SendGrid
3. **Set up Stripe** - For payments (optional)
4. **Deploy to production** - Vercel recommended
5. **Set up monitoring** - Sentry, Vercel Analytics
6. **Configure domain** - Custom domain setup

---

## 📞 Support

For commercial support and customization services, contact: support@saaspro.com
