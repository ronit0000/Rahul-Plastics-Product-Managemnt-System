# Rahul Plastics Product Management System

A comprehensive product receipt and invoice management system built with React, Vite, and Supabase.

## 🎯 **Project Overview**

This system manages the complete workflow for plastic product receipt and invoicing:
- Workers enter product receipts from transport
- Owners verify receipts and set rates
- System auto-generates invoices from verified receipts
- Comprehensive export capabilities (Excel/PDF)
- Role-based access control for security

---

## ✨ **Features**

### **For Workers:**
- ✅ Product Search by company
- ✅ Receipt Entry (LR number, products, quantities)
- ✅ View own receipts
- ✅ Export receipts to Excel/PDF

### **For Owners/Admins:**
- ✅ Receipt Verification with rate setting
- ✅ Auto-invoice creation from receipts
- ✅ Invoice Management
- ✅ Company Management
- ✅ Transport Management
- ✅ User Management
- ✅ Export all data (Excel/PDF)

### **System Features:**
- ✅ Automatic product rate updates during verification
- ✅ Invoice auto-creation or item appending
- ✅ Secure role-based access (RLS)
- ✅ Responsive UI for desktop and mobile
- ✅ Professional PDF/Excel exports

---

## 🛠️ **Tech Stack**

- **Frontend:** React 18, Vite
- **Backend:** Supabase (PostgreSQL + Auth)
- **Styling:** Vanilla CSS
- **State Management:** React Hooks
- **Routing:** React Router v6
- **Exports:** xlsx, jsPDF
- **Icons:** Lucide React

---

## 📦 **Installation**

### **Prerequisites:**
- Node.js 16+ 
- npm or yarn
- Supabase account

### **Setup:**

1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd rahul-plastics
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Variables**
   Create `.env` file:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Database Setup**
   Run SQL scripts in Supabase SQL Editor (in order):
   ```
   supabase/01_initial_schema.sql
   supabase/02_seed_data.sql
   ...
   supabase/30_enable_rls_security.sql
   supabase/33_fix_user_roles.sql
   ```

5. **Run Development Server**
   ```bash
   npm run dev
   ```

6. **Access App**
   Open `http://localhost:5173`

---

## 👥 **Default User Accounts**

### **Owner/Root:**
- Email: `rahulplastics@productmanagement.com`
- Password: `admin123`
- Role: `root`
- Access: Full system access

### **Worker:**
- Email: `worker@rahulplastics.com`
- Password: `worker123`
- Role: `worker`
- Access: Own receipts, product search

---

## 📁 **Project Structure**

```
rahul-plastics/
├── src/
│   ├── components/
│   │   ├── Admin/          # Owner/Admin components
│   │   ├── Worker/         # Worker components
│   │   ├── Common/         # Shared components
│   │   └── Dashboard/      # Dashboard
│   ├── services/           # API service layer
│   ├── context/            # React context (Auth)
│   ├── utils/              # Utilities & helpers
│   └── App.jsx             # Main app & routes
├── supabase/               # Database SQL scripts
├── public/                 # Static assets
└── package.json
```

---

## 🔐 **Security**

### **Row Level Security (RLS):**
- Enabled on all tables
- Workers see only their own receipts
- Admins/Root see all data
- Invoices visible only to Admin/Root

### **Authentication:**
- Supabase Auth
- Email/password login
- Secure session management

---

## 📊 **Database Schema**

### **Core Tables:**
- `companies` - Customer companies
- `transports` - Transport services
- `product_master` - Product catalog with rates
- `product_receipts` - Receipt headers
- `product_receipt_items` - Receipt line items
- `invoices` - Invoice headers
- `invoice_items` - Invoice line items
- `users` - User accounts & roles

---

## 🚀 **Deployment**

See `PHASE_7_DEPLOYMENT.md` for comprehensive deployment guide.

### **Quick Deploy to Vercel:**
1. Push code to GitHub
2. Connect to Vercel
3. Add environment variables
4. Deploy!

---

## 🧪 **Testing RLS Security**

After deployment, verify security:

1. **Test as Worker:**
   - Login as worker
   - Should see only own receipts
   - Should NOT see invoices

2. **Test as Root:**
   - Login as root
   - Should see all receipts
   - Should see all invoices

---

## 📈 **Phase Completion Status**

- ✅ Phase 1: Foundation & Setup
- ✅ Phase 2: Worker Interface
- ✅ Phase 3: Receipt Verification
- ✅ Phase 4: Invoice Management
- ✅ Phase 5: Data Export
- ✅ Phase 6: Production Preparation
- 🔄 Phase 7: Deployment (Ready!)

---

## 🤝 **Contributing**

This is a private project for Rahul Plastics. For issues or enhancements, contact the development team.

---

## 📝 **License**

Proprietary - All rights reserved by Rahul Plastics.

---

## 📞 **Support**

For technical support or questions, contact the system administrator.

---

**Built with ❤️ for Rahul Plastics**

**Last Updated:** January 16, 2026
**Version:** 1.0.0
**Status:** Production Ready ✅
