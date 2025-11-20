# 🌐 Deployment Guide - Solo Business Management System

Deploy your system to production in the cloud!

---

## 🎯 Deployment Options

### Option 1: Simple All-in-One (Recommended for Beginners)
- **Railway.app** or **Render.com** - Deploy both backend + database together
- **Pros:** Easy, one-click deploy, free tier available
- **Cons:** May sleep on free tier

### Option 2: Separate Services (Recommended for Production)
- **Backend:** Railway, Render, Heroku, or DigitalOcean
- **Frontend:** Vercel, Netlify, or Cloudflare Pages
- **Database:** Railway PostgreSQL, Supabase, or AWS RDS
- **Pros:** Better performance, scalability
- **Cons:** More setup required

---

## 🚀 Quick Deploy with Railway (Easiest)

### Prerequisites
- GitHub account
- Railway account (free at [railway.app](https://railway.app))

### Step 1: Prepare Repository

1. **Initialize Git** (if not already):
```bash
git init
git add .
git commit -m "Initial commit - Solo Business System"
```

2. **Push to GitHub**:
```bash
# Create new repo on GitHub, then:
git remote add origin https://github.com/yourusername/solo-business.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy Backend + Database

1. Go to [railway.app](https://railway.app)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your repository
5. Click **"Add PostgreSQL"** (creates database automatically)
6. In your backend service settings:
   - Set **Root Directory:** `backend`
   - Add environment variables:
```env
DATABASE_URL=${{Postgres.DATABASE_URL}}
JWT_SECRET=your-super-secret-key-here
PORT=3000
```
7. Click **"Deploy"**

### Step 3: Run Migrations

After first deploy, run in Railway's terminal:
```bash
npx prisma migrate deploy
npx prisma db seed
```

### Step 4: Deploy Frontend

1. Go to [vercel.com](https://vercel.com)
2. Click **"New Project"**
3. Import your GitHub repository
4. Configure:
   - **Framework:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variable:** `VITE_API_URL=https://your-backend-url.railway.app`
5. Click **"Deploy"**

### Step 5: Update Frontend API URL

In `frontend/src/services/api.ts`, update:
```typescript
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
```

Done! Your app is live at `https://your-app.vercel.app` 🎉

---

## 🔧 Production Environment Variables

### Backend (.env)
```env
# Database
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public"

# JWT Secret (use a strong random string!)
JWT_SECRET="opensslrand-base64-32-or-similar-strong-token"

# Server
PORT=3000
NODE_ENV=production

# CORS (your frontend domain)
CORS_ORIGIN="https://your-frontend.vercel.app"
```

### Frontend (.env.production)
```env
VITE_API_URL=https://your-backend.railway.app
```

---

## 🔒 Security Checklist

Before going live:

- [ ] Change default JWT_SECRET to a strong random value
- [ ] Update default admin password after first login
- [ ] Enable CORS only for your frontend domain
- [ ] Use HTTPS for both frontend and backend
- [ ] Set up database backups
- [ ] Enable PostgreSQL SSL connections
- [ ] Review and remove any console.log statements
- [ ] Set up error monitoring (Sentry, LogRocket, etc.)

---

## 📊 Database Backups

### Railway PostgreSQL
```bash
# Export database
railway run npx prisma db pull
railway run pg_dump $DATABASE_URL > backup.sql

# Restore database
railway run psql $DATABASE_URL < backup.sql
```

### Manual Backups (Recommended)
Set up automated daily backups using Railway's backup feature or cron jobs.

---

## ⚡ Performance Optimization

### Backend

1. **Enable Compression:**
```typescript
// In backend/src/server.ts
import compression from 'compression';
app.use(compression());
```

2. **Add Redis Caching** (optional):
```bash
npm install redis
```

3. **Database Indexes** (already included in schema)

### Frontend

1. **Code Splitting** (automatic with Vite)
2. **Image Optimization** (use WebP format)
3. **CDN** (Vercel includes this)

---

## 📈 Monitoring

### Free Tools

- **Railway Logs** - View backend logs in dashboard
- **Vercel Analytics** - Track frontend performance
- **Sentry** - Error tracking (free tier)
- **UptimeRobot** - Uptime monitoring

---

## 🔄 CI/CD (Continuous Deployment)

Both Railway and Vercel support automatic deployments:

1. **Push to GitHub** → Automatically deploys
2. **Pull Request** → Creates preview deployment
3. **Merge to main** → Deploys to production

---

## 💰 Cost Estimates

### Free Tier (Good for testing)
- **Railway:** $5/month free credit
- **Vercel:** Unlimited deployments
- **Total:** ~$0-5/month

### Production Tier (Recommended)
- **Railway Backend:** ~$10-20/month
- **Railway PostgreSQL:** ~$10/month
- **Vercel Pro:** ~$20/month (optional)
- **Total:** ~$20-50/month

---

## 🆘 Troubleshooting

### Database Connection Issues
```bash
# Test connection
railway run npx prisma studio
```

### Build Failures
Check logs in Railway/Vercel dashboard for specific errors.

### CORS Errors
Make sure CORS_ORIGIN in backend matches your frontend URL exactly.

---

**Your Solo Business System is now live! 🚀**
