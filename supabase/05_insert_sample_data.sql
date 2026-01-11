-- =====================================================
-- Rahul Plastics - Sample Data for Testing
-- Insert Test Data for Development
-- Version: 1.0
-- Date: January 11, 2026
-- =====================================================

-- IMPORTANT: Only run this in DEVELOPMENT environment
-- Do NOT run in production

-- =====================================================
-- SAMPLE COMPANIES
-- =====================================================

INSERT INTO public.companies (id, name, status, created_at)
VALUES 
    ('11111111-1111-1111-1111-111111111111'::UUID, 'Ankur Plastics', 'active', NOW()),
    ('22222222-2222-2222-2222-222222222222'::UUID, 'Rishta Industries', 'active', NOW()),
    ('33333333-3333-3333-3333-333333333333'::UUID, 'Supreme Products', 'active', NOW()),
    ('44444444-4444-4444-4444-444444444444'::UUID, 'Vintage Supplies', 'inactive', NOW())
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- SAMPLE VENDORS
-- =====================================================

INSERT INTO public.vendors (id, name, contact_person, phone, email, address, created_at)
VALUES 
    ('a1111111-1111-1111-1111-111111111111'::UUID, 
     'ABC Suppliers', 'Rajesh Kumar', '9876543210', 'rajesh@abc.com', 
     '123 Market St, Delhi', NOW()),
    ('a2222222-2222-2222-2222-222222222222'::UUID, 
     'XYZ Trading Co', 'Amit Shah', '9876543211', 'amit@xyz.com', 
     '456 Trade Center, Mumbai', NOW()),
    ('a3333333-3333-3333-3333-333333333333'::UUID, 
     'Global Imports', 'Priya Patel', '9876543212', 'priya@global.com', 
     '789 Industrial Area, Ahmedabad', NOW())
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- SAMPLE PRODUCTS
-- =====================================================

INSERT INTO public.products (
    id, company_id, name, variant, 
    base_rate, gst_percentage, after_gst_rate, 
    created_at, last_updated_at
)
VALUES 
    -- Ankur Plastics Products
    ('a1111111-1111-1111-1111-111111111111'::UUID,
     '11111111-1111-1111-1111-111111111111'::UUID,
     'PVC Pipe', '1 inch', 100.00, 18.00, 118.00, NOW(), NOW()),
    ('a1111112-1111-1111-1111-111111111111'::UUID,
     '11111111-1111-1111-1111-111111111111'::UUID,
     'PVC Pipe', '2 inch', 200.00, 18.00, 236.00, NOW(), NOW()),
    ('a1111113-1111-1111-1111-111111111111'::UUID,
     '11111111-1111-1111-1111-111111111111'::UUID,
     'PVC Elbow', '1 inch', 50.00, 18.00, 59.00, NOW(), NOW()),
    
    -- Rishta Industries Products
    ('a2222221-2222-2222-2222-222222222222'::UUID,
     '22222222-2222-2222-2222-222222222222'::UUID,
     'HDPE Pipe', '25mm', 150.00, 18.00, 177.00, NOW(), NOW()),
    ('a2222222-2222-2222-2222-222222222222'::UUID,
     '22222222-2222-2222-2222-222222222222'::UUID,
     'HDPE Pipe', '32mm', 250.00, 18.00, 295.00, NOW(), NOW()),
    
    -- Supreme Products
    ('a3333331-3333-3333-3333-333333333333'::UUID,
     '33333333-3333-3333-3333-333333333333'::UUID,
     'Plastic Container', '1 Liter', 75.00, 12.00, 84.00, NOW(), NOW()),
    ('a3333332-3333-3333-3333-333333333333'::UUID,
     '33333333-3333-3333-3333-333333333333'::UUID,
     'Plastic Container', '5 Liter', 200.00, 12.00, 224.00, NOW(), NOW())
ON CONFLICT (company_id, name, variant) DO NOTHING;

-- =====================================================
-- SAMPLE INVOICES
-- =====================================================

INSERT INTO public.invoices (
    id, company_id, vendor_id, vendor_invoice_number, 
    invoice_date, status, is_deleted, created_at
)
VALUES 
    ('b1111111-1111-1111-1111-111111111111'::UUID,
     '11111111-1111-1111-1111-111111111111'::UUID,
     'a1111111-1111-1111-1111-111111111111'::UUID,
     'INV-10001', '2026-01-10', 'finalized', false, NOW()),
    ('b2222222-2222-2222-2222-222222222222'::UUID,
     '22222222-2222-2222-2222-222222222222'::UUID,
     'a2222222-2222-2222-2222-222222222222'::UUID,
     'INV-10001', '2026-01-09', 'finalized', false, NOW()),
    ('b3333333-3333-3333-3333-333333333333'::UUID,
     '11111111-1111-1111-1111-111111111111'::UUID,
     'a1111111-1111-1111-1111-111111111111'::UUID,
     'INV-10002', '2026-01-11', 'draft', false, NOW())
ON CONFLICT (company_id, vendor_invoice_number) DO NOTHING;

-- =====================================================
-- SAMPLE INVOICE ITEMS
-- =====================================================

INSERT INTO public.invoice_items (
    invoice_id, product_id, product_name_snapshot,
    rate_used, gst_percentage, after_gst_rate, quantity
)
VALUES 
    -- Invoice 1 items
    ('b1111111-1111-1111-1111-111111111111'::UUID,
     'a1111111-1111-1111-1111-111111111111'::UUID,
     'PVC Pipe - 1 inch', 100.00, 18.00, 118.00, 50.000),
    ('b1111111-1111-1111-1111-111111111111'::UUID,
     'a1111112-1111-1111-1111-111111111111'::UUID,
     'PVC Pipe - 2 inch', 200.00, 18.00, 236.00, 30.000),
    
    -- Invoice 2 items
    ('b2222222-2222-2222-2222-222222222222'::UUID,
     'a2222221-2222-2222-2222-222222222222'::UUID,
     'HDPE Pipe - 25mm', 150.00, 18.00, 177.00, 100.000)
ON CONFLICT DO NOTHING;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ Sample data inserted successfully!';
    RAISE NOTICE '';
    RAISE NOTICE 'Created:';
    RAISE NOTICE '- 4 Companies (3 active, 1 inactive)';
    RAISE NOTICE '- 3 Vendors';
    RAISE NOTICE '- 7 Products';
    RAISE NOTICE '- 3 Invoices (2 finalized, 1 draft)';
    RAISE NOTICE '- Sample invoice items';
    RAISE NOTICE '';
    RAISE NOTICE 'Ready for testing!';
END $$;
