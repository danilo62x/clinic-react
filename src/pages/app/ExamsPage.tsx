import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useClinicStore } from '@/stores/clinic'
import { patientById } from '@/data/mock'
import { formatDate } from '@/lib/format'
import type { Exam, ExamStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import { ExamStatusPill } from '@/components/clinic/StatusPill'
import ExamResultModal from '@/components/clinic/ExamResultModal'

const STATUSES: ExamStatus[] = ['requested', 'collected', 'result']

export default function ExamsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('exams.title'))
  const navigate = useNavigate()
  const exams = useClinicStore((s) => s.exams)
  const setExamStatus = useClinicStore((s) => s.setExamStatus)

  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [examToResult, setExamToResult] = useState<Exam | null>(null)

  const rows = useMemo(() => {
    let out = [...exams].sort((a, b) => +new Date(b.date) - +new Date(a.date))
    if (statusFilter) out = out.filter((e) => e.status === statusFilter)
    if (categoryFilter) out = out.filter((e) => e.category === categoryFilter)
    return out
  }, [exams, statusFilter, categoryFilter])

  const columns = useMemo<ColumnDef<Exam, any>[]>(
    () => [
      {
        id: 'patient',
        header: t('exams.columns.patient'),
        accessorFn: (e) => patientById(e.patientId)?.name ?? '',
        cell: ({ row }) => {
          const p = patientById(row.original.patientId)
          return (
            <button type="button" onClick={() => navigate(`/app/prontuario/${row.original.patientId}`)} className="flex items-center gap-3 text-left">
              <Avatar src={p?.photo} name={p?.name} size="sm" />
              <span className="font-medium text-heading hover:text-brand-600">{p?.name ?? '—'}</span>
            </button>
          )
        },
      },
      {
        accessorKey: 'name',
        header: t('exams.columns.exam'),
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-heading">{row.original.name}</p>
            <p className="text-xs text-muted">{t(`exams.categories.${row.original.category}`)}</p>
          </div>
        ),
      },
      {
        accessorKey: 'date',
        header: t('exams.columns.date'),
        cell: ({ row }) => <span className="text-muted">{formatDate(row.original.date, i18n.language)}</span>,
      },
      {
        accessorKey: 'status',
        header: t('exams.columns.status'),
        cell: ({ row }) => <ExamStatusPill status={row.original.status} />,
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const e = row.original
          return (
            <div className="flex justify-end gap-1">
              {e.status === 'requested' && (
                <button
                  type="button"
                  onClick={() => setExamStatus(e.id, 'collected')}
                  className="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
                  title={t('exams.markCollected')}
                >
                  <IconBase name="check" size={16} />
                </button>
              )}
              {e.status !== 'result' && (
                <button
                  type="button"
                  onClick={() => setExamToResult(e)}
                  className="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
                  title={t('exams.addResult')}
                >
                  <IconBase name="file-text" size={16} />
                </button>
              )}
              {e.attachment && (
                <a
                  href="#"
                  onClick={(ev) => ev.preventDefault()}
                  className="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
                  title={t('exams.attachment')}
                >
                  <IconBase name="download" size={16} />
                </a>
              )}
            </div>
          )
        },
      },
    ],
    [t, i18n.language, navigate, setExamStatus]
  )

  const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

  return (
    <>
      <PageHeader title={t('exams.title')} subtitle={t('exams.subtitle')} />

      <div className="mb-4 flex flex-wrap gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectCls}>
          <option value="">{t('exams.filters.allStatuses')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{t(`exams.statuses.${s}`)}</option>
          ))}
        </select>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={selectCls}>
          <option value="">{t('exams.filters.allCategories')}</option>
          <option value="laboratory">{t('exams.categories.laboratory')}</option>
          <option value="imaging">{t('exams.categories.imaging')}</option>
        </select>
      </div>

      <DataTable columns={columns} data={rows} pageSize={10} />

      <ExamResultModal
        open={examToResult !== null}
        onClose={() => setExamToResult(null)}
        mode="result"
        exam={examToResult}
        patientId={examToResult?.patientId ?? 0}
        doctorId={examToResult?.doctorId ?? 1}
      />
    </>
  )
}
