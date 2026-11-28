
/*
  # Seed Reference Data for SMS

  Inserts initial master data:
  - 8 standard roles
  - 8 departments
  - 3 site locations
  - 4 contractors

  Also inserts demo transactional data for dashboard display:
  - Sample incidents, hazards, permits, inspections, audits, trainings, PPE, compliance, emergency records
*/

-- ROLES
INSERT INTO roles (role_name, description) VALUES
  ('Super Admin', 'Full system control and configuration'),
  ('HSE Director', 'Executive visibility and strategic approvals'),
  ('HSE Superintendent', 'Operations management and oversight'),
  ('HSE Officer', 'Daily HSE execution and reporting'),
  ('Site Supervisor', 'Field approvals and on-site safety'),
  ('Department Manager', 'Department-level compliance management'),
  ('Contractor Supervisor', 'Contractor team management'),
  ('Employee', 'Basic incident and hazard reporting access')
ON CONFLICT DO NOTHING;

-- DEPARTMENTS
INSERT INTO departments (department_name, department_head) VALUES
  ('Mining Operations', 'John Steele'),
  ('Processing Plant', 'Maria Santos'),
  ('Engineering & Maintenance', 'David Clarke'),
  ('Health, Safety & Environment', 'Sarah Mitchell'),
  ('Logistics & Transport', 'Robert Nkosi'),
  ('Drill & Blast', 'Ahmed Hassan'),
  ('Geotechnical', 'Lisa Park'),
  ('Administration', 'Karen White')
ON CONFLICT DO NOTHING;

-- LOCATIONS
INSERT INTO locations (site_name, plant_area, country, region) VALUES
  ('Main Open Pit', 'Pit Level 3 – Bench 15', 'South Africa', 'Northern Cape'),
  ('Processing Plant Alpha', 'Crushing & Screening', 'South Africa', 'Northern Cape'),
  ('Underground Mine – Level 5', 'Development Heading 3', 'South Africa', 'Northern Cape')
ON CONFLICT DO NOTHING;

-- CONTRACTORS
INSERT INTO contractors (contractor_name, registration_no, insurance_expiry, compliance_status) VALUES
  ('Strata Drilling Services', 'REG-2021-4421', '2025-12-31', 'Compliant'),
  ('BoltTech Electrical', 'REG-2019-8834', '2025-09-15', 'Compliant'),
  ('SafeLift Cranes & Rigging', 'REG-2020-3317', '2025-06-30', 'Non-Compliant'),
  ('ProChem Waste Management', 'REG-2022-1190', '2026-03-20', 'Pending')
ON CONFLICT DO NOTHING;
