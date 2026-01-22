-- Fixed Complete User Creation Function
-- Properly creates auth user with all required fields

CREATE OR REPLACE FUNCTION public.create_complete_user(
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
  v_encrypted_password TEXT;
  v_instance_id UUID;
  v_result JSON;
BEGIN
  -- Get the actual instance_id from existing auth users
  SELECT instance_id INTO v_instance_id 
  FROM auth.users 
  LIMIT 1;
  
  -- If no users exist, use a default
  IF v_instance_id IS NULL THEN
    v_instance_id := '00000000-0000-0000-0000-000000000000';
  END IF;
  
  -- Generate UUID for new user
  v_user_id := gen_random_uuid();
  
  -- Hash the password using crypt
  v_encrypted_password := crypt(p_password, gen_salt('bf'));
  
  -- Step 1: Insert into auth.users with ALL required fields
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    invited_at,
    confirmation_token,
    confirmation_sent_at,
    recovery_token,
    recovery_sent_at,
    email_change_token_new,
    email_change,
    email_change_sent_at,
    last_sign_in_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin,
    created_at,
    updated_at,
    phone,
    phone_confirmed_at,
    phone_change,
    phone_change_token,
    phone_change_sent_at,
    email_change_token_current,
    email_change_confirm_status,
    banned_until,
    reauthentication_token,
    reauthentication_sent_at,
    is_sso_user
  )
  VALUES (
    v_instance_id,
    v_user_id,
    'authenticated',
    'authenticated',
    p_email,
    v_encrypted_password,
    NOW(), -- Email confirmed
    NULL,
    '',
    NULL,
    '',
    NULL,
    '',
    '',
    NULL,
    NULL,
    '{"provider":"email","providers":["email"]}'::jsonb,
    json_build_object('full_name', p_full_name, 'role', p_role)::jsonb,
    false,
    NOW(),
    NOW(),
    NULL,
    NULL,
    '',
    '',
    NULL,
    '',
    0,
    NULL,
    '',
    NULL,
    false
  );
  
  -- Step 2: Insert into auth.identities
  INSERT INTO auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  )
  VALUES (
    v_user_id,
    v_user_id,
    json_build_object('sub', v_user_id::text, 'email', p_email)::jsonb,
    'email',
    NOW(),
    NOW(),
    NOW()
  );
  
  -- Step 3: Insert into public.users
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
  
  -- Return success
  v_result := json_build_object(
    'success', true,
    'user_id', v_user_id,
    'email', p_email,
    'message', 'User created successfully! They can now login.'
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

-- Grant execute
GRANT EXECUTE ON FUNCTION public.create_complete_user TO authenticated;
