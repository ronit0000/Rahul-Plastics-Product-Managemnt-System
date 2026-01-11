-- =====================================================
-- Rahul Plastics - Row Level Security (RLS) Policies
-- Security Rules for Role-Based Access Control
-- Version: 1.0
-- Date: January 11, 2026
-- =====================================================

-- IMPORTANT: Make sure tables are created first (01_create_tables.sql)
-- These policies enforce role-based access at the database level

-- =====================================================
-- DROP ALL EXISTING POLICIES (IF ANY)
-- =====================================================

-- Users table policies
DROP POLICY IF EXISTS "Root can view all users" ON public.users;
DROP POLICY IF EXISTS "Admin can view company users" ON public.users;
DROP POLICY IF EXISTS "Users can view own data" ON public.users;
DROP POLICY IF EXISTS "Root can create users" ON public.users;
DROP POLICY IF EXISTS "Admin can create workers" ON public.users;
DROP POLICY IF EXISTS "Root and Admin can update users" ON public.users;

-- Companies table policies
DROP POLICY IF EXISTS "Anyone can view active companies" ON public.companies;
DROP POLICY IF EXISTS "Root and Admin can view all companies" ON public.companies;
DROP POLICY IF EXISTS "Root and Admin can create companies" ON public.companies;
DROP POLICY IF EXISTS "Root and Admin can update companies" ON public.companies;

-- Vendors table policies
DROP POLICY IF EXISTS "Anyone can view vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root and Admin can create vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root and Admin can update vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root and Admin can delete vendors" ON public.vendors;

-- Products table policies
DROP POLICY IF EXISTS "Workers can view active products" ON public.products;
DROP POLICY IF EXISTS "Root and Admin can view all products" ON public.products;
DROP POLICY IF EXISTS "Root and Admin can create products" ON public.products;
DROP POLICY IF EXISTS "Root and Admin can update products" ON public.products;
DROP POLICY IF EXISTS "Root and Admin can delete products" ON public.products;

-- Product price history policies
DROP POLICY IF EXISTS "Root and Admin can view price history" ON public.product_price_history;
DROP POLICY IF EXISTS "System can insert price history" ON public.product_price_history;

-- Invoices table policies
DROP POLICY IF EXISTS "Workers can view finalized invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root and Admin can view all invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root and Admin can create invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root and Admin can update invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root and Admin can delete invoices" ON public.invoices;

-- Invoice items table policies
DROP POLICY IF EXISTS "Workers can view finalized invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root and Admin can view all invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root and Admin can create invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root and Admin can update invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root and Admin can delete invoice items" ON public.invoice_items;

-- Audit logs table policies
DROP POLICY IF EXISTS "Root can view all audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Admin can view own audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Anyone can insert audit logs" ON public.audit_logs;

-- =====================================================
-- RLS POLICIES: USERS TABLE
-- =====================================================

-- Root can view all users
CREATE POLICY "Root can view all users"
ON public.users FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role = 'root'
    )
);

-- Admin can view users in their company
CREATE POLICY "Admin can view company users"
ON public.users FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() 
        AND role = 'admin' 
        AND company_id = users.company_id
    )
);

-- Users can view their own data
CREATE POLICY "Users can view own data"
ON public.users FOR SELECT
TO authenticated
USING (id = auth.uid());

-- Root can insert users (create admins)
CREATE POLICY "Root can create users"
ON public.users FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role = 'root'
    )
);

-- Admin can create workers
CREATE POLICY "Admin can create workers"
ON public.users FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role = 'admin'
    ) AND role = 'worker'
);

-- Root and Admin can update users (except root user)
CREATE POLICY "Root and Admin can update users"
ON public.users FOR UPDATE
TO authenticated
USING (
    id != (SELECT id FROM public.users WHERE email = 'rahulplastics@productmanagement.com')
    AND EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- =====================================================
-- RLS POLICIES: COMPANIES TABLE
-- =====================================================

-- Everyone can view active companies
CREATE POLICY "Anyone can view active companies"
ON public.companies FOR SELECT
TO authenticated
USING (status = 'active');

-- Root and Admin can view all companies
CREATE POLICY "Root and Admin can view all companies"
ON public.companies FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- Root and Admin can create companies
CREATE POLICY "Root and Admin can create companies"
ON public.companies FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- Root and Admin can update companies
CREATE POLICY "Root and Admin can update companies"
ON public.companies FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- =====================================================
-- RLS POLICIES: VENDORS TABLE
-- =====================================================

-- Everyone can view vendors
CREATE POLICY "Anyone can view vendors"
ON public.vendors FOR SELECT
TO authenticated
USING (true);

-- Root and Admin can create vendors
CREATE POLICY "Root and Admin can create vendors"
ON public.vendors FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- Root and Admin can update vendors
CREATE POLICY "Root and Admin can update vendors"
ON public.vendors FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- Root and Admin can delete vendors
CREATE POLICY "Root and Admin can delete vendors"
ON public.vendors FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- =====================================================
-- RLS POLICIES: PRODUCTS TABLE
-- =====================================================

-- Workers can view products from active companies
CREATE POLICY "Workers can view active products"
ON public.products FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.companies 
        WHERE id = products.company_id AND status = 'active'
    )
);

-- Root and Admin can view all products
CREATE POLICY "Root and Admin can view all products"
ON public.products FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- Root and Admin can create products
CREATE POLICY "Root and Admin can create products"
ON public.products FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- Root and Admin can update products
CREATE POLICY "Root and Admin can update products"
ON public.products FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- Root and Admin can delete products
CREATE POLICY "Root and Admin can delete products"
ON public.products FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- =====================================================
-- RLS POLICIES: PRODUCT PRICE HISTORY TABLE
-- =====================================================

-- Root and Admin can view all price history
CREATE POLICY "Root and Admin can view price history"
ON public.product_price_history FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- System can insert price history (via triggers)
CREATE POLICY "System can insert price history"
ON public.product_price_history FOR INSERT
TO authenticated
WITH CHECK (true);

-- =====================================================
-- RLS POLICIES: INVOICES TABLE
-- =====================================================

-- Workers can view finalized, non-deleted invoices
CREATE POLICY "Workers can view finalized invoices"
ON public.invoices FOR SELECT
TO authenticated
USING (
    status = 'finalized' 
    AND is_deleted = false
    AND EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role = 'worker'
    )
);

-- Root and Admin can view all invoices (including deleted)
CREATE POLICY "Root and Admin can view all invoices"
ON public.invoices FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- Root and Admin can create invoices
CREATE POLICY "Root and Admin can create invoices"
ON public.invoices FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- Root and Admin can update invoices
CREATE POLICY "Root and Admin can update invoices"
ON public.invoices FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- Root and Admin can delete invoices
CREATE POLICY "Root and Admin can delete invoices"
ON public.invoices FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- =====================================================
-- RLS POLICIES: INVOICE ITEMS TABLE
-- =====================================================

-- Follow same rules as invoices
CREATE POLICY "Workers can view finalized invoice items"
ON public.invoice_items FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.invoices 
        WHERE id = invoice_items.invoice_id 
        AND status = 'finalized' 
        AND is_deleted = false
    )
    AND EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role = 'worker'
    )
);

CREATE POLICY "Root and Admin can view all invoice items"
ON public.invoice_items FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

CREATE POLICY "Root and Admin can create invoice items"
ON public.invoice_items FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

CREATE POLICY "Root and Admin can update invoice items"
ON public.invoice_items FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

CREATE POLICY "Root and Admin can delete invoice items"
ON public.invoice_items FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role IN ('root', 'admin')
    )
);

-- =====================================================
-- RLS POLICIES: AUDIT LOGS TABLE
-- =====================================================

-- Root can view all audit logs
CREATE POLICY "Root can view all audit logs"
ON public.audit_logs FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role = 'root'
    )
);

-- Admin can view logs for their actions
CREATE POLICY "Admin can view own audit logs"
ON public.audit_logs FOR SELECT
TO authenticated
USING (
    user_id = auth.uid()
    AND EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- Anyone can insert audit logs (via application)
CREATE POLICY "Anyone can insert audit logs"
ON public.audit_logs FOR INSERT
TO authenticated
WITH CHECK (true);

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ All RLS policies created successfully!';
    RAISE NOTICE '✅ Security rules enforced at database level!';
    RAISE NOTICE '';
    RAISE NOTICE 'Security Summary:';
    RAISE NOTICE '- Root: Full access to everything';
    RAISE NOTICE '- Admin: Full access to company data + CRUD operations';
    RAISE NOTICE '- Worker: Read-only access to active products & finalized invoices';
    RAISE NOTICE '';
    RAISE NOTICE 'Next Step: Configure Realtime';
END $$;
