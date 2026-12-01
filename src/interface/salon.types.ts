export interface SuperAdminSalon {
  id: string
  name: string
  slug?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  is_active: boolean
  created_at: string
  owner_name?: string | null
  owner_email?: string | null
  staff_count: number
  current_plan_name?: string | null
  current_plan_code?: string | null
  subscription_status?: string | null
  billing_cycle?: string | null
  pending_upgrade_plan?: string | null
  pending_upgrade_cycle?: string | null
  pending_upgrade_notes?: string | null
  pending_upgrade_requested_at?: string | null
}

export interface SuperAdminSalonListResponse {
  items: SuperAdminSalon[]
  total: number
}

export interface AssignPlanPayload {
  plan_id: string
  billing_cycle: 'monthly' | 'yearly'
  status?: 'active' | 'past_due' | 'canceled' | 'trialing'
  auto_renew?: boolean
}

export interface CreateSalonUserPayload {
  full_name: string
  email: string
  phone: string
  password: string
  salon_name: string
  salon_phone?: string
  address?: string
  city?: string
  plan_id: string
  billing_cycle: 'monthly' | 'yearly'
  subscription_status?: 'active' | 'trialing' | 'past_due' | 'canceled'
  auto_renew?: boolean
}

export interface CreateSalonUserResponse {
  message: string
  salon_id: string
  user_id: string
  subscription_id: string
  salon_name: string
  owner_email: string
  plan_name: string
}

export interface SalonDetailResponse {
  id: string
  name: string
  slug?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  is_active: boolean
  referral_code?: string | null
  created_at: string
  owner_name?: string | null
  owner_email?: string | null
  owner_phone?: string | null
  staff_count: number
  max_staff: number
  services_count: number
  max_services: number
  products_count: number
  max_products: number
  current_plan_id?: string | null
  current_plan_name?: string | null
  subscription_status?: string | null
  billing_cycle?: string | null
  current_period_start?: string | null
  current_period_end?: string | null
  staff_members: Array<{
    id: string
    name: string
    email?: string | null
    phone?: string | null
    role?: string | null
    status: string
  }>
  recent_payments: Array<{
    id: string
    amount: number
    currency: string
    billing_cycle: string
    payment_method: string
    reference_number?: string | null
    status: string
    paid_at: string
    plan_name?: string | null
  }>
}
