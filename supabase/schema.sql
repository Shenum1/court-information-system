-- ============================================================
-- Court of Appeal ITSM - Supabase Database Schema
-- Run this entire script in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. USERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  role        TEXT NOT NULL DEFAULT 'court_staff'
                CHECK (role IN ('admin', 'it_staff', 'court_staff')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Users can read all profiles (needed for ticket assignee display)
CREATE POLICY "Users can view all profiles"
  ON public.users FOR SELECT
  USING (auth.role() = 'authenticated');

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- ============================================================
-- 2. TICKETS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.tickets (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title            TEXT NOT NULL,
  description      TEXT NOT NULL,
  service_category TEXT NOT NULL
                     CHECK (service_category IN (
                       'Network & Internet',
                       'Computer Support',
                       'Case Management System',
                       'Printing & Scanning',
                       'Account & Access'
                     )),
  priority         TEXT NOT NULL DEFAULT 'Medium'
                     CHECK (priority IN ('Low', 'Medium', 'High')),
  status           TEXT NOT NULL DEFAULT 'Open'
                     CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed')),
  created_by       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  assigned_to      UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;

-- Court staff can only see their own tickets
CREATE POLICY "Court staff view own tickets"
  ON public.tickets FOR SELECT
  USING (
    auth.uid() = created_by
    OR EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('admin', 'it_staff')
    )
  );

-- Any authenticated user can create a ticket
CREATE POLICY "Authenticated users can create tickets"
  ON public.tickets FOR INSERT
  WITH CHECK (auth.uid() = created_by);

-- IT staff and admins can update tickets
CREATE POLICY "IT staff and admins can update tickets"
  ON public.tickets FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('admin', 'it_staff')
    )
  );

-- ============================================================
-- 3. COMMENTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.comments (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id  UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Authenticated users can view comments on tickets they can see
CREATE POLICY "Users can view comments on visible tickets"
  ON public.comments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = ticket_id
        AND (
          t.created_by = auth.uid()
          OR EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = auth.uid() AND u.role IN ('admin', 'it_staff')
          )
        )
    )
  );

-- Any authenticated user can insert a comment (visibility controlled above)
CREATE POLICY "Authenticated users can add comments"
  ON public.comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- 4. AUTO-UPDATE updated_at TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tickets_updated_at ON public.tickets;
CREATE TRIGGER tickets_updated_at
  BEFORE UPDATE ON public.tickets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 5. AUTO-CREATE USER PROFILE ON SIGNUP
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'court_staff')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- 6. SEED DEMO USERS
-- ============================================================
-- NOTE: Run this AFTER creating the auth users via Supabase Dashboard
-- or use the seed script in /scripts/seed.sql
-- The trigger above will auto-create profiles, but you can
-- also manually insert roles here if needed:

-- Example (replace UUIDs with actual auth.users UUIDs after signup):
-- INSERT INTO public.users (id, name, email, role) VALUES
--   ('<admin-uuid>',    'Admin User',      'admin@court.gov.ng',    'admin'),
--   ('<itstaff-uuid>',  'IT Officer Bola', 'itstaff@court.gov.ng',  'it_staff'),
--   ('<staff-uuid>',    'Clerk Emeka',     'staff@court.gov.ng',    'court_staff')
-- ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role;
