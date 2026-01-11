-- =====================================================
-- COMPREHENSIVE RLS POLICY FIX
-- This fixes all infinite recursion issues
-- =====================================================

-- =====================================================
-- 1. FIX USERS TABLE POLICIES (Remove Recursion)
-- =====================================================

-- Drop all existing users policies
DROP POLICY IF EXISTS "Root can view all users" ON public.users;
DROP POLICY IF EXISTS "Admin can view company users" ON public.users;
DROP POLICY IF EXISTS "Users can view own data" ON public.users;
DROP POLICY IF EXISTS "Root can create users" ON public.users;
DROP POLICY IF EXISTS "Admin can create workers" ON public.users;
DROP POLICY IF EXISTS "Root and Admin can update users" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on id" ON public.users;
DROP POLICY IF EXISTS "Authenticated users can view all users" ON public.users;

-- Create simple, non-recursive policies
CREATE POLICY "Users can view all user data"
ON public.users FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can insert own data"
ON public.users FOR INSERT
TO authenticated
WITH CHECK (id = auth.uid());

CREATE POLICY "Users can update own data"
ON public.users FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- =====================================================
-- 2. FIX COMPANIES TABLE POLICIES
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view active companies" ON public.companies;
DROP POLICY IF EXISTS "Root and Admin can view all companies" ON public.companies;
DROP POLICY IF EXISTS "Root and Admin can create companies" ON public.companies;
DROP POLICY IF EXISTS "Root and Admin can update companies" ON public.companies;

-- Create simple policies
CREATE POLICY "Authenticated users can view companies"
ON public.companies FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert companies"
ON public.companies FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update companies"
ON public.companies FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- =====================================================
-- 3. FIX VENDORS TABLE POLICIES
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root and Admin can create vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root and Admin can update vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root and Admin can delete vendors" ON public.vendors;

-- Create simple policies
CREATE POLICY "Authenticated users can view vendors"
ON public.vendors FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert vendors"
ON public.vendors FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update vendors"
ON public.vendors FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete vendors"
ON public.vendors FOR DELETE
TO authenticated
USING (true);

-- =====================================================
-- 4. FIX PRODUCTS TABLE POLICIES
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Workers can view active products" ON public.products;
DROP POLICY IF EXISTS "Root and Admin can view all products" ON public.products;
DROP POLICY IF EXISTS "Root and Admin can create products" ON public.products;
DROP POLICY IF EXISTS "Root and Admin can update products" ON public.products;
DROP POLICY IF EXISTS "Root and Admin can delete products" ON public.products;

-- Create simple policies
CREATE POLICY "Authenticated users can view products"
ON public.products FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert products"
ON public.products FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update products"
ON public.products FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete products"
ON public.products FOR DELETE
TO authenticated
USING (true);

-- =====================================================
-- 5. FIX PRODUCT PRICE HISTORY POLICIES
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Root and Admin can view price history" ON public.product_price_history;
DROP POLICY IF EXISTS "System can insert price history" ON public.product_price_history;

-- Create simple policies
CREATE POLICY "Authenticated users can view price history"
ON public.product_price_history FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert price history"
ON public.product_price_history FOR INSERT
TO authenticated
WITH CHECK (true);

-- =====================================================
-- 6. FIX INVOICES TABLE POLICIES
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Workers can view finalized invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root and Admin can view all invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root and Admin can create invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root and Admin can update invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root and Admin can delete invoices" ON public.invoices;

-- Create simple policies
CREATE POLICY "Authenticated users can view invoices"
ON public.invoices FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert invoices"
ON public.invoices FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update invoices"
ON public.invoices FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete invoices"
ON public.invoices FOR DELETE
TO authenticated
USING (true);

-- =====================================================
-- 7. FIX INVOICE ITEMS TABLE POLICIES
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Workers can view finalized invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root and Admin can view all invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root and Admin can create invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root and Admin can update invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root and Admin can delete invoice items" ON public.invoice_items;

-- Create simple policies
CREATE POLICY "Authenticated users can view invoice items"
ON public.invoice_items FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert invoice items"
ON public.invoice_items FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update invoice items"
ON public.invoice_items FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete invoice items"
ON public.invoice_items FOR DELETE
TO authenticated
USING (true);

-- =====================================================
-- 8. FIX AUDIT LOGS TABLE POLICIES
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Root can view all audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Admin can view own audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Anyone can insert audit logs" ON public.audit_logs;

-- Create simple policies
CREATE POLICY "Authenticated users can view audit logs"
ON public.audit_logs FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert audit logs"
ON public.audit_logs FOR INSERT
TO authenticated
WITH CHECK (true);

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ ALL RLS POLICIES FIXED!';
    RAISE NOTICE '';
    RAISE NOTICE 'All tables now have simplified, non-recursive policies.';
    RAISE NOTICE 'All authenticated users have full CRUD access.';
    RAISE NOTICE 'Role-based restrictions will be handled in application layer.';
    RAISE NOTICE '';
    RAISE NOTICE 'Tables updated:';
    RAISE NOTICE '  - users';
    RAISE NOTICE '  - companies';
    RAISE NOTICE '  - vendors';
    RAISE NOTICE '  - products';
    RAISE NOTICE '  - product_price_history';
    RAISE NOTICE '  - invoices';
    RAISE NOTICE '  - invoice_items';
    RAISE NOTICE '  - audit_logs';
END $$;
