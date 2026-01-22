-- Fix dummy worker ID issue
-- Create a "System User" entry for the orphaned user ID

-- Insert the dummy user as "System User (Legacy)"
INSERT INTO public.users (
  id, 
  email, 
  role, 
  full_name, 
  status,
  created_at
)
VALUES (
  '698f20bd-44a3-49e7-962e-b8588858b542',  -- The existing dummy ID from receipts
  'system.legacy@rahulplastics.com',
  'worker',
  'System User (Legacy Data)',
  'inactive',  -- Inactive since not a real user
  NOW()
)
ON CONFLICT (id) DO UPDATE
SET 
  email = 'system.legacy@rahulplastics.com',
  full_name = 'System User (Legacy Data)',
  status = 'inactive';

-- Verify the fix
SELECT 
  id,
  email,
  role,
  full_name,
  status
FROM public.users
WHERE id = '698f20bd-44a3-49e7-962e-b8588858b542';

-- Check receipts now have a valid user reference
SELECT 
  pr.lr_number,
  pr.entered_by,
  u.full_name as "Entered By User",
  u.email
FROM product_receipts pr
LEFT JOIN public.users u ON pr.entered_by = u.id
WHERE pr.entered_by = '698f20bd-44a3-49e7-962e-b8588858b542'
LIMIT 5;
