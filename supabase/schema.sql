-- ============================================================
-- Karachi Real Estate Agent Network — Supabase Schema
-- Run this in Supabase SQL Editor: Dashboard → SQL Editor → New Query
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name     TEXT NOT NULL,
  agency_name   TEXT,
  phone_number  TEXT UNIQUE,
  areas_of_operation TEXT[] DEFAULT '{}',
  is_verified   BOOLEAN DEFAULT FALSE,
  is_admin      BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- LISTINGS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.listings (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_type TEXT NOT NULL,           -- House, Plot, Apartment, Commercial
  purpose       TEXT NOT NULL,           -- Sale, Rent
  location      TEXT NOT NULL,
  price         NUMERIC NOT NULL,
  size          TEXT NOT NULL,
  description   TEXT,
  images        TEXT[] DEFAULT '{}',
  is_closed     BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- BUYER REQUESTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.buyer_requests (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id            UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_type       TEXT NOT NULL,
  budget_max          NUMERIC NOT NULL,
  location_preference TEXT NOT NULL,
  size_preference     TEXT,
  urgency             TEXT NOT NULL DEFAULT 'Medium', -- Low, Medium, High
  notes               TEXT,
  is_closed           BOOLEAN DEFAULT FALSE,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CONNECTIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.connections (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'pending', -- pending, accepted
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(sender_id, receiver_id)
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (TRUE);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Listings
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Listings are viewable by everyone"
  ON public.listings FOR SELECT USING (TRUE);

CREATE POLICY "Agents can insert their own listings"
  ON public.listings FOR INSERT WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can update their own listings"
  ON public.listings FOR UPDATE USING (auth.uid() = agent_id);

CREATE POLICY "Agents can delete their own listings"
  ON public.listings FOR DELETE USING (auth.uid() = agent_id);

-- Buyer Requests
ALTER TABLE public.buyer_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Buyer requests are viewable by everyone"
  ON public.buyer_requests FOR SELECT USING (TRUE);

CREATE POLICY "Agents can insert their own buyer requests"
  ON public.buyer_requests FOR INSERT WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can update their own buyer requests"
  ON public.buyer_requests FOR UPDATE USING (auth.uid() = agent_id);

CREATE POLICY "Agents can delete their own buyer requests"
  ON public.buyer_requests FOR DELETE USING (auth.uid() = agent_id);

-- Connections
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Connections are viewable by involved parties"
  ON public.connections FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can send connection requests"
  ON public.connections FOR INSERT WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update connections they received"
  ON public.connections FOR UPDATE USING (auth.uid() = receiver_id);

-- ============================================================
-- ADMIN POLICIES (bypass RLS for admins on delete/update)
-- ============================================================

CREATE POLICY "Admins can delete any listing"
  ON public.listings FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = TRUE));

CREATE POLICY "Admins can delete any buyer request"
  ON public.buyer_requests FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = TRUE));

-- ============================================================
-- STORAGE BUCKET (run via Supabase dashboard or Storage API)
-- Create a public bucket named: listing-images
-- ============================================================

-- ============================================================
-- REALTIME (enable for live feed updates)
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.listings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.buyer_requests;
