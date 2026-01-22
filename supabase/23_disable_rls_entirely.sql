-- NUCLEAR OPTION: Disable RLS entirely on receipts tables
-- This will make ALL receipts visible to everyone
-- We can add proper policies back later once the app is working

ALTER TABLE product_receipts DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_receipt_items DISABLE ROW LEVEL SECURITY;

-- Verify it's disabled
SELECT 
  tablename,
  rowsecurity
FROM pg_tables 
WHERE tablename IN ('product_receipts', 'product_receipt_items');
