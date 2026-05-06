# Deployment Guide - Vercel

This guide covers deploying the SaaS Pro boilerplate to Vercel with all services configured.

## Prerequisites

1. **Vercel Account** - Sign up at [vercel.com](https://vercel.com)
2. **PostgreSQL Database** - Neon or Supabase recommended
3. **Upstash Redis** - For rate limiting
4. **GitHub Repository** - Your code repository

## Step 1: Database Setup

### Option A: Neon (Recommended)

1. Go to [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string
4. Format: `postgresql://user:password@ep-xxx.region.aws.neon.tech/dbname`

### Option B: Supabase

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings > Database
4. Copy the URI connection string

### Option C: Railway

1. Go to [railway.app](https://railway.app)
2. Create new PostgreSQL database
3. Copy the connection URL

## Step 2: Upstash Redis Setup

1. Go to [upstash.com](https://upstash.com)
2. Create a new Redis database
3. Copy the REST API URL and Token
4. These will be used for rate limiting

## Step 3: Generate Secrets

```bash
# Generate NextAuth secret (32+ characters)
openssl rand -base64 32

# Example output:
# xyzABC123... (copy this)
```

## Step 4: Configure Vercel

### 4.1 Import Project

1. Go to Vercel Dashboard
2. Click "Add New Project"
3. Import from GitHub
4. Select your repository

### 4.2 Environment Variables

In Vercel project settings, add these variables:

```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/dbname

# Authentication
NEXTAUTH_SECRET=your-generated-secret-here
NEXTAUTH_URL=https://your-project.vercel.app

# Application
NEXT_PUBLIC_APP_NAME=SaaS Pro
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app

# Upstash Redis
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token

# Optional: Email (Resend)
RESEND_API_KEY=re_xxxxx

# Optional: Stripe
STRIPE_SECRET_KEY=sk_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
```

### 4.3 Build Settings

Vercel auto-detects Next.js. Verify:
- **Framework Preset:** Next.js
- **Build Command:** `npm run build`
- **Output Directory:** `.next`
- **Install Command:** `npm install`

## Step 5: Database Migration

After first deployment, run migrations:

### Option A: Vercel CLI (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Link project
vercel link

# Run migration
vercel env pull  # Pull env vars locally
npm run db:push  # Or npm run db:migrate
```

### Option B: GitHub Actions

Create `.github/workflows/migrate.yml`:

```yaml
name: Database Migration

on:
  push:
    branches: [main]

jobs:
  migrate:
    runs-on: ubuntu-latest
    environment: production
    
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
      
      - run: npm ci
      
      - run: npx prisma generate
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
      
      - run: npx prisma migrate deploy
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
```

## Step 6: Deploy

```bash
# Deploy to production
vercel --prod
```

Or push to main branch if connected to Git.

## Step 7: Post-Deployment

### 7.1 Update NEXTAUTH_URL

After deployment, update NEXTAUTH_URL to your production domain:
```
NEXTAUTH_URL=https://your-domain.com
```

### 7.2 Seed Database (Optional)

```bash
# Connect to production DB
vercel env pull production

# Run seed
npm run db:seed
```

### 7.3 Verify Deployment

1. Visit your production URL
2. Test registration
3. Test login
4. Check dashboard access
5. Verify API endpoints

## Custom Domain Setup

1. Go to Vercel Project > Settings > Domains
2. Add your domain
3. Configure DNS as instructed
4. Update NEXTAUTH_URL with custom domain

## Environment-Specific Configuration

### Development (.env.local)
```bash
DATABASE_URL=postgresql://localhost:5432/dev
NEXTAUTH_URL=http://localhost:3000
```

### Preview (.env.preview)
```bash
DATABASE_URL=postgresql://.../preview
NEXTAUTH_URL=https://branch-name.vercel.app
```

### Production (.env.production)
```bash
DATABASE_URL=postgresql://.../production
NEXTAUTH_URL=https://your-domain.com
```

## Monitoring

### Vercel Analytics
Enable in project settings for:
- Web Vitals
- Speed Insights
- Analytics

### Logging
View logs in Vercel Dashboard > Deployments > Click deployment > Logs

### Errors
Check Functions logs for API errors.

## Performance Optimization

### 1. Enable Edge Functions (Optional)
For API routes that need low latency:

```ts
// In API route
export const runtime = 'edge';
```

### 2. Configure ISR
For static pages with revalidation:

```ts
// In page component
export const revalidate = 3600; // 1 hour
```

### 3. Image Optimization
Use Next.js Image component for automatic optimization.

## Security Checklist

- [ ] All environment variables set
- [ ] Database connection secured
- [ ] NEXTAUTH_SECRET is strong (32+ chars)
- [ ] HTTPS enforced (automatic on Vercel)
- [ ] Rate limiting configured
- [ ] CORS configured if needed
- [ ] Error pages customized

## Troubleshooting

### Build Fails
```bash
# Check locally first
npm run build

# Common issues:
# - TypeScript errors: npm run typecheck
# - Missing env vars: verify all are set
```

### Database Connection Error
- Verify connection string format
- Check IP allowlist (if applicable)
- Test connection locally with same URL

### Rate Limiting Not Working
- Verify Upstash credentials
- Check Redis connection in Vercel logs

## Cost Estimation

### Vercel (Hobby - Free)
- Unlimited deployments
- 100GB bandwidth/month
- Suitable for development

### Vercel (Pro - $20/month)
- Everything in Hobby
- More bandwidth
- Priority support

### Database (Neon - Free Tier)
- 0.5 GB storage
- Suitable for development

### Upstash Redis (Free Tier)
- 10,000 commands/day
- Suitable for development

**Total Monthly Cost (Development): $0**
**Total Monthly Cost (Production): ~$20-50**

## Next Steps

1. Set up custom domain
2. Configure email provider
3. Set up Stripe for payments
4. Enable Vercel Analytics
5. Set up error monitoring (Sentry)
6. Configure CI/CD pipeline
