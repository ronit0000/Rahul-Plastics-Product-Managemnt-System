# Rahul Plastics - Supabase Database Setup Guide

## 📋 Complete SQL Schema & RLS Policies

This directory contains all SQL scripts needed to set up the Supabase database for the Rahul Plastics Product Management System.

---

## 🗂️ Files Overview

| File | Description | Order |
|------|-------------|-------|
| `01_create_tables.sql` | Creates all 8 tables with indexes, triggers, and constraints | 1st |
| `02_setup_rls_policies.sql` | Configures Row Level Security policies for role-based access | 2nd |
| `03_configure_realtime.sql` | Enables real-time updates for products table | 3rd |
| `04_create_root_user.sql` | Creates the root user account | 4th |
| `05_insert_sample_data.sql` | Inserts test data (DEV ONLY) | 5th (Optional) |

---

## 🚀 Setup Instructions

### Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign in or create account
3. Click **"New Project"**
4. Fill in:
   - **Name**: Rahul Plastics
   - **Database Password**: Choose strong password (save it!)
   - **Region**: Choose closest to your location
5. Wait for project to finish setting up (~2 minutes)

### Step 2: Get Your Credentials

1. In your Supabase project, go to **Settings** > **API**
2. Copy these values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **Anon/Public Key**: `eyJxxxx...` (long string)
3. Update your `.env.local` file:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### Step 3: Run SQL Scripts

1. In Supabase Dashboard, go to **SQL Editor**
2. Click **"New Query"**
3. Run scripts **IN ORDER**:

#### Script 1: Create Tables
```sql
-- Copy entire content from 01_create_tables.sql
-- Click "Run" button
```
✅ Creates all 8 tables with proper constraints

#### Script 2: Setup RLS Policies
```sql
-- Copy entire content from 02_setup_rls_policies.sql
-- Click "Run" button
```
✅ Configures security rules for each user role

#### Script 3: Configure Realtime
```sql
-- Copy entire content from 03_configure_realtime.sql
-- Click "Run" button
```
✅ Enables real-time updates for workers

#### Script 4: Create Root User

**First**, create the auth user:
1. Go to **Authentication** > **Users**
2. Click **"Add User"** > **"Create new user"**
3. Enter:
   - **Email**: `rahulplastics@productmanagement.com`
   - **Password**: Choose strong password
   - **Email Confirm**: Check "Auto Confirm User"
4. Click **"Create User"**
5. **Copy the User UUID** from the list

**Then**, run the SQL:
```sql
-- Open 04_create_root_user.sql
-- Replace 'YOUR_USER_UUID_HERE' with the UUID you copied
-- Run the script
```
✅ Root user account ready!

#### Script 5: Insert Sample Data (Optional - DEV ONLY)
```sql
-- Copy entire content from 05_insert_sample_data.sql
-- Click "Run" button
```
✅ Test data inserted for development

---

## 📊 Database Schema

### Tables Created

1. **users** - User accounts with roles
2. **companies** - Company master (active/inactive)
3. **vendors** - Vendor master
4. **products** - Product master with rates
5. **product_price_history** - Complete price change history
6. **invoices** - Invoice header with soft delete
7. **invoice_items** - Invoice line items
8. **audit_logs** - System audit trail

### Key Constraints

- **Unique Product**: `(company_id, name, variant)` must be unique
- **Unique Invoice**: `(company_id, vendor_invoice_number)` must be unique
- **Root User Email**: `rahulplastics@productmanagement.com` (fixed)
- **Soft Delete**: Invoices marked deleted, not physically removed

---

## 🔐 Security (RLS Policies)

### Root User
- ✅ View all users, companies, products, invoices
- ✅ Create admin users
- ✅ View all audit logs
- ✅ Full system access

### Admin User
- ✅ Manage companies, vendors, products
- ✅ Full CRUD on invoices
- ✅ Create worker users
- ✅ Reset passwords
- ✅ View company audit logs
- ❌ Cannot delete root user

### Worker User
- ✅ Search products (active companies only)
- ✅ View latest product rates
- ✅ View finalized, non-deleted invoices
- ❌ No edit permissions
- ❌ Cannot access admin features

---

## ⚡ Real-time Configuration

Real-time updates enabled for:
- **Products table**: Workers see instant rate changes
- **Companies table**: Status changes broadcast immediately

Workers automatically receive notifications when:
- Product base rate changes
- GST percentage changes
- After-GST rate changes

---

## 🧪 Testing the Setup

### 1. Test Database Connection

In your React app:
```javascript
import { supabase, checkSupabaseConnection } from '@config/supabase'

const result = await checkSupabaseConnection()
console.log(result) // { success: true, message: 'Connected to Supabase' }
```

### 2. Test Root User Login

1. Go to `http://localhost:5173/login`
2. Enter:
   - **Email**: `rahulplastics@productmanagement.com`
   - **Password**: (password you set)
3. Should successfully log in as ROOT user

### 3. Test RLS Policies

Try querying as different users to verify access control:
```javascript
// Should return data only accessible to current user's role
const { data, error } = await supabase.from('products').select('*')
```

### 4. Test Real-time

```javascript
supabase
  .channel('products-channel')
  .on('postgres_changes', 
    { event: 'UPDATE', schema: 'public', table: 'products' },
    (payload) => console.log('Product updated!', payload)
  )
  .subscribe()
```

---

## 🐛 Troubleshooting

### Error: "relation does not exist"
- Make sure you ran `01_create_tables.sql` first
- Check SQL Editor for error messages

### Error: "new row violates row-level security policy"
- RLS policies may not be set up correctly
- Run `02_setup_rls_policies.sql` again
- Check user role in `public.users` table

### Error: "Could not connect to Supabase"
- Verify `.env.local` has correct URL and key
- Restart dev server: `npm run dev`
- Check Supabase project is not paused

### Root user can't log in
- Verify user exists in **Authentication** > **Users**
- Check email is confirmed
- Verify user exists in `public.users` table with role='root'

---

## 📝 Important Notes

1. **Never run sample data script in production**
2. **Keep database password secure**
3. **Backup regularly** (Supabase auto-backups on paid plans)
4. **Monitor RLS policies** for security
5. **Test RLS with different user roles**

---

## ✅ Verification Checklist

- [ ] Supabase project created
- [ ] `.env.local` updated with credentials
- [ ] All 8 tables created successfully
- [ ] RLS policies applied to all tables
- [ ] Realtime enabled on products table
- [ ] Root user created and can log in
- [ ] Sample data inserted (optional)
- [ ] Database connection tested from React app
- [ ] RLS policies tested for each role

---

## 🎯 Next Steps

Once database setup is complete:

1. ✅ **Phase 2 Complete!**
2. 🚀 **Move to Phase 3**: Build authentication UI
3. 🔨 **Phase 4**: Create admin features
4. 📦 **Phase 5**: Build product management

---

**Version**: 1.0  
**Last Updated**: January 11, 2026  
**Status**: Ready for Production
