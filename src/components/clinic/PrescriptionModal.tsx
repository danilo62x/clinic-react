import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useClinicStore } from '@/stores/clinic'
import { useUiStore } from '@/stores/ui'
import type { PrescriptionDrug } from '@/data/types'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'

interface Props {
  open: boolean
  onClose: () => void
  patientId: number
  doctorId: number
}

const emptyDrug = (): PrescriptionDrug => ({ name: '', dosage: '', duration: '' })

export default function PrescriptionModal({ open, onClose, patientId, doctorId }: Props) {
  const { t } = useTranslation()
  const addPrescription = useClinicStore((s) => s.addPrescription)
  const notify = useUiStore((s) => s.notifySuccess)
  const notifyError = useUiStore((s) => s.notifyError)

  const [drugs, setDrugs] = useState<PrescriptionDrug[]>([emptyDrug()])
  const [notes, setNotes] = useState('')

  function reset() {
    setDrugs([emptyDrug()])
    setNotes('')
  }

  function updateDrug(i: number, patch: Partial<PrescriptionDrug>) {
    setDrugs((d) => d.map((drug, idx) => (idx === i ? { ...drug, ...patch } : drug)))
  }

  function submit() {
    const valid = drugs.filter((d) => d.name.trim())
    if (valid.length === 0) {
      notifyError(t('prescriptions.errors.empty'))
      return
    }
    addPrescription({ patientId, doctorId, drugs: valid, notes })
    notify(t('prescriptions.created'))
    reset()
    onClose()
  }

  const inputCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body'

  return (
    <ModalBase
      open={open}
      onClose={onClose}
      title={t('prescriptions.newTitle')}
      size="lg"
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
      <div className="space-y-3">
        {drugs.map((drug, i) => (
          <div key={i} className="grid items-end gap-2 rounded-xl border border-themed p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">{t('prescriptions.fields.drug')}</label>
              <input value={drug.name} onChange={(e) => updateDrug(i, { name: e.target.value })} placeholder="Losartana 50mg" className={inputCls} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">{t('prescriptions.fields.dosage')}</label>
              <input value={drug.dosage} onChange={(e) => updateDrug(i, { dosage: e.target.value })} placeholder="1 cp 12/12h" className={inputCls} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">{t('prescriptions.fields.duration')}</label>
              <input value={drug.duration} onChange={(e) => updateDrug(i, { duration: e.target.value })} placeholder="30 dias" className={inputCls} />
            </div>
            <button
              type="button"
              onClick={() => setDrugs((d) => (d.length > 1 ? d.filter((_, idx) => idx !== i) : d))}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10"
              aria-label={t('common.delete')}
            >
              <IconBase name="trash" size={16} />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => setDrugs((d) => [...d, emptyDrug()])}
          className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          <IconBase name="plus" size={16} /> {t('prescriptions.addDrug')}
        </button>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted">{t('prescriptions.fields.notes')}</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={inputCls} placeholder={t('prescriptions.fields.notesPlaceholder')} />
        </div>
      </div>
    </ModalBase>
  )
}
