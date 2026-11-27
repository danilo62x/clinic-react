import { useTranslation } from 'react-i18next'
import type { Vitals } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  vitals: Vitals
}

/** Compact grid of the patient's latest recorded vital signs. */
export default function VitalsCard({ vitals }: Props) {
  const { t } = useTranslation()

  const bmi = vitals.height > 0 ? (vitals.weight / Math.pow(vitals.height / 100, 2)).toFixed(1) : '—'

  const items = [
    { icon: 'heart-pulse', label: t('vitals.bloodPressure'), value: `${vitals.bloodPressure}`, unit: 'mmHg', color: 'text-error-500' },
    { icon: 'activity', label: t('vitals.heartRate'), value: vitals.heartRate, unit: 'bpm', color: 'text-brand-500' },
    { icon: 'thermometer', label: t('vitals.temperature'), value: vitals.temperature.toFixed(1), unit: '°C', color: 'text-warning-500' },
    { icon: 'droplet', label: t('vitals.oxygen'), value: vitals.oxygen, unit: '%', color: 'text-blue-light-500' },
    { icon: 'user', label: t('vitals.weight'), value: vitals.weight, unit: 'kg', color: 'text-success-600' },
    { icon: 'bar-chart', label: t('vitals.bmi'), value: bmi, unit: 'kg/m²', color: 'text-brand-500' },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {items.map((it) => (
        <div key={it.label} className="rounded-xl border border-themed p-3">
          <div className="flex items-center gap-1.5 text-muted">
            <IconBase name={it.icon} size={14} className={it.color} />
            <span className="text-[11px]">{it.label}</span>
          </div>
          <p className="mt-1.5 text-base font-bold text-heading">
            {it.value} <span className="text-xs font-normal text-muted">{it.unit}</span>
          </p>
        </div>
      ))}
    </div>
  )
}
