# Rahul Plastics - Product Rate & Stock Management System

A modern, real-time product rate and stock management system built with React, Vite, and Supabase.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- Supabase account
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd "Rahul Plastics Product Managemnt System"
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup environment variables**
```bash
# Copy the example env file
copy .env.example .env.local

# Edit .env.local and add your Supabase credentials
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Run development server**
```bash
npm run dev
```

The application will open at `http://localhost:5173`

## 📁 Project Structure

```
src/
├── components/       # React components
├── context/         # React context providers
├── config/          # Configuration files
├── hooks/           # Custom React hooks
├── services/        # API services
├── utils/           # Utility functions
└── styles/          # CSS styles
```

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime
- **State Management**: React Context API
- **PWA**: Vite PWA Plugin
- **Export**: xlsx (SheetJS)

## 📱 Features

- ✅ Role-based access control (Root, Admin, Worker)
- ✅ Company management with active/inactive status
- ✅ Vendor master management
- ✅ Product master with complete price history
- ✅ Invoice management with soft/hard delete
- ✅ Worker product search with real-time updates
- ✅ Audit logging for all changes
- ✅ Excel export functionality
- ✅ Mobile PWA support
- ✅ Offline capability

## 👥 User Roles

### Root User
- Email: `rahulplastics@productmanagement.com`
- Full system access
- Can create admin users
- View all audit logs

### Admin User
- Manage companies, vendors, products
- Create and manage invoices
- Create worker users
- View company-specific audit logs

### Worker User
- Search products
- View latest product rates
- Read-only access

## 🔐 Security

- Row Level Security (RLS) enabled on all tables
- Role-based access control
- Secure authentication with Supabase Auth
- Session persistence

## 📦 Build & Deploy

### Build for production
```bash
npm run build
```

### Preview production build
```bash
npm run preview
```

### Deploy to GitHub Pages
```bash
# Configure GitHub Pages in repository settings
# Push to main branch - GitHub Actions will auto-deploy
```

## 📄 Documentation

- [Project Structure](./PROJECT_STRUCTURE.md)
- [Progress Tracker](./PROGRESS_TRACKER.md)
- [Development Phases](./DEVELOPMENT_PHASES.md)

## 🤝 Contributing

This is a private project for Rahul Plastics. Unauthorized access is prohibited.

## 📞 Support

For issues or questions, contact the development team.

---

**Version**: 1.0.0  
**Last Updated**: January 11, 2026
