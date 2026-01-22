-- Fix Transports RLS Policies to Allow Owner Role
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Owner and Admin can view all transports" ON public.transports;
DROP POLICY IF EXISTS "Owner and Admin can insert transports" ON public.transports;
DROP POLICY IF EXISTS "Owner and Admin can update transports" ON public.transports;
DROP POLICY IF EXISTS "Owner and Admin can delete transports" ON public.transports;

-- Recreate policies with owner role included
CREATE POLICY "Owner and Admin can view all transports"
ON public.transports
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role IN ('root', 'admin', 'owner')
    )
);

CREATE POLICY "Owner and Admin can insert transports"
ON public.transports
FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role IN ('root', 'admin', 'owner')
    )
);

CREATE POLICY "Owner and Admin can update transports"
ON public.transports
FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role IN ('root', 'admin', 'owner')
    )
);

CREATE POLICY "Owner and Admin can delete transports"
ON public.transports
FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role IN ('root', 'admin', 'owner')
    )
);
