-- DIAGNOSTIC SCRIPT: Check what's in the database and debug RLS
-- Run this to see what's actually happening

-- 1. Check if receipts exist (bypassing RLS by using SECURITY DEFINER)
SELECT COUNT(*) as total_receipts FROM product_receipts;

-- 2. Show all receipts with their IDs and who created them
SELECT 
  id,
  lr_number,
  status,
  receipt_date,
  entered_by,
  created_at
FROM product_receipts
ORDER BY created_at DESC
LIMIT 10;

-- 3. Check if receipt items exist
SELECT COUNT(*) as total_items FROM product_receipt_items;

-- 4. Show current user
SELECT 
  auth.uid() as current_user_id,
  (SELECT email FROM auth.users WHERE id = auth.uid()) as current_email;

-- 5. Check users table
SELECT id, email, role FROM public.users;

-- 6. Show current RLS policies on product_receipts
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies 
WHERE tablename IN ('product_receipts', 'product_receipt_items')
ORDER BY tablename, policyname;

-- 7. Check if RLS is actually enabled
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables 
WHERE tablename IN ('product_receipts', 'product_receipt_items');
