export interface PlanUpgradeRequestItem {
  id: string
  salon_id?: string | null
  salon_name: string
  contact_phone?: string | null
  user_email?: string | null
  user_role?: string | null
  current_plan_name?: string | null
  current_plan_code?: string | null
  current_billing_cycle?: string | null
  requested_plan_id?: string | null
  requested_plan_name: string
  requested_plan_code?: string | null
  requested_billing_cycle: 'monthly' | 'yearly'
  notes?: string | null
  status: 'pending' | 'confirmed' | 'rejected'
  requested_at: string
}

export interface PlanUpgradeRequestListResponse {
  items: PlanUpgradeRequestItem[]
  total: number
  pending_count: number
}
