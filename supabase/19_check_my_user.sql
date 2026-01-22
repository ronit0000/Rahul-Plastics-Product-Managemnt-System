-- Check if I exist in public.users table
SELECT id, email, role 
FROM public.users 
WHERE id = auth.uid();
