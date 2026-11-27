import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Appointment } from '@/data/types'
import { patientById, doctorById } from '@/data/mock'
import { formatTime, age } from '@/lib/format'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import { AppointmentStatusPill, AppointmentTypePill } from './StatusPill'

interface Props {
  appointment: Appointment
  /** show the "start consultation" action for scheduled/in-progress */
  onStart?: (a: Appointment) => void
}

export default function AppointmentRow({ appointment, onStart }: Props) {
  const { t, i18n } = useTranslation()
  const patient = patientById(appointment.patientId)
  const doctor = doctorById(appointment.doctorId)
  const startable = appointment.status === 'scheduled' || appointment.status === 'in_progress'

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center">
      <div className="flex w-20 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 py-2 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
        <span className="text-base font-bold">{formatTime(appointment.datetime, i18n.language)}</span>
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar src={patient?.photo} name={patient?.name} size="sm" />
        <div className="min-w-0">
          <p className="truncate font-medium text-heading">{patient?.name ?? '—'}</p>
          <p className="truncate text-xs text-muted">
            {patient ? t('patients.ageYears', { count: age(patient.birthdate) }) + ' · ' : ''}
            {appointment.reason}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted">{doctor?.name}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <AppointmentTypePill type={appointment.type} />
        <AppointmentStatusPill status={appointment.status} />
        {patient && (
          <Link
            to={`/app/prontuario/${patient.id}`}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="clipboard" size={15} /> {t('agenda.record')}
          </Link>
        )}
        {startable && onStart && (
          <button
            type="button"
            onClick={() => onStart(appointment)}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="play" size={14} /> {t('agenda.start')}
          </button>
        )}
      </div>
    </div>
  )
}
