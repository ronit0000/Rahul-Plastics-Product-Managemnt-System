-- BYPASS RLS: See actual data in the database
-- This uses ALTER to temporarily disable RLS so we can see what's there

-- Disable RLS temporarily
ALTER TABLE product_receipts DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_receipt_items DISABLE ROW LEVEL SECURITY;

-- Now show the data
SELECT COUNT(*) as total_receipts FROM product_receipts;
SELECT COUNT(*) as total_items FROM product_receipt_items;

-- Show all users
SELECT id, email, role FROM public.users;

-- Show recent receipts
SELECT 
  id,
  lr_number,
  status,
  entered_by,
  receipt_date
FROM product_receipts
ORDER BY created_at DESC
LIMIT 5;

-- Re-enable RLS
ALTER TABLE product_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_receipt_items ENABLE ROW LEVEL SECURITY;
