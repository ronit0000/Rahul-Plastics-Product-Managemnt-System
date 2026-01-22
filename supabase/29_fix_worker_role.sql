-- Change worker@rahulplastics.com back to worker role
UPDATE public.users
SET role = 'worker'
WHERE email = 'worker@rahulplastics.com';

-- Verify the change
SELECT id, email, role FROM public.users;
