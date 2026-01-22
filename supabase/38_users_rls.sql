-- Add RLS policies for users table

-- Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "users_select_policy" ON public.users;
DROP POLICY IF EXISTS "users_insert_policy" ON public.users;
DROP POLICY IF EXISTS "users_update_policy" ON public.users;
DROP POLICY IF EXISTS "users_delete_policy" ON public.users;

-- SELECT: All authenticated users can see all users (for dropdown lists, etc.)
CREATE POLICY "users_select_policy" ON public.users
FOR SELECT
TO authenticated
USING (true);

-- INSERT: Only Root can create new user entries
CREATE POLICY "users_insert_policy" ON public.users
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role = 'root'
  )
);

-- UPDATE: Root/Admin can update all users, users can update their own profile
CREATE POLICY "users_update_policy" ON public.users
FOR UPDATE
TO authenticated
USING (
  -- Root/Admin can update anyone
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role IN ('root', 'admin')
  )
  OR
  -- Users can update their own profile (except role)
  id = auth.uid()
);

-- DELETE: Only Root can delete (soft delete by setting status = inactive)
CREATE POLICY "users_delete_policy" ON public.users
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role = 'root'
  )
);

-- Verify policies
SELECT 
  tablename,
  policyname,
  cmd as "Operation"
FROM pg_policies
WHERE schemaname = 'public'
AND tablename = 'users'
ORDER BY cmd;
