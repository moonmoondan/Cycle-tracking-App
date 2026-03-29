import type { Tip } from '@/types'

type TipCardProps = {
  tip: Tip
}

export function TipCard({ tip }: TipCardProps) {
  return (
    <article className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900/80">
      <h3 className="font-semibold text-stone-900 dark:text-stone-100">{tip.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
        {tip.body}
      </p>
    </article>
  )
}
