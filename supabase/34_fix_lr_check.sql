-- Fix LR Number Check - Create a function that bypasses RLS
-- This allows checking if LR exists across all users

-- 1. Create a function to check LR existence (runs with SECURITY DEFINER to bypass RLS)
CREATE OR REPLACE FUNCTION public.check_lr_number_exists(lr_num TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER -- This bypasses RLS
AS $$
DECLARE
  exists_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO exists_count
  FROM public.product_receipts
  WHERE lr_number = lr_num;
  
  RETURN exists_count > 0;
END;
$$;

-- 2. Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.check_lr_number_exists(TEXT) TO authenticated;

-- 3. Test the function
SELECT public.check_lr_number_exists('17067/20') as "LR 17067/20 exists?";
SELECT public.check_lr_number_exists('FAKE-LR-999') as "Fake LR exists?";
