import { apiClient } from './api.ts'
import { API_ENDPOINTS } from '../config/api.config.ts'
import type {
  PlanUpgradeRequestListResponse,
} from '../interface/upgrade-request.types.ts'

export const upgradeRequestsService = {
  async getRequests(status?: string): Promise<PlanUpgradeRequestListResponse> {
    const url = status && status !== 'all'
      ? `${API_ENDPOINTS.SUPER_ADMIN.UPGRADE_REQUESTS}?status=${encodeURIComponent(status)}`
      : API_ENDPOINTS.SUPER_ADMIN.UPGRADE_REQUESTS
    return apiClient<PlanUpgradeRequestListResponse>(url)
  },

  async confirmRequest(requestId: string): Promise<{
    success: boolean
    message: string
    plan_name: string
    billing_cycle: string
    status: string
  }> {
    return apiClient<{
      success: boolean
      message: string
      plan_name: string
      billing_cycle: string
      status: string
    }>(API_ENDPOINTS.SUPER_ADMIN.CONFIRM_UPGRADE_REQUEST(requestId), {
      method: 'POST',
    })
  },

  async rejectRequest(
    requestId: string,
    reason: string
  ): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.REJECT_UPGRADE_REQUEST(requestId), {
      method: 'POST',
      body: JSON.stringify({ reason }),
    })
  },
}
