-- 1. Create product_receipts table
CREATE TABLE IF NOT EXISTS product_receipts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  lr_number TEXT NOT NULL,
  transport_id UUID REFERENCES transports(id) NOT NULL,
  company_id UUID REFERENCES companies(id) NOT NULL,
  receipt_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'received_from_transport' CHECK (status IN ('received_from_transport', 'draft', 'finalized')),
  invoice_id UUID REFERENCES invoices(id),
  invoice_number TEXT,
  entered_by UUID REFERENCES auth.users(id) NOT NULL,
  verified_by UUID REFERENCES auth.users(id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT product_receipts_lr_number_key UNIQUE (lr_number)
);

-- 2. Create product_receipt_items table
CREATE TABLE IF NOT EXISTS product_receipt_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  receipt_id UUID REFERENCES product_receipts(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id),
  product_name TEXT NOT NULL,
  quantity DECIMAL(12,3) NOT NULL CHECK (quantity > 0),
  base_rate DECIMAL(12,2),
  gst_percentage DECIMAL(5,2),
  after_gst_rate DECIMAL(12,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Indexes
-- product_receipts indexes
CREATE INDEX IF NOT EXISTS idx_product_receipts_lr_number ON product_receipts(lr_number);
CREATE INDEX IF NOT EXISTS idx_product_receipts_company_id ON product_receipts(company_id);
CREATE INDEX IF NOT EXISTS idx_product_receipts_transport_id ON product_receipts(transport_id);
CREATE INDEX IF NOT EXISTS idx_product_receipts_status ON product_receipts(status);
CREATE INDEX IF NOT EXISTS idx_product_receipts_invoice_id ON product_receipts(invoice_id);
CREATE INDEX IF NOT EXISTS idx_product_receipts_receipt_date ON product_receipts(receipt_date);
CREATE INDEX IF NOT EXISTS idx_product_receipts_entered_by ON product_receipts(entered_by);

-- product_receipt_items indexes
CREATE INDEX IF NOT EXISTS idx_product_receipt_items_receipt_id ON product_receipt_items(receipt_id);
CREATE INDEX IF NOT EXISTS idx_product_receipt_items_product_id ON product_receipt_items(product_id);
CREATE INDEX IF NOT EXISTS idx_product_receipt_items_product_name ON product_receipt_items(product_name);

-- 4. Enable RLS
ALTER TABLE product_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_receipt_items ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for product_receipts

-- Owner and Admin can do everything
CREATE POLICY "Owner and Admin can do everything on product_receipts"
  ON product_receipts
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('owner', 'admin', 'root')
    )
  );

-- Workers can insert their own receipts
CREATE POLICY "Workers can insert own receipts"
  ON product_receipts
  FOR INSERT
  WITH CHECK (
    auth.uid() = entered_by
    AND
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'worker'
    )
  );

-- Workers can view their own receipts
CREATE POLICY "Workers can view own receipts"
  ON product_receipts
  FOR SELECT
  USING (
    entered_by = auth.uid() 
    OR 
    EXISTS ( -- Also allow if they are owner/admin (redundant but safe) or if we want them to see others? No, mostly own.
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('owner', 'admin', 'root')
    )
  );

-- Workers can update their own receipts only if status is 'received_from_transport'
CREATE POLICY "Workers can update own receipts if not verified"
  ON product_receipts
  FOR UPDATE
  USING (
    entered_by = auth.uid() 
    AND status = 'received_from_transport'
  )
  WITH CHECK (
    entered_by = auth.uid() 
    AND status = 'received_from_transport'
  );

-- Workers can delete their own receipts only if status is 'received_from_transport'
CREATE POLICY "Workers can delete own receipts if not verified"
  ON product_receipts
  FOR DELETE
  USING (
    entered_by = auth.uid() 
    AND status = 'received_from_transport'
  );


-- 6. RLS Policies for product_receipt_items

-- Owner and Admin can do everything
CREATE POLICY "Owner and Admin can do everything on product_receipt_items"
  ON product_receipt_items
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('owner', 'admin', 'root')
    )
  );

-- Workers can insert items for their own receipts (handled via receipt_id check usually, but simplified here)
-- We check if the parent receipt belongs to the user
CREATE POLICY "Workers can insert items for own receipts"
  ON product_receipt_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM product_receipts
      WHERE product_receipts.id = receipt_id
      AND product_receipts.entered_by = auth.uid()
      AND product_receipts.status = 'received_from_transport'
    )
  );

-- Workers can view items for their own receipts
CREATE POLICY "Workers can view items for own receipts"
  ON product_receipt_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM product_receipts
      WHERE product_receipts.id = receipt_id
      AND (
        product_receipts.entered_by = auth.uid()
        OR
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role IN ('owner', 'admin', 'root')
        )
      )
    )
  );

-- Workers can update/delete items for their own receipts if status is correct
CREATE POLICY "Workers can update items for own unverified receipts"
  ON product_receipt_items
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM product_receipts
      WHERE product_receipts.id = receipt_id
      AND product_receipts.entered_by = auth.uid()
      AND product_receipts.status = 'received_from_transport'
    )
  );

CREATE POLICY "Workers can delete items for own unverified receipts"
  ON product_receipt_items
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM product_receipts
      WHERE product_receipts.id = receipt_id
      AND product_receipts.entered_by = auth.uid()
      AND product_receipts.status = 'received_from_transport'
    )
  );

-- 7. Setup updated_at triggers
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_product_receipts_updated_at') THEN
        CREATE TRIGGER update_product_receipts_updated_at
        BEFORE UPDATE ON product_receipts
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_product_receipt_items_updated_at') THEN
        CREATE TRIGGER update_product_receipt_items_updated_at
        BEFORE UPDATE ON product_receipt_items
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;
