-- Check if receipts were verified and linked to invoices
SELECT 
  pr.id,
  pr.lr_number,
  pr.status,
  pr.invoice_number,
  pr.invoice_id,
  pr.verified_by,
  pr.verified_at
FROM product_receipts pr
WHERE pr.status = 'finalized'
ORDER BY pr.verified_at DESC;

-- Check for any invoices created today
SELECT 
  id,
  invoice_number,
  vendor_invoice_number,
  company_id,
  invoice_date,
  total_amount,
  created_at
FROM invoices
WHERE DATE(created_at) = CURRENT_DATE
ORDER BY created_at DESC;
