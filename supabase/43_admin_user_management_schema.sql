-- Database Schema for New Admin User Management System
-- Creates admin_staff and user_profiles tables

-- 1. Create user_profiles table (Public profile info)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  role TEXT CHECK (role IN ('root', 'owner', 'admin', 'worker', 'inventory_manager', 'shipment_agent', 'stakeholder')),
  phone TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;


-- Policies for user_profiles
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.user_profiles;
CREATE POLICY "Public profiles are viewable by everyone" ON public.user_profiles
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.user_profiles;
CREATE POLICY "Users can update own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);

-- 2. Create admin_staff table (Admin management + Password storage for reference)
CREATE TABLE IF NOT EXISTS public.admin_staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('root', 'owner', 'admin', 'worker', 'inventory_manager', 'shipment_agent', 'stakeholder')),
  phone TEXT,
  password TEXT NOT NULL, -- Stored for admin reference as per requirements
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.admin_staff ENABLE ROW LEVEL SECURITY;

-- Policies for admin_staff
-- Only Root/Owner/Admin can view/manage staff
DROP POLICY IF EXISTS "Admins can view all staff" ON public.admin_staff;
CREATE POLICY "Admins can view all staff" ON public.admin_staff
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('root', 'owner', 'admin')
    )
  );

DROP POLICY IF EXISTS "Admins can insert staff" ON public.admin_staff;
CREATE POLICY "Admins can insert staff" ON public.admin_staff
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('root', 'owner', 'admin')
    )
  );

DROP POLICY IF EXISTS "Admins can update staff" ON public.admin_staff;
CREATE POLICY "Admins can update staff" ON public.admin_staff
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('root', 'owner', 'admin')
    )
  );

DROP POLICY IF EXISTS "Admins can delete staff" ON public.admin_staff;
CREATE POLICY "Admins can delete staff" ON public.admin_staff
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('root', 'owner', 'admin')
    )
  );

-- 3. Migration: Move existing data from public.users (legacy) to new tables if needed
-- This ensures current root/users aren't locked out
INSERT INTO public.user_profiles (id, full_name, role, phone)
SELECT id, full_name, role, phone_number
FROM public.users
ON CONFLICT (id) DO NOTHING;

-- Also try to populate admin_staff for existing users (password will be unknown/placeholder)
-- UPDATED VERSION v2: Fixed NULL full_name issue
INSERT INTO public.admin_staff (user_id, email, full_name, role, phone, password)
SELECT 
  id, 
  email, 
  CASE 
    WHEN full_name IS NULL OR full_name = '' THEN 'System User'
    ELSE full_name 
  END, 
  role, 
  phone_number, 
  'Unknown-Migrated'
FROM public.users
ON CONFLICT (email) DO NOTHING;
