import { apiClient } from './api.ts'
import { API_ENDPOINTS } from '../config/api.config.ts'

export interface BillingSubscriptionItem {
  id: string
  salon_id: string
  salon_name: string
  owner_email?: string | null
  salon_phone?: string | null
  plan_id: string
  plan_name: string
  plan_price_monthly: number
  plan_price_yearly: number
  billing_cycle: string
  status: string
  current_period_start: string
  current_period_end?: string | null
  days_remaining?: number | null
  auto_renew: boolean
}

export interface SaasPaymentItem {
  id: string
  salon_id: string
  salon_name?: string | null
  plan_id?: string | null
  plan_name?: string | null
  amount: number
  currency: string
  billing_cycle: string
  payment_method: string
  reference_number?: string | null
  notes?: string | null
  status: string
  paid_at: string
  recorded_by?: string | null
}

export interface SuperAdminPartnerItem {
  id: string
  full_name: string
  email: string
  phone?: string | null
  referral_code: string
  role: string
  is_active: boolean
  commission_percent: number
  level2_commission_percent: number
  wallet_balance: number
  total_commissions: number
  referred_salons_count: number
  created_at: string
}

export interface SuperAdminWithdrawalItem {
  id: string
  partner_id: string
  partner_name: string
  partner_email: string
  request_id: string
  amount: number
  currency: string
  bank_name: string
  branch_name: string
  account_name: string
  account_number: string
  status: string
  note?: string | null
  created_at: string
  processed_at?: string | null
}

export interface AnnouncementItem {
  id: string
  title: string
  message: string
  severity: 'info' | 'promo' | 'warning' | 'maintenance'
  is_active: boolean
  created_by?: string | null
  created_at: string
}

export interface PlatformConfigPayload {
  seasonal_theme: 'xmas' | 'none'
  maintenance_mode: boolean
  maintenance_message: string
}

export interface SuperAdminUserItem {
  id: string
  full_name: string
  email: string
  phone?: string | null
  is_active: boolean
  created_at: string
}

export interface ReferralProgramConfig {
  default_commission_percent: number
  default_level2_commission_percent: number
  signup_bonus_amount: number
  level2_signup_bonus_amount: number
  min_withdrawal_amount: number
}

export const platformService = {
  // Billing
  getSubscriptions(status = 'all'): Promise<BillingSubscriptionItem[]> {
    return apiClient(`${API_ENDPOINTS.SUPER_ADMIN.BILLING_SUBSCRIPTIONS}?status=${encodeURIComponent(status)}`)
  },
  getPayments(): Promise<SaasPaymentItem[]> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.BILLING_PAYMENTS)
  },
  recordPayment(payload: {
    salon_id: string
    plan_id: string
    amount: number
    billing_cycle: 'monthly' | 'yearly'
    payment_method: string
    reference_number?: string
    notes?: string
    activate_subscription: boolean
  }): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.BILLING_PAYMENTS, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  // Partners & Withdrawals
  getPartners(): Promise<SuperAdminPartnerItem[]> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.PARTNERS)
  },
  createPartner(payload: {
    full_name: string
    email: string
    phone?: string
    password: string
    referral_code?: string
    role: 'partner' | 'master_partner'
    commission_percent?: number
    level2_commission_percent?: number
  }): Promise<SuperAdminPartnerItem> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.PARTNERS, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  updatePartnerStatus(
    partnerId: string,
    payload: {
      full_name?: string
      phone?: string
      referral_code?: string
      role?: 'partner' | 'master_partner'
      is_active?: boolean
      commission_percent?: number
      level2_commission_percent?: number
    }
  ): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.PARTNER_BY_ID(partnerId), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  },
  resetPartnerPassword(
    partnerId: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.PARTNER_RESET_PASSWORD(partnerId), {
      method: 'POST',
      body: JSON.stringify({ new_password: newPassword }),
    })
  },
  getReferralConfig(): Promise<ReferralProgramConfig> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.REFERRAL_CONFIG)
  },
  updateReferralConfig(payload: ReferralProgramConfig): Promise<ReferralProgramConfig> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.REFERRAL_CONFIG, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },
  getWithdrawals(): Promise<SuperAdminWithdrawalItem[]> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.PARTNER_WITHDRAWALS)
  },
  processWithdrawal(
    withdrawalId: string,
    status: 'approved' | 'processed' | 'rejected',
    note?: string
  ): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.PROCESS_WITHDRAWAL(withdrawalId), {
      method: 'POST',
      body: JSON.stringify({ status, note }),
    })
  },

  // Announcements & Platform Settings
  getAnnouncements(): Promise<AnnouncementItem[]> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.ANNOUNCEMENTS)
  },
  createAnnouncement(payload: {
    title: string
    message: string
    severity: 'info' | 'promo' | 'warning' | 'maintenance'
    is_active: boolean
  }): Promise<AnnouncementItem> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.ANNOUNCEMENTS, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  toggleAnnouncement(id: string): Promise<AnnouncementItem> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.ANNOUNCEMENT_TOGGLE(id), { method: 'PATCH' })
  },
  deleteAnnouncement(id: string): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.ANNOUNCEMENT_BY_ID(id), { method: 'DELETE' })
  },
  getPlatformConfig(): Promise<PlatformConfigPayload> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.PLATFORM_SETTINGS)
  },
  updatePlatformConfig(payload: PlatformConfigPayload): Promise<PlatformConfigPayload> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.PLATFORM_SETTINGS, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  // Super Admin Team
  getAdmins(): Promise<SuperAdminUserItem[]> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.ADMINS)
  },
  createAdmin(payload: {
    full_name: string
    email: string
    phone?: string
    password: string
  }): Promise<SuperAdminUserItem> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.ADMINS, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  toggleAdminStatus(id: string, isActive: boolean): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.ADMIN_STATUS(id), {
      method: 'PATCH',
      body: JSON.stringify({ is_active: isActive }),
    })
  },
  changeOwnPassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.ADMIN_CHANGE_PASSWORD, {
      method: 'POST',
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    })
  },
}
