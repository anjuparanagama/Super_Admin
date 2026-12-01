const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  ''

// In development, if VITE_DIRECT_API is not set to true, use relative path ""
// so Vite dev server proxy transparently routes /api to VITE_BACKEND_TARGET (default http://127.0.0.1:8000)
// avoiding any CORS issues. In production or when VITE_DIRECT_API=true, uses VITE_API_BASE_URL.
export const API_BASE_URL =
  import.meta.env.DEV && import.meta.env.VITE_DIRECT_API !== 'true'
    ? ''
    : rawBaseUrl.replace(/\/+$/, '')

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/v1/auth/login',
  },
  SUPER_ADMIN: {
    DASHBOARD_STATS: '/api/v1/super-admin/dashboard/stats',
    PLANS: '/api/v1/super-admin/plans',
    PLAN_BY_ID: (id: string) => `/api/v1/super-admin/plans/${id}`,
    PLAN_STATUS: (id: string) => `/api/v1/super-admin/plans/${id}/status`,
    ACTIVITY_LOGS: '/api/v1/super-admin/activity-logs',
    ACTIVITY_STATS: '/api/v1/super-admin/activity-logs/stats',
    SALONS: '/api/v1/super-admin/salons',
    SALON_DETAILS: (salonId: string) => `/api/v1/super-admin/salons/${salonId}/details`,
    SALON_BY_ID: (salonId: string) => `/api/v1/super-admin/salons/${salonId}`,
    SALON_STATUS: (salonId: string) => `/api/v1/super-admin/salons/${salonId}/status`,
    SALON_RESET_PASSWORD: (salonId: string) => `/api/v1/super-admin/salons/${salonId}/reset-password`,
    ASSIGN_PLAN: (salonId: string) => `/api/v1/super-admin/salons/${salonId}/assign-plan`,
    UPGRADE_REQUESTS: '/api/v1/super-admin/plan-upgrade-requests',
    CONFIRM_UPGRADE_REQUEST: (requestId: string) =>
      `/api/v1/super-admin/plan-upgrade-requests/${requestId}/confirm`,
    REJECT_UPGRADE_REQUEST: (requestId: string) =>
      `/api/v1/super-admin/plan-upgrade-requests/${requestId}/reject`,
    BILLING_SUBSCRIPTIONS: '/api/v1/super-admin/billing/subscriptions',
    BILLING_PAYMENTS: '/api/v1/super-admin/billing/payments',
    PARTNERS: '/api/v1/super-admin/partners',
    PARTNER_BY_ID: (partnerId: string) => `/api/v1/super-admin/partners/${partnerId}`,
    PARTNER_STATUS: (partnerId: string) => `/api/v1/super-admin/partners/${partnerId}/status`,
    PARTNER_RESET_PASSWORD: (partnerId: string) =>
      `/api/v1/super-admin/partners/${partnerId}/reset-password`,
    PARTNER_WITHDRAWALS: '/api/v1/super-admin/partners/withdrawals',
    PROCESS_WITHDRAWAL: (withdrawalId: string) =>
      `/api/v1/super-admin/partners/withdrawals/${withdrawalId}/process`,
    REFERRAL_CONFIG: '/api/v1/super-admin/referral-config',
    ANNOUNCEMENTS: '/api/v1/super-admin/announcements',
    ANNOUNCEMENT_TOGGLE: (id: string) => `/api/v1/super-admin/announcements/${id}/toggle`,
    ANNOUNCEMENT_BY_ID: (id: string) => `/api/v1/super-admin/announcements/${id}`,
    PLATFORM_SETTINGS: '/api/v1/super-admin/platform-settings',
    ADMINS: '/api/v1/super-admin/admins',
    ADMIN_STATUS: (id: string) => `/api/v1/super-admin/admins/${id}/status`,
    ADMIN_CHANGE_PASSWORD: '/api/v1/super-admin/admins/change-password',
  },
} as const
