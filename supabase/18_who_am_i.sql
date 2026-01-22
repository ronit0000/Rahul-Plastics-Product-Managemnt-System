-- SIMPLE DIAGNOSTIC: Show critical info only

-- 1. Who am I?
SELECT 
  auth.uid() as my_user_id,
  (SELECT email FROM auth.users WHERE id = auth.uid()) as my_email;
