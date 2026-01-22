-- Check and fix user roles

-- 1. FIRST: Check current roles
SELECT 
  id,
  email,
  role,
  created_at
FROM public.users
ORDER BY email;

-- 2. FIX: Set correct roles
UPDATE public.users
SET role = 'worker'
WHERE email = 'worker@rahulplastics.com';

UPDATE public.users
SET role = 'root'
WHERE email = 'rahulplastics@productmanagement.com';

-- 3. VERIFY: Check roles again
SELECT 
  email,
  role,
  'UPDATED' as status
FROM public.users
ORDER BY email;
