-- =====================================================
-- Rahul Plastics - Setup Worker User Role
-- Helper script to assign 'worker' role to an auth user
-- =====================================================

-- INSTRUCTIONS:
-- 1. Open Supabase Dashboard -> Authentication
-- 2. Click "Add User"
-- 3. Create a new user:
--    - Email: worker@rahulplastics.com
--    - Password: worker123 (or your choice)
--    - Auto Confirm: Yes (if option exists)
-- 4. Run this script in SQL Editor

DO $$
DECLARE
    target_email TEXT := 'worker@rahulplastics.com';
    user_id UUID;
BEGIN
    -- Try to find the user in auth.users table
    -- Note: auth.users is accessible in Supabase SQL Editor
    SELECT id INTO user_id FROM auth.users WHERE email = target_email;

    IF user_id IS NOT NULL THEN
        -- Insert or Update public.users
        INSERT INTO public.users (id, email, role, is_active, created_at, updated_at)
        VALUES (
            user_id, 
            target_email, 
            'worker', 
            true, 
            NOW(), 
            NOW()
        )
        ON CONFLICT (id) DO UPDATE 
        SET 
            role = 'worker',
            is_active = true,
            updated_at = NOW();
            
        RAISE NOTICE '✅ SUCCESS: User % is now setup as a WORKER.', target_email;
    ELSE
        RAISE NOTICE '⚠️ WARNING: User % not found in Authentication system!', target_email;
        RAISE NOTICE 'Please create the user first in Supabase Dashboard > Authentication > Add User';
    END IF;
END $$;
