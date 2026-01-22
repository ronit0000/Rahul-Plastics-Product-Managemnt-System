-- Diagnostic: Check why RLS isn't filtering in the app
-- Run this while logged into your app as a worker

-- 1. Check what user the app is authenticating as
SELECT 
  auth.uid() as "Current Auth User ID",
  u.email,
  u.role
FROM public.users u
WHERE u.id = auth.uid();

-- 2. Check receipts and who created them
SELECT 
  id,
  lr_number,
  entered_by,
  CASE 
    WHEN entered_by = auth.uid() THEN 'YOUR RECEIPT'
    ELSE 'OTHER USER RECEIPT'
  END as "Ownership"
FROM product_receipts
ORDER BY created_at DESC;

-- 3. Check if the RLS policy is actually filtering
-- This should show different counts for worker vs root
SELECT 
  COUNT(*) as "Receipts You Can See"
FROM product_receipts;

-- 4. Check user roles
SELECT 
  id,
  email,
  role
FROM public.users
ORDER BY role, email;
