import { NavLink, Outlet } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'

const navItems = [
  { to: ROUTES.calendar, label: 'Calendar' },
  { to: ROUTES.energy, label: 'Energy' },
  { to: ROUTES.symptoms, label: 'Symptoms' },
  { to: ROUTES.nutrition, label: 'Nutrition' },
  { to: ROUTES.exercise, label: 'Exercise' },
  { to: ROUTES.partner, label: 'Partner' },
] as const

function linkClass({ isActive }: { isActive: boolean }) {
  return [
    'rounded-lg px-3 py-2 text-sm font-medium transition',
    isActive
      ? 'bg-rose-100 text-rose-900 dark:bg-rose-950/50 dark:text-rose-100'
      : 'text-stone-600 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800/80',
  ].join(' ')
}

export function AppShell() {
  return (
    <div className="flex min-h-svh flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur dark:border-stone-800 dark:bg-stone-950/80">
        <div className="mx-auto flex max-w-4xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-base font-semibold tracking-tight text-rose-800 dark:text-rose-300">
            Cycle
          </p>
          <nav className="flex flex-wrap gap-1">
            {navItems.map(({ to, label }) => (
              <NavLink key={to} to={to} className={linkClass}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
