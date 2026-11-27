import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Patient } from '@/data/types'
import { age } from '@/lib/format'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import AllergyTag from './AllergyTag'

interface Props {
  patient: Patient
}

/** Summary card for a patient — avatar, vitals summary, allergies highlighted. */
export default function PatientCard({ patient }: Props) {
  const { t } = useTranslation()
  return (
    <div className="surface-card flex flex-col rounded-2xl border p-5">
      <div className="flex items-center gap-3">
        <Avatar src={patient.photo} name={patient.name} size="lg" />
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-heading">{patient.name}</h3>
          <p className="text-xs text-muted">
            {t('patients.ageYears', { count: age(patient.birthdate) })} · {t(`patients.sexes.${patient.sex}`)}
          </p>
          <p className="mt-0.5 text-xs text-muted">{patient.insurance}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Badge color="error" variant="soft" icon="droplet">
          {patient.bloodType}
        </Badge>
        {patient.chronicConditions.length > 0 && (
          <Badge color="warning">{t('patients.conditionsCount', { count: patient.chronicConditions.length })}</Badge>
        )}
      </div>

      {patient.allergies.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {patient.allergies.map((a) => (
            <AllergyTag key={a} label={a} />
          ))}
        </div>
      )}

      <Link
        to={`/app/prontuario/${patient.id}`}
        className="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="clipboard" size={16} /> {t('patients.openRecord')}
      </Link>
    </div>
  )
}
