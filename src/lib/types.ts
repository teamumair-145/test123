export interface Wedding {
  id: string;
  bride_name: string;
  groom_name: string;
  wedding_date: string | null;
  venue: string;
  total_budget: number;
  notes: string;
  created_at: string;
}

export interface Guest {
  id: string;
  wedding_id: string;
  name: string;
  email: string;
  phone: string;
  rsvp_status: 'pending' | 'confirmed' | 'declined';
  meal_preference: string;
  table_number: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Task {
  id: string;
  wedding_id: string;
  title: string;
  due_date: string | null;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category: string;
  created_at: string;
}

export interface BudgetItem {
  id: string;
  wedding_id: string;
  category: string;
  item_name: string;
  estimated_cost: number;
  actual_cost: number | null;
  paid: boolean;
  vendor_name: string;
  created_at: string;
}

export interface Vendor {
  id: string;
  wedding_id: string;
  category: string;
  name: string;
  contact_name: string;
  phone: string;
  email: string;
  contract_signed: boolean;
  amount: number | null;
  notes: string;
  created_at: string;
}

export interface DynamicFeature {
  id: string;
  wedding_id: string;
  feature_key: string;
  feature_name: string;
  description: string;
  icon: string;
  config: FeatureConfig;
  enabled: boolean;
  created_at: string;
}

export interface DynamicFeatureData {
  id: string;
  wedding_id: string;
  feature_key: string;
  data: Record<string, unknown>[];
  created_at: string;
  updated_at: string;
}

export interface FeatureField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'date' | 'textarea' | 'boolean' | 'color';
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

export interface FeatureColumn {
  key: string;
  label: string;
}

export interface FeatureConfig {
  key: string;
  name: string;
  description: string;
  icon: string;
  fields: FeatureField[];
  columns: FeatureColumn[];
  color: string;
}
