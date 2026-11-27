import IconBase from '@/components/ui/IconBase'

interface Props {
  label: string
}

/** Prominent red tag for an allergy. Always rendered with high contrast. */
export default function AllergyTag({ label }: Props) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-error-50 px-2.5 py-1 text-xs font-semibold text-error-600 ring-1 ring-error-200 dark:bg-error-500/15 dark:text-error-400 dark:ring-error-500/30">
      <IconBase name="alert-triangle" size={12} strokeWidth={2.4} />
      {label}
    </span>
  )
}
