import { useTranslation } from 'react-i18next'
import type { Exam } from '@/data/types'
import { formatDate } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import { ExamStatusPill } from './StatusPill'

interface Props {
  exam: Exam
  onAttach?: (exam: Exam) => void
}

/** A single exam line as used inside the prontuário "Exames" tab. */
export default function ExamRow({ exam, onAttach }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
          exam.category === 'imaging'
            ? 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15'
            : 'bg-success-50 text-success-600 dark:bg-success-500/15'
        }`}
      >
        <IconBase name={exam.category === 'imaging' ? 'clipboard' : 'flask'} size={18} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="font-medium text-heading">{exam.name}</p>
        <p className="text-xs text-muted">
          {t(`exams.categories.${exam.category}`)} · {formatDate(exam.date, i18n.language)}
        </p>
        {exam.result && <p className="mt-1 text-sm text-body">{exam.result}</p>}
      </div>

      <div className="flex items-center gap-2">
        <ExamStatusPill status={exam.status} />
        {exam.attachment ? (
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="file-text" size={14} /> {t('exams.attachment')}
          </a>
        ) : (
          onAttach && (
            <button
              type="button"
              onClick={() => onAttach(exam)}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-xs font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="plus" size={14} /> {t('exams.addResult')}
            </button>
          )
        )}
      </div>
    </div>
  )
}
