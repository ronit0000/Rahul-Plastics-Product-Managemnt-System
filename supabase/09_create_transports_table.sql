-- =====================================================
-- CREATE TRANSPORTS TABLE
-- Phase 0: Transport Management
-- Version: 1.0
-- Date: January 11, 2026
-- =====================================================

-- =====================================================
-- TABLE: TRANSPORTS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.transports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_transports_name ON public.transports(name);
CREATE INDEX IF NOT EXISTS idx_transports_created_by ON public.transports(created_by);

-- Add updated_at trigger
CREATE TRIGGER transports_updated_at BEFORE UPDATE ON public.transports
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE public.transports ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- RLS POLICIES FOR TRANSPORTS
-- =====================================================

-- Policy: Owner/Admin can view all transports
CREATE POLICY "Owner and Admin can view all transports"
ON public.transports
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role IN ('root', 'admin')
    )
);

-- Policy: Owner/Admin can insert transports
CREATE POLICY "Owner and Admin can insert transports"
ON public.transports
FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role IN ('root', 'admin')
    )
);

-- Policy: Owner/Admin can update transports
CREATE POLICY "Owner and Admin can update transports"
ON public.transports
FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role IN ('root', 'admin')
    )
);

-- Policy: Owner/Admin can delete transports
CREATE POLICY "Owner and Admin can delete transports"
ON public.transports
FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role IN ('root', 'admin')
    )
);

-- Policy: Workers can view all transports (read-only)
CREATE POLICY "Workers can view all transports"
ON public.transports
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role = 'worker'
    )
);

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON TABLE public.transports IS 'Transport services that deliver products (e.g., ABS Transport)';
COMMENT ON COLUMN public.transports.name IS 'Transport name (must be unique)';
COMMENT ON COLUMN public.transports.created_by IS 'User (Owner/Admin) who added this transport';

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ TRANSPORTS TABLE CREATED SUCCESSFULLY!';
    RAISE NOTICE '========================================';
    RAISE NOTICE '';
    RAISE NOTICE 'Next Steps:';
    RAISE NOTICE '1. Run RLS policies script (if separate)';
    RAISE NOTICE '2. Create transport service layer';
    RAISE NOTICE '3. Build Transport Management UI';
    RAISE NOTICE '========================================';
END $$;

