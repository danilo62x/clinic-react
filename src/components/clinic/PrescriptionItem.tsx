import { useTranslation } from 'react-i18next'
import type { Prescription } from '@/data/types'
import { doctorById } from '@/data/mock'
import { formatDate } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

interface Props {
  prescription: Prescription
}

export default function PrescriptionItem({ prescription }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <div className="rounded-xl border border-themed p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase name="pill" size={18} />
          </span>
          <div>
            <p className="text-sm font-medium text-heading">{doctorById(prescription.doctorId)?.name ?? '—'}</p>
            <p className="text-xs text-muted">{formatDate(prescription.date, i18n.language)}</p>
          </div>
        </div>
        <button
          type="button"
          className="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="download" size={14} /> {t('prescriptions.print')}
        </button>
      </div>

      <ul className="mt-3 divide-y divide-themed">
        {prescription.drugs.map((d, i) => (
          <li key={i} className="flex items-start gap-2 py-2">
            <IconBase name="check" size={14} className="mt-1 text-brand-500" />
            <div>
              <p className="text-sm font-medium text-heading">{d.name}</p>
              <p className="text-xs text-muted">
                {d.dosage} · {d.duration}
              </p>
            </div>
          </li>
        ))}
      </ul>

      {prescription.notes && (
        <p className="mt-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-muted dark:bg-gray-900/40">{prescription.notes}</p>
      )}
    </div>
  )
}
