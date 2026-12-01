import { apiClient } from './api.ts'
import { API_ENDPOINTS } from '../config/api.config.ts'
import type {
  AssignPlanPayload,
  CreateSalonUserPayload,
  CreateSalonUserResponse,
  SalonDetailResponse,
  SuperAdminSalonListResponse,
} from '../interface/salon.types.ts'

export const salonsService = {
  async getSalons(search?: string): Promise<SuperAdminSalonListResponse> {
    const qs = search ? `?search=${encodeURIComponent(search)}` : ''
    return apiClient<SuperAdminSalonListResponse>(
      `${API_ENDPOINTS.SUPER_ADMIN.SALONS}${qs}`
    )
  },

  async createSalonUser(
    payload: CreateSalonUserPayload
  ): Promise<CreateSalonUserResponse> {
    return apiClient<CreateSalonUserResponse>(
      API_ENDPOINTS.SUPER_ADMIN.SALONS,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    )
  },

  async assignSalonPlan(
    salonId: string,
    payload: AssignPlanPayload
  ): Promise<{ message: string; subscription_id: string; plan_name: string }> {
    return apiClient<{ message: string; subscription_id: string; plan_name: string }>(
      API_ENDPOINTS.SUPER_ADMIN.ASSIGN_PLAN(salonId),
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    )
  },

  async getSalonDetails(salonId: string): Promise<SalonDetailResponse> {
    return apiClient<SalonDetailResponse>(API_ENDPOINTS.SUPER_ADMIN.SALON_DETAILS(salonId))
  },

  async updateSalon(
    salonId: string,
    payload: { name?: string; email?: string; phone?: string; address?: string }
  ): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.SALON_BY_ID(salonId), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  },

  async toggleSalonStatus(
    salonId: string,
    isActive: boolean
  ): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.SALON_STATUS(salonId), {
      method: 'PATCH',
      body: JSON.stringify({ is_active: isActive }),
    })
  },

  async deleteSalon(salonId: string): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.SALON_BY_ID(salonId), {
      method: 'DELETE',
    })
  },

  async resetOwnerPassword(
    salonId: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> {
    return apiClient(API_ENDPOINTS.SUPER_ADMIN.SALON_RESET_PASSWORD(salonId), {
      method: 'POST',
      body: JSON.stringify({ new_password: newPassword }),
    })
  },
}
