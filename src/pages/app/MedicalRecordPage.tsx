import { useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useClinicStore } from '@/stores/clinic'
import { useAuthStore } from '@/stores/auth'
import { patientHistory } from '@/data/query'
import { vitalsForPatient } from '@/data/mock'
import { age, formatDate } from '@/lib/format'
import type { Exam } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import Tabs from '@/components/ui/Tabs'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import AlertBanner from '@/components/clinic/AlertBanner'
import VitalsCard from '@/components/clinic/VitalsCard'
import EvolutionForm from '@/components/clinic/EvolutionForm'
import MedicalRecordTimeline from '@/components/clinic/MedicalRecordTimeline'
import PrescriptionItem from '@/components/clinic/PrescriptionItem'
import ExamRow from '@/components/clinic/ExamRow'
import PrescriptionModal from '@/components/clinic/PrescriptionModal'
import ExamResultModal from '@/components/clinic/ExamResultModal'

export default function MedicalRecordPage() {
  const { t, i18n } = useTranslation()
  const { id } = useParams()
  const pid = Number(id)
  const patients = useClinicStore((s) => s.patients)
  const records = useClinicStore((s) => s.records)
  const prescriptions = useClinicStore((s) => s.prescriptions)
  const exams = useClinicStore((s) => s.exams)
  const user = useAuthStore((s) => s.user)

  const patient = patients.find((p) => p.id === pid)
  usePageTitle(patient?.name)

  const [tab, setTab] = useState(0)
  const [rxOpen, setRxOpen] = useState(false)
  const [examOpen, setExamOpen] = useState(false)
  const [examToResult, setExamToResult] = useState<Exam | null>(null)

  const history = useMemo(() => patientHistory(records, pid), [records, pid])
  const patientRx = useMemo(
    () => prescriptions.filter((p) => p.patientId === pid).sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [prescriptions, pid]
  )
  const patientExams = useMemo(
    () => exams.filter((e) => e.patientId === pid).sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [exams, pid]
  )

  if (!patient) {
    return (
      <EmptyState
        icon="users"
        title={t('record.notFound')}
        action={<Link to="/app/pacientes" className="text-sm font-medium text-brand-600">{t('common.back')}</Link>}
      />
    )
  }

  const doctorId = user?.id ?? 1

  const evolutionTab = (
    <div className="space-y-8">
      <div className="surface-card rounded-2xl border p-5">
        <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-heading">
          <IconBase name="clipboard" size={18} className="text-brand-500" /> {t('evolution.newTitle')}
        </h3>
        <EvolutionForm patientId={pid} doctorId={doctorId} />
      </div>
      <div>
        <h3 className="mb-4 text-base font-semibold text-heading">{t('record.timeline.title')}</h3>
        <MedicalRecordTimeline evolutions={history} />
      </div>
    </div>
  )

  const prescriptionTab = (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={() => setRxOpen(true)}
          className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="plus" size={16} /> {t('prescriptions.new')}
        </button>
      </div>
      {patientRx.length > 0 ? (
        <div className="space-y-3">
          {patientRx.map((p) => (
            <PrescriptionItem key={p.id} prescription={p} />
          ))}
        </div>
      ) : (
        <EmptyState icon="pill" title={t('prescriptions.empty')} description={t('prescriptions.emptyDesc')} />
      )}
    </div>
  )

  const examsTab = (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={() => setExamOpen(true)}
          className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="plus" size={16} /> {t('exams.request')}
        </button>
      </div>
      {patientExams.length > 0 ? (
        <div className="space-y-3">
          {patientExams.map((e) => (
            <ExamRow key={e.id} exam={e} onAttach={(ex) => setExamToResult(ex)} />
          ))}
        </div>
      ) : (
        <EmptyState icon="flask" title={t('exams.empty')} description={t('exams.emptyDesc')} />
      )}
    </div>
  )

  return (
    <>
      <PageHeader
        title={t('record.title')}
        crumbs={[
          { label: t('appNav.patients'), href: '/app/pacientes', icon: 'users' },
          { label: patient.name },
        ]}
      />

      {/* Patient header */}
      <div className="surface-card rounded-2xl border p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar src={patient.photo} name={patient.name} size="xl" />
          <div className="flex-1">
            <h2 className="text-xl font-bold text-heading">{patient.name}</h2>
            <p className="text-sm text-muted">
              {t('patients.ageYears', { count: age(patient.birthdate) })} · {t(`patients.sexes.${patient.sex}`)} ·{' '}
              {formatDate(patient.birthdate, i18n.language)}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge color="error" variant="soft" icon="droplet">{patient.bloodType}</Badge>
              <Badge color="gray" icon="shield">{patient.insurance}</Badge>
              {patient.chronicConditions.map((c) => (
                <Badge key={c} color="warning">{c}</Badge>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2 text-sm text-muted">
            <span className="flex items-center gap-2"><IconBase name="phone" size={15} /> {patient.phone}</span>
            <span className="flex items-center gap-2"><IconBase name="mail" size={15} /> {patient.email}</span>
          </div>
        </div>

        {/* Allergy alert — ALWAYS prominently visible */}
        <div className="mt-5">
          <AlertBanner allergies={patient.allergies} />
        </div>

        {/* Current medications */}
        {patient.currentMedications.length > 0 && (
          <div className="mt-4 rounded-xl border border-themed p-4">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted">
              <IconBase name="pill" size={14} /> {t('record.currentMedications')}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {patient.currentMedications.map((med) => (
                <span key={med} className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  {med}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Vitals */}
        <div className="mt-4">
          <p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted">
            <IconBase name="heart-pulse" size={14} /> {t('record.vitalsTitle')}
          </p>
          <VitalsCard vitals={vitalsForPatient(pid)} />
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-5 surface-card rounded-2xl border p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('record.tabs.evolution'), icon: 'clipboard', content: evolutionTab },
            { label: t('record.tabs.prescription'), icon: 'pill', content: prescriptionTab },
            { label: t('record.tabs.exams'), icon: 'flask', content: examsTab },
          ]}
        />
      </div>

      <PrescriptionModal open={rxOpen} onClose={() => setRxOpen(false)} patientId={pid} doctorId={doctorId} />
      <ExamResultModal open={examOpen} onClose={() => setExamOpen(false)} mode="request" patientId={pid} doctorId={doctorId} />
      <ExamResultModal
        open={examToResult !== null}
        onClose={() => setExamToResult(null)}
        mode="result"
        exam={examToResult}
        patientId={pid}
        doctorId={doctorId}
      />
    </>
  )
}
