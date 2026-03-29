import partnerData from '@/features/partner/content/partner-tips.json'
import { TipCard } from '@/features/tips/components/TipCard'
import { useTipsByPhase } from '@/features/tips/hooks/useTipsByPhase'
import { useTodayPhase } from '@/hooks/useTodayPhase'
import { PHASE_LABEL } from '@/lib/cycle/phase'
import type { Tip } from '@/types'

const tips = partnerData.tips as Tip[]

export function PartnerPage() {
  const { phase } = useTodayPhase()
  const filtered = useTipsByPhase(tips, phase)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
          Partner support
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Ideas for a supportive partner during the {PHASE_LABEL[phase]} phase. Share what fits your
          relationship.
        </p>
      </div>
      <ul className="space-y-3">
        {filtered.map((tip) => (
          <li key={tip.id}>
            <TipCard tip={tip} />
          </li>
        ))}
      </ul>
    </div>
  )
}
