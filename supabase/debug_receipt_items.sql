
-- Debug script to check receipt items
SELECT 
    pr.id as receipt_id,
    pr.lr_number,
    pr.status,
    pri.id as item_id,
    pri.product_name,
    pri.quantity
FROM product_receipts pr
LEFT JOIN product_receipt_items pri ON pr.id = pri.receipt_id
WHERE pr.lr_number LIKE '%17067/20%';
