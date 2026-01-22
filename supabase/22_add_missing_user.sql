-- FIX: Add the missing user to public.users table
-- This user created receipts but doesn't have a role assigned

-- Insert the user who created the receipts
INSERT INTO public.users (id, email, role)
VALUES (
  '698f20bd-44a3-49e7-962e-b8588858b542'::uuid,
  (SELECT email FROM auth.users WHERE id = '698f20bd-44a3-49e7-962e-b8588858b542'),
  'root'  -- Give them root access
)
ON CONFLICT (id) DO UPDATE 
SET role = 'root';

-- Verify it worked
SELECT id, email, role FROM public.users;
