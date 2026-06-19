/*
# Wedding Planner Schema

1. New Tables
   - `weddings` — stores wedding event details (date, venue, budget, couple names)
   - `guests` — guest list with RSVP status and meal preference
   - `tasks` — checklist items with due dates and completion status
   - `budget_items` — budget line items with category, estimated and actual cost
   - `vendors` — vendor contacts (caterer, photographer, florist, etc.)
   - `dynamic_features` — stores AI-generated feature metadata so the app can render new UI sections dynamically

2. Security
   - RLS enabled on all tables
   - Single-tenant (no auth) — anon + authenticated can CRUD all rows
*/

CREATE TABLE IF NOT EXISTS weddings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bride_name text NOT NULL DEFAULT '',
  groom_name text NOT NULL DEFAULT '',
  wedding_date date,
  venue text NOT NULL DEFAULT '',
  total_budget numeric(12,2) NOT NULL DEFAULT 0,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE weddings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_weddings" ON weddings;
CREATE POLICY "anon_select_weddings" ON weddings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_weddings" ON weddings;
CREATE POLICY "anon_insert_weddings" ON weddings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_weddings" ON weddings;
CREATE POLICY "anon_update_weddings" ON weddings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_weddings" ON weddings;
CREATE POLICY "anon_delete_weddings" ON weddings FOR DELETE TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS guests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  rsvp_status text NOT NULL DEFAULT 'pending' CHECK (rsvp_status IN ('pending','confirmed','declined')),
  meal_preference text NOT NULL DEFAULT '',
  table_number integer,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_guests" ON guests;
CREATE POLICY "anon_select_guests" ON guests FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_guests" ON guests;
CREATE POLICY "anon_insert_guests" ON guests FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_guests" ON guests;
CREATE POLICY "anon_update_guests" ON guests FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_guests" ON guests;
CREATE POLICY "anon_delete_guests" ON guests FOR DELETE TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  title text NOT NULL,
  due_date date,
  completed boolean NOT NULL DEFAULT false,
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  category text NOT NULL DEFAULT 'general',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_tasks" ON tasks;
CREATE POLICY "anon_select_tasks" ON tasks FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_tasks" ON tasks;
CREATE POLICY "anon_insert_tasks" ON tasks FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_tasks" ON tasks;
CREATE POLICY "anon_update_tasks" ON tasks FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_tasks" ON tasks;
CREATE POLICY "anon_delete_tasks" ON tasks FOR DELETE TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS budget_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  category text NOT NULL,
  item_name text NOT NULL,
  estimated_cost numeric(12,2) NOT NULL DEFAULT 0,
  actual_cost numeric(12,2),
  paid boolean NOT NULL DEFAULT false,
  vendor_name text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_budget_items" ON budget_items;
CREATE POLICY "anon_select_budget_items" ON budget_items FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_budget_items" ON budget_items;
CREATE POLICY "anon_insert_budget_items" ON budget_items FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_budget_items" ON budget_items;
CREATE POLICY "anon_update_budget_items" ON budget_items FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_budget_items" ON budget_items;
CREATE POLICY "anon_delete_budget_items" ON budget_items FOR DELETE TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  category text NOT NULL,
  name text NOT NULL,
  contact_name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  contract_signed boolean NOT NULL DEFAULT false,
  amount numeric(12,2),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_vendors" ON vendors;
CREATE POLICY "anon_select_vendors" ON vendors FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_vendors" ON vendors;
CREATE POLICY "anon_insert_vendors" ON vendors FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_vendors" ON vendors;
CREATE POLICY "anon_update_vendors" ON vendors FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_vendors" ON vendors;
CREATE POLICY "anon_delete_vendors" ON vendors FOR DELETE TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS dynamic_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  feature_key text NOT NULL,
  feature_name text NOT NULL,
  description text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT 'Star',
  config jsonb NOT NULL DEFAULT '{}',
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(wedding_id, feature_key)
);

ALTER TABLE dynamic_features ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_dynamic_features" ON dynamic_features;
CREATE POLICY "anon_select_dynamic_features" ON dynamic_features FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_dynamic_features" ON dynamic_features;
CREATE POLICY "anon_insert_dynamic_features" ON dynamic_features FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_dynamic_features" ON dynamic_features;
CREATE POLICY "anon_update_dynamic_features" ON dynamic_features FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_dynamic_features" ON dynamic_features;
CREATE POLICY "anon_delete_dynamic_features" ON dynamic_features FOR DELETE TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS dynamic_feature_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  feature_key text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE dynamic_feature_data ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_dynamic_feature_data" ON dynamic_feature_data;
CREATE POLICY "anon_select_dynamic_feature_data" ON dynamic_feature_data FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_dynamic_feature_data" ON dynamic_feature_data;
CREATE POLICY "anon_insert_dynamic_feature_data" ON dynamic_feature_data FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_dynamic_feature_data" ON dynamic_feature_data;
CREATE POLICY "anon_update_dynamic_feature_data" ON dynamic_feature_data FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_dynamic_feature_data" ON dynamic_feature_data;
CREATE POLICY "anon_delete_dynamic_feature_data" ON dynamic_feature_data FOR DELETE TO anon, authenticated USING (true);
