-- Database RPC Function to Create Users
-- This runs with SECURITY DEFINER so it has elevated privileges

CREATE OR REPLACE FUNCTION public.rpc_create_user(
  p_email TEXT,
  p_password TEXT,
  p_role TEXT,
  p_full_name TEXT,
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
  -- Note: This creates the profile, but auth user must still be created manually
  -- Generate UUID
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
  )
  RETURNING id INTO v_user_id;
  
  -- Return success with instructions
  v_result := json_build_object(
    'success', true,
    'user_id', v_user_id,
    'email', p_email,
    'password', p_password,
    'message', 'User profile created. Now create auth user in Supabase Dashboard with this email and password.',
    'instructions', array[
      'Go to Supabase Dashboard → Authentication → Users',
      'Click "Add User"',
      'Email: ' || p_email,
      'Password: ' || p_password,
      'Auto Confirm: YES',
      'Click Create'
    ]
  );
  
  RETURN v_result;
  
EXCEPTION
  WHEN unique_violation THEN
    RETURN json_build_object(
      'success', false, 
      'error', 'User with this email already exists'
    );
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false, 
      'error', SQLERRM
    );
END;
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.rpc_create_user TO authenticated;

-- Test the function
-- SELECT public.rpc_create_user('test@example.com', 'password123', 'worker', 'Test User', '+91 1234567890', 'Test Address');
