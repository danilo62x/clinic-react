import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useClinicStore } from '@/stores/clinic'
import { useUiStore } from '@/stores/ui'
import { appointmentsToday, isThisWeek, filterAppointments } from '@/data/query'
import { patientById } from '@/data/mock'
import type { Appointment, AppointmentStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import AppointmentRow from '@/components/clinic/AppointmentRow'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

const STATUSES: AppointmentStatus[] = ['scheduled', 'in_progress', 'completed', 'cancelled']

export default function AgendaPage() {
  const { t } = useTranslation()
  usePageTitle(t('agenda.title'))
  const navigate = useNavigate()
  const appointments = useClinicStore((s) => s.appointments)
  const setStatus = useClinicStore((s) => s.setAppointmentStatus)
  const notify = useUiStore((s) => s.notifySuccess)

  const [view, setView] = useState<'today' | 'week'>('today')
  const [query, setQuery] = useState('')
  const [status, setStatusFilter] = useState('')
  const [type, setType] = useState('')

  const base = useMemo(() => {
    const list = view === 'today' ? appointmentsToday(appointments) : appointments.filter((a) => isThisWeek(a.datetime))
    return [...list].sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
  }, [appointments, view])

  const rows = useMemo(
    () => filterAppointments(base, { query, status, type }, (id) => patientById(id)?.name ?? ''),
    [base, query, status, type]
  )

  function handleStart(a: Appointment) {
    setStatus(a.id, 'in_progress')
    notify(t('agenda.started'))
    navigate(`/app/prontuario/${a.patientId}`)
  }

  const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

  return (
    <>
      <PageHeader title={t('agenda.title')} subtitle={t('agenda.subtitle')} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border border-themed p-1">
          {(['today', 'week'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                view === v ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {t(`agenda.views.${v}`)}
            </button>
          ))}
        </div>

        <div className="relative ml-auto w-full max-w-xs">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="search" size={16} />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('agenda.searchPlaceholder')}
            className="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
          />
        </div>
        <select value={status} onChange={(e) => setStatusFilter(e.target.value)} className={selectCls}>
          <option value="">{t('agenda.filters.allStatuses')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{t(`appointments.statuses.${s}`)}</option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)} className={selectCls}>
          <option value="">{t('agenda.filters.allTypes')}</option>
          <option value="in_person">{t('appointments.types.in_person')}</option>
          <option value="telemedicine">{t('appointments.types.telemedicine')}</option>
        </select>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon="calendar" title={t('agenda.empty')} description={t('agenda.emptyDesc')} />
      ) : (
        <div className="space-y-3">
          {rows.map((a) => (
            <AppointmentRow key={a.id} appointment={a} onStart={handleStart} />
          ))}
        </div>
      )}
    </>
  )
}
