
/*
  # Seed Demo Transactional Data

  Inserts realistic demo records for all transaction tables so the dashboard
  and module views have meaningful data to display without requiring a logged-in user.

  Uses fixed UUIDs for locations/departments so foreign keys resolve correctly.
*/

DO $$
DECLARE
  loc1 uuid;
  loc2 uuid;
  loc3 uuid;
  dep1 uuid;
  dep2 uuid;
  dep3 uuid;
  dep4 uuid;
BEGIN
  SELECT id INTO loc1 FROM locations WHERE site_name = 'Main Open Pit' LIMIT 1;
  SELECT id INTO loc2 FROM locations WHERE site_name = 'Processing Plant Alpha' LIMIT 1;
  SELECT id INTO loc3 FROM locations WHERE site_name = 'Underground Mine – Level 5' LIMIT 1;
  SELECT id INTO dep1 FROM departments WHERE department_name = 'Mining Operations' LIMIT 1;
  SELECT id INTO dep2 FROM departments WHERE department_name = 'Processing Plant' LIMIT 1;
  SELECT id INTO dep3 FROM departments WHERE department_name = 'Engineering & Maintenance' LIMIT 1;
  SELECT id INTO dep4 FROM departments WHERE department_name = 'Health, Safety & Environment' LIMIT 1;

  -- INCIDENTS
  INSERT INTO incidents (incident_number, incident_type, date_time, location_id, department_id, severity_level, injured_person, description, root_cause, corrective_action, status)
  VALUES
    ('INC-2026-001', 'Near Miss', '2026-01-08 07:30:00', loc1, dep1, 'Medium', 'N/A', 'Haul truck nearly collided with light vehicle at intersection', 'Inadequate traffic management signage', 'Install additional stop signs and convex mirrors', 'Closed'),
    ('INC-2026-002', 'First Aid', '2026-01-15 10:15:00', loc2, dep2, 'Low', 'T. Mokoena', 'Worker sustained minor cut on hand during equipment maintenance', 'Gloves not worn during task', 'Toolbox talk on PPE compliance conducted', 'Closed'),
    ('INC-2026-003', 'Lost Time Injury', '2026-01-28 14:00:00', loc3, dep3, 'High', 'P. van der Berg', 'Fall from ladder during underground inspection — fractured ankle', 'Defective ladder rungs not reported', 'All ladders tagged out for inspection; new inspection protocol issued', 'Under Investigation'),
    ('INC-2026-004', 'Property Damage', '2026-02-04 08:45:00', loc1, dep1, 'Medium', 'N/A', 'Cat 793 truck damaged bench berm — berm breach', 'Operator fatigue; night shift', 'Fatigue management policy review; haul road berm height raised', 'Root Cause Analysis'),
    ('INC-2026-005', 'Near Miss', '2026-02-12 06:00:00', loc2, dep2, 'Low', 'N/A', 'Chemical spill near reagent dosing area — no contact', 'Worn valve seal on dosing pump', 'Preventive maintenance schedule updated', 'Corrective Action'),
    ('INC-2026-006', 'Medical Treatment', '2026-02-19 09:30:00', loc3, dep3, 'Medium', 'S. Dlamini', 'Eye irritation from dust exposure during rock drilling', 'Safety glasses not suitable for dust conditions', 'Issue approved dust goggles to all underground drillers', 'Verification'),
    ('INC-2026-007', 'Near Miss', '2026-03-05 11:00:00', loc1, dep1, 'Low', 'N/A', 'Rock fall from highwall — no personnel in zone', 'Highwall inspection overdue', 'Geotechnical re-inspection completed; monitoring bolts installed', 'Closed'),
    ('INC-2026-008', 'First Aid', '2026-03-14 15:45:00', loc2, dep4, 'Low', 'A. Joubert', 'Sprained wrist while lifting heavy document box', 'Manual handling technique', 'Manual handling awareness training scheduled', 'Closed'),
    ('INC-2026-009', 'Fire', '2026-03-22 07:15:00', loc2, dep2, 'High', 'N/A', 'Small electrical fire in conveyor motor control panel', 'Overloaded circuit breaker', 'Electrical audit of all MCCs completed; breakers replaced', 'Closed'),
    ('INC-2026-010', 'Near Miss', '2026-04-01 08:00:00', loc1, dep1, 'Medium', 'N/A', 'Blast flyrock beyond exclusion zone — no injuries', 'Exclusion zone underestimated', 'Blast design review; exclusion zone expanded to 500m', 'Under Investigation'),
    ('INC-2026-011', 'Lost Time Injury', '2026-04-10 13:30:00', loc3, dep3, 'Critical', 'M. Sithole', 'Crushed hand between conveyor belt and roller', 'Guarding removed for cleaning without isolation', 'LOTO procedure mandatory; 5-day stand-down for dept', 'Root Cause Analysis'),
    ('INC-2026-012', 'Near Miss', '2026-04-18 06:45:00', loc1, dep1, 'Low', 'N/A', 'Vehicle rolled back on haul road slope — no injuries', 'Parking brake not applied', 'Refresher training for all haul truck operators', 'Reported')
  ON CONFLICT DO NOTHING;

  -- HAZARDS
  INSERT INTO hazards (hazard_title, category, description, area, likelihood, consequence, risk_level, location_id, department_id, due_date, status)
  VALUES
    ('Highwall Slope Instability', 'Physical', 'Bench face showing tension cracks indicating potential failure', 'Pit Level 3 North Wall', 4, 5, 'Critical', loc1, dep1, '2026-05-01', 'In Progress'),
    ('Electrical Cable Damage', 'Electrical', 'Trailing cable on drill rig shows exposed wiring', 'Drill Pattern DZ-04', 3, 4, 'High', loc1, dep1, '2026-04-30', 'Open'),
    ('Chemical Reagent Vapours', 'Chemical', 'Elevated cyanide vapour detected near gold leach tanks', 'CIL Circuit', 4, 4, 'High', loc2, dep2, '2026-05-05', 'In Progress'),
    ('Inadequate Underground Ventilation', 'Physical', 'CO2 levels above threshold in Dev Heading 3 after blasting', 'Underground Level 5', 3, 5, 'Critical', loc3, dep3, '2026-04-28', 'In Progress'),
    ('Unsecured Scaffold Structure', 'Physical', 'Scaffold at Crusher 2 missing cross-bracing and toe boards', 'Crushing Area', 3, 3, 'Medium', loc2, dep2, '2026-05-03', 'Open'),
    ('Noise Level Exceeding Limits', 'Physical', 'Noise readings >105 dBA in milling circuit', 'Ball Mill Area', 5, 2, 'High', loc2, dep2, '2026-05-10', 'Open'),
    ('Slippery Walk Path — Water Ingress', 'Physical', 'Water seepage from pipe creating slippery floor', 'Pump Station B', 4, 2, 'Medium', loc3, dep3, '2026-04-29', 'Open'),
    ('Expired Fire Extinguishers', 'Fire', '6 fire extinguishers found past service date in plant', 'Processing Plant Alpha', 3, 3, 'Medium', loc2, dep4, '2026-04-25', 'Overdue')
  ON CONFLICT DO NOTHING;

  -- PERMITS
  INSERT INTO permits (permit_number, permit_type, work_description, location_id, department_id, start_time, end_time, gas_test_required, isolation_status, permit_status)
  VALUES
    ('PTW-2026-001', 'Hot Work', 'Welding repairs on conveyor support structure', loc2, dep3, '2026-04-28 07:00:00', '2026-04-28 17:00:00', true, 'Completed', 'Active'),
    ('PTW-2026-002', 'Confined Space', 'Clean-out of flotation tank FT-03', loc2, dep2, '2026-04-29 06:00:00', '2026-04-29 15:00:00', true, 'Completed', 'Pending'),
    ('PTW-2026-003', 'Electrical', 'MCC Panel replacement — Crusher feed conveyor', loc2, dep3, '2026-04-28 08:00:00', '2026-04-28 12:00:00', false, 'Completed', 'Closed'),
    ('PTW-2026-004', 'Height Work', 'Inspection of overhead crane runway rails', loc2, dep3, '2026-04-30 07:00:00', '2026-04-30 16:00:00', false, 'Not Required', 'Approved'),
    ('PTW-2026-005', 'Blasting', 'Production blast — Pit Level 3 Bench 15 East', loc1, dep1, '2026-04-29 11:00:00', '2026-04-29 13:00:00', false, 'Not Required', 'Approved'),
    ('PTW-2026-006', 'Excavation', 'Trench for new drainage line near pit access road', loc1, dep3, '2026-04-30 08:00:00', '2026-05-02 17:00:00', false, 'Not Required', 'Pending'),
    ('PTW-2026-007', 'Chemical', 'Cyanide solution transfer — CIL to ADR circuit', loc2, dep2, '2026-04-28 10:00:00', '2026-04-28 14:00:00', true, 'Completed', 'Closed'),
    ('PTW-2026-008', 'General', 'Painting and surface preparation — Admin building exterior', loc2, dep3, '2026-05-05 08:00:00', '2026-05-07 17:00:00', false, 'Not Required', 'Pending')
  ON CONFLICT DO NOTHING;

  -- INSPECTIONS
  INSERT INTO inspections (inspection_number, inspection_type, location_id, department_id, inspection_date, findings, score, non_conformances, status, next_inspection_date)
  VALUES
    ('INSP-2026-001', 'Fire Safety', loc2, dep2, '2026-04-10', 'Fire extinguishers out of date; one hose reel blocked by equipment', 72, 2, 'Completed', '2026-07-10'),
    ('INSP-2026-002', 'Equipment', loc1, dep1, '2026-04-15', 'Haul truck Cat793-04 brakes marginal; Cat777-02 seatbelt defective', 68, 3, 'Completed', '2026-07-15'),
    ('INSP-2026-003', 'Housekeeping', loc2, dep2, '2026-04-18', 'Oil spill under mill drive not cleaned; waste bins overflowing', 74, 2, 'Completed', '2026-05-18'),
    ('INSP-2026-004', 'PPE', loc3, dep3, '2026-04-20', 'Multiple workers observed without eye protection; 1 without hard hat', 65, 4, 'Completed', '2026-05-20'),
    ('INSP-2026-005', 'Emergency', loc1, dep4, '2026-04-22', 'Emergency muster point signage faded; emergency siren untested', 80, 1, 'Completed', '2026-07-22'),
    ('INSP-2026-006', 'General', loc3, dep3, '2026-04-25', 'Scheduled general inspection — underground', 88, 1, 'Completed', '2026-07-25'),
    ('INSP-2026-007', 'Electrical', loc2, dep3, '2026-04-28', 'Pending electrical inspection of new MCC installations', 0, 0, 'Scheduled', '2026-07-28'),
    ('INSP-2026-008', 'Chemical', loc2, dep2, '2026-05-02', 'Reagent storage area annual inspection', 0, 0, 'Scheduled', NULL)
  ON CONFLICT DO NOTHING;

  -- AUDITS
  INSERT INTO audits (audit_number, audit_type, auditor, audit_date, location_id, department_id, scope, findings, non_conformances, observations, capa_status, status)
  VALUES
    ('AUD-2026-001', 'ISO 45001', 'External Auditor — Bureau Veritas', '2026-03-01', loc2, dep4, 'Full ISO 45001:2018 Surveillance Audit', '3 minor non-conformances; documentation gaps in management review', 3, 7, 'In Progress', 'Completed'),
    ('AUD-2026-002', 'Internal', 'S. Mitchell (HSE Director)', '2026-03-15', loc1, dep1, 'Open Pit Operations Safety Audit', 'Hazard identification process lacking for geotechnical risks', 2, 5, 'In Progress', 'Completed'),
    ('AUD-2026-003', 'Regulatory', 'DMRE Inspector', '2026-04-02', loc3, dep3, 'Mine Health and Safety Act Compliance Audit', 'Emergency escape routes partially blocked; refuge chamber stocking below minimum', 4, 3, 'Pending', 'Completed'),
    ('AUD-2026-004', 'Internal', 'HSE Officer — T. Nkosi', '2026-04-14', loc2, dep2, 'Contractor Safety Audit — Strata Drilling Services', 'LOTO compliance excellent; toolbox talks conducted daily', 0, 2, 'Completed', 'Completed'),
    ('AUD-2026-005', 'System', 'HSE Superintendent', '2026-05-15', loc2, dep4, 'Q2 SMS System Effectiveness Review', 'Scheduled', 0, 0, 'Pending', 'Planned'),
    ('AUD-2026-006', 'ISO 14001', 'External Auditor — SGS', '2026-06-10', loc2, dep4, 'ISO 14001:2015 Annual Environmental Audit', 'Scheduled', 0, 0, 'Pending', 'Planned')
  ON CONFLICT DO NOTHING;

  -- TRAININGS
  INSERT INTO trainings (training_title, training_type, trainer, training_date, certification_expiry, score, status)
  VALUES
    ('Mine HSE Induction — April Intake', 'Safety Induction', 'HSE Officer T. Nkosi', '2026-04-01', '2027-04-01', 88, 'Completed'),
    ('Advanced First Aid Recertification', 'First Aid', 'Red Cross SA', '2026-04-05', '2029-04-05', 91, 'Completed'),
    ('Fire Fighting & Extinguisher Use', 'Fire Fighting', 'Fire Solutions SA', '2026-04-10', '2027-04-10', 85, 'Completed'),
    ('Confined Space Entry & Rescue', 'Confined Space', 'Safety Pro Training', '2026-04-15', '2027-04-15', 79, 'Completed'),
    ('Working at Heights — Harness Use', 'Height Work', 'Fall Protection SA', '2026-04-18', '2027-04-18', 93, 'Completed'),
    ('Haul Truck Operator Refresher', 'Equipment Operation', 'Caterpillar SA', '2026-04-22', '2027-04-22', 86, 'Completed'),
    ('Hazardous Chemical Handling', 'Hazmat', 'Chem Safety Institute', '2026-05-06', '2027-05-06', NULL, 'Scheduled'),
    ('Emergency Response Coordinator', 'Emergency Response', 'Incident Command SA', '2026-05-12', '2028-05-12', NULL, 'Scheduled'),
    ('HSE Leadership for Supervisors', 'Leadership', 'HSE Director', '2026-05-20', NULL, NULL, 'Scheduled'),
    ('MHSA Legal Liability Training', 'Compliance', 'Legal Compliance SA', '2026-06-03', '2027-06-03', NULL, 'Scheduled')
  ON CONFLICT DO NOTHING;

  -- PPE INVENTORY
  INSERT INTO ppe_inventory (ppe_type, stock_qty, location_id, issue_date, expiry_date, condition)
  VALUES
    ('Hard Hat', 145, loc2, '2025-01-01', '2028-01-01', 'Good'),
    ('Safety Boots', 89, loc2, '2025-03-01', '2026-09-01', 'Good'),
    ('Safety Vest', 210, loc2, '2025-01-01', '2027-01-01', 'Good'),
    ('Safety Glasses', 320, loc2, '2025-06-01', '2026-06-01', 'Fair'),
    ('Gloves', 180, loc1, '2025-08-01', '2026-02-01', 'Poor'),
    ('Ear Protection', 250, loc2, '2025-04-01', '2026-04-01', 'Good'),
    ('Respirator', 60, loc2, '2025-10-01', '2026-10-01', 'New'),
    ('Fall Harness', 28, loc2, '2025-05-01', '2027-05-01', 'Good'),
    ('Chemical Suit', 15, loc2, '2025-07-01', '2027-07-01', 'Good'),
    ('Face Shield', 44, loc3, '2025-09-01', '2026-09-01', 'Good'),
    ('Welding Shield', 12, loc2, '2025-11-01', '2027-11-01', 'New'),
    ('Fire Suit', 8, loc2, '2025-02-01', '2028-02-01', 'Good')
  ON CONFLICT DO NOTHING;

  -- COMPLIANCE REGISTER
  INSERT INTO compliance_register (legal_requirement, category, authority, applicable_to, due_date, last_reviewed, compliance_status, notes)
  VALUES
    ('Mine Health and Safety Act 29 of 1996 — Annual Review', 'Mining', 'DMRE', 'All Mining Operations', '2026-06-30', '2026-01-15', 'Compliant', 'Section 11 health and safety policy reviewed and signed'),
    ('Occupational Health and Safety Act 85 of 1993', 'OHS', 'DoL', 'Processing Plant', '2026-03-31', '2026-02-10', 'Compliant', 'All mandatory appointments made and documented'),
    ('National Environmental Management Act (NEMA)', 'Environmental', 'DFFE', 'All Operations', '2026-04-30', '2026-01-20', 'Under Review', 'Environmental impact assessment update required'),
    ('Pressure Equipment Regulations — GNR.734', 'Pressure Vessels', 'DoL', 'Processing Plant', '2026-05-15', '2025-11-01', 'Pending', 'Annual pressure vessel inspection overdue'),
    ('Hazardous Chemical Substances Regulations', 'Chemical', 'DoL', 'Processing Plant', '2026-06-01', '2026-03-05', 'Compliant', 'HCS register updated and approved'),
    ('Environmental Impact Assessment — Water Use Licence', 'Environmental', 'DWS', 'Mine Dewatering', '2026-08-31', '2025-09-01', 'Compliant', 'Water use licence renewed for 5 years'),
    ('Noise-Induced Hearing Loss Regulations', 'OHS', 'DoL', 'Processing Plant', '2026-05-31', '2026-02-28', 'Non-Compliant', 'Audiometric testing not completed for all exposed workers'),
    ('Emergency Preparedness Plan — Section 20', 'OHS', 'DMRE', 'All Sites', '2026-07-01', '2026-01-10', 'Compliant', 'Emergency plan reviewed and tabletop drill completed')
  ON CONFLICT DO NOTHING;

  -- EMERGENCY RECORDS
  INSERT INTO emergency_records (emergency_number, emergency_type, event_date, location_id, description, response_team, response_time_minutes, casualties, property_damage, lessons_learned, status)
  VALUES
    ('EMR-2026-001', 'Fire', '2026-01-20 09:15:00', loc2, 'Electrical fire in MCC room — quickly contained', 'Mine Emergency Response Team', 8, 0, 'MCC panel damaged — estimated R45,000', 'Upgrade heat detection in electrical rooms; review electrical maintenance frequency', 'Resolved'),
    ('EMR-2026-002', 'Chemical Spill', '2026-02-08 14:30:00', loc2, 'Cyanide solution spill — 500L during transfer', 'HAZMAT Response Team', 15, 0, 'Contained in bund — no environmental release', 'Improve transfer hose coupling inspection; additional secondary containment', 'Resolved'),
    ('EMR-2026-003', 'Medical', '2026-03-01 11:00:00', loc3, 'Worker found unconscious underground — cardiac event', 'Mine Rescue Team', 12, 1, 'None', 'Improve underground medical screening; place AED devices on all underground levels', 'Resolved'),
    ('EMR-2026-004', 'Evacuation', '2026-04-05 08:00:00', loc2, 'Full plant evacuation — gas leak alarm activation (false alarm)', 'Site Emergency Team', 5, 0, 'Production lost 2 hours', 'Calibrate gas detection systems; improve alarm verification protocol', 'Resolved')
  ON CONFLICT DO NOTHING;

  -- CORRECTIVE ACTIONS
  INSERT INTO corrective_actions (action_number, source_type, description, due_date, priority, status)
  VALUES
    ('CA-2026-001', 'Incident', 'Install convex mirrors and additional signage at all haul road intersections', '2026-02-28', 'High', 'Completed'),
    ('CA-2026-002', 'Incident', 'Replace all defective ladders in underground sections; implement pre-use inspection checklist', '2026-02-15', 'Critical', 'Completed'),
    ('CA-2026-003', 'Incident', 'Implement fatigue management system for night shift haul truck operators', '2026-03-31', 'High', 'In Progress'),
    ('CA-2026-004', 'Audit', 'Update management review documentation to meet ISO 45001 clause 9.3 requirements', '2026-04-30', 'Medium', 'In Progress'),
    ('CA-2026-005', 'Audit', 'Clear all underground escape route obstructions and verify quarterly', '2026-04-15', 'Critical', 'Completed'),
    ('CA-2026-006', 'Hazard', 'Install additional ventilation fans in Dev Heading 3; monitor CO2 levels hourly', '2026-04-28', 'Critical', 'In Progress'),
    ('CA-2026-007', 'Inspection', 'Service all fire extinguishers and hose reels; implement monthly inspection regime', '2026-04-25', 'High', 'Overdue'),
    ('CA-2026-008', 'Inspection', 'Tag out Cat793-04 and Cat777-02; schedule immediate repair by OEM technician', '2026-04-16', 'Critical', 'Completed'),
    ('CA-2026-009', 'Hazard', 'Complete audiometric testing for all workers in milling circuit — noise >85dBA', '2026-05-31', 'High', 'Open'),
    ('CA-2026-010', 'Emergency', 'Install additional AED devices on all underground levels; train rescue teams', '2026-05-15', 'High', 'Open'),
    ('CA-2026-011', 'Incident', 'Mandatory LOTO retraining for all maintenance personnel; update LOTO procedure', '2026-05-01', 'Critical', 'In Progress'),
    ('CA-2026-012', 'Audit', 'Complete pressure vessel inspections for all vessels in processing plant', '2026-05-15', 'High', 'Open')
  ON CONFLICT DO NOTHING;

END $$;
