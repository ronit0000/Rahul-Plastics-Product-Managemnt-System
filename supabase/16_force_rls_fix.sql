-- FORCE FIX: Drop and recreate RLS policies for receipts
-- This script uses DROP IF EXISTS to avoid errors

-- 1. Drop ALL existing policies on product_receipts
DROP POLICY IF EXISTS "Workers can view own receipts" ON product_receipts;
DROP POLICY IF EXISTS "Owner and Admin can do everything on product_receipts" ON product_receipts;
DROP POLICY IF EXISTS "Enable read access for all users" ON product_receipts;
DROP POLICY IF EXISTS "Debug: Full Access for Receipts" ON product_receipts;

-- 2. Drop ALL existing policies on product_receipt_items
DROP POLICY IF EXISTS "Workers can view items for own receipts" ON product_receipt_items;
DROP POLICY IF EXISTS "Owner and Admin can do everything on product_receipt_items" ON product_receipt_items;
DROP POLICY IF EXISTS "Debug: Full Access for Items" ON product_receipt_items;
DROP POLICY IF EXISTS "Debug: Full Access for Authenticated Users" ON product_receipt_items;

-- 3. Create new permissive policies
CREATE POLICY "Debug: Full Access for Receipts"
ON product_receipts
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Debug: Full Access for Items"
ON product_receipt_items
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);
