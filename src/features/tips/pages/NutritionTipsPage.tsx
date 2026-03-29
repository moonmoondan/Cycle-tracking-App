import nutritionData from '@/features/tips/content/nutrition.json'
import { TipCard } from '@/features/tips/components/TipCard'
import { useTipsByPhase } from '@/features/tips/hooks/useTipsByPhase'
import { useTodayPhase } from '@/hooks/useTodayPhase'
import { PHASE_LABEL } from '@/lib/cycle/phase'
import type { Tip } from '@/types'

const tips = nutritionData.tips as Tip[]

export function NutritionTipsPage() {
  const { phase } = useTodayPhase()
  const filtered = useTipsByPhase(tips, phase)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
          Nutrition tips
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          General ideas aligned with your current phase ({PHASE_LABEL[phase]}). Not medical advice.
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
