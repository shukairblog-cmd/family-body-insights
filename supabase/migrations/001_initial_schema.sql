-- ============================================================
-- FamilyBody Insights — Initial Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- FAMILIES
-- ============================================================
CREATE TABLE families (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_name TEXT NOT NULL,
  admin_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- FAMILY MEMBERS
-- ============================================================
CREATE TABLE family_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  first_name_ar TEXT NOT NULL,
  first_name_en TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
  birth_date DATE,
  height_cm NUMERIC(5,1),
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INBODY REPORTS
-- ============================================================
CREATE TABLE inbody_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
  test_date DATE NOT NULL,
  inbody_score NUMERIC(5,1),
  weight NUMERIC(6,2),
  total_body_water NUMERIC(6,2),
  protein NUMERIC(6,2),
  minerals NUMERIC(6,2),
  body_fat_mass NUMERIC(6,2),
  skeletal_muscle_mass NUMERIC(6,2),
  percent_body_fat NUMERIC(5,2),
  bmi NUMERIC(5,2),
  waist_hip_ratio NUMERIC(5,3),
  visceral_fat_level NUMERIC(5,1),
  basal_metabolic_rate INTEGER,
  target_weight NUMERIC(6,2),
  weight_control NUMERIC(6,2),
  fat_control NUMERIC(6,2),
  muscle_control NUMERIC(6,2),
  segmental_data_json JSONB,
  raw_import_text TEXT,
  import_source TEXT DEFAULT 'manual' CHECK (import_source IN ('manual', 'ocr', 'smart_paste')),
  confidence_score NUMERIC(5,2),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'fat_increase', 'muscle_decrease', 'visceral_risk',
    'overdue_test', 'goal_achieved', 'general'
  )),
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL,
  message_ar TEXT NOT NULL,
  message_en TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- GOALS
-- ============================================================
CREATE TABLE goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
  target_weight NUMERIC(6,2),
  target_pbf NUMERIC(5,2),
  target_smm NUMERIC(6,2),
  target_date DATE,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_family_members_family_id ON family_members(family_id);
CREATE INDEX idx_family_members_user_id ON family_members(user_id);
CREATE INDEX idx_inbody_reports_member_id ON inbody_reports(member_id);
CREATE INDEX idx_inbody_reports_test_date ON inbody_reports(test_date DESC);
CREATE INDEX idx_notifications_member_id ON notifications(member_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_goals_member_id ON goals(member_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE inbody_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;

-- Helper function: get member's family_id
CREATE OR REPLACE FUNCTION get_member_family_id(m_id UUID)
RETURNS UUID AS $$
  SELECT family_id FROM family_members WHERE id = m_id LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper function: is current user an admin of a family?
CREATE OR REPLACE FUNCTION is_family_admin(fam_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM family_members
    WHERE family_id = fam_id
      AND user_id = auth.uid()
      AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper function: get current user's member id(s)
CREATE OR REPLACE FUNCTION get_my_member_ids()
RETURNS SETOF UUID AS $$
  SELECT id FROM family_members WHERE user_id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ---- families ----
CREATE POLICY "families_select" ON families
  FOR SELECT USING (
    is_family_admin(id) OR
    EXISTS (SELECT 1 FROM family_members WHERE family_id = families.id AND user_id = auth.uid())
  );

CREATE POLICY "families_insert" ON families
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "families_update" ON families
  FOR UPDATE USING (is_family_admin(id));

CREATE POLICY "families_delete" ON families
  FOR DELETE USING (is_family_admin(id));

-- ---- family_members ----
CREATE POLICY "members_select" ON family_members
  FOR SELECT USING (
    user_id = auth.uid() OR
    is_family_admin(family_id)
  );

CREATE POLICY "members_insert" ON family_members
  FOR INSERT WITH CHECK (is_family_admin(family_id) OR auth.uid() IS NOT NULL);

CREATE POLICY "members_update" ON family_members
  FOR UPDATE USING (user_id = auth.uid() OR is_family_admin(family_id));

CREATE POLICY "members_delete" ON family_members
  FOR DELETE USING (is_family_admin(family_id));

-- ---- inbody_reports ----
CREATE POLICY "reports_select" ON inbody_reports
  FOR SELECT USING (
    member_id IN (SELECT get_my_member_ids()) OR
    is_family_admin(get_member_family_id(member_id))
  );

CREATE POLICY "reports_insert" ON inbody_reports
  FOR INSERT WITH CHECK (
    member_id IN (SELECT get_my_member_ids()) OR
    is_family_admin(get_member_family_id(member_id))
  );

CREATE POLICY "reports_update" ON inbody_reports
  FOR UPDATE USING (
    member_id IN (SELECT get_my_member_ids()) OR
    is_family_admin(get_member_family_id(member_id))
  );

CREATE POLICY "reports_delete" ON inbody_reports
  FOR DELETE USING (
    member_id IN (SELECT get_my_member_ids()) OR
    is_family_admin(get_member_family_id(member_id))
  );

-- ---- notifications ----
CREATE POLICY "notifications_select" ON notifications
  FOR SELECT USING (
    member_id IN (SELECT get_my_member_ids()) OR
    is_family_admin(get_member_family_id(member_id))
  );

CREATE POLICY "notifications_insert" ON notifications
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "notifications_update" ON notifications
  FOR UPDATE USING (member_id IN (SELECT get_my_member_ids()));

CREATE POLICY "notifications_delete" ON notifications
  FOR DELETE USING (
    member_id IN (SELECT get_my_member_ids()) OR
    is_family_admin(get_member_family_id(member_id))
  );

-- ---- goals ----
CREATE POLICY "goals_select" ON goals
  FOR SELECT USING (
    member_id IN (SELECT get_my_member_ids()) OR
    is_family_admin(get_member_family_id(member_id))
  );

CREATE POLICY "goals_insert" ON goals
  FOR INSERT WITH CHECK (
    member_id IN (SELECT get_my_member_ids()) OR
    is_family_admin(get_member_family_id(member_id))
  );

CREATE POLICY "goals_update" ON goals
  FOR UPDATE USING (
    member_id IN (SELECT get_my_member_ids()) OR
    is_family_admin(get_member_family_id(member_id))
  );

CREATE POLICY "goals_delete" ON goals
  FOR DELETE USING (
    member_id IN (SELECT get_my_member_ids()) OR
    is_family_admin(get_member_family_id(member_id))
  );

-- ============================================================
-- STORAGE BUCKETS (run in Supabase dashboard or via CLI)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('inbody-images', 'inbody-images', false);
