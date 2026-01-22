# User Creation from Website - Deployment Guide

## ⚠️ **IMPORTANT: Edge Function Required**

To create users directly from the website (instead of Supabase Dashboard), you need to deploy a Supabase Edge Function.

---

## 📋 **What's Been Created:**

1. ✅ `supabase/functions/create-user/index.ts` - Edge Function
2. ✅ `src/services/user.js` - Updated with createUser function
3. ✅ `src/components/Admin/AddUserModal.jsx` - Form to create users

---

## 🚀 **Deployment Steps:**

### **1. Install Supabase CLI**

```bash
npm install -g supabase
```

### **2Login to Supabase**

```bash
supabase login
```

### **3. Link Your Project**

```bash
supabase link --project-ref YOUR_PROJECT_REF
```

To find your PROJECT_REF:
- Go to Supabase Dashboard
- Your project URL: https://app.supabase.com/project/**YOUR_PROJECT_REF**

### **4. Deploy the Edge Function**

```bash
supabase functions deploy create-user
```

### **5. Grant Function Permissions**

In Supabase Dashboard → Settings → API:
- Note down the `service_role` key
- This is already set in your Edge Function environment

---

## 🔧 **Testing:**

Once deployed, test by:
1. Go to User Management
2. Click "Add New User"
3. Fill the form
4. Submit
5. User should be created!

---

## ⚡ **Alternative: Manual User Creation**

If you don't want to deploy Edge Functions right now, you can:

**Keep using Supabase Dashboard:**
1. Supabase Dashboard → Authentication → Users
2. Click "Add User"
3. Fill details
4. Then manage users in your app

Both methods work fine. Edge Function gives you a better UI in your app.

---

## 📝 **Quick Commands:**

```bash
# Deploy function
cd "D:\My Projects\Rahul Plastics Product Managemnt System"
supabase functions deploy create-user

# Test function locally (optional)
supabase functions serve create-user

# View function logs
supabase functions logs create-user
```

---

## ✅ **Current Status:**

- ✅ Edge Function code ready
- ✅ Frontend integration ready
- ⏸️ **Needs: Edge Function deployment**

**For now, continue using Supabase Dashboard to create users. You can deploy the Edge Function anytime later!**
