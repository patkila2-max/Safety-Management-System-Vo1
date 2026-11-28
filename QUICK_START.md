# SafetyMS — Quick Start Guide

## ⚡ 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Create `.env` file in project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

**How to get these values:**
1. Go to https://app.supabase.com
2. Create new project or select existing
3. Click Settings (bottom left)
4. Go to API tab
5. Copy "Project URL" → `VITE_SUPABASE_URL`
6. Copy "anon public" key → `VITE_SUPABASE_ANON_KEY`

### 3. Start Development Server
```bash
npm run dev
```

Output:
```
  VITE v5.4.8  ready in 345 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### 4. Open in Browser
Visit http://localhost:5173

You should see:
- **Loading screen** (3 seconds max)
- **Then:** Login page

---

## 🔑 First-Time Login

### Option A: Sign Up (Recommended for Testing)
1. Click "Don't have an account? Sign up"
2. Enter email: `test@example.com`
3. Enter password: `Test123456` (minimum 6 chars)
4. Enter name: `Test User`
5. Click "Create Account"
6. Complete profile setup (optional)
7. **Dashboard loads!**

### Option B: Use Demo Account
If you set up demo auth in Supabase:
1. Email: `demo@safety.local`
2. Password: `demo123456`

---

## 🏠 What You See

### Dashboard
- Real-time KPI cards
- Incident trends chart
- Department performance
- Risk matrix

### Navigation (Left Sidebar)
- 12 safety modules
- Collapse/expand toggle
- Clean dark theme

### Top Right Menu
- Current date
- Notifications bell
- Settings
- User profile dropdown
- Logout button

---

## 📊 Demo Data

All 12 modules have demo data pre-seeded:
- 30+ incidents
- 12+ hazards
- 8+ permits
- 6+ audits
- 4+ contractors
- 10+ training records
- 12+ PPE items
- And more...

Navigate modules to see data immediately!

---

## ⚠️ If You See Blue Loading Screen

### Fix 1: Check Console (F12)
Press F12 → Console tab → Look for red errors

If you see:
```
VITE_SUPABASE_URL is not defined
```
→ **Fix:** Add `.env` file (see step 2 above)

### Fix 2: Verify Supabase Connection
In console, run:
```javascript
console.log(import.meta.env.VITE_SUPABASE_URL)
```

Should show: `https://xxxxx.supabase.co` (not undefined)

### Fix 3: Hard Refresh
```
Windows: Ctrl + Shift + R
Mac: Cmd + Shift + R
```

### Fix 4: Restart Dev Server
```bash
# Press Ctrl+C to stop
# Then:
npm run dev
```

### Fix 5: Check Network Tab
1. Open DevTools (F12)
2. Network tab
3. Look for failed requests (red)
4. Check Supabase URL is correct

---

## 🚀 Production Build

### Build for Deployment
```bash
npm run build
```

Creates optimized `dist/` folder (405 KB)

### Test Production Build Locally
```bash
npm run preview
```

### Deploy to Vercel (Recommended)
```bash
# 1. Push code to GitHub
git init
git add .
git commit -m "Initial commit"
git push origin main

# 2. Go to https://vercel.com
# 3. Import project
# 4. Add environment variables:
#    VITE_SUPABASE_URL = https://...
#    VITE_SUPABASE_ANON_KEY = ...
# 5. Deploy!
```

---

## 🔧 Development Commands

```bash
npm run dev          # Start dev server (hot reload)
npm run build        # Production build (405 KB)
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run typecheck    # TypeScript strict check
```

---

## 📱 Test the App

### Try These Actions:
1. **Login** — Create account and sign in
2. **Dashboard** — View KPIs and trends
3. **Add Incident** — Click "Report Incident"
4. **Search** — Use filter in any module
5. **View Details** — Click on any row
6. **Logout** — User menu (top right)

All data persists in Supabase!

---

## 📚 Full Documentation

- **README.md** — Architecture & features
- **FEATURES.md** — Complete feature breakdown
- **DEPLOYMENT.md** — Production deployment
- **TROUBLESHOOTING.md** — Common issues & fixes

---

## ✅ Checklist

- [ ] `.env` file created with Supabase values
- [ ] `npm install` ran successfully
- [ ] `npm run dev` started without errors
- [ ] Browser showing app (not stuck on loading)
- [ ] Can see login page or dashboard
- [ ] Can create account or sign in
- [ ] Can navigate between modules
- [ ] Demo data visible in tables

---

## 🎯 Next Steps

1. **Explore Modules** — Click each sidebar item
2. **Add Records** — Try "Add New" buttons
3. **Test Filters** — Search and filter data
4. **Check Database** — Supabase dashboard
5. **Deploy** — Follow DEPLOYMENT.md
6. **Invite Users** — Share the URL

---

## 💬 Need Help?

1. **Console Errors?** — Check TROUBLESHOOTING.md
2. **Can't Sign In?** — Verify Supabase is running
3. **No Data Shown?** — Check database migrations applied
4. **Deployment Issue?** — See DEPLOYMENT.md

---

**That's it! You're ready to go!** 🚀

SafetyMS is running. Happy safety tracking! 🛡️
