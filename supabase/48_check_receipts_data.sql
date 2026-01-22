-- Check if there are any product receipts in the database
SELECT 
    pr.id,
    pr.lr_number,
    pr.status,
    pr.receipt_date,
    c.name as company_name,
    t.name as transport_name,
    COUNT(pri.id) as item_count
FROM product_receipts pr
LEFT JOIN companies c ON c.id = pr.company_id
LEFT JOIN transports t ON t.id = pr.transport_id
LEFT JOIN product_receipt_items pri ON pri.receipt_id = pr.id
GROUP BY pr.id, pr.lr_number, pr.status, pr.receipt_date, c.name, t.name
ORDER BY pr.created_at DESC
LIMIT 10;
