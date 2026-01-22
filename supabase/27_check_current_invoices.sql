-- Check all invoices in database now
SELECT 
  COUNT(*) as total_invoices
FROM invoices;

-- Show all invoices with details
SELECT 
  id,
  invoice_number,
  vendor_invoice_number,
  company_id,
  invoice_date,
  total_amount,
  created_at,
  created_by
FROM invoices
ORDER BY created_at DESC;

-- Check finalized receipts
SELECT 
  id,
  lr_number,
  status,
  invoice_number,
  invoice_id
FROM product_receipts
WHERE status = 'finalized'
ORDER BY verified_at DESC;
