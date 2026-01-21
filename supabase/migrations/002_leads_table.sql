-- Leads table for pilot requests
-- Migration: 002_leads_table.sql

-- ============================================
-- TABLE
-- ============================================

CREATE TABLE leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_name text NOT NULL,
  contact_name text,
  email text NOT NULL,
  foster_count int,
  notes text,
  created_at timestamptz DEFAULT now(),
  source text DEFAULT 'web',
  status text DEFAULT 'new'
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX idx_leads_email ON leads(email);

-- ============================================
-- ENABLE RLS
-- ============================================

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Anyone (including unauthenticated users) can INSERT leads
-- This allows the public form to submit without authentication
CREATE POLICY "Anyone can insert leads"
  ON leads FOR INSERT
  WITH CHECK (true);

-- Only authenticated admins can SELECT leads
-- Fosters and unauthenticated users cannot read leads
CREATE POLICY "Admins can read leads"
  ON leads FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
