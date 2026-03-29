import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { disconnectWhoop, getWhoopStatus, whoopGet } from '@/lib/whoopClient'

type Profile = {
  user_id?: number
  email?: string
  first_name?: string
  last_name?: string
}

type RecoveryRecord = {
  cycle_id?: number
  score?: { recovery_score?: number; resting_heart_rate?: number; hrv_rmssd_milli?: number }
}

type CycleRecord = {
  id?: number
  start?: string
  end?: string
  score?: { strain?: number; average_heart_rate?: number }
}

type SleepRecord = {
  start?: string
  end?: string
  score?: {
    sleep_performance_percentage?: number
    sleep_efficiency_percentage?: number
  }
}

type WorkoutRecord = {
  sport_name?: string
  start?: string
  score?: { strain?: number }
}

type ListResponse<T> = { records?: T[] }

export function WhoopDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [connected, setConnected] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [profile, setProfile] = useState<Profile | null>(null)
  const [recovery, setRecovery] = useState<RecoveryRecord[]>([])
  const [cycles, setCycles] = useState<CycleRecord[]>([])
  const [sleep, setSleep] = useState<SleepRecord[]>([])
  const [workouts, setWorkouts] = useState<WorkoutRecord[]>([])

  const oauthError = searchParams.get('error')

  const refreshStatus = useCallback(async () => {
    const s = await getWhoopStatus()
    setConnected(s.connected)
    return s.connected
  }, [])

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const isOn = await refreshStatus()
      if (!isOn) {
        setProfile(null)
        setRecovery([])
        setCycles([])
        setSleep([])
        setWorkouts([])
        return
      }

      const [p, rec, c, sl, w] = await Promise.all([
        whoopGet<Profile>('/profile'),
        whoopGet<ListResponse<RecoveryRecord>>('/recovery?limit=5'),
        whoopGet<ListResponse<CycleRecord>>('/cycles?limit=5'),
        whoopGet<ListResponse<SleepRecord>>('/sleep?limit=5'),
        whoopGet<ListResponse<WorkoutRecord>>('/workouts?limit=5'),
      ])

      if (p.ok) setProfile(p.data)
      else setProfile(null)

      if (rec.ok) setRecovery(rec.data.records ?? [])
      if (c.ok) setCycles(c.data.records ?? [])
      if (sl.ok) setSleep(sl.data.records ?? [])
      if (w.ok) setWorkouts(w.data.records ?? [])

      const issues: string[] = []
      if (!p.ok) issues.push(`profile ${p.status}`)
      if (!rec.ok) issues.push(`recovery ${rec.status}`)
      if (!c.ok) issues.push(`cycles ${c.status}`)
      if (!sl.ok) issues.push(`sleep ${sl.status}`)
      if (!w.ok) issues.push(`workouts ${w.status}`)
      if (issues.length) setError(`WHOOP API: ${issues.join('; ')}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load WHOOP data.')
    } finally {
      setLoading(false)
    }
  }, [refreshStatus])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  useEffect(() => {
    if (oauthError) {
      setSearchParams({}, { replace: true })
    }
  }, [oauthError, setSearchParams])

  async function onDisconnect() {
    await disconnectWhoop()
    setConnected(false)
    setProfile(null)
    setRecovery([])
    setCycles([])
    setSleep([])
    setWorkouts([])
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
          WHOOP dashboard
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Recovery, sleep, and strain from your WHOOP account (
          <a
            className="text-rose-700 underline dark:text-rose-400"
            href="https://developer.whoop.com/api/"
            target="_blank"
            rel="noreferrer"
          >
            API docs
          </a>
          ). WHOOP &ldquo;cycles&rdquo; here are physiological strain cycles, not menstrual cycle
          phases.
        </p>
      </div>

      {oauthError ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
          WHOOP authorization issue: {oauthError}
        </p>
      ) : null}

      {error ? (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-100">
          {error}
        </p>
      ) : null}

      <Card title="Connection">
        {connected === null || loading ? (
          <p className="text-sm text-stone-500">Checking connection…</p>
        ) : connected ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-stone-700 dark:text-stone-300">Connected to WHOOP.</p>
            <Button type="button" variant="secondary" onClick={() => void onDisconnect()}>
              Disconnect
            </Button>
            <Button type="button" variant="secondary" onClick={() => void loadDashboard()}>
              Refresh data
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Connect your WHOOP account to show recovery, sleep, and workouts here. Run the API
              server (see project setup) and complete the OAuth flow in your browser.
            </p>
            <button
              type="button"
              onClick={() => {
                window.location.href = '/api/auth/whoop/start'
              }}
              className="inline-flex rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600"
            >
              Connect WHOOP
            </button>
          </div>
        )}
      </Card>

      {connected && !loading ? (
        <Card title="Profile">
          {profile ? (
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-stone-500 dark:text-stone-400">Name</dt>
                <dd className="font-medium text-stone-900 dark:text-stone-100">
                  {[profile.first_name, profile.last_name].filter(Boolean).join(' ') || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-stone-500 dark:text-stone-400">Email</dt>
                <dd className="font-medium text-stone-900 dark:text-stone-100">
                  {profile.email ?? '—'}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-stone-500">Profile could not be loaded.</p>
          )}
        </Card>
      ) : null}

      {connected ? (
        <>
          <Card title="Recovery (recent)">
            {recovery.length === 0 ? (
              <p className="text-sm text-stone-500">No recovery records returned.</p>
            ) : (
              <ul className="divide-y divide-stone-200 dark:divide-stone-700">
                {recovery.map((r, i) => (
                  <li key={r.cycle_id ?? i} className="py-2 text-sm first:pt-0 last:pb-0">
                    <span className="font-medium text-stone-900 dark:text-stone-100">
                      Score {r.score?.recovery_score ?? '—'}
                    </span>
                    <span className="text-stone-500 dark:text-stone-400">
                      {' '}
                      · RHR {r.score?.resting_heart_rate ?? '—'} · HRV (RMSSD ms){' '}
                      {r.score?.hrv_rmssd_milli != null
                        ? r.score.hrv_rmssd_milli.toFixed(1)
                        : '—'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="WHOOP strain cycles (recent)">
            {cycles.length === 0 ? (
              <p className="text-sm text-stone-500">No cycles returned.</p>
            ) : (
              <ul className="divide-y divide-stone-200 dark:divide-stone-700">
                {cycles.map((c, i) => (
                  <li key={c.id ?? i} className="py-2 text-sm first:pt-0 last:pb-0">
                    <span className="font-medium text-stone-900 dark:text-stone-100">
                      Strain {c.score?.strain != null ? c.score.strain.toFixed(2) : '—'}
                    </span>
                    <span className="text-stone-500 dark:text-stone-400">
                      {' '}
                      · Avg HR {c.score?.average_heart_rate ?? '—'} ·{' '}
                      {c.start ? new Date(c.start).toLocaleString() : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Sleep (recent)">
            {sleep.length === 0 ? (
              <p className="text-sm text-stone-500">No sleep records returned.</p>
            ) : (
              <ul className="divide-y divide-stone-200 dark:divide-stone-700">
                {sleep.map((s, i) => (
                  <li key={i} className="py-2 text-sm first:pt-0 last:pb-0">
                    <span className="font-medium text-stone-900 dark:text-stone-100">
                      Performance {s.score?.sleep_performance_percentage ?? '—'}%
                    </span>
                    <span className="text-stone-500 dark:text-stone-400">
                      {' '}
                      · Efficiency {s.score?.sleep_efficiency_percentage != null
                        ? `${s.score.sleep_efficiency_percentage.toFixed(0)}%`
                        : '—'}{' '}
                      · {s.start ? new Date(s.start).toLocaleString() : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Workouts (recent)">
            {workouts.length === 0 ? (
              <p className="text-sm text-stone-500">No workouts returned.</p>
            ) : (
              <ul className="divide-y divide-stone-200 dark:divide-stone-700">
                {workouts.map((w, i) => (
                  <li key={i} className="py-2 text-sm first:pt-0 last:pb-0">
                    <span className="font-medium capitalize text-stone-900 dark:text-stone-100">
                      {w.sport_name ?? 'Workout'}
                    </span>
                    <span className="text-stone-500 dark:text-stone-400">
                      {' '}
                      · Strain {w.score?.strain != null ? w.score.strain.toFixed(2) : '—'} ·{' '}
                      {w.start ? new Date(w.start).toLocaleString() : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      ) : null}
    </div>
  )
}
