# 🚀 Quick Start Guide - Solo Business Management System

Get your system up and running in **under 10 minutes**!

---

## 📋 Prerequisites

Before you begin, ensure you have:

- ✅ **Node.js** 18+ installed ([Download](https://nodejs.org/))
- ✅ **PostgreSQL** 14+ installed ([Download](https://www.postgresql.org/download/))
- ✅ **npm** or **yarn** package manager
- ✅ A terminal/command prompt

**Check versions:**
```bash
node --version    # Should be v18.x.x or higher
npm --version     # Should be 8.x.x or higher
psql --version    # Should be 14.x or higher
```

---

## 🎯 Step 1: Backend Setup

### 1.1 Install Dependencies
```bash
cd backend
npm install
```

**This will install:**
- Express.js (Web framework)
- Prisma (Database ORM)
- JWT & bcrypt (Authentication)
- TypeScript & all type definitions

**Expected output:** `added X packages in Ys`

---

### 1.2 Configure Environment

Create `.env` file in the `backend/` directory:

```bash
# Copy the example file
cp .env.example .env
```

**Edit `.env`** with your database credentials:

```env
# Database connection (PostgreSQL)
DATABASE_URL="postgresql://username:password@localhost:5432/solobusiness?schema=public"

# JWT Secret (change this to a random string)
JWT_SECRET="your-super-secret-jwt-key-change-me"

# Server port
PORT=3000
```

**Replace:**
- `username` → Your PostgreSQL username (default: `postgres`)
- `password` → Your PostgreSQL password
- `solobusiness` → Database name (will be created automatically)

---

### 1.3 Setup Database

```bash
# Generate Prisma client
npm run prisma:generate

# Create database and run migrations
npm run prisma:migrate

# Seed with sample data
npx prisma db seed
```

**What this does:**
1. Creates the `solobusiness` database
2. Creates 6 tables (User, Contract, Transaction, BonusRule, Settlement, Task)
3. Seeds with:
   - Admin user: `admin@solobusiness.com` / `admin123`
   - Regular user: `user@solobusiness.com` / `user123`
   - Default bonus rule
   - Sample contract with transactions

**Expected output:**
```
✔ Generated Prisma Client
✔ Database migrations complete
✔ Seeding finished
```

---

### 1.4 Start Backend Server

```bash
npm run dev
```

**Expected output:**
```
🚀 Server running on http://localhost:3000
📊 Database connected successfully
```

**Keep this terminal open!** Backend is now running.

---

## 🎨 Step 2: Frontend Setup

**Open a NEW terminal window/tab**

### 2.1 Install Dependencies
```bash
cd frontend
npm install
```

**This will install:**
- React 18
- TypeScript
- React Router
- Axios
- Vite (Build tool)

---

### 2.2 Start Frontend Dev Server

```bash
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in XX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

**Keep this terminal open too!**

---

## 🎉 Step 3: Access the Application

### 3.1 Open Browser

Navigate to: **http://localhost:5173**

You should see the **Login Page** with a gradient background.

### 3.2 Login with Demo Accounts

**Admin Account (Full Access):**
- Email: `admin@solobusiness.com`
- Password: `admin123`

**User Account (Limited Access):**
- Email: `user@solobusiness.com`
- Password: `user123`

---

## ✨ Step 4: Explore Features

### Dashboard
1. View **KPI cards** (Revenue, Costs, Profit, Tasks)
2. See **Top Contracts** by profit
3. Check **Status & Health distributions**

### Contracts
1. Click **"Contracts"** in navbar
2. View the seeded contract: **"Website Development"**
3. Click on it to see:
   - R_Base calculation
   - Four profit metrics
   - Bonus pool allocation
   - Health indicator

### Transactions
1. Click **"Transactions"** in navbar
2. Click **"+ New Transaction"** button
3. Fill out the form:
   - Select a contract
   - Choose transaction date
   - Pick transaction type (Income/Expense/Refund/Transfer)
   - Enter amount
   - Add description
4. Click **"Create Transaction"**
5. Watch metrics update automatically!

### Tasks
1. Click **"Tasks"** in navbar
2. View settlement audit tasks
3. Complete tasks to trigger contract settlement

### Settings (Admin Only)
1. Click **"Settings"** in navbar
2. View bonus rules
3. See allocation thresholds

---

## 🔧 Common Issues & Solutions

### Database Connection Error

**Problem:** `Error: Can't reach database server`

**Solutions:**
1. Make sure PostgreSQL is running:
   ```bash
   # Windows
   services.msc  # Look for "postgresql" service
   
   # Mac
   brew services list
   
   # Linux
   sudo systemctl status postgresql
   ```

2. Check your DATABASE_URL in `.env`
3. Test connection:
   ```bash
   psql -U postgres  # Should connect without error
   ```

---

### Port Already in Use

**Problem:** `Error: Port 3000/5173 already in use`

**Solution 1 - Change Port:**
```env
# In backend/.env
PORT=3001

# In frontend/vite.config.ts (line 8)
server: { port: 5174 }
```

**Solution 2 - Kill Process:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

---

### Module Not Found Errors

**Problem:** `Cannot find module 'express'` or `Cannot find module 'react'`

**Solution:**
```bash
# Re-install dependencies
rm -rf node_modules package-lock.json
npm install
```

---

### Prisma Generate Fails

**Problem:** `Prisma schema validation failed`

**Solution:**
```bash
# Reset and regenerate
npx prisma generate --force
npm run prisma:migrate
```

---

## 📊 Database Management

### View Database in Prisma Studio

```bash
cd backend
npx prisma studio
```

Opens at **http://localhost:5555** with a visual database browser.

### Reset Database (Fresh Start)

```bash
cd backend
npx prisma migrate reset  # Deletes all data!
npx prisma db seed        # Re-seed with defaults
```

⚠️ **Warning:** This deletes ALL existing data!

---

## 🏗️ Building for Production

### Backend

```bash
cd backend
npm run build     # Compiles TypeScript
npm start         # Runs production server
```

### Frontend

```bash
cd frontend
npm run build     # Creates optimized bundle in dist/
npm run preview   # Preview production build
```

For actual deployment, serve the `frontend/dist/` folder with any static hosting (Vercel, Netlify, etc.) and deploy the backend to a Node.js host (Heroku, Railway, DigitalOcean, etc.).

---

## 🎯 Next Steps

Now that you're up and running:

1. **Explore All Features**
   - Create more contracts
   - Add transactions
   - Try different transaction types
   - Test settlement locking

2. **Customize**
   - Change bonus rules in Settings
   - Adjust color theme in `frontend/src/index.css`
   - Add your company logo

3. **Learn More**
   - Read [`README.md`](./README.md) for architecture details
   - Check [`STATUS.md`](./STATUS.md) for feature overview
   - Review [`walkthrough.md`](./walkthrough.md) for usage guide

---

## 💡 Pro Tips

### Keyboard Shortcuts in Browser

- `Ctrl/Cmd + Shift + I` - Open DevTools (check Network/Console for errors)
- `Ctrl/Cmd + R` - Refresh page
- `F12` - Toggle DevTools

### Useful Commands

```bash
# See all running processes
npm run dev          # Start dev server

# Database operations
npx prisma studio    # Visual database browser
npx prisma db push   # Quick schema updates (dev only)

# Code formatting
npm run format       # Format code (if configured)
```

### Development Workflow

1. Backend changes → Auto-restart (nodemon)
2. Frontend changes → Auto-reload (HMR)
3. Database changes → Run `prisma migrate dev`
4. New dependencies → Re-run `npm install`

---

## 🆘 Need Help?

1. **Check Logs**
   - Backend: Terminal running `npm run dev` (backend)
   - Frontend: Terminal running `npm run dev` (frontend)
   - Browser Console: F12 → Console tab

2. **Common Error Patterns**
   - `ECONNREFUSED` → Backend not running
   - `404 Not Found` → Wrong API URL or route
   - `401 Unauthorized` → Token expired, re-login
   - `500 Server Error` → Check backend logs

3. **Documentation**
   - [`README.md`](./README.md) - Full documentation
   - [`STATUS.md`](./STATUS.md) - Feature list
   - [Prisma Docs](https://www.prisma.io/docs/) - Database help
   - [React Docs](https://react.dev/) - Frontend help

---

## ✅ Success Checklist

- [ ] Backend server running on http://localhost:3000
- [ ] Frontend app accessible at http://localhost:5173
- [ ] Successfully logged in as admin
- [ ] Dashboard loads with KPI cards
- [ ] Can view contracts list
- [ ] Can create new transaction
- [ ] Metrics update after transaction

**All checked?** 🎉 **You're ready to go!**

---

*Happy managing! 🚀 Built with Node.js, React, TypeScript, PostgreSQL, and Prisma*
