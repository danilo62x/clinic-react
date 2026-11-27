import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useClinicStore } from '@/stores/clinic'
import { APPOINTMENTS_SERIES, patientById } from '@/data/mock'
import { getSpecialty } from '@/data/specialties'
import { computeMetrics, appointmentsBySpecialty, upcomingAppointments, pendingExams } from '@/data/query'
import { formatCurrency, formatCompact, formatTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/clinic/KpiCard'
import ApexChart from '@/components/ui/ApexChart'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import { AppointmentStatusPill, ExamStatusPill } from '@/components/clinic/StatusPill'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const patients = useClinicStore((s) => s.patients)
  const appointments = useClinicStore((s) => s.appointments)
  const exams = useClinicStore((s) => s.exams)

  const m = computeMetrics(patients, appointments)
  const bySpecialty = appointmentsBySpecialty(appointments)
  const upcoming = upcomingAppointments(appointments, 6)
  const pending = pendingExams(exams).slice(0, 5)

  const apptOptions: ApexOptions = {
    chart: { stacked: true },
    xaxis: { categories: APPOINTMENTS_SERIES.categories },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#0ba5ec'],
  }

  const donutOptions: ApexOptions = {
    labels: bySpecialty.map((s) => t(`specialties.items.${getSpecialty(s.specialtyId).nameKey}.name`)),
    colors: bySpecialty.map((s) => getSpecialty(s.specialtyId).color),
    legend: { position: 'bottom' },
    dataLabels: { enabled: true },
    plotOptions: { pie: { donut: { size: '62%' } } },
  }

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('dashboard.kpis.appointmentsToday')} value={m.appointmentsToday} icon="calendar" accent="brand" trend="up" trendValue="8%" />
        <KpiCard title={t('dashboard.kpis.activePatients')} value={m.activePatients} icon="users" accent="info" trend="up" trendValue="4%" />
        <KpiCard title={t('dashboard.kpis.occupancy')} value={`${m.occupancy}%`} icon="activity" accent="success" />
        <KpiCard title={t('dashboard.kpis.revenue')} value={formatCurrency(m.revenue, lang)} icon="dollar" accent="warning" trend="up" trendValue="11%" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.appointmentsTitle')}</h3>
          <div className="mt-4">
            <ApexChart
              type="area"
              height={300}
              series={[
                { name: t('appointments.types.in_person'), data: APPOINTMENTS_SERIES.inPerson },
                { name: t('appointments.types.telemedicine'), data: APPOINTMENTS_SERIES.telemedicine },
              ]}
              options={apptOptions}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.bySpecialtyTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="donut" height={320} series={bySpecialty.map((s) => s.count)} options={donutOptions} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.upcomingTitle')}</h3>
            <Link to="/app/agenda" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <ul className="mt-4 divide-y divide-themed">
            {upcoming.map((a) => {
              const p = patientById(a.patientId)
              return (
                <li key={a.id} className="flex items-center gap-3 py-3">
                  <span className="w-14 shrink-0 text-sm font-bold text-brand-600 dark:text-brand-400">
                    {formatTime(a.datetime, lang)}
                  </span>
                  <Avatar src={p?.photo} name={p?.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-heading">{p?.name ?? '—'}</p>
                    <p className="truncate text-xs text-muted">{a.reason}</p>
                  </div>
                  <AppointmentStatusPill status={a.status} />
                </li>
              )
            })}
          </ul>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.pendingExamsTitle')}</h3>
            <Link to="/app/exames" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          {pending.length === 0 ? (
            <p className="mt-6 text-center text-sm text-muted">{t('dashboard.noPendingExams')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-themed">
              {pending.map((e) => {
                const p = patientById(e.patientId)
                return (
                  <li key={e.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                      <IconBase name="flask" size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-heading">{e.name}</p>
                      <p className="truncate text-xs text-muted">{p?.name ?? '—'}</p>
                    </div>
                    <ExamStatusPill status={e.status} />
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card rounded-2xl border p-5">
          <p className="text-sm text-muted">{t('dashboard.kpis.appointmentsWeek')}</p>
          <p className="mt-2 text-2xl font-bold text-heading">{m.appointmentsWeek}</p>
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <p className="text-sm text-muted">{t('dashboard.totalPatients')}</p>
          <p className="mt-2 text-2xl font-bold text-heading">{patients.length}</p>
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <p className="text-sm text-muted">{t('dashboard.pendingExamsCount')}</p>
          <p className="mt-2 text-2xl font-bold text-heading">{pendingExams(exams).length}</p>
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <p className="text-sm text-muted">{t('dashboard.revenueMonth')}</p>
          <p className="mt-2 text-2xl font-bold text-heading">{formatCompact(m.revenue, lang)}</p>
        </div>
      </div>
    </>
  )
}
