# Quick Setup Guide

## ⚡ Fast Setup (Choose One Option)

### Option 1: Use Neon (Recommended - Free PostgreSQL)

1. **Get Database URL:**
   - Go to https://neon.tech
   - Sign up (free)
   - Create a new project
   - Copy the connection string

2. **Update .env:**
   ```bash
   # Open .env file and replace DATABASE_URL with your Neon URL
   DATABASE_URL="postgresql://xxx:yyy@ep-xxx.us-east-2.aws.neon.tech/dbname"
   ```

3. **Setup Database:**
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

4. **Run:**
   ```bash
   npm run dev
   ```

5. **Login:**
   - Go to http://localhost:3000
   - Email: admin@example.com
   - Password: Demo123!

### Option 2: Use Supabase (Free PostgreSQL)

1. **Get Database URL:**
   - Go to https://supabase.com
   - Sign up (free)
   - Create a new project
   - Go to Settings > Database
   - Copy the URI connection string

2. **Follow steps 2-5 from Option 1**

### Option 3: Local PostgreSQL

1. **Install PostgreSQL** (if not installed)
2. **Create database:**
   ```sql
   CREATE DATABASE saas_pro;
   ```
3. **Update .env:**
   ```bash
   DATABASE_URL="postgresql://postgres:password@localhost:5432/saas_pro"
   ```
4. **Follow steps 3-5 from Option 1**

## 📝 Important Notes

- **NEXTAUTH_SECRET** is already generated in your .env
- **Upstash Redis** is optional for local development (rate limiting will use memory fallback)
- The app will run on http://localhost:3000

## 🐛 Troubleshooting

### "Database connection error"
- Check your DATABASE_URL is correct
- Make sure your database is accessible
- Check firewall settings

### "Prisma generate failed"
- Delete node_modules and run `npm install` again
- Make sure .env file exists with DATABASE_URL

### "Port 3000 in use"
```bash
# Windows - kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

## 📞 Need Help?

1. Check SETUP.md for detailed instructions
2. Check DEPLOYMENT.md for deployment guide
3. Check API.md for API documentation

---

**Ready to go? Just set your DATABASE_URL and run `npm run dev`!**
