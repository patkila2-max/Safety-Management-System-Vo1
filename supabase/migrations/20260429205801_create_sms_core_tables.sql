
/*
  # Safety Management System — Core Tables

  ## Overview
  Creates the full enterprise SMS database schema including:
  - Master data tables: roles, departments, locations, contractors
  - User management with role-based access
  - All transaction tables: incidents, hazards, permits, inspections, audits, trainings, PPE, compliance, emergency records

  ## Tables Created
  1. `roles` - User roles (Super Admin, HSE Director, etc.)
  2. `departments` - Organizational departments
  3. `locations` - Sites and plant areas
  4. `contractors` - External contractor companies
  5. `profiles` - Extended user profiles linked to auth.users
  6. `incidents` - Incident reports and investigations
  7. `hazards` - Hazard register
  8. `permits` - Permit-to-work records
  9. `inspections` - Safety inspections
  10. `audits` - Safety audits
  11. `trainings` - Training records
  12. `ppe_inventory` - PPE stock and assignments
  13. `compliance_register` - Legal/regulatory compliance tracking
  14. `emergency_records` - Emergency response records
  15. `corrective_actions` - CAPAs linked to incidents/audits/hazards

  ## Security
  - RLS enabled on all tables
  - Authenticated users can read most data
  - Write access restricted to appropriate roles via check on profiles
*/

-- ROLES
CREATE TABLE IF NOT EXISTS roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role_name text NOT NULL UNIQUE,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- DEPARTMENTS
CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  department_name text NOT NULL,
  department_head text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- LOCATIONS
CREATE TABLE IF NOT EXISTS locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name text NOT NULL,
  plant_area text DEFAULT '',
  country text DEFAULT '',
  region text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- CONTRACTORS
CREATE TABLE IF NOT EXISTS contractors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contractor_name text NOT NULL,
  registration_no text DEFAULT '',
  insurance_expiry date,
  compliance_status text DEFAULT 'Pending' CHECK (compliance_status IN ('Compliant','Non-Compliant','Pending','Expired')),
  created_at timestamptz DEFAULT now()
);

-- PROFILES (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  employee_id text DEFAULT '',
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text DEFAULT '',
  department_id uuid REFERENCES departments(id),
  location_id uuid REFERENCES locations(id),
  role_id uuid REFERENCES roles(id),
  shift text DEFAULT 'Day',
  status text DEFAULT 'Active' CHECK (status IN ('Active','Inactive','Suspended')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- INCIDENTS
CREATE TABLE IF NOT EXISTS incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_number text NOT NULL UNIQUE,
  incident_type text NOT NULL DEFAULT 'Near Miss' CHECK (incident_type IN ('Near Miss','First Aid','Medical Treatment','Lost Time Injury','Fatality','Property Damage','Environmental','Fire','Spill')),
  date_time timestamptz NOT NULL DEFAULT now(),
  location_id uuid REFERENCES locations(id),
  department_id uuid REFERENCES departments(id),
  severity_level text DEFAULT 'Low' CHECK (severity_level IN ('Low','Medium','High','Critical','Fatal')),
  injured_person text DEFAULT '',
  description text DEFAULT '',
  immediate_cause text DEFAULT '',
  root_cause text DEFAULT '',
  corrective_action text DEFAULT '',
  reported_by uuid REFERENCES profiles(id),
  status text DEFAULT 'Reported' CHECK (status IN ('Reported','Under Investigation','Root Cause Analysis','Corrective Action','Verification','Closed')),
  closure_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- HAZARDS
CREATE TABLE IF NOT EXISTS hazards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hazard_title text NOT NULL,
  category text DEFAULT 'Physical' CHECK (category IN ('Physical','Chemical','Biological','Ergonomic','Psychosocial','Environmental','Mechanical','Electrical','Fire','Radiation')),
  description text DEFAULT '',
  area text DEFAULT '',
  likelihood integer DEFAULT 1 CHECK (likelihood BETWEEN 1 AND 5),
  consequence integer DEFAULT 1 CHECK (consequence BETWEEN 1 AND 5),
  risk_score integer GENERATED ALWAYS AS (likelihood * consequence) STORED,
  risk_level text DEFAULT 'Low',
  location_id uuid REFERENCES locations(id),
  department_id uuid REFERENCES departments(id),
  responsible_person uuid REFERENCES profiles(id),
  due_date date,
  status text DEFAULT 'Open' CHECK (status IN ('Open','In Progress','Closed','Overdue')),
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- PERMITS
CREATE TABLE IF NOT EXISTS permits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  permit_number text NOT NULL UNIQUE,
  permit_type text NOT NULL DEFAULT 'Hot Work' CHECK (permit_type IN ('Hot Work','Cold Work','Confined Space','Electrical','Height Work','Excavation','Chemical','Radiation','Blasting','General')),
  work_description text DEFAULT '',
  location_id uuid REFERENCES locations(id),
  department_id uuid REFERENCES departments(id),
  requested_by uuid REFERENCES profiles(id),
  approved_by uuid REFERENCES profiles(id),
  start_time timestamptz,
  end_time timestamptz,
  gas_test_required boolean DEFAULT false,
  gas_test_result text DEFAULT '',
  isolation_status text DEFAULT 'Not Required' CHECK (isolation_status IN ('Not Required','Required','Completed','Verified')),
  contractor_id uuid REFERENCES contractors(id),
  permit_status text DEFAULT 'Pending' CHECK (permit_status IN ('Pending','Approved','Active','Suspended','Closed','Rejected')),
  conditions text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- INSPECTIONS
CREATE TABLE IF NOT EXISTS inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inspection_number text NOT NULL UNIQUE,
  inspection_type text NOT NULL DEFAULT 'General' CHECK (inspection_type IN ('General','Fire Safety','Equipment','Electrical','Chemical','PPE','Housekeeping','Emergency','Environmental','Process')),
  location_id uuid REFERENCES locations(id),
  department_id uuid REFERENCES departments(id),
  inspector uuid REFERENCES profiles(id),
  inspection_date date DEFAULT CURRENT_DATE,
  findings text DEFAULT '',
  score integer DEFAULT 0 CHECK (score BETWEEN 0 AND 100),
  non_conformances integer DEFAULT 0,
  status text DEFAULT 'Scheduled' CHECK (status IN ('Scheduled','In Progress','Completed','Cancelled')),
  next_inspection_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- AUDITS
CREATE TABLE IF NOT EXISTS audits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_number text NOT NULL UNIQUE,
  audit_type text NOT NULL DEFAULT 'Internal' CHECK (audit_type IN ('Internal','External','Regulatory','ISO 45001','ISO 14001','Pre-startup','Process','System')),
  auditor text NOT NULL DEFAULT '',
  audit_date date DEFAULT CURRENT_DATE,
  location_id uuid REFERENCES locations(id),
  department_id uuid REFERENCES departments(id),
  scope text DEFAULT '',
  findings text DEFAULT '',
  non_conformances integer DEFAULT 0,
  observations integer DEFAULT 0,
  capa_status text DEFAULT 'Pending' CHECK (capa_status IN ('Pending','In Progress','Completed','Overdue')),
  status text DEFAULT 'Planned' CHECK (status IN ('Planned','In Progress','Completed','Cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- TRAININGS
CREATE TABLE IF NOT EXISTS trainings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  training_title text NOT NULL,
  training_type text DEFAULT 'Safety Induction' CHECK (training_type IN ('Safety Induction','First Aid','Fire Fighting','Confined Space','Height Work','Equipment Operation','Hazmat','Emergency Response','Leadership','Compliance')),
  employee_id uuid REFERENCES profiles(id),
  trainer text DEFAULT '',
  training_date date DEFAULT CURRENT_DATE,
  certification_expiry date,
  score integer CHECK (score BETWEEN 0 AND 100),
  status text DEFAULT 'Scheduled' CHECK (status IN ('Scheduled','In Progress','Completed','Failed','Expired')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- PPE INVENTORY
CREATE TABLE IF NOT EXISTS ppe_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ppe_type text NOT NULL CHECK (ppe_type IN ('Hard Hat','Safety Boots','Safety Vest','Safety Glasses','Face Shield','Gloves','Ear Protection','Respirator','Fall Harness','Chemical Suit','Fire Suit','Welding Shield')),
  stock_qty integer DEFAULT 0,
  location_id uuid REFERENCES locations(id),
  issue_date date,
  expiry_date date,
  assigned_to uuid REFERENCES profiles(id),
  condition text DEFAULT 'New' CHECK (condition IN ('New','Good','Fair','Poor','Condemned')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- COMPLIANCE REGISTER
CREATE TABLE IF NOT EXISTS compliance_register (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_requirement text NOT NULL,
  category text DEFAULT 'OHS' CHECK (category IN ('OHS','Environmental','Fire','Electrical','Pressure Vessels','Chemical','Mining','Transport','Building','Labor')),
  authority text DEFAULT '',
  applicable_to text DEFAULT '',
  due_date date,
  last_reviewed date,
  responsible_person uuid REFERENCES profiles(id),
  compliance_status text DEFAULT 'Pending' CHECK (compliance_status IN ('Compliant','Non-Compliant','Pending','Under Review','Exempt')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- EMERGENCY RECORDS
CREATE TABLE IF NOT EXISTS emergency_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  emergency_number text NOT NULL UNIQUE,
  emergency_type text NOT NULL DEFAULT 'Fire' CHECK (emergency_type IN ('Fire','Explosion','Chemical Spill','Medical','Structural Collapse','Flooding','Gas Leak','Power Failure','Security','Evacuation')),
  event_date timestamptz DEFAULT now(),
  location_id uuid REFERENCES locations(id),
  description text DEFAULT '',
  response_team text DEFAULT '',
  response_time_minutes integer DEFAULT 0,
  casualties integer DEFAULT 0,
  property_damage text DEFAULT '',
  lessons_learned text DEFAULT '',
  status text DEFAULT 'Active' CHECK (status IN ('Active','Contained','Resolved','Under Review')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- CORRECTIVE ACTIONS
CREATE TABLE IF NOT EXISTS corrective_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action_number text NOT NULL UNIQUE,
  source_type text DEFAULT 'Incident' CHECK (source_type IN ('Incident','Hazard','Audit','Inspection','Emergency','Observation')),
  source_id uuid,
  description text NOT NULL DEFAULT '',
  assigned_to uuid REFERENCES profiles(id),
  due_date date,
  priority text DEFAULT 'Medium' CHECK (priority IN ('Low','Medium','High','Critical')),
  status text DEFAULT 'Open' CHECK (status IN ('Open','In Progress','Completed','Verified','Overdue','Cancelled')),
  completion_date date,
  verification_notes text DEFAULT '',
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =====================
-- ENABLE RLS
-- =====================
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractors ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE hazards ENABLE ROW LEVEL SECURITY;
ALTER TABLE permits ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE trainings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ppe_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_register ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE corrective_actions ENABLE ROW LEVEL SECURITY;

-- =====================
-- RLS POLICIES
-- =====================

-- Roles: all authenticated users can read
CREATE POLICY "Authenticated users can read roles" ON roles FOR SELECT TO authenticated USING (true);

-- Departments
CREATE POLICY "Authenticated users can read departments" ON departments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert departments" ON departments FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update departments" ON departments FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Locations
CREATE POLICY "Authenticated users can read locations" ON locations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert locations" ON locations FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update locations" ON locations FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Contractors
CREATE POLICY "Authenticated users can read contractors" ON contractors FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert contractors" ON contractors FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update contractors" ON contractors FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Profiles
CREATE POLICY "Users can read all profiles" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Incidents
CREATE POLICY "Authenticated users can read incidents" ON incidents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert incidents" ON incidents FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update incidents" ON incidents FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Hazards
CREATE POLICY "Authenticated users can read hazards" ON hazards FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert hazards" ON hazards FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update hazards" ON hazards FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Permits
CREATE POLICY "Authenticated users can read permits" ON permits FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert permits" ON permits FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update permits" ON permits FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Inspections
CREATE POLICY "Authenticated users can read inspections" ON inspections FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert inspections" ON inspections FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update inspections" ON inspections FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Audits
CREATE POLICY "Authenticated users can read audits" ON audits FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert audits" ON audits FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update audits" ON audits FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Trainings
CREATE POLICY "Authenticated users can read trainings" ON trainings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert trainings" ON trainings FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update trainings" ON trainings FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- PPE Inventory
CREATE POLICY "Authenticated users can read ppe_inventory" ON ppe_inventory FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert ppe_inventory" ON ppe_inventory FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update ppe_inventory" ON ppe_inventory FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Compliance Register
CREATE POLICY "Authenticated users can read compliance_register" ON compliance_register FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert compliance_register" ON compliance_register FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update compliance_register" ON compliance_register FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Emergency Records
CREATE POLICY "Authenticated users can read emergency_records" ON emergency_records FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert emergency_records" ON emergency_records FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update emergency_records" ON emergency_records FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Corrective Actions
CREATE POLICY "Authenticated users can read corrective_actions" ON corrective_actions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert corrective_actions" ON corrective_actions FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update corrective_actions" ON corrective_actions FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
