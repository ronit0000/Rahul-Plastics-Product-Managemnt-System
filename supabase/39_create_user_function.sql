-- Create user via database function (bypasses Edge Function issues)
-- This function creates a user in the users table
-- Note: Auth user creation still needs Supabase Dashboard OR working Edge Function

CREATE OR REPLACE FUNCTION public.create_user_profile(
  p_email TEXT,
  p_full_name TEXT,
  p_role TEXT DEFAULT 'worker',
  p_phone_number TEXT DEFAULT NULL,
  p_address TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id UUID;
  v_result JSON;
BEGIN
  -- Generate a new UUID for the user
  v_user_id := gen_random_uuid();
  
  -- Insert into users table
  INSERT INTO public.users (
    id,
    email,
    role,
    full_name,
    phone_number,
    address,
    status,
    created_at
  )
  VALUES (
    v_user_id,
    p_email,
    p_role,
    p_full_name,
    p_phone_number,
    p_address,
    'active',
    NOW()
  );
  
  -- Return success with user_id
  v_result := json_build_object(
    'success', true,
    'user_id', v_user_id,
    'email', p_email,
    'message', 'User profile created. Please create auth user in Supabase Dashboard with this email.'
  );
  
  RETURN v_result;
  
EXCEPTION
  WHEN unique_violation THEN
    RETURN json_build_object('success', false, 'error', 'User with this email already exists');
  WHEN OTHERS THEN
    RETURN json_build_object('success', false, 'error', SQLERRM);
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.create_user_profile TO authenticated;
