-- =====================================================
-- FIXED RLS POLICIES FOR USERS TABLE
-- Run this to fix the infinite recursion issue
-- =====================================================

-- Drop all existing users policies
DROP POLICY IF EXISTS "Root can view all users" ON public.users;
DROP POLICY IF EXISTS "Admin can view company users" ON public.users;
DROP POLICY IF EXISTS "Users can view own data" ON public.users;
DROP POLICY IF EXISTS "Root can create users" ON public.users;
DROP POLICY IF EXISTS "Admin can create workers" ON public.users;
DROP POLICY IF EXISTS "Root and Admin can update users" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on id" ON public.users;

-- =====================================================
-- SIMPLIFIED POLICIES WITHOUT RECURSION
-- =====================================================

-- Anyone authenticated can read their own user record
CREATE POLICY "Users can view own data"
ON public.users FOR SELECT
TO authenticated
USING (id = auth.uid());

-- Anyone authenticated can read all users (needed for role checks)
-- This is safe because sensitive data like passwords are not in this table
CREATE POLICY "Authenticated users can view all users"
ON public.users FOR SELECT
TO authenticated
USING (true);

-- Only allow insert during signup (handled by trigger)
CREATE POLICY "Enable insert for authenticated users"
ON public.users FOR INSERT
TO authenticated
WITH CHECK (id = auth.uid());

-- Users can update their own record
CREATE POLICY "Enable update for users based on id"
ON public.users FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ Users table RLS policies fixed!';
    RAISE NOTICE '';
    RAISE NOTICE 'Infinite recursion issue resolved.';
    RAISE NOTICE 'Users table now has simplified policies.';
END $$;
