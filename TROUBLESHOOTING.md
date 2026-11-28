# SafetyMS — Troubleshooting Guide

## Issue: Blue Loading Screen (Stuck Loading)

### Symptoms
- Application shows blue loading screen
- Spinning loader continues indefinitely
- No login page appears

### Root Causes
1. Supabase connection issue (URL or key missing/incorrect)
2. Network connectivity problem
3. Browser console errors
4. Authentication service not responding

### Solutions

#### Step 1: Check Environment Variables
Verify `.env` file in project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

**If missing:**
1. Copy `.env.example` to `.env`
2. Get values from Supabase dashboard:
   - Go to https://app.supabase.com
   - Project Settings → API
   - Copy URL and Public Key (anon)
3. Restart dev server: `npm run dev`

#### Step 2: Check Browser Console
1. Open browser DevTools (F12 or Right-click → Inspect)
2. Go to Console tab
3. Look for red error messages
4. Screenshot any errors

**Common errors:**
- `VITE_SUPABASE_URL is not defined` → Fix .env file
- `Failed to fetch` → Network or URL issue
- `401 Unauthorized` → Wrong API key

#### Step 3: Test Network Connection
1. Check your internet connection
2. Try accessing https://app.supabase.com
3. If Supabase is unreachable, the app will timeout (and show login after 3 seconds)

#### Step 4: Clear Browser Cache
1. Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
2. Clear browser storage:
   - DevTools → Application → Storage → Clear Site Data
3. Reload page

#### Step 5: Restart Development Server
```bash
# Stop current server (Ctrl+C)
# Then restart:
npm run dev
```

---

## Issue: Login Page Shows But Can't Sign In

### Symptoms
- Login page displays
- Can't sign in with credentials
- Error message appears

### Solutions

#### "Invalid login credentials"
- Email is incorrect
- Password is wrong
- Account doesn't exist yet

**Fix:** Click "Don't have an account? Sign up"

#### "User already exists"
- You already registered this email
- Try different email or sign in instead

#### "Network error"
- Internet connection problem
- Supabase is down
- Firewall blocking connection

**Fix:** Check internet, wait, try again

---

## Issue: "Can't Create Account"

### Symptoms
- Sign-up fails
- Error on registration

### Solutions

#### Email format invalid
- Use valid email: `user@example.com`

#### Password too weak
- Use at least 6 characters
- Include mix of numbers/letters

#### Email already registered
- Use different email
- Or sign in if you already have account

---

## Issue: Dashboard Loads But No Data Shows

### Symptoms
- Login works, dashboard appears
- Tables are empty
- No demo data visible

### Solutions

#### Database not properly set up
**Check migrations were applied:**
1. Go to Supabase dashboard
2. SQL Editor → Migrations
3. All 3 migrations should be checked (green)

**If not applied:**
```bash
# Run build command which triggers migrations
npm run build
```

#### No demo data loaded
**Manually seed demo data:**
1. Supabase dashboard → SQL Editor
2. Copy code from `supabase/migrations/20260429205957_seed_sms_demo_transactions.sql`
3. Run query

---

## Issue: "Row Level Security" Error

### Symptoms
- Dashboard loads but modules show "unauthorized" error
- Tables display nothing
- Console shows RLS errors

### Solutions

#### RLS policies not enabled
1. Go to Supabase dashboard
2. Editor → Tables
3. Click each table → RLS toggle
4. Ensure toggle is ON (green)

#### Profile not created
1. Some modules need profile data
2. Complete profile setup (prompted on first login)

---

## Quick Fixes (Try These First)

### 1. Hard Refresh Browser
```
Windows: Ctrl + Shift + R
Mac: Cmd + Shift + R
```

### 2. Clear Local Storage
```javascript
// In browser console:
localStorage.clear();
sessionStorage.clear();
window.location.reload();
```

### 3. Check Internet Connection
```bash
ping google.com
```

### 4. Verify Supabase Status
Visit https://app.supabase.com and check if you can access dashboard

### 5. Restart Dev Server
```bash
npm run dev
```

---

## Getting Help

### Check These Resources
1. **README.md** — Setup & quick start
2. **FEATURES.md** — Feature documentation
3. **DEPLOYMENT.md** — Deployment issues
4. **Browser Console** — Error messages (F12)

### Gather Information
Before asking for help, collect:
1. Screenshot of issue
2. Browser console errors (F12)
3. .env values (hide secret key)
4. Steps to reproduce

### Supabase Help
- Dashboard: https://app.supabase.com
- Docs: https://supabase.com/docs
- Status: https://status.supabase.com

---

## Performance Tips

### App Loading Too Slow
- Check internet speed
- Supabase location (select nearest region)
- Browser cache cleared
- Database has indexes

### Tables Slow to Load
- Too many rows (add pagination)
- Missing database indexes
- Supabase plan limits

### Deploy Issues
See **DEPLOYMENT.md** for detailed steps

---

## Environment Variable Reference

```env
# Required (from Supabase dashboard → Settings → API)
VITE_SUPABASE_URL=https://[project].supabase.co
VITE_SUPABASE_ANON_KEY=[public_key]

# Get from:
# 1. Go to https://app.supabase.com
# 2. Select your project
# 3. Settings (bottom left) → API
# 4. Copy URL and anon/public key
```

---

## Browser Support

✅ Tested & Working:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

❌ Not Supported:
- Internet Explorer
- Very old browser versions

---

## Still Having Issues?

1. **Check console errors** (F12 → Console tab)
2. **Verify .env file** (URL and key present)
3. **Test Supabase** (can you access dashboard?)
4. **Try hard refresh** (Ctrl+Shift+R)
5. **Restart dev server** (npm run dev)

If problem persists, check:
- Network tab in DevTools
- Supabase dashboard for errors
- Browser compatibility

---

**Most issues are solved by:**
1. Correct environment variables
2. Hard refresh browser
3. Restarting dev server

Good luck! 🚀
