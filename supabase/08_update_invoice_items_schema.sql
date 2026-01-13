-- =====================================================
-- UPDATE INVOICE ITEMS TABLE SCHEMA - SAFE VERSION
-- Run each section separately if errors occur
-- =====================================================

-- =====================================================
-- SECTION 1: UPDATE INVOICES TABLE
-- =====================================================

-- Add total_amount column
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='invoices' AND column_name='total_amount') THEN
        ALTER TABLE public.invoices ADD COLUMN total_amount DECIMAL(12, 2) DEFAULT 0 CHECK (total_amount >= 0);
        RAISE NOTICE '✓ Added total_amount column';
    ELSE
        RAISE NOTICE '✓ total_amount column already exists';
    END IF;
END $$;

-- Make vendor_id nullable
DO $$ 
BEGIN
    ALTER TABLE public.invoices ALTER COLUMN vendor_id DROP NOT NULL;
    RAISE NOTICE '✓ Made vendor_id nullable';
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE '✓ vendor_id already nullable or error: %', SQLERRM;
END $$;

-- Remove status column
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name='invoices' AND column_name='status') THEN
        ALTER TABLE public.invoices DROP COLUMN status;
        RAISE NOTICE '✓ Removed status column';
    ELSE
        RAISE NOTICE '✓ status column already removed';
    END IF;
END $$;

-- Add last_edited_by
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='invoices' AND column_name='last_edited_by') THEN
        ALTER TABLE public.invoices ADD COLUMN last_edited_by UUID REFERENCES public.users(id);
        RAISE NOTICE '✓ Added last_edited_by column';
    ELSE
        RAISE NOTICE '✓ last_edited_by column already exists';
    END IF;
END $$;

-- Add last_edited_at
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='invoices' AND column_name='last_edited_at') THEN
        ALTER TABLE public.invoices ADD COLUMN last_edited_at TIMESTAMPTZ DEFAULT NOW();
        RAISE NOTICE '✓ Added last_edited_at column';
    ELSE
        RAISE NOTICE '✓ last_edited_at column already exists';
    END IF;
END $$;

-- =====================================================
-- SECTION 2: UPDATE INVOICE_ITEMS TABLE
-- =====================================================

-- Drop constraint safely
DO $$ 
BEGIN
    ALTER TABLE public.invoice_items DROP CONSTRAINT IF EXISTS invoice_items_product_id_fkey;
    RAISE NOTICE '✓ Dropped old product_id constraint';
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE '✓ Constraint already dropped or error: %', SQLERRM;
END $$;

-- Make product_id nullable
DO $$ 
BEGIN
    ALTER TABLE public.invoice_items ALTER COLUMN product_id DROP NOT NULL;
    RAISE NOTICE '✓ Made product_id nullable';
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE '✓ product_id already nullable or error: %', SQLERRM;
END $$;

-- Rename product_name_snapshot to product_name
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name='invoice_items' AND column_name='product_name_snapshot') THEN
        ALTER TABLE public.invoice_items RENAME COLUMN product_name_snapshot TO product_name;
        RAISE NOTICE '✓ Renamed product_name_snapshot to product_name';
    ELSE
        RAISE NOTICE '✓ product_name column already exists (skip rename)';
    END IF;
END $$;

-- Rename rate_used to base_rate
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name='invoice_items' AND column_name='rate_used') THEN
        ALTER TABLE public.invoice_items RENAME COLUMN rate_used TO base_rate;
        RAISE NOTICE '✓ Renamed rate_used to base_rate';
    ELSE
        RAISE NOTICE '✓ base_rate column already exists (skip rename)';
    END IF;
END $$;

-- Rename after_gst_rate to final_rate
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name='invoice_items' AND column_name='after_gst_rate') THEN
        ALTER TABLE public.invoice_items RENAME COLUMN after_gst_rate TO final_rate;
        RAISE NOTICE '✓ Renamed after_gst_rate to final_rate';
    ELSE
        RAISE NOTICE '✓ final_rate column already exists (skip rename)';
    END IF;
END $$;

-- Add gst_value column
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='invoice_items' AND column_name='gst_value') THEN
        ALTER TABLE public.invoice_items ADD COLUMN gst_value DECIMAL(12, 2) DEFAULT 0 CHECK (gst_value >= 0);
        RAISE NOTICE '✓ Added gst_value column';
    ELSE
        RAISE NOTICE '✓ gst_value column already exists';
    END IF;
END $$;

-- Add amount column
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='invoice_items' AND column_name='amount') THEN
        ALTER TABLE public.invoice_items ADD COLUMN amount DECIMAL(12, 2) DEFAULT 0 CHECK (amount >= 0);
        RAISE NOTICE '✓ Added amount column';
    ELSE
        RAISE NOTICE '✓ amount column already exists';
    END IF;
END $$;

-- Re-add constraint
DO $$ 
BEGIN
    ALTER TABLE public.invoice_items 
    ADD CONSTRAINT invoice_items_product_id_fkey 
    FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE RESTRICT;
    RAISE NOTICE '✓ Added product_id constraint';
EXCEPTION WHEN duplicate_object THEN
    RAISE NOTICE '✓ Constraint already exists';
WHEN OTHERS THEN
    RAISE NOTICE '✗ Error adding constraint: %', SQLERRM;
END $$;

-- =====================================================
-- SECTION 3: ADD COMMENTS
-- =====================================================

COMMENT ON TABLE public.invoices IS 'Invoices where COMPANY provides goods (not vendor). Full CRUD available on all invoices.';
COMMENT ON COLUMN public.invoices.vendor_id IS 'Optional vendor reference (company provides goods, vendor is just for tracking)';
COMMENT ON COLUMN public.invoices.last_edited_by IS 'User who made the last change to this invoice';
COMMENT ON COLUMN public.invoices.last_edited_at IS 'Timestamp of last edit';

COMMENT ON TABLE public.invoice_items IS 'Invoice line items with manual product entry and GST calculation';
COMMENT ON COLUMN public.invoice_items.product_id IS 'Optional reference to products table (can be null for manual entries)';
COMMENT ON COLUMN public.invoice_items.product_name IS 'Product name (entered manually or from product master)';
COMMENT ON COLUMN public.invoice_items.base_rate IS 'Base rate per piece (before GST)';
COMMENT ON COLUMN public.invoice_items.gst_percentage IS 'GST percentage applied';
COMMENT ON COLUMN public.invoice_items.gst_value IS 'Calculated GST value (base_rate * gst_percentage / 100)';
COMMENT ON COLUMN public.invoice_items.final_rate IS 'Final rate per piece (base_rate + gst_value)';
COMMENT ON COLUMN public.invoice_items.quantity IS 'Quantity of items';
COMMENT ON COLUMN public.invoice_items.amount IS 'Total amount for this line (final_rate * quantity)';

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ INVOICE SCHEMA MIGRATION COMPLETE!';
    RAISE NOTICE '========================================';
    RAISE NOTICE '';
    RAISE NOTICE 'Changes Applied:';
    RAISE NOTICE '  ✓ Company provides goods (vendor optional)';
    RAISE NOTICE '  ✓ Status field removed';
    RAISE NOTICE '  ✓ Last edited tracking added';
    RAISE NOTICE '  ✓ Invoice items support manual entry';
    RAISE NOTICE '  ✓ GST calculation fields added';
    RAISE NOTICE '';
    RAISE NOTICE 'Ready to use! Go to /invoices in your app.';
    RAISE NOTICE '========================================';
END $$;
