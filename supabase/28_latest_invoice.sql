-- Check for the latest invoice
SELECT 
  id,
  invoice_number,
  vendor_invoice_number,
  company_id,
  total_amount,
  created_at
FROM invoices
ORDER BY created_at DESC
LIMIT 5;

-- Count total invoices
SELECT COUNT(*) as total FROM invoices;
