# ✅ GitHub Commit Checklist

## Files That MUST Be on GitHub for Render Deployment

Before pushing to GitHub and deploying to Render, verify these files exist:

### 🔴 CRITICAL - Deployment Configuration Files

```bash
# Run this command to verify files exist:
ls -la .nvmrc .node-version render.yaml vite.config.production.ts
```

**Expected output:**
```
-rw-r--r-- 1 user user    8 Nov  3 23:16 .node-version
-rw-r--r-- 1 user user    8 Nov  3 23:16 .nvmrc
-rw-r--r-- 1 user user  379 Nov  3 23:17 render.yaml
-rw-r--r-- 1 user user  444 Nov  3 23:15 vite.config.production.ts
```

### ✅ Required Files:

1. **`.nvmrc`** - Contains: `20.18.1`
2. **`.node-version`** - Contains: `20.18.1`
3. **`vite.config.production.ts`** - Production Vite config
4. **`render.yaml`** - Render service configuration

### 📋 Files Already Present (Verify):

- `client/index.html` - Vite entry point
- `client/src/main.tsx` - React entry point
- `server/index.ts` - Express server
- `shared/schema.ts` - Database schema
- `package.json` - Dependencies
- All source files in `client/src/`, `server/`, `shared/`

---

## 🚀 Git Commands to Commit Everything

```bash
# Check what files will be committed
git status

# Add all files
git add .

# Verify the critical files are staged
git status | grep -E "(nvmrc|node-version|render.yaml|vite.config.production)"

# Commit with descriptive message
git commit -m "Fix: Add production Vite config for Render deployment

- Created vite.config.production.ts with fileURLToPath (fixes entry module error)
- Set Node version to 20.18.1 (stable LTS)
- Updated render.yaml with explicit build command
- Database schema verified and ready"

# Push to GitHub
git push origin main
```

---

## ⚠️ Common Mistakes to Avoid

### ❌ DON'T:
- Push without verifying the 4 critical files exist
- Modify the build command in render.yaml
- Change Node version from 20.18.1
- Edit vite.config.ts (use vite.config.production.ts)

### ✅ DO:
- Commit all new deployment files
- Keep the build command exactly as specified
- Use Neon's pooled connection string
- Set SESSION_SECRET environment variable

---

## 📝 Quick Verification Script

Run this before committing:

```bash
# Verify critical files exist and have correct content
echo "Checking deployment files..."

if [ -f .nvmrc ] && [ -f .node-version ] && [ -f render.yaml ] && [ -f vite.config.production.ts ]; then
    echo "✅ All critical deployment files exist"
    
    if grep -q "20.18.1" .nvmrc && grep -q "20.18.1" .node-version; then
        echo "✅ Node version is correct (20.18.1)"
    else
        echo "❌ Node version mismatch"
    fi
    
    if grep -q "vite.config.production.ts" render.yaml; then
        echo "✅ Render config uses production Vite config"
    else
        echo "❌ Render config missing production Vite config"
    fi
    
    echo "✅ Ready to commit and push!"
else
    echo "❌ Missing critical deployment files"
    exit 1
fi
```

Save this as `check-deployment.sh`, make it executable (`chmod +x check-deployment.sh`), and run before committing.

---

## 🎯 After Pushing to GitHub

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Create New Web Service
3. Connect your GitHub repository
4. Use the build command from `render.yaml`:
   ```
   npm install && npx vite build --config vite.config.production.ts && npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist
   ```
5. Set environment variables (NODE_VERSION, NODE_ENV, DATABASE_URL, SESSION_SECRET)
6. Deploy!

---

**🎉 You're ready to commit and deploy!**
