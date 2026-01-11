-- =====================================================
-- Rahul Plastics - Realtime Configuration
-- Enable Real-time Updates for Product Rates
-- Version: 1.0
-- Date: January 11, 2026
-- =====================================================

-- IMPORTANT: Run this after tables and RLS policies are set up
-- This enables real-time updates for workers when product rates change

-- =====================================================
-- ENABLE REALTIME ON PRODUCTS TABLE
-- =====================================================

-- Enable realtime replication for products table
ALTER PUBLICATION supabase_realtime ADD TABLE public.products;

-- =====================================================
-- CREATE REALTIME TRIGGER FOR PRODUCT UPDATES
-- =====================================================

-- Function to broadcast product rate changes
CREATE OR REPLACE FUNCTION notify_product_rate_change()
RETURNS TRIGGER AS $$
BEGIN
    -- Only notify on rate changes
    IF (OLD.base_rate != NEW.base_rate OR 
        OLD.gst_percentage != NEW.gst_percentage OR 
        OLD.after_gst_rate != NEW.after_gst_rate) THEN
        
        -- Perform pg_notify for custom notifications if needed
        PERFORM pg_notify(
            'product_rate_change',
            json_build_object(
                'product_id', NEW.id,
                'company_id', NEW.company_id,
                'name', NEW.name,
                'variant', NEW.variant,
                'old_rate', OLD.after_gst_rate,
                'new_rate', NEW.after_gst_rate,
                'updated_by', NEW.last_updated_by,
                'updated_at', NEW.last_updated_at
            )::text
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for product updates
CREATE TRIGGER product_rate_change_notify
AFTER UPDATE ON public.products
FOR EACH ROW
EXECUTE FUNCTION notify_product_rate_change();

-- =====================================================
-- REALTIME SUBSCRIPTION CONFIGURATION
-- =====================================================

-- To subscribe to product changes in your React app, use:
-- 
-- const subscription = supabase
--   .channel('products-channel')
--   .on(
--     'postgres_changes',
--     {
--       event: 'UPDATE',
--       schema: 'public',
--       table: 'products',
--       filter: `company_id=eq.${companyId}` // Optional company filter
--     },
--     (payload) => {
--       console.log('Product updated:', payload)
--       // Update your local state with new product data
--     }
--   )
--   .subscribe()

-- =====================================================
-- ENABLE REALTIME ON COMPANIES TABLE (Optional)
-- =====================================================

-- Enable realtime for company status changes
ALTER PUBLICATION supabase_realtime ADD TABLE public.companies;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ Realtime enabled on products table!';
    RAISE NOTICE '✅ Realtime enabled on companies table!';
    RAISE NOTICE '✅ Product rate change notifications configured!';
    RAISE NOTICE '';
    RAISE NOTICE 'Realtime Features:';
    RAISE NOTICE '- Workers see instant product rate updates';
    RAISE NOTICE '- Company status changes broadcast immediately';
    RAISE NOTICE '- Custom notifications for rate changes';
    RAISE NOTICE '';
    RAISE NOTICE 'Next Step: Create root user and test connection';
END $$;
