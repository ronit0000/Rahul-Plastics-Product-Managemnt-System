-- 0. FIX BAD TRIGGER DEPENDENCY
-- The existing trigger on invoices expects an 'updated_at' column, but the table had 'last_edited_at'.
-- We must add 'updated_at' before any UPDATE operations occur to prevent the "record 'new' has no field 'updated_at'" error.
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 1. Update invoices table

-- Make vendor_id nullable as it's no longer mandatory
ALTER TABLE invoices ALTER COLUMN vendor_id DROP NOT NULL;

-- Add invoice_number column
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS invoice_number TEXT;

-- Migrate existing data: Copy vendor_invoice_number to invoice_number
-- This UPDATE operation triggers 'invoices_updated_at', which updates the new 'updated_at' column.
UPDATE invoices SET invoice_number = vendor_invoice_number WHERE invoice_number IS NULL;

-- Make invoice_number NOT NULL now that we've backfilled
ALTER TABLE invoices ALTER COLUMN invoice_number SET NOT NULL;

-- Drop old unique constraint (on company_id, vendor_invoice_number)
ALTER TABLE invoices DROP CONSTRAINT IF EXISTS unique_invoice_per_company;

-- Add new unique constraint (on company_id, invoice_number)
ALTER TABLE invoices ADD CONSTRAINT unique_invoice_per_company UNIQUE (company_id, invoice_number);


-- 2. Update invoice_items table

-- Make product_id nullable (as per Sub-Phase 1.2 checklist)
ALTER TABLE invoice_items ALTER COLUMN product_id DROP NOT NULL;

-- Add receipt_item_id FK to product_receipt_items
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS receipt_item_id UUID REFERENCES product_receipt_items(id) ON DELETE SET NULL;

-- Add lr_number to track origin
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS lr_number TEXT;

-- 3. Add Indexes for new columns
CREATE INDEX IF NOT EXISTS idx_invoices_invoice_number ON invoices(invoice_number);
CREATE INDEX IF NOT EXISTS idx_invoice_items_receipt_item_id ON invoice_items(receipt_item_id);
CREATE INDEX IF NOT EXISTS idx_invoice_items_lr_number ON invoice_items(lr_number);
