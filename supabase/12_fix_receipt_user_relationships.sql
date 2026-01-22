-- The API cannot access relationships to the 'auth' schema.
-- We must reference 'public.users' instead.

-- 1. Drop existing constraints (referencing auth.users)
-- Note: We use specific names trying to match standard naming. 
-- If these fail, we might need to look up the constraint names, but usually they are table_column_fkey.

DO $$
BEGIN
    -- Drop entered_by constraint if it exists
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'product_receipts_entered_by_fkey') THEN
        ALTER TABLE product_receipts DROP CONSTRAINT product_receipts_entered_by_fkey;
    END IF;

    -- Drop verified_by constraint if it exists
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'product_receipts_verified_by_fkey') THEN
        ALTER TABLE product_receipts DROP CONSTRAINT product_receipts_verified_by_fkey;
    END IF;
END $$;

-- 2. Add new constraints referencing public.users
ALTER TABLE product_receipts
    ADD CONSTRAINT product_receipts_entered_by_fkey
    FOREIGN KEY (entered_by)
    REFERENCES public.users(id);

ALTER TABLE product_receipts
    ADD CONSTRAINT product_receipts_verified_by_fkey
    FOREIGN KEY (verified_by)
    REFERENCES public.users(id);

-- 3. Reload Schema Cache
NOTIFY pgrst, 'reload schema';
