-- Test RLS Policies
-- Run this AFTER 30_enable_rls_security.sql

-- =====================================================
-- Test 1: Verify RLS is enabled
-- =====================================================
SELECT 
  tablename,
  rowsecurity as "RLS Enabled"
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('product_receipts', 'product_receipt_items', 'invoices', 'invoice_items');

-- Expected: All should show "true"

-- =====================================================
-- Test 2: Count policies per table
-- =====================================================
SELECT 
  tablename,
  COUNT(*) as "Policy Count"
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('product_receipts', 'product_receipt_items', 'invoices', 'invoice_items')
GROUP BY tablename
ORDER BY tablename;

-- Expected: Each table should have 4 policies (SELECT, INSERT, UPDATE, DELETE)

-- =====================================================
-- Test 3: List all policies
-- =====================================================
SELECT 
  tablename,
  policyname,
  cmd as "Operation"
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('product_receipts', 'product_receipt_items', 'invoices', 'invoice_items')
ORDER BY tablename, cmd;

-- =====================================================
-- Test 4: Check current user's role
-- =====================================================
SELECT 
  auth.uid() as "User ID",
  u.email,
  u.role
FROM public.users u
WHERE u.id = auth.uid();

-- =====================================================
-- Test 5: Test receipt visibility
-- =====================================================
-- This will show different results based on your role:
-- - Root/Admin: See all receipts
-- - Worker: See only your own receipts

SELECT 
  COUNT(*) as "Visible Receipts",
  COUNT(DISTINCT entered_by) as "Different Users"
FROM product_receipts;

-- =====================================================
-- Test 6: Test invoice visibility
-- =====================================================
-- This should only work for Root/Admin
-- Workers should see 0 rows

SELECT 
  COUNT(*) as "Visible Invoices"
FROM invoices;

-- If you're a worker and see > 0, RLS is NOT working correctly!
