-- TEMPORARY DEBUG FIX for "0 Items to Verify"
-- This script relaxes RLS policies on product_receipt_items to rule out permission issues.

-- 1. Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Workers can view items for own receipts" ON product_receipt_items;
DROP POLICY IF EXISTS "Owner and Admin can do everything on product_receipt_items" ON product_receipt_items;
DROP POLICY IF EXISTS "Enable read access for all users" ON product_receipt_items;

-- 2. Add a permissive policy for ALL authenticated users (Workers, Owners, Admins)
-- This ensures that if the data exists, it WILL be returned.
CREATE POLICY "Debug: Full Access for Authenticated Users"
ON product_receipt_items
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- 3. Also double check product_receipts just in case
-- (We assume you can already see the receipt header since you are on the page)
