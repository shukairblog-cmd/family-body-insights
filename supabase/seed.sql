-- ============================================================
-- FamilyBody Insights — Seed Data (Development Only)
-- ============================================================

-- NOTE: Replace the UUIDs with actual auth.users UUIDs after sign-up

-- Example family
INSERT INTO families (id, family_name) VALUES
  ('11111111-1111-1111-1111-111111111111', 'عائلة الشكير / Al-Shukair Family');

-- Example members
INSERT INTO family_members (id, family_id, first_name_ar, first_name_en, gender, birth_date, height_cm, role) VALUES
  ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'أحمد', 'Ahmed', 'male', '1985-03-15', 178.0, 'admin'),
  ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'سارة', 'Sara', 'female', '1988-07-22', 165.0, 'member'),
  ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'محمد', 'Mohammed', 'male', '2010-01-10', 155.0, 'member');

-- Example InBody reports for Ahmed
INSERT INTO inbody_reports (member_id, test_date, inbody_score, weight, total_body_water, protein, minerals, body_fat_mass, skeletal_muscle_mass, percent_body_fat, bmi, waist_hip_ratio, visceral_fat_level, basal_metabolic_rate, import_source) VALUES
  ('22222222-2222-2222-2222-222222222222', '2024-01-15', 78, 82.5, 45.2, 12.1, 3.8, 21.4, 35.8, 25.9, 26.1, 0.92, 9, 1820, 'manual'),
  ('22222222-2222-2222-2222-222222222222', '2024-04-10', 81, 80.1, 46.0, 12.4, 3.9, 18.9, 36.5, 23.6, 25.3, 0.90, 8, 1838, 'manual'),
  ('22222222-2222-2222-2222-222222222222', '2024-07-20', 83, 79.0, 46.8, 12.7, 4.0, 16.8, 37.2, 21.3, 25.0, 0.88, 7, 1856, 'manual'),
  ('22222222-2222-2222-2222-222222222222', '2024-10-05', 85, 78.2, 47.1, 12.9, 4.1, 15.4, 37.9, 19.7, 24.7, 0.87, 7, 1862, 'manual');

-- Example InBody reports for Sara
INSERT INTO inbody_reports (member_id, test_date, inbody_score, weight, total_body_water, protein, minerals, body_fat_mass, skeletal_muscle_mass, percent_body_fat, bmi, waist_hip_ratio, visceral_fat_level, basal_metabolic_rate, import_source) VALUES
  ('33333333-3333-3333-3333-333333333333', '2024-02-01', 72, 68.0, 35.1, 9.8, 3.1, 20.4, 26.1, 30.0, 25.0, 0.85, 6, 1410, 'manual'),
  ('33333333-3333-3333-3333-333333333333', '2024-05-18', 75, 66.5, 35.8, 10.0, 3.2, 18.7, 27.0, 28.1, 24.4, 0.83, 5, 1432, 'manual'),
  ('33333333-3333-3333-3333-333333333333', '2024-08-30', 78, 65.2, 36.5, 10.3, 3.3, 16.5, 27.8, 25.3, 23.9, 0.82, 5, 1450, 'manual');

-- Example goals
INSERT INTO goals (member_id, target_weight, target_pbf, target_smm, target_date) VALUES
  ('22222222-2222-2222-2222-222222222222', 76.0, 18.0, 39.0, '2025-06-01'),
  ('33333333-3333-3333-3333-333333333333', 62.0, 22.0, 29.0, '2025-06-01');

-- Example notifications
INSERT INTO notifications (member_id, type, title_ar, title_en, message_ar, message_en) VALUES
  ('22222222-2222-2222-2222-222222222222', 'general', 'مرحباً بك', 'Welcome', 'مرحباً بك في FamilyBody Insights!', 'Welcome to FamilyBody Insights!'),
  ('33333333-3333-3333-3333-333333333333', 'goal_achieved', 'تهانينا!', 'Congratulations!', 'مبروك! تحسنت نسبة الدهون بشكل ملحوظ.', 'Congratulations! Your body fat percentage improved significantly.');
