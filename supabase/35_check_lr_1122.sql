-- Check if LR number 1122/2211 exists

-- 1. Direct query to check
SELECT 
  id,
  lr_number,
  receipt_date,
  status,
  entered_by
FROM product_receipts
WHERE lr_number = '1122/2211';

-- 2. Use the function
SELECT public.check_lr_number_exists('1122/2211') as "Does 1122/2211 exist?";

-- 3. Check similar LR numbers (case sensitivity, spaces, etc)
SELECT 
  lr_number,
  COUNT(*) as count
FROM product_receipts
WHERE lr_number LIKE '%1122%'
   OR lr_number LIKE '%2211%'
GROUP BY lr_number;
