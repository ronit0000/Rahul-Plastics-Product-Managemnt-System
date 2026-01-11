-- =====================================================
-- Rahul Plastics - Create Root User
-- Initialize Root User Account
-- Version: 1.0
-- Date: January 11, 2026
-- =====================================================

-- IMPORTANT: 
-- 1. First, create the user via Supabase Auth Dashboard or API
--    Email: rahulplastics@productmanagement.com
--    Password: <set a strong password>
-- 
-- 2. Copy the user UUID from auth.users table
-- 
-- 3. Replace 'YOUR_USER_UUID_HERE' below with the actual UUID
-- 
-- 4. Run this script to add root user to public.users table

-- =====================================================
-- INSERT ROOT USER
-- =====================================================

-- Method 1: If you have the auth user UUID
-- Replace 'YOUR_USER_UUID_HERE' with actual UUID from auth.users

INSERT INTO public.users (id, email, role, company_id, is_active, created_at, updated_at)
VALUES (
    '43516e41-9a6a-453b-81ce-f838c0e7b80b'::UUID,  -- Root user UUID
    'rahulplastics@productmanagement.com',
    'root',
    NULL,  -- Root user has no company
    true,
    NOW(),
    NOW()
)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- ALTERNATIVE: Create Auth User + Profile in One Go
-- =====================================================

-- If you want to create the user programmatically via SQL:
-- NOTE: This requires using Supabase Service Role key (not anon key)

-- Use this approach via Supabase Dashboard > SQL Editor with service role:
/*
-- 1. Create auth user first via Auth Admin API or Dashboard
-- 2. Then run the INSERT above with the generated UUID
*/

-- =====================================================
-- VERIFY ROOT USER
-- =====================================================

-- Check if root user exists
SELECT 
    id,
    email,
    role,
    is_active,
    created_at
FROM public.users 
WHERE email = 'rahulplastics@productmanagement.com';

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
DECLARE
    root_exists BOOLEAN;
BEGIN
    SELECT EXISTS(
        SELECT 1 FROM public.users 
        WHERE email = 'rahulplastics@productmanagement.com' AND role = 'root'
    ) INTO root_exists;
    
    IF root_exists THEN
        RAISE NOTICE '✅ Root user created successfully!';
        RAISE NOTICE '✅ Email: rahulplastics@productmanagement.com';
        RAISE NOTICE '✅ Role: ROOT';
        RAISE NOTICE '';
        RAISE NOTICE 'Root user can now:';
        RAISE NOTICE '- Create admin users';
        RAISE NOTICE '- View all audit logs';
        RAISE NOTICE '- Access all system features';
    ELSE
        RAISE NOTICE '⚠️  Root user not found!';
        RAISE NOTICE 'Please create auth user first, then run INSERT with correct UUID';
    END IF;
END $$;
