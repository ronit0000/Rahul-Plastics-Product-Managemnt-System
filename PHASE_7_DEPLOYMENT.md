# Phase 7: Deployment Guide

## **Deploying Rahul Plastics Product Management System**

---

## 🎯 **Pre-Deployment Checklist**

Before deploying, ensure:
- [x] Phase 6 complete (Security, Testing, Cleanup)
- [ ] RLS tested with worker and root accounts
- [ ] All core workflows tested
- [ ] Production environment variables ready
- [ ] Supabase project in production mode

---

## 📦 **Option 1: Deploy to Vercel (Recommended)**

### **Why Vercel?**
- ✅ Free tier available
- ✅ Automatic builds from Git
- ✅ Built-in SSL/HTTPS
- ✅ Global CDN
- ✅ Easy environment variables
- ✅ Perfect for React/Vite apps

### **Steps:**

1. **Prepare Repository**
   ```bash
   git init
   git add .
   git commit -m "Production-ready Rahul Plastics system"
   ```

2. **Push to GitHub**
   - Create new repo on GitHub
   - Push your code:
   ```bash
   git remote add origin https://github.com/yourusername/rahul-plastics.git
   git push -u origin main
   ```

3. **Deploy on Vercel**
   - Go to https://vercel.com
   - Sign in with GitHub
   - Click "New Project"
   - Import your GitHub repository
   - Configure:
     - **Framework Preset:** Vite
     - **Build Command:** `npm run build`
     - **Output Directory:** `dist`

4. **Add Environment Variables**
   In Vercel dashboard, add:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. **Deploy!**
   - Click "Deploy"
   - Wait 2-3 minutes
   - Your app is live! 🎉

---

## 📦 **Option 2: Deploy to Netlify**

### **Steps:**

1. **Create `netlify.toml`**
   ```toml
   [build]
     command = "npm run build"
     publish = "dist"

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

2. **Deploy**
   - Go to https://netlify.com
   - Drag & drop your `dist` folder
   - Or connect to GitHub for auto-deploy

3. **Add Environment Variables**
   - Site settings → Environment variables
   - Add Supabase credentials

---

## 📦 **Option 3: Custom Server**

### **Using Ubuntu/Linux Server:**

1. **Install Node.js**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. **Install PM2 (Process Manager)**
   ```bash
   sudo npm install -g pm2
   ```

3. **Clone & Build**
   ```bash
   git clone your-repo
   cd rahul-plastics
   npm install
   npm run build
   ```

4. **Serve with PM2**
   ```bash
   npm install -g serve
   pm2 start "serve -s dist -p 3000" --name rahul-plastics
   pm2 save
   pm2 startup
   ```

5. **Setup Nginx (Optional)**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

---

## 🔐 **Supabase Production Setup**

### **1. Verify Supabase Settings**

- Go to Supabase Dashboard
- Check:
  - [ ] RLS enabled on all tables
  - [ ] Policies are active
  - [ ] API keys are production keys
  - [ ] Email templates configured (if using)

### **2. Update Allow List**

In Supabase Dashboard:
- Authentication → URL Configuration
- Add your production URL to allowed redirects

### **3. Database Backup**

Set up automatic backups:
- Database → Backups
- Enable daily backups

---

## 🌐 **Custom Domain Setup**

### **For Vercel:**
1. Domains → Add Domain
2. Follow DNS configuration steps
3. Vercel handles SSL automatically

### **For Netlify:**
1. Domain settings → Add custom domain
2. Update DNS records
3. SSL enabled automatically

---

## 📊 **Post-Deployment Verification**

### **Test Production App:**

1. **Authentication**
   - [ ] Login as root
   - [ ] Login as worker
   - [ ] Logout works

2. **Worker Flows**
   - [ ] Create receipt
   - [ ] View only own receipts
   - [ ] Search products
   - [ ] Export receipts

3. **Owner Flows**
   - [ ] View all receipts
   - [ ] Verify receipt
   - [ ] Invoice auto-creation works
   - [ ] View invoices
   - [ ] Export all data

4. **Security**
   - [ ] Workers can't see invoices
   - [ ] Workers can't see other's receipts
   - [ ] Unauthenticated users can't access

---

## 🚨 **Troubleshooting**

### **Build Fails**
- Check Node version (16+)
- Clear node_modules: `rm -rf node_modules && npm install`
- Check build logs

### **Environment Variables Not Working**
- Prefix with `VITE_` for Vite apps
- Restart build after adding variables
- Check they're set in deployment platform

### **RLS Blocking Everything**
- Verify user exists in `public.users`
- Check user role is correct
- Test policies in Supabase SQL editor

### **CORS Errors**
- Add production URL to Supabase allowed origins
- Check API keys are correct

---

## 📱 **User Training**

### **For Workers:**
1. How to create receipts
2. How to search products
3. How to export data

### **For Owner:**
1. How to verify receipts
2. Understanding auto-invoices
3. Managing companies & transports
4. Exporting reports

---

## 🎉 **Deployment Complete!**

Your system is now:
- ✅ Live on the internet
- ✅ Accessible to users
- ✅ Secure with RLS
- ✅ Ready for production use

**Next Steps:**
1. Share URL with users
2. Monitor for issues first week
3. Collect user feedback
4. Plan Phase 8 (enhancements)

---

**Congratulations on deploying your production system!** 🚀
