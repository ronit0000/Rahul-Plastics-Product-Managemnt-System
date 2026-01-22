-- Count receipts and show who created them
SELECT 
  COUNT(*) as total_receipts,
  entered_by as creator_user_id
FROM product_receipts
GROUP BY entered_by;
