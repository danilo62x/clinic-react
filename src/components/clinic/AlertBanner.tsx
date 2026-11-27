import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import AllergyTag from './AllergyTag'

interface Props {
  allergies: string[]
}

/**
 * High-visibility banner listing a patient's allergies. Used in the patient
 * record / detail header so allergies are ALWAYS prominently visible.
 */
export default function AlertBanner({ allergies }: Props) {
  const { t } = useTranslation()
  const hasAllergies = allergies.length > 0

  if (!hasAllergies) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-success-200 bg-success-50 px-4 py-3 text-sm text-success-700 dark:border-success-500/30 dark:bg-success-500/10 dark:text-success-400">
        <IconBase name="shield-check" size={18} />
        <span className="font-medium">{t('record.noAllergies')}</span>
      </div>
    )
  }

  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-xl border-l-4 border-error-500 bg-error-50 px-4 py-3 dark:bg-error-500/10 sm:flex-row sm:items-center sm:gap-3"
    >
      <span className="flex items-center gap-2 font-semibold text-error-600 dark:text-error-400">
        <IconBase name="alert-triangle" size={18} strokeWidth={2.2} />
        {t('record.allergyAlert')}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {allergies.map((a) => (
          <AllergyTag key={a} label={a} />
        ))}
      </div>
    </div>
  )
}
