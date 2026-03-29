import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ROUTES } from '@/constants/routes'
import { CalendarPage } from '@/features/calendar/pages/CalendarPage'
import { EnergyPage } from '@/features/energy/pages/EnergyPage'
import { ExerciseTipsPage } from '@/features/tips/pages/ExerciseTipsPage'
import { NutritionTipsPage } from '@/features/tips/pages/NutritionTipsPage'
import { PartnerPage } from '@/features/partner/pages/PartnerPage'
import { SymptomsPage } from '@/features/symptoms/pages/SymptomsPage'
import { WhoopDashboardPage } from '@/features/whoop/pages/WhoopDashboardPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path={ROUTES.home} element={<Navigate to={ROUTES.dashboard} replace />} />
        <Route path={ROUTES.dashboard} element={<DashboardPage />} />
        <Route path={ROUTES.calendar} element={<CalendarPage />} />
        <Route path={ROUTES.energy} element={<EnergyPage />} />
        <Route path={ROUTES.symptoms} element={<SymptomsPage />} />
        <Route path={ROUTES.nutrition} element={<NutritionTipsPage />} />
        <Route path={ROUTES.exercise} element={<ExerciseTipsPage />} />
        <Route path={ROUTES.partner} element={<PartnerPage />} />
        <Route path={ROUTES.whoop} element={<WhoopDashboardPage />} />
      </Route>
    </Routes>
  )
}
