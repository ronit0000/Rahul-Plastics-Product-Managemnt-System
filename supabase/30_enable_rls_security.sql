-- Phase 6: Security Hardening - Comprehensive RLS Policies
-- This script re-enables RLS and creates proper access control policies

-- =====================================================
-- 1. PRODUCT RECEIPTS - Access Control
-- =====================================================

-- Re-enable RLS
ALTER TABLE product_receipts ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "receipts_select_policy" ON product_receipts;
DROP POLICY IF EXISTS "receipts_insert_policy" ON product_receipts;
DROP POLICY IF EXISTS "receipts_update_policy" ON product_receipts;
DROP POLICY IF EXISTS "receipts_delete_policy" ON product_receipts;

-- SELECT Policy: Workers see own receipts, Admins/Root see all
CREATE POLICY "receipts_select_policy" ON product_receipts
FOR SELECT
TO authenticated
USING (
  CASE 
    -- Root and Admin can see all receipts
    WHEN EXISTS (
      SELECT 1 FROM public.users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('root', 'admin')
    ) THEN true
    -- Workers can only see their own receipts
    WHEN EXISTS (
      SELECT 1 FROM public.users 
      WHERE users.id = auth.uid() 
      AND users.role = 'worker'
      AND product_receipts.entered_by = auth.uid()
    ) THEN true
    ELSE false
  END
);

-- INSERT Policy: Only authenticated users can create receipts
CREATE POLICY "receipts_insert_policy" ON product_receipts
FOR INSERT
TO authenticated
WITH CHECK (
  entered_by = auth.uid()
);

-- UPDATE Policy: Workers can update own receipts, Root/Admin can update all
CREATE POLICY "receipts_update_policy" ON product_receipts
FOR UPDATE
TO authenticated
USING (
  CASE 
    -- Root and Admin can update all
    WHEN EXISTS (
      SELECT 1 FROM public.users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('root', 'admin')
    ) THEN true
    -- Workers can update their own unverified receipts
    WHEN EXISTS (
      SELECT 1 FROM public.users 
      WHERE users.id = auth.uid() 
      AND users.role = 'worker'
      AND product_receipts.entered_by = auth.uid()
      AND product_receipts.status != 'finalized'
    ) THEN true
    ELSE false
  END
);

-- DELETE Policy: Only Root can delete
CREATE POLICY "receipts_delete_policy" ON product_receipts
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role = 'root'
  )
);

-- =====================================================
-- 2. PRODUCT RECEIPT ITEMS - Access Control
-- =====================================================

-- Re-enable RLS
ALTER TABLE product_receipt_items ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "receipt_items_select_policy" ON product_receipt_items;
DROP POLICY IF EXISTS "receipt_items_insert_policy" ON product_receipt_items;
DROP POLICY IF EXISTS "receipt_items_update_policy" ON product_receipt_items;
DROP POLICY IF EXISTS "receipt_items_delete_policy" ON product_receipt_items;

-- SELECT Policy: Same as parent receipt
CREATE POLICY "receipt_items_select_policy" ON product_receipt_items
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM product_receipts pr
    WHERE pr.id = product_receipt_items.receipt_id
    AND (
      -- Root/Admin see all
      EXISTS (
        SELECT 1 FROM public.users 
        WHERE users.id = auth.uid() 
        AND users.role IN ('root', 'admin')
      )
      OR
      -- Workers see their own
      (pr.entered_by = auth.uid())
    )
  )
);

-- INSERT Policy: Can insert if can access parent receipt
CREATE POLICY "receipt_items_insert_policy" ON product_receipt_items
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM product_receipts pr
    WHERE pr.id = product_receipt_items.receipt_id
    AND pr.entered_by = auth.uid()
  )
);

-- UPDATE Policy: Root/Admin can update all, workers can update their own unfinalized
CREATE POLICY "receipt_items_update_policy" ON product_receipt_items
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM product_receipts pr
    WHERE pr.id = product_receipt_items.receipt_id
    AND (
      -- Root/Admin can update all
      EXISTS (
        SELECT 1 FROM public.users 
        WHERE users.id = auth.uid() 
        AND users.role IN ('root', 'admin')
      )
      OR
      -- Workers can update their own unfinalized
      (pr.entered_by = auth.uid() AND pr.status != 'finalized')
    )
  )
);

-- DELETE Policy: Only Root
CREATE POLICY "receipt_items_delete_policy" ON product_receipt_items
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role = 'root'
  )
);

-- =====================================================
-- 3. INVOICES - Access Control
-- =====================================================

-- Re-enable RLS
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "invoices_select_policy" ON invoices;
DROP POLICY IF EXISTS "invoices_insert_policy" ON invoices;
DROP POLICY IF EXISTS "invoices_update_policy" ON invoices;
DROP POLICY IF EXISTS "invoices_delete_policy" ON invoices;

-- SELECT Policy: Only Root/Admin can see invoices
CREATE POLICY "invoices_select_policy" ON invoices
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role IN ('root', 'admin')
  )
);

-- INSERT Policy: Only Root/Admin can create invoices
CREATE POLICY "invoices_insert_policy" ON invoices
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role IN ('root', 'admin')
  )
);

-- UPDATE Policy: Only Root/Admin can update invoices
CREATE POLICY "invoices_update_policy" ON invoices
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role IN ('root', 'admin')
  )
);

-- DELETE Policy: Only Root can delete
CREATE POLICY "invoices_delete_policy" ON invoices
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role = 'root'
  )
);

-- =====================================================
-- 4. INVOICE ITEMS - Access Control
-- =====================================================

-- Re-enable RLS
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "invoice_items_select_policy" ON invoice_items;
DROP POLICY IF EXISTS "invoice_items_insert_policy" ON invoice_items;
DROP POLICY IF EXISTS "invoice_items_update_policy" ON invoice_items;
DROP POLICY IF EXISTS "invoice_items_delete_policy" ON invoice_items;

-- SELECT Policy: Only Root/Admin (same as parent invoice)
CREATE POLICY "invoice_items_select_policy" ON invoice_items
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role IN ('root', 'admin')
  )
);

-- INSERT Policy: Only Root/Admin
CREATE POLICY "invoice_items_insert_policy" ON invoice_items
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role IN ('root', 'admin')
  )
);

-- UPDATE Policy: Only Root/Admin
CREATE POLICY "invoice_items_update_policy" ON invoice_items
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role IN ('root', 'admin')
  )
);

-- DELETE Policy: Only Root
CREATE POLICY "invoice_items_delete_policy" ON invoice_items
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role = 'root'
  )
);

-- =====================================================
-- 5. VERIFICATION - Check RLS is enabled
-- =====================================================

SELECT 
  schemaname,
  tablename,
  rowsecurity as "RLS Enabled"
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('product_receipts', 'product_receipt_items', 'invoices', 'invoice_items')
ORDER BY tablename;

-- Show all policies
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd as "Command",
  permissive as "Type"
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('product_receipts', 'product_receipt_items', 'invoices', 'invoice_items')
ORDER BY tablename, policyname;
