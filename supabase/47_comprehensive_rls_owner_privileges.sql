-- Comprehensive RLS Policy Update for Owner Role
-- =====================================================
-- This script updates ALL RLS policies to include 'owner' role
-- Owner has full privileges equal to root/admin
-- =====================================================

-- USERS TABLE
-- =====================================================
DROP POLICY IF EXISTS "Users can view their own data" ON public.users;
DROP POLICY IF EXISTS "Admin can view all users" ON public.users;
DROP POLICY IF EXISTS "Admin can update users" ON public.users;
DROP POLICY IF EXISTS "Admin can insert users" ON public.users;
DROP POLICY IF EXISTS "Admin can delete users" ON public.users;
DROP POLICY IF EXISTS "Users can view their own data and admins see all" ON public.users;
DROP POLICY IF EXISTS "Admin and owner can update users" ON public.users;
DROP POLICY IF EXISTS "Admin and owner can insert users" ON public.users;
DROP POLICY IF EXISTS "Admin and owner can delete users" ON public.users;
DROP POLICY IF EXISTS "Users can view own data, admins view all" ON public.users;
DROP POLICY IF EXISTS "Admins and owners can update users" ON public.users;
DROP POLICY IF EXISTS "Admins and owners can insert users" ON public.users;
DROP POLICY IF EXISTS "Admins and owners can delete users" ON public.users;

-- Read: Users see own data, admin/owner/root see all (use security definer function to avoid recursion)
CREATE POLICY "Users can view own data, admins view all"
ON public.users FOR SELECT
USING (
  auth.uid() = id OR
  get_user_role(auth.uid()) IN ('root', 'admin', 'owner')
);

-- Update: Admin/owner/root can update all users
CREATE POLICY "Admins and owners can update users"
ON public.users FOR UPDATE
USING (
  get_user_role(auth.uid()) IN ('root', 'admin', 'owner')
);

-- Insert: Admin/owner/root can create users
CREATE POLICY "Admins and owners can insert users"
ON public.users FOR INSERT
WITH CHECK (
  get_user_role(auth.uid()) IN ('root', 'admin', 'owner')
);

-- Delete: Admin/owner/root can delete users
CREATE POLICY "Admins and owners can delete users"
ON public.users FOR DELETE
USING (
  get_user_role(auth.uid()) IN ('root', 'admin', 'owner')
);


-- COMPANIES TABLE
-- =====================================================
DROP POLICY IF EXISTS "Root can view all companies" ON public.companies;
DROP POLICY IF EXISTS "Admin can view own company" ON public.companies;
DROP POLICY IF EXISTS "Root can insert companies" ON public.companies;
DROP POLICY IF EXISTS "Root can update companies" ON public.companies;
DROP POLICY IF EXISTS "Admin can update own company" ON public.companies;
DROP POLICY IF EXISTS "Root can delete companies" ON public.companies;
DROP POLICY IF EXISTS "Root and owner can view all companies, admin can view own" ON public.companies;
DROP POLICY IF EXISTS "Root and owner can insert companies" ON public.companies;
DROP POLICY IF EXISTS "Root and owner can update all companies, admin can update own" ON public.companies;
DROP POLICY IF EXISTS "Root and owner can delete companies" ON public.companies;

-- Read: Root/owner see all, admin sees own company
CREATE POLICY "Root and owner can view all companies, admin can view own"
ON public.companies FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'owner') OR
      (users.role = 'admin' AND users.company_id = companies.id)
    )
  )
);

-- Insert: Root/owner can create companies
CREATE POLICY "Root and owner can insert companies"
ON public.companies FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role IN ('root', 'owner')
  )
);

-- Update: Root/owner can update all, admin can update own
CREATE POLICY "Root and owner can update all companies, admin can update own"
ON public.companies FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'owner') OR
      (users.role = 'admin' AND users.company_id = companies.id)
    )
  )
);

-- Delete: Root/owner can delete companies
CREATE POLICY "Root and owner can delete companies"
ON public.companies FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role IN ('root', 'owner')
  )
);


-- VENDORS TABLE
-- =====================================================
DROP POLICY IF EXISTS "Root can view all vendors" ON public.vendors;
DROP POLICY IF EXISTS "Admin can view company vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root can insert vendors" ON public.vendors;
DROP POLICY IF EXISTS "Admin can insert vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root can update vendors" ON public.vendors;
DROP POLICY IF EXISTS "Admin can update company vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root can delete vendors" ON public.vendors;
DROP POLICY IF EXISTS "Admin can delete company vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root, owner, and admin can view all vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root, owner, and admin can insert vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root, owner, and admin can update vendors" ON public.vendors;
DROP POLICY IF EXISTS "Root, owner, and admin can delete vendors" ON public.vendors;

-- Read: Root/owner/admin can view all vendors (vendors are global)
CREATE POLICY "Root, owner, and admin can view all vendors"
ON public.vendors FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role IN ('root', 'admin', 'owner')
  )
);

-- Insert: Root/owner/admin can create vendors
CREATE POLICY "Root, owner, and admin can insert vendors"
ON public.vendors FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role IN ('root', 'admin', 'owner')
  )
);

-- Update: Root/owner/admin can update vendors
CREATE POLICY "Root, owner, and admin can update vendors"
ON public.vendors FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role IN ('root', 'admin', 'owner')
  )
);

-- Delete: Root/owner/admin can delete vendors
CREATE POLICY "Root, owner, and admin can delete vendors"
ON public.vendors FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role IN ('root', 'admin', 'owner')
  )
);


-- PRODUCTS TABLE
-- =====================================================
DROP POLICY IF EXISTS "Root can view all products" ON public.products;
DROP POLICY IF EXISTS "Admin can view company products" ON public.products;
DROP POLICY IF EXISTS "Worker can view company products" ON public.products;
DROP POLICY IF EXISTS "Root can insert products" ON public.products;
DROP POLICY IF EXISTS "Admin can insert products" ON public.products;
DROP POLICY IF EXISTS "Root can update products" ON public.products;
DROP POLICY IF EXISTS "Admin can update company products" ON public.products;
DROP POLICY IF EXISTS "Root can delete products" ON public.products;
DROP POLICY IF EXISTS "Admin can delete company products" ON public.products;
DROP POLICY IF EXISTS "Root and owner see all products, others see company products" ON public.products;
DROP POLICY IF EXISTS "Root, owner, and admin can insert products" ON public.products;
DROP POLICY IF EXISTS "Root and owner update all products, admin updates company products" ON public.products;
DROP POLICY IF EXISTS "Root and owner delete all products, admin deletes company products" ON public.products;

-- Read: Root/owner see all, admin/worker see company products
CREATE POLICY "Root and owner see all products, others see company products"
ON public.products FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'owner') OR
      users.company_id = products.company_id
    )
  )
);

-- Insert: Root/owner/admin can create products
CREATE POLICY "Root, owner, and admin can insert products"
ON public.products FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'owner') OR
      (users.role = 'admin' AND users.company_id = company_id)
    )
  )
);

-- Update: Root/owner update all, admin updates company products
CREATE POLICY "Root and owner update all products, admin updates company products"
ON public.products FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'owner') OR
      (users.role = 'admin' AND users.company_id = products.company_id)
    )
  )
);

-- Delete: Root/owner delete all, admin deletes company products
CREATE POLICY "Root and owner delete all products, admin deletes company products"
ON public.products FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'owner') OR
      (users.role = 'admin' AND users.company_id = products.company_id)
    )
  )
);


-- INVOICES TABLE
-- =====================================================
DROP POLICY IF EXISTS "Root can view all invoices" ON public.invoices;
DROP POLICY IF EXISTS "Admin can view company invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root can insert invoices" ON public.invoices;
DROP POLICY IF EXISTS "Admin can insert invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root can update invoices" ON public.invoices;
DROP POLICY IF EXISTS "Admin can update company invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root can delete invoices" ON public.invoices;
DROP POLICY IF EXISTS "Admin can delete company invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root and owner see all invoices, admin sees company invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root, owner, and admin can insert invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root and owner update all invoices, admin updates company invoices" ON public.invoices;
DROP POLICY IF EXISTS "Root and owner delete all invoices, admin deletes company invoices" ON public.invoices;

-- Read: Root/owner see all, admin sees company invoices
CREATE POLICY "Root and owner see all invoices, admin sees company invoices"
ON public.invoices FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'owner') OR
      (users.role = 'admin' AND users.company_id = invoices.company_id)
    )
  )
);

-- Insert: Root/owner/admin can create invoices
CREATE POLICY "Root, owner, and admin can insert invoices"
ON public.invoices FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'owner') OR
      (users.role = 'admin' AND users.company_id = company_id)
    )
  )
);

-- Update: Root/owner update all, admin updates company invoices
CREATE POLICY "Root and owner update all invoices, admin updates company invoices"
ON public.invoices FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'owner') OR
      (users.role = 'admin' AND users.company_id = invoices.company_id)
    )
  )
);

-- Delete: Root/owner delete all, admin deletes company invoices
CREATE POLICY "Root and owner delete all invoices, admin deletes company invoices"
ON public.invoices FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'owner') OR
      (users.role = 'admin' AND users.company_id = invoices.company_id)
    )
  )
);


-- INVOICE_ITEMS TABLE
-- =====================================================
DROP POLICY IF EXISTS "Root can view all invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Admin can view company invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root can insert invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Admin can insert invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root can update invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Admin can update company invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root can delete invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Admin can delete company invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root and owner see all invoice items, admin sees company items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root, owner, and admin can insert invoice items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root and owner update all items, admin updates company items" ON public.invoice_items;
DROP POLICY IF EXISTS "Root and owner delete all items, admin deletes company items" ON public.invoice_items;

-- Read: Root/owner see all, admin sees company invoice items
CREATE POLICY "Root and owner see all invoice items, admin sees company items"
ON public.invoice_items FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.invoices i ON i.id = invoice_items.invoice_id
    WHERE u.id = auth.uid()
    AND (
      u.role IN ('root', 'owner') OR
      (u.role = 'admin' AND u.company_id = i.company_id)
    )
  )
);

-- Insert: Root/owner/admin can create invoice items
CREATE POLICY "Root, owner, and admin can insert invoice items"
ON public.invoice_items FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.invoices i ON i.id = invoice_id
    WHERE u.id = auth.uid()
    AND (
      u.role IN ('root', 'owner') OR
      (u.role = 'admin' AND u.company_id = i.company_id)
    )
  )
);

-- Update: Root/owner update all, admin updates company invoice items
CREATE POLICY "Root and owner update all items, admin updates company items"
ON public.invoice_items FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.invoices i ON i.id = invoice_items.invoice_id
    WHERE u.id = auth.uid()
    AND (
      u.role IN ('root', 'owner') OR
      (u.role = 'admin' AND u.company_id = i.company_id)
    )
  )
);

-- Delete: Root/owner delete all, admin deletes company invoice items
CREATE POLICY "Root and owner delete all items, admin deletes company items"
ON public.invoice_items FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.invoices i ON i.id = invoice_items.invoice_id
    WHERE u.id = auth.uid()
    AND (
      u.role IN ('root', 'owner') OR
      (u.role = 'admin' AND u.company_id = i.company_id)
    )
  )
);


-- TRANSPORTS TABLE
-- =====================================================
DROP POLICY IF EXISTS "Owner and Admin can view all transports" ON public.transports;
DROP POLICY IF EXISTS "Owner and Admin can insert transports" ON public.transports;
DROP POLICY IF EXISTS "Owner and Admin can update transports" ON public.transports;
DROP POLICY IF EXISTS "Owner and Admin can delete transports" ON public.transports;
DROP POLICY IF EXISTS "Root, owner, and admin can view all transports" ON public.transports;
DROP POLICY IF EXISTS "Root, owner, and admin can insert transports" ON public.transports;
DROP POLICY IF EXISTS "Root, owner, and admin can update transports" ON public.transports;
DROP POLICY IF EXISTS "Root, owner, and admin can delete transports" ON public.transports;

-- Read: Root/owner/admin can view all transports
CREATE POLICY "Root, owner, and admin can view all transports"
ON public.transports FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role IN ('root', 'admin', 'owner')
  )
);

-- Insert: Root/owner/admin can create transports
CREATE POLICY "Root, owner, and admin can insert transports"
ON public.transports FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role IN ('root', 'admin', 'owner')
  )
);

-- Update: Root/owner/admin can update transports
CREATE POLICY "Root, owner, and admin can update transports"
ON public.transports FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role IN ('root', 'admin', 'owner')
  )
);

-- Delete: Root/owner/admin can delete transports
CREATE POLICY "Root, owner, and admin can delete transports"
ON public.transports FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role IN ('root', 'admin', 'owner')
  )
);


-- PRODUCT_RECEIPTS TABLE
-- =====================================================
DROP POLICY IF EXISTS "Admin can view all receipts" ON public.product_receipts;
DROP POLICY IF EXISTS "Worker can view own receipts" ON public.product_receipts;
DROP POLICY IF EXISTS "Users can insert receipts" ON public.product_receipts;
DROP POLICY IF EXISTS "Admin can update receipts" ON public.product_receipts;
DROP POLICY IF EXISTS "Worker can update own pending receipts" ON public.product_receipts;
DROP POLICY IF EXISTS "Admin can delete receipts" ON public.product_receipts;
DROP POLICY IF EXISTS "Worker can delete own pending receipts" ON public.product_receipts;
DROP POLICY IF EXISTS "Root and owner see all receipts, admin/worker see own" ON public.product_receipts;
DROP POLICY IF EXISTS "Authenticated users can insert receipts" ON public.product_receipts;
DROP POLICY IF EXISTS "Root and owner update all, admin updates all, worker updates own pending" ON public.product_receipts;
DROP POLICY IF EXISTS "Root and owner delete all, admin deletes all, worker deletes own pending" ON public.product_receipts;

-- Read: Root/owner/admin see all, workers see own
CREATE POLICY "Root and owner see all receipts, admin/worker see own"
ON public.product_receipts FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'admin', 'owner') OR
      (users.role = 'worker' AND entered_by = auth.uid())
    )
  )
);

-- Insert: All authenticated users can create receipts
CREATE POLICY "Authenticated users can insert receipts"
ON public.product_receipts FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Update: Root/owner update all, admin updates all, worker updates own pending
CREATE POLICY "Root and owner update all, admin updates all, worker updates own pending"
ON public.product_receipts FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'admin', 'owner') OR
      (users.role = 'worker' AND entered_by = auth.uid() AND status = 'received_from_transport')
    )
  )
);

-- Delete: Root/owner delete all, admin deletes all, worker deletes own pending
CREATE POLICY "Root and owner delete all, admin deletes all, worker deletes own pending"
ON public.product_receipts FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND (
      users.role IN ('root', 'admin', 'owner') OR
      (users.role = 'worker' AND entered_by = auth.uid() AND status = 'received_from_transport')
    )
  )
);


-- PRODUCT_RECEIPT_ITEMS TABLE
-- =====================================================
DROP POLICY IF EXISTS "Users can view receipt items" ON public.product_receipt_items;
DROP POLICY IF EXISTS "Users can insert receipt items" ON public.product_receipt_items;
DROP POLICY IF EXISTS "Users can update receipt items" ON public.product_receipt_items;
DROP POLICY IF EXISTS "Users can delete receipt items" ON public.product_receipt_items;
DROP POLICY IF EXISTS "Users can view receipt items based on parent receipt access" ON public.product_receipt_items;
DROP POLICY IF EXISTS "Users can insert receipt items based on parent receipt access" ON public.product_receipt_items;
DROP POLICY IF EXISTS "Users can update receipt items based on parent receipt access" ON public.product_receipt_items;
DROP POLICY IF EXISTS "Users can delete receipt items based on parent receipt access" ON public.product_receipt_items;

-- Read: Same access as parent receipt
CREATE POLICY "Users can view receipt items based on parent receipt access"
ON public.product_receipt_items FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.product_receipts pr ON pr.id = product_receipt_items.receipt_id
    WHERE u.id = auth.uid()
    AND (
      u.role IN ('root', 'admin', 'owner') OR
      (u.role = 'worker' AND pr.entered_by = auth.uid())
    )
  )
);

-- Insert: Same access as parent receipt
CREATE POLICY "Users can insert receipt items based on parent receipt access"
ON public.product_receipt_items FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.product_receipts pr ON pr.id = receipt_id
    WHERE u.id = auth.uid()
    AND (
      u.role IN ('root', 'admin', 'owner') OR
      (u.role = 'worker' AND pr.entered_by = auth.uid())
    )
  )
);

-- Update: Same access as parent receipt
CREATE POLICY "Users can update receipt items based on parent receipt access"
ON public.product_receipt_items FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.product_receipts pr ON pr.id = product_receipt_items.receipt_id
    WHERE u.id = auth.uid()
    AND (
      u.role IN ('root', 'admin', 'owner') OR
      (u.role = 'worker' AND pr.entered_by = auth.uid() AND pr.status = 'received_from_transport')
    )
  )
);

-- Delete: Same access as parent receipt
CREATE POLICY "Users can delete receipt items based on parent receipt access"
ON public.product_receipt_items FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.product_receipts pr ON pr.id = product_receipt_items.receipt_id
    WHERE u.id = auth.uid()
    AND (
      u.role IN ('root', 'admin', 'owner') OR
      (u.role = 'worker' AND pr.entered_by = auth.uid() AND pr.status = 'received_from_transport')
    )
  )
);
