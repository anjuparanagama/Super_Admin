import React from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { ProtectedRoute } from '../components/layout/protected-route.tsx'
import { SuperLayout } from '../components/layout/super-layout.tsx'
import { ActivityLogsPage } from '../pages/activity-logs/index.tsx'
import { AdminsPage } from '../pages/admins/index.tsx'
import { AnnouncementsPage } from '../pages/announcements/index.tsx'
import { BillingPage } from '../pages/billing/index.tsx'
import { DashboardPage } from '../pages/dashboard/index.tsx'
import { LoginPage } from '../pages/login/index.tsx'
import { PartnersPage } from '../pages/partners/index.tsx'
import { PlansPage } from '../pages/plans/index.tsx'
import { SalonsPage } from '../pages/salons/index.tsx'
import { UpgradeRequestsPage } from '../pages/upgrade-requests/index.tsx'
import { WithdrawalRequestsPage } from '../pages/withdrawal-requests/index.tsx'

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Login Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Superuser Protected HQ Console */}
      <Route element={<ProtectedRoute />}>
        <Route element={<SuperLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="plans" element={<PlansPage />} />
          <Route path="upgrade-requests" element={<UpgradeRequestsPage />} />
          <Route path="salons" element={<SalonsPage />} />
          <Route path="billing" element={<BillingPage />} />
          <Route path="partners" element={<PartnersPage />} />
          <Route path="withdrawal-requests" element={<WithdrawalRequestsPage />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
          <Route path="activity-logs" element={<ActivityLogsPage />} />
          <Route path="admins" element={<AdminsPage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
