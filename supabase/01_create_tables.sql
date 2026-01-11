-- =====================================================
-- Rahul Plastics - Database Schema Setup
-- Complete SQL Scripts for Supabase PostgreSQL
-- Version: 1.0
-- Date: January 11, 2026
-- =====================================================

-- IMPORTANT: Run these scripts in order in your Supabase SQL Editor
-- Make sure to enable Row Level Security (RLS) on all tables

-- =====================================================
-- STEP 1: Create updated_at trigger function first
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TABLE 1: COMPANIES (Create first - no FK dependencies)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('active', 'inactive')) DEFAULT 'active',
    created_by UUID, -- Will add FK constraint later
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_companies_status ON public.companies(status);
CREATE INDEX idx_companies_name ON public.companies(name);

-- Add updated_at trigger
CREATE TRIGGER companies_updated_at BEFORE UPDATE ON public.companies
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 2: USERS (Extends Supabase Auth)
-- =====================================================

-- Create users table to extend auth.users
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('root', 'admin', 'worker')),
    company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_users_role ON public.users(role);
CREATE INDEX idx_users_company ON public.users(company_id);
CREATE INDEX idx_users_email ON public.users(email);

-- Add updated_at trigger
CREATE TRIGGER users_updated_at BEFORE UPDATE ON public.users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Now add the FK constraint to companies.created_by
ALTER TABLE public.companies 
ADD CONSTRAINT fk_companies_created_by 
FOREIGN KEY (created_by) REFERENCES public.users(id);

-- =====================================================
-- TABLE 3: VENDORS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.vendors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    contact_person TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_vendors_name ON public.vendors(name);

-- Add updated_at trigger
CREATE TRIGGER vendors_updated_at BEFORE UPDATE ON public.vendors
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 4: PRODUCTS (Product Master)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    variant TEXT,
    base_rate DECIMAL(12, 2) NOT NULL CHECK (base_rate >= 0),
    gst_percentage DECIMAL(5, 2) NOT NULL CHECK (gst_percentage >= 0 AND gst_percentage <= 100),
    after_gst_rate DECIMAL(12, 2) NOT NULL CHECK (after_gst_rate >= 0),
    last_updated_by UUID REFERENCES public.users(id),
    last_updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_product_per_company UNIQUE (company_id, name, variant)
);

-- Create indexes
CREATE INDEX idx_products_company ON public.products(company_id);
CREATE INDEX idx_products_name ON public.products(name);
CREATE INDEX idx_products_search ON public.products(company_id, name);

-- =====================================================
-- TABLE 5: PRODUCT PRICE HISTORY
-- =====================================================

CREATE TABLE IF NOT EXISTS public.product_price_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    old_base_rate DECIMAL(12, 2),
    new_base_rate DECIMAL(12, 2) NOT NULL,
    old_gst_percentage DECIMAL(5, 2),
    new_gst_percentage DECIMAL(5, 2) NOT NULL,
    old_after_gst_rate DECIMAL(12, 2),
    new_after_gst_rate DECIMAL(12, 2) NOT NULL,
    changed_by UUID REFERENCES public.users(id),
    changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_price_history_product ON public.product_price_history(product_id);
CREATE INDEX idx_price_history_date ON public.product_price_history(changed_at DESC);

-- =====================================================
-- TABLE 6: INVOICES
-- =====================================================

CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE RESTRICT,
    vendor_invoice_number TEXT NOT NULL,
    invoice_date DATE NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('draft', 'finalized')) DEFAULT 'draft',
    is_deleted BOOLEAN DEFAULT false,
    deleted_at TIMESTAMPTZ,
    deleted_by UUID REFERENCES public.users(id),
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_edited_by UUID REFERENCES public.users(id),
    last_edited_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_invoice_per_company UNIQUE (company_id, vendor_invoice_number)
);

-- Create indexes
CREATE INDEX idx_invoices_company ON public.invoices(company_id);
CREATE INDEX idx_invoices_vendor ON public.invoices(vendor_id);
CREATE INDEX idx_invoices_status ON public.invoices(status);
CREATE INDEX idx_invoices_deleted ON public.invoices(is_deleted);
CREATE INDEX idx_invoices_date ON public.invoices(invoice_date DESC);
CREATE INDEX idx_invoices_search ON public.invoices(company_id, vendor_invoice_number);

-- Add updated_at trigger
CREATE TRIGGER invoices_updated_at BEFORE UPDATE ON public.invoices
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 7: INVOICE ITEMS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    product_name_snapshot TEXT NOT NULL,
    rate_used DECIMAL(12, 2) NOT NULL CHECK (rate_used >= 0),
    gst_percentage DECIMAL(5, 2) NOT NULL CHECK (gst_percentage >= 0 AND gst_percentage <= 100),
    after_gst_rate DECIMAL(12, 2) NOT NULL CHECK (after_gst_rate >= 0),
    quantity DECIMAL(12, 3) NOT NULL CHECK (quantity > 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_invoice_items_invoice ON public.invoice_items(invoice_id);
CREATE INDEX idx_invoice_items_product ON public.invoice_items(product_id);

-- Add updated_at trigger
CREATE TRIGGER invoice_items_updated_at BEFORE UPDATE ON public.invoice_items
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 8: AUDIT LOGS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id),
    action TEXT NOT NULL CHECK (action IN ('create', 'update', 'delete', 'soft_delete', 'restore', 'hard_delete')),
    entity_type TEXT NOT NULL CHECK (entity_type IN ('product', 'invoice', 'company', 'vendor', 'user')),
    entity_id UUID NOT NULL,
    old_value JSONB,
    new_value JSONB,
    changes_summary TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_audit_logs_user ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_date ON public.audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_action ON public.audit_logs(action);

-- =====================================================
-- ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- =====================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- HELPER FUNCTION: Get User Role
-- =====================================================

CREATE OR REPLACE FUNCTION get_user_role(user_uuid UUID)
RETURNS TEXT AS $$
BEGIN
    RETURN (SELECT role FROM public.users WHERE id = user_uuid);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- HELPER FUNCTION: Check if User is Root or Admin
-- =====================================================

CREATE OR REPLACE FUNCTION is_admin_or_root(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN (SELECT role IN ('root', 'admin') FROM public.users WHERE id = user_uuid);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ All tables created successfully!';
    RAISE NOTICE '✅ Indexes created!';
    RAISE NOTICE '✅ Triggers created!';
    RAISE NOTICE '✅ RLS enabled on all tables!';
    RAISE NOTICE '';
    RAISE NOTICE 'Next Steps:';
    RAISE NOTICE '1. Run RLS policies script';
    RAISE NOTICE '2. Configure Realtime';
    RAISE NOTICE '3. Create root user';
END $$;
