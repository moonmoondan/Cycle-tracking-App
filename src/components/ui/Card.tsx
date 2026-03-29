import type { ReactNode } from 'react'

type CardProps = {
  children: ReactNode
  className?: string
  title?: string
}

export function Card({ children, className = '', title }: CardProps) {
  return (
    <section
      className={`rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900/80 ${className}`}
    >
      {title ? (
        <h2 className="mb-3 text-lg font-semibold text-stone-900 dark:text-stone-100">
          {title}
        </h2>
      ) : null}
      {children}
    </section>
  )
}
