import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Role { id: string; role_name: string; description: string; }
export interface Department { id: string; department_name: string; department_head: string; }
export interface Location { id: string; site_name: string; plant_area: string; country: string; region: string; }
export interface Contractor { id: string; contractor_name: string; registration_no: string; insurance_expiry: string; compliance_status: string; }
export interface Profile { id: string; employee_id: string; full_name: string; email: string; phone: string; department_id: string | null; location_id: string | null; role_id: string | null; shift: string; status: string; }

export interface Incident {
  id: string; incident_number: string; incident_type: string; date_time: string;
  location_id: string | null; department_id: string | null; severity_level: string;
  injured_person: string; description: string; immediate_cause: string;
  root_cause: string; corrective_action: string; reported_by: string | null;
  status: string; closure_date: string | null; created_at: string;
  locations?: Location; departments?: Department;
}

export interface Hazard {
  id: string; hazard_title: string; category: string; description: string; area: string;
  likelihood: number; consequence: number; risk_score: number; risk_level: string;
  location_id: string | null; department_id: string | null;
  responsible_person: string | null; due_date: string | null; status: string; created_at: string;
  locations?: Location; departments?: Department;
}

export interface Permit {
  id: string; permit_number: string; permit_type: string; work_description: string;
  location_id: string | null; department_id: string | null;
  requested_by: string | null; approved_by: string | null;
  start_time: string | null; end_time: string | null;
  gas_test_required: boolean; gas_test_result: string; isolation_status: string;
  contractor_id: string | null; permit_status: string; conditions: string; created_at: string;
  locations?: Location; departments?: Department;
}

export interface Inspection {
  id: string; inspection_number: string; inspection_type: string;
  location_id: string | null; department_id: string | null;
  inspector: string | null; inspection_date: string; findings: string;
  score: number; non_conformances: number; status: string;
  next_inspection_date: string | null; created_at: string;
  locations?: Location; departments?: Department;
}

export interface Audit {
  id: string; audit_number: string; audit_type: string; auditor: string;
  audit_date: string; location_id: string | null; department_id: string | null;
  scope: string; findings: string; non_conformances: number; observations: number;
  capa_status: string; status: string; created_at: string;
  locations?: Location; departments?: Department;
}

export interface Training {
  id: string; training_title: string; training_type: string;
  employee_id: string | null; trainer: string; training_date: string;
  certification_expiry: string | null; score: number | null; status: string; created_at: string;
}

export interface PPEItem {
  id: string; ppe_type: string; stock_qty: number;
  location_id: string | null; issue_date: string | null;
  expiry_date: string | null; assigned_to: string | null; condition: string; created_at: string;
  locations?: Location;
}

export interface ComplianceItem {
  id: string; legal_requirement: string; category: string; authority: string;
  applicable_to: string; due_date: string | null; last_reviewed: string | null;
  responsible_person: string | null; compliance_status: string; notes: string; created_at: string;
}

export interface EmergencyRecord {
  id: string; emergency_number: string; emergency_type: string; event_date: string;
  location_id: string | null; description: string; response_team: string;
  response_time_minutes: number; casualties: number; property_damage: string;
  lessons_learned: string; status: string; created_at: string;
  locations?: Location;
}

export interface CorrectiveAction {
  id: string; action_number: string; source_type: string; source_id: string | null;
  description: string; assigned_to: string | null; due_date: string | null;
  priority: string; status: string; completion_date: string | null;
  verification_notes: string; created_by: string | null; created_at: string;
}
