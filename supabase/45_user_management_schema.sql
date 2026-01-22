-- ============================================
-- User Management System Schema
-- Simple 2-role system: owner + worker
-- ============================================

-- Step 1: Update users table to support username and deactivation tracking
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS username TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS full_name TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMPTZ;

-- Create index for username lookups
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);

-- Step 2: Update existing root user with username
UPDATE public.users 
SET username = 'root', 
    full_name = 'Root Administrator'
WHERE email = 'rahulplastics@productmanagement.com';

-- Step 3: Update role constraint to include only root, owner, worker
ALTER TABLE public.users 
DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE public.users 
ADD CONSTRAINT users_role_check 
CHECK (role IN ('root', 'owner', 'worker'));

-- Step 4: Create function to check if user can be deleted (24hr rule)
CREATE OR REPLACE FUNCTION can_delete_user(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = user_id
    AND is_active = false
    AND deactivated_at IS NOT NULL
    AND deactivated_at < NOW() - INTERVAL '24 hours'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 5: Add comment for documentation
COMMENT ON COLUMN public.users.username IS 'Username for login (converted to email internally)';
COMMENT ON COLUMN public.users.deactivated_at IS 'Timestamp when user was deactivated. User can only be deleted 24hrs after this.';
COMMENT ON FUNCTION can_delete_user IS 'Returns true if user has been inactive for 24+ hours and can be deleted';

-- Verification queries
SELECT id, email, username, full_name, role, is_active, deactivated_at 
FROM public.users
ORDER BY created_at;
