import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useClinicStore } from '@/stores/clinic'
import { useUiStore } from '@/stores/ui'
import type { Exam } from '@/data/types'
import ModalBase from '@/components/ui/ModalBase'

interface Props {
  open: boolean
  onClose: () => void
  /** 'request' = create a new requested exam; 'result' = attach a result to one */
  mode: 'request' | 'result'
  patientId: number
  doctorId: number
  exam?: Exam | null
}

export default function ExamResultModal({ open, onClose, mode, patientId, doctorId, exam }: Props) {
  const { t } = useTranslation()
  const addExam = useClinicStore((s) => s.addExam)
  const setExamStatus = useClinicStore((s) => s.setExamStatus)
  const notify = useUiStore((s) => s.notifySuccess)
  const notifyError = useUiStore((s) => s.notifyError)

  const [name, setName] = useState('')
  const [category, setCategory] = useState('laboratory')
  const [result, setResult] = useState('')

  useEffect(() => {
    if (open) {
      setName('')
      setCategory('laboratory')
      setResult('')
    }
  }, [open])

  function submit() {
    if (mode === 'request') {
      if (!name.trim()) {
        notifyError(t('exams.errors.name'))
        return
      }
      addExam({ patientId, doctorId, name: name.trim(), category })
      notify(t('exams.requested_'))
    } else if (exam) {
      if (!result.trim()) {
        notifyError(t('exams.errors.result'))
        return
      }
      setExamStatus(exam.id, 'result', result.trim(), `${exam.name.toLowerCase().replace(/\s+/g, '_')}.pdf`)
      notify(t('exams.resultAdded'))
    }
    onClose()
  }

  const inputCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body'

  return (
    <ModalBase
      open={open}
      onClose={onClose}
      title={mode === 'request' ? t('exams.requestTitle') : t('exams.resultTitle')}
      subtitle={mode === 'result' ? exam?.name : undefined}
      footer={(close) => (
        <>
          <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {t('common.cancel')}
          </button>
          <button type="button" onClick={submit} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
            {t('common.save')}
          </button>
        </>
      )}
    >
      {mode === 'request' ? (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-heading">{t('exams.fields.name')}</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Hemograma completo" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-heading">{t('exams.fields.category')}</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
              <option value="laboratory">{t('exams.categories.laboratory')}</option>
              <option value="imaging">{t('exams.categories.imaging')}</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-heading">{t('exams.fields.result')}</label>
            <textarea value={result} onChange={(e) => setResult(e.target.value)} rows={4} className={inputCls} placeholder={t('exams.fields.resultPlaceholder')} />
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-dashed border-themed px-4 py-3 text-sm text-muted">
            <span>{t('exams.fields.attachHint')}</span>
          </div>
        </div>
      )}
    </ModalBase>
  )
}
