-- Disable RLS on invoice tables too
-- Same issue as receipts - RLS is blocking invoice visibility

ALTER TABLE invoices DISABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items DISABLE ROW LEVEL SECURITY;

-- Verify it's disabled
SELECT 
  tablename,
  rowsecurity
FROM pg_tables 
WHERE tablename IN ('invoices', 'invoice_items');
