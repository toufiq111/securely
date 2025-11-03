# Securely - Deployment Guide for Render

## 🚀 Quick Deploy to Render

This guide will help you deploy your Securely platform to Render successfully.

---

## Prerequisites

1. **GitHub Account** - Your code must be on GitHub
2. **Render Account** - Sign up at [render.com](https://render.com)
3. **Neon Database** - Your PostgreSQL database on Neon

---

## Step 1: Prepare Your Repository

### 1.1 Download Database Backup
1. Go to your Replit project
2. Click on "Database" in the left sidebar
3. Click "Export" or "Download ZIP"
4. Save the backup file

### 1.2 Push to GitHub
```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Securely MVP"

# Add your GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# Push to GitHub
git push -u origin main
```

**Important Files Included for Render:**
- `.nvmrc` - Forces Node.js 20.19.3 (fixes build errors)
- `.node-version` - Backup Node version specification
- `render.yaml` - Render configuration
- `.gitignore` - Excludes node_modules, dist, etc.

---

## Step 2: Set Up Neon Database

### 2.1 Restore Your Database
1. Log into [Neon Console](https://console.neon.tech)
2. Create a new project (or use existing)
3. Import your database backup
4. Copy your **DATABASE_URL** connection string

---

## Step 3: Deploy on Render

### 3.1 Create New Web Service
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Select your `securely` repository

### 3.2 Configure Build Settings
Fill in the following:

**Basic Settings:**
- **Name:** `securely` (or your preferred name)
- **Region:** Choose closest to Bangladesh (Singapore recommended)
- **Branch:** `main`
- **Root Directory:** (leave blank)

**Build & Deploy:**
- **Runtime:** `Node`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`

### 3.3 Environment Variables
Click "Advanced" and add these environment variables:

| Key | Value | Notes |
|-----|-------|-------|
| `NODE_VERSION` | `20.19.3` | Critical - fixes build errors |
| `NODE_ENV` | `production` | Required |
| `DATABASE_URL` | `postgresql://user:pass@host/db` | From Neon Console |
| `SESSION_SECRET` | `[generate-random-secret]` | Use strong random string |
| `PGHOST` | `[from DATABASE_URL]` | Optional, extracted from DATABASE_URL |
| `PGPORT` | `5432` | Optional |
| `PGDATABASE` | `[your-db-name]` | Optional |
| `PGUSER` | `[your-db-user]` | Optional |
| `PGPASSWORD` | `[your-db-password]` | Optional |

**Generate SESSION_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3.4 Deploy
1. Click "Create Web Service"
2. Wait for build to complete (3-5 minutes)
3. Your app will be live at `https://your-app-name.onrender.com`

---

## Step 4: Verify Deployment

### 4.1 Check Build Logs
- Monitor the deploy logs for any errors
- Build should complete successfully with Node 20.19.3

### 4.2 Test Your Application
1. Visit your Render URL
2. Test login/signup
3. Test Marketplace features
4. Test Sample Request buttons (for buyers)
5. Test RFQ creation
6. Test Invite system

---

## Troubleshooting

### Build Fails: "Could not resolve entry module"
**Solution:** Ensure `.nvmrc` file is committed to GitHub
```bash
git add .nvmrc .node-version render.yaml
git commit -m "Add deployment config"
git push
```
Then trigger a new deploy on Render.

### Database Connection Errors
**Solution:** Verify DATABASE_URL is correct
- Check Neon Console for connection string
- Ensure IP allowlist includes Render IPs (or use "Allow all")
- Test connection string locally

### 502 Bad Gateway
**Solution:** Check start command and port binding
- Ensure start command is `npm start`
- Server must bind to `0.0.0.0:5000` (already configured)

### Build Works but App Crashes
**Solution:** Check environment variables
- Ensure all required env vars are set
- Check Render logs for specific errors
- Verify SESSION_SECRET is set

---

## Important Notes

### Node Version
- **Must use Node 20.19.3** (specified in .nvmrc)
- Render defaults to Node 22 which has compatibility issues
- The .nvmrc file forces correct version

### Database
- Use Neon's "Pooled Connection" string if available
- Enable "Public access" or whitelist Render IPs
- Your database should already have all tables from Replit

### Performance
- Free tier: App sleeps after 15 min inactivity
- Paid tier: Always-on with better performance
- Consider upgrading for production use

---

## Production Checklist

Before going live:

- [ ] Database backup restored to Neon
- [ ] All environment variables set
- [ ] SESSION_SECRET is strong and unique
- [ ] Database connection tested
- [ ] All features tested on Render URL
- [ ] Custom domain configured (optional)
- [ ] SSL/HTTPS enabled (automatic on Render)
- [ ] Error monitoring set up (optional)

---

## Custom Domain (Optional)

1. In Render Dashboard, go to your service
2. Click "Settings" → "Custom Domain"
3. Add your domain (e.g., securely.com.bd)
4. Update DNS records as shown
5. Wait for SSL certificate (automatic)

---

## Support

If you encounter issues:
1. Check Render logs: Dashboard → Your Service → Logs
2. Verify all environment variables
3. Ensure .nvmrc is in your GitHub repo
4. Check Neon database is accessible

---

## Summary

**Key Files for Deployment:**
- `.nvmrc` - Node version (CRITICAL)
- `render.yaml` - Render configuration
- `.gitignore` - Git exclusions
- `package.json` - Dependencies and scripts

**Commands:**
```bash
# Build (happens on Render)
npm install && npm run build

# Start (happens on Render)
npm start

# Local testing
npm run dev
```

**Deployment Flow:**
1. Code on GitHub
2. Render auto-deploys from GitHub
3. Uses Node 20.19.3 (from .nvmrc)
4. Runs build command
5. Starts with npm start
6. Live at .onrender.com URL

---

🎉 **Your Securely platform is now deployed and running!**
