-- ========================================================
-- EduPredict AI — Supabase Database Architecture
-- 100-Mark Assessment System & Machine Learning Telemetry
-- ========================================================

-- 1. Create Enums
CREATE TYPE risk_level AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE user_role AS ENUM ('STUDENT', 'INSTRUCTOR', 'ACADEMIC_ADVISOR', 'ADMIN');
CREATE TYPE model_algorithm AS ENUM (
  'LOGISTIC_REGRESSION',
  'DECISION_TREE_CART',
  'RANDOM_FOREST',
  'K_NEAREST_NEIGHBORS',
  'SUPPORT_VECTOR_MACHINE'
);

-- 2. Create Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role user_role DEFAULT 'ACADEMIC_ADVISOR',
  email_verified BOOLEAN DEFAULT true,
  image TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Students Table (Exact 100-Mark Architecture)
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "studentCode" VARCHAR(50) UNIQUE NOT NULL,
  department VARCHAR(100) NOT NULL,
  "currentSemester" INT NOT NULL DEFAULT 4,
  "cumulativeGpa" NUMERIC(4, 2) NOT NULL DEFAULT 3.00,
  
  -- Exact 100-Mark Components
  quiz NUMERIC(5, 2) NOT NULL DEFAULT 0.0 CHECK (quiz >= 0 AND quiz <= 15),
  assignment NUMERIC(5, 2) NOT NULL DEFAULT 0.0 CHECK (assignment >= 0 AND assignment <= 5),
  midterm NUMERIC(5, 2) NOT NULL DEFAULT 0.0 CHECK (midterm >= 0 AND midterm <= 25),
  final NUMERIC(5, 2) NOT NULL DEFAULT 0.0 CHECK (final >= 0 AND final <= 40),
  attendance NUMERIC(5, 2) NOT NULL DEFAULT 0.0 CHECK (attendance >= 0 AND attendance <= 7),
  presentation NUMERIC(5, 2) NOT NULL DEFAULT 0.0 CHECK (presentation >= 0 AND presentation <= 8),
  "totalScore" NUMERIC(5, 2) NOT NULL DEFAULT 0.0 CHECK ("totalScore" >= 0 AND "totalScore" <= 100),

  -- Telemetry & Risk Indicators
  "attendanceRate" NUMERIC(5, 2) DEFAULT 80.0,
  "weeklyStudyHours" NUMERIC(5, 2) DEFAULT 15.0,
  "priorFailures" INT DEFAULT 0,
  "currentRiskLevel" risk_level NOT NULL DEFAULT 'LOW',
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Academic Records Table
CREATE TABLE IF NOT EXISTS academic_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "studentId" UUID REFERENCES students(id) ON DELETE CASCADE,
  "courseCode" VARCHAR(50) NOT NULL,
  "courseName" VARCHAR(255) NOT NULL,
  semester INT NOT NULL,
  "creditHours" INT NOT NULL DEFAULT 3,
  quiz NUMERIC(5, 2) DEFAULT 0.0,
  assignment NUMERIC(5, 2) DEFAULT 0.0,
  midterm NUMERIC(5, 2) DEFAULT 0.0,
  final NUMERIC(5, 2) DEFAULT 0.0,
  attendance NUMERIC(5, 2) DEFAULT 0.0,
  presentation NUMERIC(5, 2) DEFAULT 0.0,
  "totalScore" NUMERIC(5, 2) DEFAULT 0.0,
  "gradePoint" NUMERIC(4, 2),
  "letterGrade" VARCHAR(5),
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create Predictions Table
CREATE TABLE IF NOT EXISTS predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "studentId" UUID REFERENCES students(id) ON DELETE CASCADE,
  algorithm model_algorithm NOT NULL DEFAULT 'RANDOM_FOREST',
  "predictedRisk" risk_level NOT NULL,
  "riskProbability" NUMERIC(5, 4) NOT NULL,
  "confidenceScore" NUMERIC(5, 4) NOT NULL,
  "riskFactors" JSONB DEFAULT '[]'::jsonb,
  "shapAttributions" JSONB DEFAULT '[]'::jsonb,
  "confusionMatrix" JSONB DEFAULT '[]'::jsonb,
  "modelVersion" VARCHAR(50) DEFAULT 'v2.4-100mark',
  "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Create Recommendations Table
CREATE TABLE IF NOT EXISTS recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "studentId" UUID REFERENCES students(id) ON DELETE CASCADE,
  "predictionId" UUID REFERENCES predictions(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) NOT NULL DEFAULT 'ACADEMIC_INTERVENTION',
  priority VARCHAR(50) NOT NULL DEFAULT 'HIGH',
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  "actionSteps" JSONB DEFAULT '[]'::jsonb,
  "expectedImpact" TEXT,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS and public access policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow public write users" ON users FOR ALL USING (true);

CREATE POLICY "Allow public read students" ON students FOR SELECT USING (true);
CREATE POLICY "Allow public write students" ON students FOR ALL USING (true);

CREATE POLICY "Allow public read academic_records" ON academic_records FOR SELECT USING (true);
CREATE POLICY "Allow public write academic_records" ON academic_records FOR ALL USING (true);

CREATE POLICY "Allow public read predictions" ON predictions FOR SELECT USING (true);
CREATE POLICY "Allow public write predictions" ON predictions FOR ALL USING (true);

CREATE POLICY "Allow public read recommendations" ON recommendations FOR SELECT USING (true);
CREATE POLICY "Allow public write recommendations" ON recommendations FOR ALL USING (true);

-- Seed Initial Academic Advisor
INSERT INTO users (name, email, role, email_verified)
VALUES ('Dr. Sarah Connor', 'advisor@edupredict.ai', 'ACADEMIC_ADVISOR', true)
ON CONFLICT (email) DO NOTHING;
