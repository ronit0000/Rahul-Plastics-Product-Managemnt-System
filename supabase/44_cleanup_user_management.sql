-- Cleanup script for removing user management system
-- Run this in Supabase SQL Editor

-- ============================================
-- STEP 1: Drop admin_staff table
-- ============================================
DROP TABLE IF EXISTS public.admin_staff CASCADE;

-- ============================================
-- STEP 2: Drop user_profiles table
-- ============================================
DROP TABLE IF EXISTS public.user_profiles CASCADE;

-- ============================================
-- STEP 3: Clean up test users - keep only root user
-- ============================================
-- Delete the ronit@rahulplastics.com user from public.users
DELETE FROM public.users WHERE email = 'ronit@rahulplastics.com' OR id = 'd292ff11-23c8-4c13-b912-cae9fd175315';

-- Delete the ronit@rahulplastics.com user from auth.users
DELETE FROM auth.users WHERE email = 'ronit@rahulplastics.com' OR id = 'd292ff11-23c8-4c13-b912-cae9fd175315';

-- ============================================
-- STEP 4: Clean up any RPC functions related to user management
-- ============================================
DROP FUNCTION IF EXISTS create_user_with_profile(TEXT, TEXT, TEXT, TEXT, TEXT) CASCADE;
DROP FUNCTION IF EXISTS create_employee(TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN) CASCADE;

-- ============================================
-- NOTES:
-- ============================================
-- 1. The 'users' table will only have the root user (rahulplastics@productmanagement.com)
-- 2. Auth user ronit@rahulplastics.com is DELETED
-- 3. Root user login will still work
--
-- To verify remaining users:
SELECT id, email, role, is_active FROM public.users;
--
-- To verify auth users:
SELECT id, email, created_at FROM auth.users;
