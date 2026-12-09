import { Routes, Route, Navigate } from 'react-router-dom'
import { Suspense } from 'react'

import AdminLayout from '@/components/layout/AdminLayout.jsx'
import PublicLayout from '@/components/layout/PublicLayout.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
import Spinner from '@/components/ui/Spinner.jsx'
import ErrorBoundary from '@/components/ErrorBoundary.jsx'
import { useGlobalSound } from '@/hooks/useGlobalSound'
import LoginPage from '@/features/auth/pages/LoginPage.jsx'
import DashboardPage from '@/features/dashboard/pages/DashboardPage.jsx'
import StudentsPage from '@/features/students/pages/StudentsPage.jsx'
import AttestationsPage from '@/features/attestations/pages/AttestationsPage.jsx'
import AttestationCreatePage from '@/features/attestations/pages/AttestationCreatePage.jsx'
import AttestationDetailPage from '@/features/attestations/pages/AttestationDetailPage.jsx'
import AttestationPreviewPage from '@/features/attestations/pages/AttestationPreviewPage.jsx'
import UsersPage from '@/features/users/pages/UsersPage.jsx'
import AuditPage from '@/features/audit/pages/AuditPage.jsx'
import SecurityPage from '@/features/security/pages/SecurityPage.jsx'
import NotificationsPage from '@/features/notifications/pages/NotificationsPage.jsx'
import VerifyHomePage from '@/features/verification/pages/VerifyHomePage.jsx'
import VerifyResultPage from '@/features/verification/pages/VerifyResultPage.jsx'
import SettingsPage from '@/features/settings/pages/SettingsPage.jsx'

function PageFallback() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Spinner size="lg" />
    </div>
  )
}

export default function AppRoutes() {
  useGlobalSound()

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<PublicLayout />}>
            <Route path="/verify" element={<VerifyHomePage />} />
            <Route path="/verify/:code" element={<VerifyResultPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="students" element={<StudentsPage />} />
              <Route path="attestations" element={<AttestationsPage />} />
              <Route path="attestations/new" element={<AttestationCreatePage />} />
              <Route path="attestations/:id" element={<AttestationDetailPage />} />
              <Route
                path="attestations/:id/preview"
                element={<AttestationPreviewPage />}
              />
              <Route path="users" element={<UsersPage />} />
              <Route path="audit" element={<AuditPage />} />
              <Route path="security" element={<SecurityPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>
          <Route path="/" element={<Navigate to="/verify" replace />} />
          <Route path="*" element={<Navigate to="/verify" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}