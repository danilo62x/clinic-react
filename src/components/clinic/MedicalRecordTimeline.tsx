import { useTranslation } from 'react-i18next'
import type { Evolution } from '@/data/types'
import { doctorById } from '@/data/mock'
import { formatDateTime } from '@/lib/format'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'

interface Props {
  evolutions: Evolution[]
}

/** Chronological list of clinical evolutions for a patient. */
export default function MedicalRecordTimeline({ evolutions }: Props) {
  const { t, i18n } = useTranslation()

  if (evolutions.length === 0) {
    return <EmptyState icon="clipboard" title={t('record.timeline.empty')} description={t('record.timeline.emptyDesc')} />
  }

  return (
    <ol className="relative space-y-6 border-l border-themed pl-6">
      {evolutions.map((e) => (
        <li key={e.id} className="relative">
          <span className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white ring-4 ring-[var(--tx-card-bg)]">
            <IconBase name="clipboard" size={12} />
          </span>
          <div className="rounded-xl border border-themed p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-heading">{doctorById(e.doctorId)?.name ?? '—'}</p>
                <p className="text-xs text-muted">{formatDateTime(e.date, i18n.language)}</p>
              </div>
              <Badge color="brand">CID {e.cid}</Badge>
            </div>
            <dl className="mt-3 space-y-2 text-sm">
              <Field label={t('evolution.anamnesis')} value={e.anamnesis} />
              <Field label={t('evolution.physicalExam')} value={e.physicalExam} />
              <Field label={t('evolution.hypothesis')} value={e.hypothesis} />
              <Field label={t('evolution.conduct')} value={e.conduct} />
            </dl>
          </div>
        </li>
      ))}
    </ol>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="text-body">{value}</dd>
    </div>
  )
}
