import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useClinicStore } from '@/stores/clinic'
import { filterPatients } from '@/data/query'
import PageHeader from '@/components/app/PageHeader'
import PatientTable from '@/components/clinic/PatientTable'
import IconBase from '@/components/ui/IconBase'

export default function PatientsPage() {
  const { t } = useTranslation()
  usePageTitle(t('patients.title'))
  const patients = useClinicStore((s) => s.patients)
  const filters = useClinicStore((s) => s.patientFilters)
  const setFilters = useClinicStore((s) => s.setPatientFilters)

  const [query, setQuery] = useState('')

  const insurances = useMemo(() => Array.from(new Set(patients.map((p) => p.insurance))).sort(), [patients])

  const rows = useMemo(
    () =>
      filterPatients(patients, {
        query,
        sex: filters.sex,
        insurance: filters.insurance,
        withAllergies: filters.withAllergies,
      }),
    [patients, query, filters]
  )

  const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

  return (
    <>
      <PageHeader title={t('patients.title')} subtitle={t('patients.subtitle')} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="search" size={16} />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('patients.searchPlaceholder')}
            className="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
          />
        </div>
        <select value={filters.sex} onChange={(e) => setFilters({ sex: e.target.value })} className={selectCls}>
          <option value="">{t('patients.filters.allSexes')}</option>
          <option value="female">{t('patients.sexes.female')}</option>
          <option value="male">{t('patients.sexes.male')}</option>
        </select>
        <select value={filters.insurance} onChange={(e) => setFilters({ insurance: e.target.value })} className={selectCls}>
          <option value="">{t('patients.filters.allInsurances')}</option>
          {insurances.map((i) => (
            <option key={i} value={i}>{i}</option>
          ))}
        </select>
        <label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-themed px-3 text-sm text-body surface-card">
          <input
            type="checkbox"
            checked={filters.withAllergies}
            onChange={(e) => setFilters({ withAllergies: e.target.checked })}
            className="h-4 w-4 rounded border-themed accent-brand-500"
          />
          {t('patients.filters.withAllergies')}
        </label>
      </div>

      <PatientTable patients={rows} />
    </>
  )
}
