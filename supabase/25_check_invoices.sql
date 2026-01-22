-- Check if any invoices exist in the database
SELECT 
  COUNT(*) as total_invoices 
FROM invoices;

-- Show all invoices
SELECT 
  id,
  invoice_number,
  vendor_invoice_number,
  company_id,
  invoice_date,
  total_amount,
  created_at
FROM invoices
ORDER BY created_at DESC
LIMIT 10;

-- Show invoice items
SELECT COUNT(*) as total_invoice_items FROM invoice_items;
